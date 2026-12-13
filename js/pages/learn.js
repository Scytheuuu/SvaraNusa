// ==============================================================
// HALAMAN [BELAJAR] (state.page = "learn" & "createCourse")
// Dropdown Belajar: Kelas Pembelajaran & Buat Kelas Baru (Admin/Pemilik)
// ==============================================================

function syncCreateCourseMenu() {
    const role = localStorage.getItem("nl_role") || sessionStorage.getItem("nl_role") || "user";
    const btn = document.getElementById("createCourseMenuBtn");
    if (btn) btn.classList.toggle("hidden", role !== "admin" && role !== "pemilik");
}

document.addEventListener("DOMContentLoaded", syncCreateCourseMenu);
document.addEventListener("click", (e) => {
    if (e.target.closest('[data-dd="belajar"]')) syncCreateCourseMenu();
});

Pages.learn = {
    title: "Belajar: Kelas Online",

    render() {
        syncCreateCourseMenu();
        return `
            ${head("Belajar: Kelas Online", "Pelajari teknik, sejarah, dan praktik budaya melalui kelas daring.")}
            <div class="learn-intro">
                <div>
                    <span class="eyebrow">BELAJAR DARI PARA PENJAGA TRADISI</span>
                    <h2>Mulai dari rasa ingin tahu,<br>lanjutkan dengan praktik.</h2>
                    <p>Pilih kelas untuk membuka materi, ikuti langkahnya, dan tandai setiap materi yang sudah selesai.</p>
                </div>
                <div class="learn-orbit"><i data-lucide="graduation-cap"></i></div>
            </div>

            <div class="grid catalog-grid learn-grid">
                ${courseData
                    .map((x) => {
                        let done = JSON.parse(localStorage.getItem("nl_course_" + x.id) || "[]");
                        let pct = Math.round((done.length / x.modules.length) * 100);
                        return `
                            <article class="card learn-card">
                                <div class="learn-card-top">
                                    <div class="feature-thumb learn-icon"><i data-lucide="${x.icon}"></i></div>
                                    <span class="learn-level">${x.level}</span>
                                </div>
                                <h3>${x.title}</h3>
                                <p class="muted">${x.category} · ${x.modules.length} materi</p>
                                <p class="learn-desc">${x.description}</p>
                                <div class="progress-label">
                                    <span>Progres belajar</span>
                                    <strong>${done.length}/${x.modules.length} selesai</strong>
                                </div>
                                <div class="learn-progress"><span style="width:${pct}%"></span></div>
                                <button class="btn btn-primary" data-course="${x.id}">
                                    ${pct === 100 ? "Pelajari ulang" : done.length ? "Lanjutkan belajar" : "Mulai belajar"}
                                    <i data-lucide="arrow-right"></i>
                                </button>
                            </article>
                        `;
                    })
                    .join("")}
            </div>
        `;
    },

    mount() {
        syncCreateCourseMenu();
    },
};

