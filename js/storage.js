/**
 * ==========================================================================
 * Game Storage Management
 * Mengurus penyimpanan Nama, Pilihan Tema, dan Rekor Terbaik (High Score)
 * ==========================================================================
 */

const GameStorage = {
    // Key yang digunakan di localStorage
    KEYS: {
        NAMA: 'menara_matematika_nama',
        TEMA: 'menara_matematika_tema',
        HIGHSCORE: 'menara_matematika_highscore'
    },

    // 1. Simpan Nama dan Pilihan Tema Anak
    saveProfile(nama, tema) {
        localStorage.setItem(this.KEYS.NAMA, nama.trim());
        localStorage.setItem(this.KEYS.TEMA, tema);
    },

    // 2. Ambil Profile yang Tersimpan (Mengembalikan Object)
    getProfile() {
        return {
            nama: localStorage.getItem(this.KEYS.NAMA) || '',
            tema: localStorage.getItem(this.KEYS.TEMA) || 'wood' // default 'wood' kalau kosong
        };
    },

    // 3. Ambil Rekor Tertinggi (Pasti menghasilkan Angka/Integer)
    getHighScore() {
        const score = localStorage.getItem(this.KEYS.HIGHSCORE);
        return score ? parseInt(score, 10) : 0;
    },

    // 4. Cek & Update High Score Baru
    checkAndUpdateHighScore(scoreBaru) {
        const scoreTertinggiSaatIni = this.getHighScore();
        
        if (scoreBaru > scoreTertinggiSaatIni) {
            localStorage.setItem(this.KEYS.HIGHSCORE, scoreBaru);
            return { isNewRecord: true, score: scoreBaru };
        }
        
        return { isNewRecord: false, score: scoreTertinggiSaatIni };
    },

    // 5. Inisialisasi Tampilan Halaman Awal berdasarkan Data Lama
    initWelcomeScreen() {
        const inputNama = document.getElementById('input-nama');
        const tombolTema = document.querySelectorAll('.btn-theme');
        const savedProfile = this.getProfile();

        // A. Kalau nama sudah ada, otomatis isi di kotak input
        if (savedProfile.nama) {
            inputNama.value = savedProfile.nama;
        }

        // B. Otomatis pasang efek 'active' di tema yang terakhir dipilih kemarin
        tombolTema.forEach(tombol => {
            const temaTombol = tombol.getAttribute('data-theme');
            
            if (temaTombol === savedProfile.tema) {
                tombol.classList.add('active');
            } else {
                tombol.classList.remove('active');
            }
        });
    }
};

// ==========================================================================
// EVENT LISTENERS UNTUK HALAMAN AWAL (WELCOME SCREEN UI LOGIC)
// ==========================================================================
let temaAktif = 'wood'; // Variabel lokal untuk menampung tema sementara saat diklik

document.addEventListener('DOMContentLoaded', () => {
    // 1. Jalankan auto-fill data dari localStorage saat browser selesai loading
    GameStorage.initWelcomeScreen();
    
    // Sinkronisasi variabel temaAktif dengan tema yang sedang aktif di UI
    const savedProfile = GameStorage.getProfile();
    temaAktif = savedProfile.tema;

    // 2. Logika ketika anak memilih/mengklik tombol Tema
    const tombolTema = document.querySelectorAll('.btn-theme');
    tombolTema.forEach(tombol => {
        tombol.addEventListener('click', () => {
            // Mainkan suara klik pendek jika aset sudah ada nanti
            // document.getElementById('audio-click')?.play();

            // Hapus kelas 'active' dari semua tombol tema
            tombolTema.forEach(b => b.classList.remove('active'));
            
            // Tambahkan kelas 'active' ke tombol yang baru di-klik
            tombol.classList.add('active');
            
            // Simpan pilihan tema ke variabel penampung sementara
            temaAktif = tombol.getAttribute('data-theme');
        });
    });
});