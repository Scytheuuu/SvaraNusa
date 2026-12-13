// ==============================================================
// CORE: helper, state, daftar halaman, dan fungsi pembantu isi halaman
// Dimuat PERTAMA. Dipakai oleh semua file lain.
// ==============================================================

const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];
const state = {
    name: sessionStorage.getItem("nl_name") || "",
    page: "dashboard",
    query: "",
    category: "Semua kategori",
};

// Daftar halaman. Setiap file di js/pages/ mendaftarkan dirinya ke sini: Pages.namaHalaman = { title, render(), mount() }
const Pages = {};

function icons() {
    if (window.lucide) lucide.createIcons();
}
function toast(msg) {
    $("#toastHost").innerHTML = `<div class="toast">${msg}</div>`;
    setTimeout(() => ($("#toastHost").innerHTML = ""), 2800);
}

function head(title, sub, action = "") {
    return `<div class="page-head"><div><span class="eyebrow">SVARANUSA</span><h1>${title}</h1><p>${sub}</p></div>${action}</div>`;
}
function stat(icon, label, value, note) {
    return `<div class="stat"><div class="stat-top"><span>${label}</span><span class="stat-icon"><i data-lucide="${icon}"></i></span></div><strong>${value}</strong><small>${note}</small></div>`;
}
function cultureCards(list = data) {
    return `<div class="grid catalog-grid">${list.length ? list.map((d, i) => `<article class="culture-card"><div class="culture-art${d.foto ? " has-img" : ""}" style="background:${d.tone}"><i data-lucide="${d.icon}"></i>${d.foto ? `<img src="${fotoSrc(d.foto)}" alt="${d.name}" data-foto="${d.foto}" onerror="fotoFallback(this)">` : ""}</div><div class="culture-body"><span class="tag ${d.status === "Terancam" ? "orange" : ""}">${d.status}</span><h3>${d.name}</h3><p>${d.place} · ${d.category}</p><div class="culture-foot"><small>Warisan budaya</small><button class="text-link detail-btn" data-name="${d.name}">Lihat detail →</button></div></div></article>`).join("") : '<div class="empty">Tidak ada warisan yang sesuai pencarian.</div>'}</div>`;
}

// Foto kartu tema: coba .jpg, lalu .png, .jpeg, .webp. Kalau tidak ada satu pun, kartu memakai ikon.
const FOTO_EXT = ["jpg", "png", "jpeg", "webp"];
const adaEkstensi = (path) => /^data:image\//i.test(path) || /^https?:\/\//i.test(path) || /\.\w+$/.test(path);
function fotoSrc(path) {
    return adaEkstensi(path) ? path : path + "." + FOTO_EXT[0];
}
function fotoFallback(img) {
    const base = img.dataset.foto,
        i = +(img.dataset.coba || 0) + 1;
    if (adaEkstensi(base) || i >= FOTO_EXT.length) {
        img.parentNode.classList.remove("has-img");
        img.remove();
        return;
    }
    img.dataset.coba = i;
    img.src = base + "." + FOTO_EXT[i];
}