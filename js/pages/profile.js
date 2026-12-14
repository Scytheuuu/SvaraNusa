// ==============================================================
// HALAMAN [PROFIL PENGGUNA] (state.page = "profile")
// Dropdown Akun: Profil
// ==============================================================

function syncNavbarAvatar() {
    const userId = localStorage.getItem("nl_user_id") || sessionStorage.getItem("nl_user_id") || "";
    const name = localStorage.getItem("nl_name") || sessionStorage.getItem("nl_name") || "U";
    const avatar = localStorage.getItem(userId ? `nl_avatar_${userId}` : "nl_avatar") || "";
    const initial = (name.trim()[0] || "U").toUpperCase();

    ["topAvatar", "miniAvatar"].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.innerHTML = avatar ? `<img src="${avatar}" alt="Avatar">` : initial;
    });
}

document.addEventListener("DOMContentLoaded", syncNavbarAvatar);
document.addEventListener("click", (e) => {
    if (e.target.closest('[data-dd="akun"]')) syncNavbarAvatar();
});

Pages.profile = {
    title: "Profil Pengguna",

    getStore(key, fallback = "") {
        return localStorage.getItem(key) ?? sessionStorage.getItem(key) ?? fallback;
    },

    setStore(key, val) {
        localStorage.setItem(key, val);
        sessionStorage.setItem(key, val);
    },

    toRows(raw) {
        if (Array.isArray(raw)) return raw;
        if (raw && Array.isArray(raw.rows)) return raw.rows;
        if (raw && Array.isArray(raw.data)) return raw.data;
        return [];
    },

    roleLabel(role) {
        const r = (role || "user").toLowerCase();
        if (r === "pemilik") return "Pemilik";
        if (r === "admin") return "Admin";
        return "Anggota";
    },

    render() {
        const userId = this.getStore("nl_user_id");
        const name = this.getStore("nl_name", "Pengguna SvaraNusa");
        const email = this.getStore("nl_email", "-");
        const phone = this.getStore("nl_phone", "");
        const region = this.getStore("nl_region", "");
        const interest = this.getStore("nl_interest", "");
        const bio = this.getStore("nl_bio", "Penjaga & penggerak budaya Nusantara di SvaraNusa");
        const role = this.getStore("nl_role", "user");

        const avatarKey = userId ? `nl_avatar_${userId}` : "nl_avatar";
        const avatar = localStorage.getItem(avatarKey) || "";
        const initial = (name.trim()[0] || "S").toUpperCase();

        const rawSaved = JSON.parse(localStorage.getItem("nl_saved") || "[]");
        const savedIds =
            typeof data !== "undefined" && Array.isArray(data) && data.length
                ? rawSaved.filter((id) => data.some((c) => c.name === id || c.id === id))
                : rawSaved;
        if (savedIds.length !== rawSaved.length) {
            localStorage.setItem("nl_saved", JSON.stringify(savedIds));
        }

        const courses = typeof courseData !== "undefined" && Array.isArray(courseData) ? courseData : [];
        const totalCourses = courses.length || 4;
        const completedCourses = courses.filter((x) => {
            const done = JSON.parse(localStorage.getItem("nl_course_" + x.id) || "[]");
            return x.modules && x.modules.length > 0 && done.length >= x.modules.length;
        }).length;

        const minatList = [
            "Tari Tradisional",
            "Musik & Alat Musik",
            "Kuliner Nusantara",
            "Kerajinan & Batik",
            "Upacara Adat",
            "Bahasa & Aksara",
        ];

        return `
            ${head("Profil Pengguna", "Kelola informasi akun, foto profil, kata sandi, dan riwayat kontribusi Anda.")}

            <div class="profile-shell">
                <aside class="profile-sidebar-card">
                    <div class="profile-hero-cover">
                        <span class="profile-cover-badge">${this.roleLabel(role)}</span>
                    </div>

                    <div class="profile-identity">
                        <div class="profile-avatar-wrap">
                            <div class="profile-avatar-circle" id="profileAvatarPreview">
                                ${avatar ? `<img src="${avatar}" alt="Foto Profil">` : initial}
                            </div>
                            <button type="button" class="profile-avatar-btn" id="btnPickAvatar" title="Ubah foto profil">
                                <i data-lucide="camera"></i>
                            </button>
                            <input type="file" id="avatarInput" accept="image/*" hidden>
                        </div>
                        <h3 id="profileDisplayName">${name}</h3>
                        <p id="profileDisplayBio">${bio}</p>
                    </div>

                    <div class="profile-stats-strip">
                        <div class="profile-stat-box">
                            <strong id="statMyCount">0</strong>
                            <span>Kiriman</span>
                        </div>
                        <div class="profile-stat-box">
                            <strong id="statSavedCount">${savedIds.length}</strong>
                            <span>Tersimpan</span>
                        </div>
                        <div class="profile-stat-box">
                            <strong>${completedCourses}/${totalCourses}</strong>
                            <span>Kelas</span>
                        </div>
                    </div>

                    <div class="profile-meta-list">
                        <div class="profile-meta-item">
                            <i data-lucide="mail"></i>
                            <span>${email || "-"}</span>
                        </div>
                        <div class="profile-meta-item">
                            <i data-lucide="phone"></i>
                            <span id="metaPhone">${phone || "Nomor telepon belum diisi"}</span>
                        </div>
                        <div class="profile-meta-item">
                            <i data-lucide="map-pin"></i>
                            <span id="metaRegion">${region || "Asal daerah belum diisi"}</span>
                        </div>
                        <div class="profile-meta-item">
                            <i data-lucide="sparkles"></i>
                            <span id="metaInterest">${interest || "Minat budaya belum dipilih"}</span>
                        </div>
                    </div>
                </aside>

                <div class="profile-main-col">
                    <section class="card">
                        <div class="card-head">
                            <h3>Informasi profil</h3>
                            <span class="tag">Akun Saya</span>
                        </div>
                        <form id="profileForm" class="form-grid">
                            <div class="field">
                                <label>Nama lengkap</label>
                                <input id="pName" value="${name}" required>
                            </div>
                            <div class="field">
                                <label>Email</label>
                                <input id="pEmail" type="email" value="${email === "-" ? "" : email}" required>
                            </div>
                            <div class="field">
                                <label>Nomor telepon</label>
                                <input id="pPhone" value="${phone}" placeholder="08xxxxxxxxxx">
                            </div>
                            <div class="field">
                                <label>Asal daerah</label>
                                <input id="pRegion" value="${region}" placeholder="Kota / Provinsi">
                            </div>
                            <div class="field">
                                <label>Minat budaya</label>
                                <select id="pInterest">
                                    <option value="">Pilih minat</option>
                                    ${minatList
                                        .map((m) => `<option value="${m}" ${interest === m ? "selected" : ""}>${m}</option>`)
                                        .join("")}
                                </select>
                            </div>
                            <div class="field">
                                <label>Bio singkat</label>
                                <input id="pBio" value="${bio}" placeholder="Ceritakan peran budaya Anda">
                            </div>
                            <div class="field full" style="display:flex;justify-content:flex-end">
                                <button class="btn btn-primary" type="submit">
                                    Simpan perubahan <i data-lucide="save"></i>
                                </button>
                            </div>
                        </form>
                    </section>

                    <section class="card">
                        <div class="card-head">
                            <h3>Keamanan Akun &amp; Kata Sandi</h3>
                            <span class="tag">Kata Sandi</span>
                        </div>
                        <form id="passwordForm" class="form-grid">
                            <div class="field full">
                                <label>Kata sandi saat ini</label>
                                <div style="position:relative;display:flex;align-items:center;">
                                    <input id="pOldPass" type="password" placeholder="Masukkan kata sandi saat ini" required style="width:100%;padding-right:42px;">
                                    <button type="button" class="profile-toggle-pass" data-ptoggle="pOldPass" aria-label="Lihat kata sandi"
                                        style="position:absolute;right:10px;background:none;border:none;color:inherit;cursor:pointer;display:grid;place-items:center;opacity:0.8;">
                                        <i data-lucide="eye"></i>
                                    </button>
                                </div>
                            </div>
                            <div class="field">
                                <label>Kata sandi baru</label>
                                <div style="position:relative;display:flex;align-items:center;">
                                    <input id="pNewPass" type="password" minlength="6" placeholder="Minimal 6 karakter" required style="width:100%;padding-right:42px;">
                                    <button type="button" class="profile-toggle-pass" data-ptoggle="pNewPass" aria-label="Lihat kata sandi baru"
                                        style="position:absolute;right:10px;background:none;border:none;color:inherit;cursor:pointer;display:grid;place-items:center;opacity:0.8;">
                                        <i data-lucide="eye"></i>
                                    </button>
                                </div>
                            </div>
                            <div class="field">
                                <label>Konfirmasi kata sandi baru</label>
                                <div style="position:relative;display:flex;align-items:center;">
                                    <input id="pConfirmPass" type="password" minlength="6" placeholder="Ulangi kata sandi baru" required style="width:100%;padding-right:42px;">
                                    <button type="button" class="profile-toggle-pass" data-ptoggle="pConfirmPass" aria-label="Lihat konfirmasi kata sandi"
                                        style="position:absolute;right:10px;background:none;border:none;color:inherit;cursor:pointer;display:grid;place-items:center;opacity:0.8;">
                                        <i data-lucide="eye"></i>
                                    </button>
                                </div>
                            </div>
                            <div class="field full" style="display:flex;justify-content:flex-end;">
                                <button class="btn btn-primary" type="submit">
                                    Perbarui kata sandi <i data-lucide="key-round"></i>
                                </button>
                            </div>
                        </form>
                    </section>

                    <section class="card">
                        <div class="profile-tabs">
                            <button type="button" class="profile-tab-btn active" data-ptab="history">
                                Riwayat Kiriman (<span id="tabHistoryCount">0</span>)
                            </button>
                            <button type="button" class="profile-tab-btn" data-ptab="saved">
                                Warisan Tersimpan (${savedIds.length})
                            </button>
                        </div>

                        <div id="panelHistory">
                            <div id="myContribList" class="muted">Memuat riwayat kiriman...</div>
                        </div>

                        <div id="panelSaved" class="hidden">
                            <div id="savedList"></div>
                        </div>
                    </section>
                </div>
            </div>
        `;
    },

    mount() {
        const userId = this.getStore("nl_user_id");
        const avatarKey = userId ? `nl_avatar_${userId}` : "nl_avatar";
        syncNavbarAvatar();

        // Upload Foto Profil (resize 240x240)
        const pickBtn = $("#btnPickAvatar");
        const fileInput = $("#avatarInput");
        if (pickBtn && fileInput) {
            pickBtn.onclick = () => fileInput.click();
            fileInput.onchange = (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (ev) => {
                    const img = new Image();
                    img.onload = () => {
                        const canvas = document.createElement("canvas");
                        canvas.width = 240;
                        canvas.height = 240;
                        const ctx = canvas.getContext("2d");
                        const size = Math.min(img.width, img.height);
                        const sx = (img.width - size) / 2;
                        const sy = (img.height - size) / 2;
                        ctx.drawImage(img, sx, sy, size, size, 0, 0, 240, 240);
                        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
                        localStorage.setItem(avatarKey, dataUrl);

                        const preview = $("#profileAvatarPreview");
                        if (preview) preview.innerHTML = `<img src="${dataUrl}" alt="Foto Profil">`;
                        syncNavbarAvatar();
                        toast("Foto profil berhasil diperbarui.");
                    };
                    img.src = ev.target.result;
                };
                reader.readAsDataURL(file);
            };
        }

        // Sinkron nomor telepon dari database jika belum ada di browser
        if (userId && !this.getStore("nl_phone")) {
            fetch("api/users.php")
                .then((r) => r.json())
                .then((raw) => {
                    const me = this.toRows(raw).find((u) => String(u.id) === String(userId));
                    if (me && me.no_telp) {
                        this.setStore("nl_phone", me.no_telp);
                        if ($("#pPhone")) $("#pPhone").value = me.no_telp;
                        if ($("#metaPhone")) $("#metaPhone").textContent = me.no_telp;
                    }
                })
                .catch(() => {});
        }

        // Simpan Form Profil ke Database & Browser
        const form = $("#profileForm");
        if (form) {
            form.onsubmit = async (e) => {
                e.preventDefault();
                const name = $("#pName").value.trim();
                const email = $("#pEmail").value.trim();
                const phone = $("#pPhone").value.trim();
                const region = $("#pRegion").value.trim();
                const interest = $("#pInterest").value;
                const bio = $("#pBio").value.trim() || "Penjaga & penggerak budaya Nusantara di SvaraNusa";

                if (userId) {
                    try {
                        const res = await fetch("api/users.php", {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ id: userId, username: name, email, no_telp: phone }),
                        });
                        const out = await res.json();
                        if (!res.ok || out.ok === false) {
                            toast(out.message || "Gagal menyimpan ke database.");
                            return;
                        }
                    } catch {
                        toast("Gagal terhubung ke server.");
                        return;
                    }
                }

                this.setStore("nl_name", name);
                this.setStore("nl_email", email);
                this.setStore("nl_phone", phone);
                this.setStore("nl_region", region);
                this.setStore("nl_interest", interest);
                this.setStore("nl_bio", bio);

                if ($("#profileDisplayName")) $("#profileDisplayName").textContent = name;
                if ($("#profileDisplayBio")) $("#profileDisplayBio").textContent = bio;
                if ($("#metaPhone")) $("#metaPhone").textContent = phone || "Nomor telepon belum diisi";
                if ($("#metaRegion")) $("#metaRegion").textContent = region || "Asal daerah belum diisi";
                if ($("#metaInterest")) $("#metaInterest").textContent = interest || "Minat budaya belum dipilih";
                syncNavbarAvatar();
                toast("Profil berhasil disimpan.");
            };
        }

        // Toggle Lihat Kata Sandi di Profil
        $$("[data-ptoggle]").forEach((btn) => {
            btn.onclick = () => {
                const inp = document.getElementById(btn.dataset.ptoggle);
                if (!inp) return;
                inp.type = inp.type === "password" ? "text" : "password";
                btn.innerHTML = inp.type === "password" ? '<i data-lucide="eye"></i>' : '<i data-lucide="eye-off"></i>';
                if (typeof icons === "function") icons();
            };
        });

        // Ganti Kata Sandi di Profil
        const passForm = $("#passwordForm");
        if (passForm) {
            passForm.onsubmit = async (e) => {
                e.preventDefault();
                if (!userId) {
                    toast("Fitur ganti kata sandi tersedia untuk akun yang terdaftar di database.");
                    return;
                }
                const current_password = $("#pOldPass").value;
                const new_password = $("#pNewPass").value;
                const confirm_password = $("#pConfirmPass").value;

                if (new_password.length < 6) {
                    toast("Kata sandi baru minimal 6 karakter.");
                    return;
                }
                if (new_password !== confirm_password) {
                    toast("Konfirmasi kata sandi baru tidak cocok.");
                    return;
                }

                try {
                    const res = await fetch("api/users.php", {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            id: userId,
                            action: "change_password",
                            current_password,
                            new_password,
                        }),
                    });
                    const out = await res.json();
                    toast(out.message || "Kata sandi berhasil diperbarui.");
                    if (res.ok && out.ok) passForm.reset();
                } catch {
                    toast("Gagal terhubung ke server.");
                }
            };
        }

        // Switch Tab Aktivitas
        $$("[data-ptab]").forEach((btn) => {
            btn.onclick = () => {
                $$("[data-ptab]").forEach((b) => b.classList.remove("active"));
                btn.classList.add("active");
                const isHistory = btn.dataset.ptab === "history";
                $("#panelHistory")?.classList.toggle("hidden", !isHistory);
                $("#panelSaved")?.classList.toggle("hidden", isHistory);
            };
        });

        this.loadSavedCultures();
        this.loadMyHistory(userId);
        if (typeof icons === "function") icons();
    },

    loadSavedCultures() {
        const wrap = $("#savedList");
        if (!wrap) return;
        const rawSaved = JSON.parse(localStorage.getItem("nl_saved") || "[]");
        const list =
            typeof data !== "undefined"
                ? data.filter((c) => rawSaved.includes(c.name) || rawSaved.includes(c.id))
                : [];

        if (typeof data !== "undefined" && data.length) {
            const validNames = list.map((c) => c.name);
            if (validNames.length !== rawSaved.length) {
                localStorage.setItem("nl_saved", JSON.stringify(validNames));
            }
            if ($("#statSavedCount")) $("#statSavedCount").textContent = list.length;
            const tabBtn = $('[data-ptab="saved"]');
            if (tabBtn) tabBtn.textContent = `Warisan Tersimpan (${list.length})`;
        }

        wrap.innerHTML = list.length
            ? list
                  .map(
                      (c) => `
                    <div class="profile-activity-item">
                        <div>
                            <strong class="profile-saved-title" style="font-size:15px;font-weight:600;display:block;">${c.name}</strong>
                            <div class="profile-saved-meta" style="font-size:13.5px;line-height:1.45;opacity:0.88;margin-top:4px;">${c.place || ""} · ${c.category || ""}</div>
                        </div>
                        <button type="button" class="btn btn-light" style="padding:7px 14px;flex-shrink:0;" onclick="openCulture && openCulture('${String(c.name).replace(/'/g, "\\'")}')">Lihat</button>
                    </div>`,
                  )
                  .join("")
            : `<p class="muted" style="margin:0;font-size:14px;">Belum ada warisan yang disimpan.</p>`;
    },

    async loadMyHistory(userId) {
        const wrap = $("#myContribList");
        if (!wrap) return;

        try {
            const [cRes, aRes, sRes] = await Promise.all([
                fetch("api/contribute.php").then((r) => r.json()).catch(() => []),
                fetch("api/agenda.php").then((r) => r.json()).catch(() => []),
                fetch("api/sanggar.php").then((r) => r.json()).catch(() => []),
            ]);

            const matchUser = (r) => !userId || String(r.user_id) === String(userId);

            const items = [
                ...this.toRows(cRes).filter(matchUser).map((r) => ({
                    title: r.nama_warisan || "-",
                    meta: `Kontribusi · ${r.daerah || "-"} · ${r.kategori || "-"}`,
                    status: r.status_verifikasi || "Menunggu",
                })),
                ...this.toRows(aRes).filter(matchUser).map((r) => ({
                    title: r.nama_acara || "-",
                    meta: `Agenda Budaya · ${r.tanggal || "-"} · ${r.lokasi || "-"}`,
                    status: r.status_verifikasi || "Menunggu",
                })),
                ...this.toRows(sRes).filter(matchUser).map((r) => ({
                    title: r.nama_sanggar || "-",
                    meta: `Sanggar / Komunitas · ${r.lokasi || "-"} · ${r.jenis || "-"}`,
                    status: r.status_verifikasi || "Menunggu",
                })),
            ];

            if ($("#statMyCount")) $("#statMyCount").textContent = items.length;
            if ($("#tabHistoryCount")) $("#tabHistoryCount").textContent = items.length;

            wrap.innerHTML = items.length
                ? items
                      .map((it) => {
                          const cls = it.status === "Disetujui" ? "" : it.status === "Ditolak" ? "rejected" : "pending";
                          return `
                            <div class="profile-activity-item">
                                <div>
                                    <strong style="font-size:15px;font-weight:600;display:block;">${it.title}</strong>
                                    <div style="font-size:13.5px;line-height:1.45;opacity:0.88;margin-top:4px;">${it.meta}</div>
                                </div>
                                <span class="status ${cls}">${it.status}</span>
                            </div>`;
                      })
                      .join("")
                : `<p class="muted" style="margin:0;font-size:14px;">Belum ada riwayat kiriman.</p>`;
        } catch {
            wrap.innerHTML = `<p class="muted" style="margin:0;font-size:14px;">Gagal memuat riwayat kiriman.</p>`;
        }
    },
};