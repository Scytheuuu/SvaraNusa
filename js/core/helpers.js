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
let mobileToastTimer = null;
function toast(msg) {
    if (window.innerWidth <= 900) {
        let d = document.getElementById("mobileToastDialog");
        if (!d) {
            d = document.createElement("dialog");
            d.id = "mobileToastDialog";
            d.className = "confirm-dialog";
            d.innerHTML = `
                <div class="confirm-dialog-head">
                    <div class="confirm-dialog-icon" style="background:rgba(224,122,47,0.14);color:#e07a2f">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <h3>Informasi</h3>
                </div>
                <p id="mobileToastMsg"></p>
                <div class="confirm-dialog-actions">
                    <button type="button" class="btn btn-primary" id="mobileToastOkBtn">Oke</button>
                </div>
            `;
            document.body.appendChild(d);
            d.addEventListener("click", (e) => {
                if (e.target === d && d.open) d.close();
            });
            d.querySelector("#mobileToastOkBtn").onclick = () => {
                if (d.open) d.close();
            };
        }
        d.querySelector("#mobileToastMsg").textContent = String(msg || "");
        if (!d.open) d.showModal();
        if (mobileToastTimer) clearTimeout(mobileToastTimer);
        mobileToastTimer = setTimeout(() => {
            if (d.open) d.close();
        }, 2800);
        return;
    }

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