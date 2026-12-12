// ==============================================================
// HALAMAN [SANGGAR]  (state.page = "sanggar")
// Menu utama: Sanggar & Maestro
// Isi: kartu sanggar dan komunitas
// Gaya (css/style.css): [SANGGAR] .sanggar-*
// ==============================================================

Pages.sanggar = {
    title: "Sanggar & Maestro",
    // Mengembalikan HTML halaman ini (dimasukkan ke #pageContent oleh core/router.js)
    render() {
        return `${head("Sanggar & Maestro", "Kenali komunitas, maestro, serta penggerak karya seni dan ekonomi kreatif Nusantara.")}<div class="notice">Temui komunitas pelestari budaya dan pelajari kegiatan yang mereka kembangkan. Pilih <strong>Lihat profil</strong> untuk membaca informasi dan membuka kelas yang berkaitan.</div><div class="grid catalog-grid">${sanggarData.map((x) => `<article class="card sanggar-card"><div class="feature-thumb sanggar-icon"><i data-lucide="${x.icon}"></i></div><span class="eyebrow">${x.type}</span><h3>${x.name}</h3><p class="muted">${x.location} · ${x.focus}</p><div class="sanggar-meta"><span><i data-lucide="user-round"></i> ${x.maestro}</span><span><i data-lucide="book-open"></i> ${x.activity}</span></div><button class="btn btn-light" data-sanggar="${x.id}">Lihat profil <i data-lucide="arrow-up-right"></i></button></article>`).join("")}</div>`;
    },
};
