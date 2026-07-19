/**
 * ==========================================================================
 * Core Game Engine Logic
 * Otak inti pengatur gameplay, timer, kamera, dan audio game
 * ==========================================================================
 */

const GameEngine = {
    // 1. STATE GAME (Variabel Penampung Data Selama Game Berjalan)
    state: {
        waktuTersisa: 120,    // Waktu default 2 menit (120 detik)
        timerInterval: null,
        skorBalok: 0,
        totalBenar: 0,
        totalSalah: 0,
        soalAktif: null,
        tinggiSatuBalok: 48   // Sesuai dengan ukuran pixel di themes.css
    },

    // 2. CACHE ELEMENT DOM (Membungkus element HTML agar gampang dipanggil)
    el: {},
    initElements() {
        this.el = {
            screenWelcome: document.getElementById('screen-welcome'),
            screenGame: document.getElementById('screen-game'),
            screenScore: document.getElementById('screen-score'),
            
            inputNama: document.getElementById('input-nama'),
            btnStart: document.getElementById('btn-start'),
            btnRestart: document.getElementById('btn-restart'),
            
            hudTimer: document.getElementById('hud-timer'),
            hudScore: document.getElementById('hud-score'),
            textQuestion: document.getElementById('text-question'),
            btnLeft: document.getElementById('btn-left'),
            btnRight: document.getElementById('btn-right'),
            towerWrapper: document.getElementById('tower-wrapper'),
            gameBackground: document.getElementById('game-background'),
            
            scoreGreeting: document.getElementById('score-greeting'),
            finalBlocks: document.getElementById('final-blocks'),
            finalAccuracy: document.getElementById('final-accuracy'),
            textHighscore: document.getElementById('text-highscore'),
            
            audioBgm: document.getElementById('audio-bgm'),
            audioCorrect: document.getElementById('audio-correct'),
            audioWrong: document.getElementById('audio-wrong'),
            audioGameover: document.getElementById('audio-gameover')
        };
    },

    // 3. INISIALISASI GAME UTAMA
    init() {
        this.initElements();
        this.setupEventListeners();
        this.setupAntiRefreshBlocker();
    },

    // 4. MENGATUR TOMBOL EVENT BINDING
    setupEventListeners() {
        // Tombol Mulai Main
        this.el.btnStart.addEventListener('click', () => this.startGame());
        
        // Tombol Main Lagi di Halaman Skor
        this.el.btnRestart.addEventListener('click', () => this.backToWelcome());

        // Tombol Pilihan Jawaban (Kiri dan Kanan)
        this.el.btnLeft.addEventListener('click', () => this.handleAnswer('left'));
        this.el.btnRight.addEventListener('click', () => this.handleAnswer('right'));
    },

    // 5. LAPISAN PERTAHANAN KEDUA: Blokir swipe-down di Android via JS
    setupAntiRefreshBlocker() {
        document.addEventListener('touchmove', (e) => {
            // Jika screen game aktif dan user coba tarik layar kosong ke bawah, blokir fungsinya
            if (!this.el.screenGame.classList.contains('hidden') && window.scrollY === 0) {
                e.preventDefault();
            }
        }, { passive: false });
    },

    // 6. FUNGSI MEMULAI GAMEPLAY
    startGame() {
        const nama = this.el.inputNama.value.trim();
        if (!nama) {
            alert("Eits, tulis namamu dulu dong! 😉");
            return;
        }

        // Simpan profile ke localStorage (menggunakan modul storage.js)
        GameStorage.saveProfile(nama, temaAktif);

        // Pasang kelas tema di container utama agar visual berubah murni via CSS
        const container = document.getElementById('app-container');
        container.className = ''; // Reset kelas lama
        container.classList.add(`theme-${temaAktif}`);

        // Reset Data State Game
        this.state.waktuTersisa = 120; // 2 menit
        this.state.skorBalok = 0;
        this.state.totalBenar = 0;
        this.state.totalSalah = 0;

        // Bersihkan sisa balok lama di menara (sisakan pondasi base)
        const sisaBalok = this.el.towerWrapper.querySelectorAll('.block');
        sisaBalok.forEach(b => b.remove());

        // Update HUD Tampilan Awal
        this.updateHUD();
        this.updateCamera();

        // Pindah Halaman ke Layar Game
        this.el.screenWelcome.classList.add('hidden');
        this.el.screenGame.classList.remove('hidden');

        // Mainkan BGM Musik Ceria
        if (this.el.audioBgm) {
            this.el.audioBgm.currentTime = 0;
            this.el.audioBgm.play().catch(() => console.log("Audio dimainkan setelah interaksi user"));
        }

        // Munculkan Soal Pertama & Nyalakan Timer
        this.nextQuestion();
        this.startTimer();
    },

    // 7. PABRIK GENERATOR SOAL LANJUTAN
    nextQuestion() {
        // Ambil data soal acak dari modul math.js
        this.state.soalAktif = GameMath.generateQuestion();
        
        // Suntik teks soal dan angka ke tombol HTML
        this.el.textQuestion.innerText = this.state.soalAktif.teksSoal;
        this.el.btnLeft.innerText = this.state.soalAktif.opsiKiri;
        this.el.btnRight.innerText = this.state.soalAktif.opsiKanan;
    },

    // 8. LOGIKA PENGECEKAN JAWABAN (BENAR / SALAH)
    handleAnswer(sisiPilihan) {
        const benar = this.state.soalAktif.sisiBenar;

        if (sisiPilihan === benar) {
            // --- JAWABAN BENAR ---
            this.state.skorBalok++;
            this.state.totalBenar++;
            this.state.waktuTersisa += 2; // Bonus +2 detik
            
            // Play SFX Benar
            this.playSFX(this.el.audioCorrect);

            // Bikin element balok CSS murni baru
            const balokBaru = document.createElement('div');
            balokBaru.classList.add('block');
            this.el.towerWrapper.appendChild(balokBaru);

            // Jalankan pergeseran efek kamera naik
            this.updateCamera();
        } else {
            // --- JAWABAN SALAH ---
            this.state.totalWrong++;
            
            // Play SFX Salah
            this.playSFX(this.el.audioWrong);

            // Hapus satu tingkat balok teratas jika ada menara yang terbangun
            const semuaBalok = this.el.towerWrapper.querySelectorAll('.block');
            if (semuaBalok.length > 0) {
                semuaBalok[semuaBalok.length - 1].remove();
                if (this.state.skorBalok > 0) this.state.skorBalok--;
            }

            // Pemicu animasi Menara Bergoyang retak dari themes.css
            this.el.towerWrapper.classList.add('tower-shake');
            setTimeout(() => {
                this.el.towerWrapper.classList.remove('tower-shake');
            }, 400);

            // Kamera ikut turun menyesuaikan tinggi baru
            this.updateCamera();
        }

        // Perbarui angka papan skor atas, lalu lempar soal berikutnya secara instan
        this.updateHUD();
        this.nextQuestion();
    },

    // 9. TIMER COUNTDOWN
    startTimer() {
        clearInterval(this.state.timerInterval);
        this.state.timerInterval = setInterval(() => {
            this.state.waktuTersisa--;
            this.updateHUD();

            if (this.state.waktuTersisa <= 0) {
                this.endGame();
            }
        }, 1000);
    },

    // 10. UPDATE HUD (PAPAN WAKTU & SKOR)
    updateHUD() {
        // Amankan agar timer tidak menampilkan angka minus di detik-detik akhir game over
        const s = Math.max(0, this.state.waktuTersisa);
        const menit = String(Math.floor(s / 60)).padStart(2, '0');
        const detik = String(s % 60).padStart(2, '0');
        
        this.el.hudTimer.innerText = `⏳ ${menit}:${detik}`;
        this.el.hudScore.innerText = `🗼 ${this.state.skorBalok} Balok`;
    },

    // 11. MEKANIK KONTROL TRICK KAMERA TERBANG
    updateCamera() {
        const totalBalok = this.state.skorBalok;
        
        // Kamera mulai otomatis naik ke langit setelah menara lebih tinggi dari 4 balok
        if (totalBalok > 4) {
            const pergeseranPixel = (totalBalok - 4) * this.state.tinggiSatuBalok;
            // Geser bungkus menara ke bawah agar puncak menara selalu fokus di tengah layar
            this.el.towerWrapper.style.transform = `translateY(${pergeseranPixel}px)`;
            
            // Efek Parallax: Geser background langit lebih lambat (kecepatan dikali 0.35)
            this.el.gameBackground.style.backgroundPosition = `center ${pergeseranPixel * 0.35}px`;
        } else {
            // Reset posisi awal jika menara roboh/masih pendek di daratan
            this.el.towerWrapper.style.transform = `translateY(0px)`;
            this.el.gameBackground.style.backgroundPosition = `center bottom`;
        }
    },

    // 12. GAME OVER SCREEN LOGIC
    endGame() {
        clearInterval(this.state.timerInterval);
        
        // Stop Musik BGM, ganti play Musik Game Over
        if (this.el.audioBgm) this.el.audioBgm.pause();
        this.playSFX(this.el.audioGameover);

        // Ambil profil data nama & cek Highscore ke localStorage
        const profile = GameStorage.getProfile();
        const rekor = GameStorage.checkAndUpdateHighScore(this.state.skorBalok);

        // Tampilkan data apresiasi di Ringkasan Skor Akhir
        this.el.scoreGreeting.innerText = rekor.isNewRecord 
            ? `🎉 REKOR BARU! Hebat Banget, ${profile.nama}! 👑` 
            : `Kerja Bagus, ${profile.nama}! 🎉`;

        this.el.finalBlocks.innerText = `${this.state.skorBalok} Balok`;
        this.el.finalAccuracy.innerText = `${this.state.totalBenar} Benar / ${this.state.totalSalah} Salah`;
        this.el.textHighscore.innerText = rekor.score;

        // Pindah Halaman ke Layar Summary Skor
        this.el.screenGame.classList.add('hidden');
        this.el.screenScore.classList.remove('hidden');
    },

    // 13. KEMBALI KE HALAMAN UTAMA (RESET MENU)
    backToWelcome() {
        // Matikan audio game over jika masih berbunyi
        if (this.el.audioGameover) this.el.audioGameover.pause();
        
        // Panggil auto-fill ulang profil di welcome screen
        GameStorage.initWelcomeScreen();

        this.el.screenScore.classList.add('hidden');
        this.el.screenWelcome.classList.remove('hidden');
    },

    // Helper untuk memotong durasi sound agar saling tumpang tindih tanpa lag
    playSFX(audioElement) {
        if (audioElement) {
            audioElement.currentTime = 0;
            audioElement.play().catch(() => {});
        }
    }
};

// Pemicu Engine agar menyala saat seluruh file HTML dan JS selesai dibaca browser
document.addEventListener('DOMContentLoaded', () => {
    GameEngine.init();
});