/**
 * ==========================================================================
 * Game Math Problem Generator
 * Modul khusus pembuat soal matematika acak yang aman & ramah anak
 * ==========================================================================
 */

const GameMath = {
    // Tiga operasi matematika yang diacak di dalam game
    OPERATIONS: ['+', '-', 'x'],

    /**
     * Helper untuk menghasilkan angka acak antara min dan max (inklusif)
     */
    getRandomNumber(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    /**
     * Fungsi Utama: Membuat soal baru beserta pilihan jawabannya
     * @returns {Object} Data soal, opsi kiri, opsi kanan, dan sisi yang benar
     */
    generateQuestion() {
        // 1. Acak jenis operasi matematika
        const operasi = this.OPERATIONS[Math.floor(Math.random() * this.OPERATIONS.length)];
        
        let angka1 = 0;
        let angka2 = 0;
        let jawabanBenar = 0;

        // 2. Terapkan batasan angka berdasarkan jenis operasinya
        switch (operasi) {
            case '+':
                // PERTAMBAHAN: Angka 1 sampai 25. Hasil maksimal 50 (masih mudah di luar kepala).
                angka1 = this.getRandomNumber(1, 25);
                angka2 = this.getRandomNumber(1, 25);
                jawabanBenar = angka1 + angka2;
                break;

            case '-':
                // PENGURANGAN: Angka pertama kisaran 5 sampai 30.
                angka1 = this.getRandomNumber(5, 30);
                // Angka kedua dipastikan maksimal sama dengan angka1 agar HASIL TIDAK MINUS.
                angka2 = this.getRandomNumber(1, angka1);
                jawabanBenar = angka1 - angka2;
                break;

            case 'x':
                // PERKALIAN: Tabel perkalian dasar 1 sampai 9 agar cocok untuk anak SD.
                angka1 = this.getRandomNumber(1, 9);
                angka2 = this.getRandomNumber(1, 9);
                jawabanBenar = angka1 * angka2;
                break;
        }

        // 3. Produksi jawaban salah yang angkanya mirip (pengecoh)
        const jawabanSalah = this.generateWrongAnswer(jawabanBenar);

        // 4. Acak posisi: Apakah jawaban benar ditaruh di tombol Kiri atau Kanan
        const apakahKiriBenar = Math.random() < 0.5;

        // 5. Kembalikan paket data soal lengkap
        return {
            teksSoal: `${angka1} ${operasi} ${angka2} = ?`,
            opsiKiri: apakahKiriBenar ? jawabanBenar : jawabanSalah,
            opsiKanan: apakahKiriBenar ? jawabanSalah : jawabanBenar,
            sisiBenar: apakahKiriBenar ? 'left' : 'right'
        };
    },

    /**
     * Membuat jawaban salah yang angkanya berdekatan dengan jawaban asli
     * @param {number} nilaiAsli - Jawaban matematika yang benar
     * @returns {number} Angka pengecoh yang valid
     */
    generateWrongAnswer(nilaiAsli) {
        // Variasi selisih angka pengecoh (-3, -2, -1, +1, +2, +3)
        const daftarSelisih = [-3, -2, -1, 1, 2, 3];
        let nilaiSalah;

        // Loop berjalan terus sampai didapatkan angka pengecoh yang aman (tidak minus & tidak kembar)
        do {
            const acakSelisih = daftarSelisih[Math.floor(Math.random() * daftarSelisih.length)];
            nilaiSalah = nilaiAsli + acakSelisih;
        } while (nilaiSalah < 0 || nilaiSalah === nilaiAsli);

        return nilaiSalah;
    }
};