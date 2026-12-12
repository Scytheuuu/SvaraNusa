// ==============================================================
// HALAMAN [BERANDA]  (state.page = "dashboard")
// Menu utama: Beranda
// Isi: banner sambutan, 4 kartu statistik, Warisan pilihan, Agenda mendatang
// Gaya (css/style.css): [BERANDA] .welcome, .stats, .stat, .dashboard-grid, .feature-list
// ==============================================================

Pages.dashboard = {
    title: "Ringkasan",
    // Mengembalikan HTML halaman ini (dimasukkan ke #pageContent oleh core/router.js)
    render() {
        const totalWarisan = data.length.toLocaleString("id-ID");

        return `${head("Jelajahi kekayaan budaya Nusantara", "Selamat datang kembali, " + state.name + ". Mari ikut menjaga cerita dan tradisi Indonesia.")}<div class="welcome"><div><span class="eyebrow">RUANG BUDAYA INDONESIA</span><h2>Setiap warisan punya cerita.</h2><p>Temukan, pelajari, dan bantu lestarikan kekayaan budaya Indonesia.</p><button class="btn btn-primary" style="margin-top:15px" data-jump="catalog">Mulai Jelajah <i data-lucide="arrow-right"></i></button></div><div class="welcome-art"><i data-lucide="landmark"></i></div></div><div class="grid stats">${stat("library", "Warisan terdata", totalWarisan, "Koleksi budaya terverifikasi")}${stat("users", "Sanggar aktif", sanggarData.length, "Penjaga tradisi lokal")}${stat("calendar-days", "Agenda bulan ini", events.length, "Acara dan kegiatan")}${stat("graduation-cap", "Kelas tersedia", courseData.length, "Materi belajar budaya")}</div><div class="grid dashboard-grid"><section class="card"><div class="card-head"><h3>Warisan pilihan</h3><button class="text-link" data-jump="catalog">Lihat semua →</button></div>${cultureCards(data.slice(0, 3))}</section><section class="card"><div class="card-head"><h3>Agenda mendatang</h3><button class="text-link" data-jump="agenda">Semua agenda →</button></div><div class="feature-list">${events.map((e) => `<div class="feature-row"><div class="feature-thumb"><i data-lucide="calendar"></i></div><div><strong>${e[1]}</strong><small>${e[0]} · ${e[2]}</small></div><span class="right">${e[3]}</span></div>`).join("")}</div><hr style="border:0;border-top:1px solid var(--line);margin:18px 0"><div class="card-head"><h3>Ikut berkontribusi</h3></div><p class="muted" style="font-size:11px">Punya cerita, foto, atau pengetahuan budaya lokal? Bagikan agar bisa dipelajari lebih banyak orang.</p><button class="btn btn-light" data-jump="contribute">Kirim kontribusi <i data-lucide="send"></i></button></section></div>`;
    },
};