Pages.createCourse = {
    title: "Buat Kelas Baru",

    render() {
        const role = localStorage.getItem("nl_role") || sessionStorage.getItem("nl_role") || "user";
        const canCreate = role === "admin" || role === "pemilik";

        if (!canCreate) {
            return `
                ${head("Akses Terbatas", "Halaman ini hanya dapat diakses oleh Admin atau Pemilik.")}
                <div class="notice">
                    Anda masuk sebagai anggota komunitas. Gunakan akun Admin atau Pemilik untuk membuat kelas baru.
                </div>
            `;
        }

        return `
            ${head("Buat Kelas Pembelajaran Baru", "Susun kelas budaya beserta daftar materi belajar secara terstruktur.")}
            <section class="card">
                <div class="card-head">
                    <h3>Buat Kelas Pembelajaran Baru</h3>
                    <span class="tag">Khusus Admin / Pemilik</span>
                </div>
                <form id="createCourseForm" class="form-grid">
                    <div class="field">
                        <label>Judul kelas</label>
                        <input id="courseTitle" placeholder="Contoh: Mengenal Makanan Khas Daerah" required>
                    </div>
                    <div class="field">
                        <label>Kategori</label>
                        <select id="courseCategory" required>
                            <option value="Tari">Tari</option>
                            <option value="Musik">Musik</option>
                            <option value="Kerajinan">Kerajinan</option>
                            <option value="Pertunjukan">Pertunjukan</option>
                            <option value="Kuliner">Kuliner</option>
                            <option value="Arsitektur">Arsitektur</option>
                            <option value="Upacara Adat">Upacara Adat</option>
                            <option value="Bahasa & Aksara">Bahasa & Aksara</option>
                        </select>
                    </div>
                    <div class="field">
                        <label>Tingkat</label>
                        <select id="courseLevel" required>
                            <option value="Pemula">Pemula</option>
                            <option value="Menengah">Menengah</option>
                            <option value="Lanjutan">Lanjutan</option>
                        </select>
                    </div>
                    <div class="field">
                        <label>Deskripsi singkat kelas</label>
                        <input id="courseDesc" placeholder="Ringkasan materi yang akan dipelajari" required>
                    </div>

                    <div class="field full">
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px">
                            <label style="margin:0">Daftar Materi (Bab 01, 02, 03, ...)</label>
                            <button type="button" class="btn btn-light" id="addMateriBtn">+ Tambah Materi</button>
                        </div>
                        <div id="materiBuilderList" style="display:flex;flex-direction:column;gap:12px"></div>
                    </div>

                    <div class="field full">
                        <button type="submit" class="btn btn-primary">Publikasikan Kelas</button>
                    </div>
                </form>
            </section>
        `;
    },

    mount() {
        const builder = $("#materiBuilderList");
        const addBtn = $("#addMateriBtn");
        const form = $("#createCourseForm");

        if (!builder || !addBtn || !form) return;

        function renumberRows() {
            $$(".materi-row", builder).forEach((row, idx) => {
                row.querySelector(".materi-num").textContent = `Materi ${String(idx + 1).padStart(2, "0")}`;
                const del = row.querySelector(".remove-materi-btn");
                if (del) del.style.display = $$(".materi-row", builder).length > 1 ? "inline-flex" : "none";
            });
        }

        function addMateriRow(judul = "", isi = "") {
            const row = document.createElement("div");
            row.className = "materi-row";
            row.style.cssText =
                "border:1px solid var(--line);border-radius:14px;padding:14px;background:#fcfcfa;display:flex;flex-direction:column;gap:10px";
            row.innerHTML = `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                    <strong class="materi-num" style="font-size:13px;color:var(--orange)">Materi</strong>
                    <button type="button" class="btn btn-light remove-materi-btn" style="padding:5px 10px;font-size:12px">Hapus</button>
                </div>
                <input class="materi-judul-input" placeholder="Judul materi (misal: Pendahuluan & Faktor Pembentuk)" value="${judul}" required>
                <textarea class="materi-isi-input" rows="4" placeholder="Isi pembahasan materi ini..." required>${isi}</textarea>
            `;
            row.querySelector(".remove-materi-btn").onclick = () => {
                row.remove();
                renumberRows();
            };
            builder.appendChild(row);
            renumberRows();
        }

        addMateriRow();
        addMateriRow();

        addBtn.onclick = () => addMateriRow();

        form.onsubmit = async (e) => {
            e.preventDefault();
            const modules = $$(".materi-row", builder)
                .map((row) => [
                    row.querySelector(".materi-judul-input").value.trim(),
                    row.querySelector(".materi-isi-input").value.trim(),
                ])
                .filter((m) => m[0] && m[1]);

            if (!modules.length) {
                toast("Minimal isi 1 materi pembelajaran.");
                return;
            }

            try {
                const res = await fetch("api/courses.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        judul: $("#courseTitle").value.trim(),
                        kategori: $("#courseCategory").value,
                        level: $("#courseLevel").value,
                        deskripsi: $("#courseDesc").value.trim(),
                        materi_judul: modules[0][0],
                        materi_isi: JSON.stringify(modules),
                        created_by: localStorage.getItem("nl_user_id") || null,
                    }),
                });
                const out = await res.json();
                if (!res.ok || out.ok === false) {
                    toast(out.message || out.error || "Gagal mempublikasikan kelas.");
                    return;
                }
                toast("Kelas berhasil dipublikasikan!");
                if (typeof loadCustomCourses === "function") await loadCustomCourses();
                if (typeof go === "function") go("learn");
                else render();
            } catch (err) {
                toast("Gagal terhubung ke server.");
            }
        };
    },
};