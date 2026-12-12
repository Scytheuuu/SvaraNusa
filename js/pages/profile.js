// ==============================================================
// HALAMAN [PROFIL] (state.page = "profile")
// Dropdown Akun: Profil Pengguna
// Isi: kartu hero + upload avatar, ringkasan aktivitas, form edit profil,
//      riwayat kiriman dari database MySQL, dan warisan tersimpan
// ==============================================================

Pages.profile = {
    title: "Profil Pengguna",

    getStorageKey() {
        const uid = localStorage.getItem("nl_user_id") || state.name || "guest";
        return "nl_profile_" + uid;
    },

    getProfileData() {
        const saved = JSON.parse(localStorage.getItem(this.getStorageKey()) || "{}");
        return {
            name: saved.name || state.name || "Pengguna",
            email: saved.email || localStorage.getItem("nl_email") || "",
            phone: saved.phone || localStorage.getItem("nl_phone") || "",
            region: saved.region || "",
            interest: saved.interest || "",
            bio: saved.bio || "",
            avatar: saved.avatar || "",
        };
    },

    render() {
        const p = this.getProfileData();
        const role = localStorage.getItem("nl_role") || "user";
        const roleLabel =
            role === "pemilik" ? "Pemilik" : role === "admin" ? "Admin Kurator" : "Anggota Komunitas";
        const savedCultures = JSON.parse(localStorage.getItem("nl_saved") || "[]");

        const completedCourses = courseData.filter((c) => {
            const done = JSON.parse(localStorage.getItem("nl_course_" + c.id) || "[]");
            return done.length >= c.modules.length;
        }).length;

        const avatarHtml = p.avatar
            ? `<img src="${p.avatar}" alt="Foto Profil">`
            : (p.name[0] || "S").toUpperCase();

        return `
            ${head("Profil Pengguna", "Kelola informasi akun, foto profil, dan riwayat kontribusi Anda.")}

            <section class="card profile-hero-card">
                <div class="profile-cover"></div>
                <div class="profile-hero-body">
                    <div class="profile-identity">
                        <div class="profile-avatar-wrap">
                            <div class="profile-avatar-lg" id="profileAvatarPreview">${avatarHtml}</div>
                            <button type="button" class="profile-avatar-btn" id="triggerAvatarUpload" title="Ganti foto profil">
                                <i data-lucide="camera"></i>
                            </button>
                            <input type="file" id="profileAvatarInput" accept="image/*" class="hidden">
                        </div>
                        <div class="profile-identity-meta">
                            <h2 id="profileDisplayName">${p.name}</h2>
                            <p id="profileDisplayBio">${p.bio || "Penjaga & penggerak budaya Nusantara di SvaraNusa"}</p>
                            <div class="profile-badges">
                                <span class="tag">${roleLabel}</span>
                                ${p.region ? `<span class="tag">${p.region}</span>` : ""}
                                ${p.interest ? `<span class="tag">Minat: ${p.interest}</span>` : ""}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section class="profile-stats-row">
                <div class="profile-stat-card">
                    <div class="profile-stat-icon"><i data-lucide="send"></i></div>
                    <div>
                        <strong id="statUserSubmissions">-</strong>
                        <small>Kiriman saya</small>
                    </div>
                </div>
                <div class="profile-stat-card">
                    <div class="profile-stat-icon"><i data-lucide="bookmark"></i></div>
                    <div>
                        <strong>${savedCultures.length}</strong>
                        <small>Warisan tersimpan</small>
                    </div>
                </div>
                <div class="profile-stat-card">
                    <div class="profile-stat-icon"><i data-lucide="award"></i></div>
                    <div>
                        <strong>${completedCourses}/${courseData.length}</strong>
                        <small>Kelas diselesaikan</small>
                    </div>
                </div>
            </section>

            <div class="profile-grid">
                <section class="card">
                    <div class="card-head">
                        <h3>Informasi profil</h3>
                    </div>
                    <form id="profileForm" class="form-grid">
                        <div class="field">
                            <label>Nama lengkap</label>
                            <input id="profileName" value="${p.name}" required>
                        </div>
                        <div class="field">
                            <label>Email</label>
                            <input id="profileEmail" type="email" value="${p.email}" placeholder="Email belum diatur">
                        </div>
                        <div class="field">
                            <label>Nomor telepon</label>
                            <input id="profilePhone" type="tel" value="${p.phone}" placeholder="08xxxxxxxxxx">
                        </div>
                        <div class="field">
                            <label>Asal daerah</label>
                            <input id="profileRegion" value="${p.region}" placeholder="Kota / Provinsi">
                        </div>
                        <div class="field full">
                            <label>Minat budaya</label>
                            <select id="profileInterest">
                                <option value="">Pilih minat</option>
                                ${["Tari", "Musik", "Kerajinan", "Pertunjukan", "Kuliner", "Arsitektur", "Upacara Adat", "Bahasa & Aksara"]
                                    .map((opt) => `<option value="${opt}" ${p.interest === opt ? "selected" : ""}>${opt}</option>`)
                                    .join("")}
                            </select>
                        </div>
                        <div class="field full">
                            <label>Bio singkat</label>
                            <textarea id="profileBio" rows="3" placeholder="Ceritakan minat atau peran Anda dalam pelestarian budaya...">${p.bio}</textarea>
                        </div>
                        <div class="field full">
                            <button type="submit" class="btn btn-primary">Simpan perubahan</button>
                        </div>
                    </form>
                </section>

                <div class="profile-side-stack">
                    <section class="card">
                        <div class="card-head">
                            <h3>Riwayat kiriman saya</h3>
                        </div>
                        <div id="mySubmissionsList" class="profile-history-list">
                            <p class="muted">Memuat riwayat kiriman...</p>
                        </div>
                    </section>

                    <section class="card">
                        <div class="card-head">
                            <h3>Warisan tersimpan</h3>
                        </div>
                        <div id="mySavedList" class="profile-saved-list">
                            ${
                                savedCultures.length
                                    ? savedCultures
                                          .map(
                                              (name) => `
                                        <div class="profile-saved-item">
                                            <div>
                                                <strong>${name}</strong>
                                                <small>Koleksi favorit Anda</small>
                                            </div>
                                            <button type="button" class="btn btn-light" data-open-saved="${name}">Lihat</button>
                                        </div>`,
                                          )
                                          .join("")
                                    : `<p class="muted">Belum ada warisan yang disimpan.</p>`
                            }
                        </div>
                    </section>
                </div>
            </div>
        `;
    },

    mount() {
        const triggerBtn = $("#triggerAvatarUpload");
        const fileInput = $("#profileAvatarInput");

        if (triggerBtn && fileInput) {
            triggerBtn.onclick = () => fileInput.click();
            fileInput.onchange = (e) => {
                const file = e.target.files[0];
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
                        const compressed = canvas.toDataURL("image/jpeg", 0.82);

                        const current = this.getProfileData();
                        current.avatar = compressed;
                        localStorage.setItem(this.getStorageKey(), JSON.stringify(current));

                        $("#profileAvatarPreview").innerHTML = `<img src="${compressed}" alt="Foto Profil">`;
                        if (typeof applyTopAvatar === "function") applyTopAvatar();
                        toast("Foto profil berhasil diperbarui.");
                    };
                    img.src = ev.target.result;
                };
                reader.readAsDataURL(file);
            };
        }

        const pf = $("#profileForm");
        if (pf) {
            pf.onsubmit = (e) => {
                e.preventDefault();
                const current = this.getProfileData();
                const updated = {
                    ...current,
                    name: $("#profileName").value.trim() || state.name,
                    email: $("#profileEmail").value.trim(),
                    phone: $("#profilePhone").value.trim(),
                    region: $("#profileRegion").value.trim(),
                    interest: $("#profileInterest").value,
                    bio: $("#profileBio").value.trim(),
                };

                state.name = updated.name;
                localStorage.setItem("nl_name", updated.name);
                if (updated.email) localStorage.setItem("nl_email", updated.email);
                if (updated.phone) localStorage.setItem("nl_phone", updated.phone);
                localStorage.setItem(this.getStorageKey(), JSON.stringify(updated));

                $("#miniName").textContent = updated.name;
                if (typeof applyTopAvatar === "function") {
                    applyTopAvatar();
                } else {
                    $("#miniAvatar").textContent = updated.name[0].toUpperCase();
                    $("#topAvatar").textContent = updated.name[0].toUpperCase();
                }

                toast("Profil berhasil disimpan.");
                render();
            };
        }

        $$("[data-open-saved]").forEach((btn) => {
            btn.onclick = () => {
                state.page = "catalog";
                render();
                setTimeout(() => openCulture(btn.dataset.openSaved), 40);
            };
        });

        this.loadMySubmissions();
    },

    async loadMySubmissions() {
        const box = $("#mySubmissionsList");
        const statEl = $("#statUserSubmissions");
        if (!box) return;

        const uid = String(localStorage.getItem("nl_user_id") || "");
        if (!uid) {
            if (statEl) statEl.textContent = "0";
            box.innerHTML = `<p class="muted">Masuk dengan akun terdaftar untuk melihat riwayat kiriman.</p>`;
            return;
        }

        try {
            const [resKontribusi, resAgenda, resSanggar] = await Promise.all([
                fetch("api/contribute.php").then((r) => r.json()).catch(() => []),
                fetch("api/agenda.php").then((r) => r.json()).catch(() => []),
                fetch("api/sanggar.php").then((r) => r.json()).catch(() => []),
            ]);

            const mine = [];
            if (Array.isArray(resKontribusi)) {
                resKontribusi
                    .filter((x) => String(x.user_id) === uid)
                    .forEach((x) =>
                        mine.push({
                            jenis: "Kontribusi Warisan",
                            judul: x.nama_warisan,
                            info: `${x.daerah} · ${x.kategori}`,
                            status: x.status_verifikasi || "Menunggu Verifikasi",
                        }),
                    );
            }
            if (Array.isArray(resAgenda)) {
                resAgenda
                    .filter((x) => String(x.user_id) === uid)
                    .forEach((x) =>
                        mine.push({
                            jenis: "Agenda Budaya",
                            judul: x.nama_acara,
                            info: `${x.tanggal} · ${x.lokasi}`,
                            status: x.status_verifikasi || "Menunggu Verifikasi",
                        }),
                    );
            }
            if (Array.isArray(resSanggar)) {
                resSanggar
                    .filter((x) => String(x.user_id) === uid)
                    .forEach((x) =>
                        mine.push({
                            jenis: "Sanggar / Komunitas",
                            judul: x.nama_sanggar,
                            info: `${x.lokasi} · ${x.jenis}`,
                            status: x.status_verifikasi || "Menunggu Verifikasi",
                        }),
                    );
            }

            if (statEl) statEl.textContent = String(mine.length);

            if (!mine.length) {
                box.innerHTML = `<p class="muted">Anda belum pernah mengirimkan warisan, agenda, atau sanggar.</p>`;
                return;
            }

            box.innerHTML = mine
                .map((m) => {
                    const cls =
                        m.status === "Disetujui" ? "ok" : m.status === "Ditolak" ? "no" : "wait";
                    return `
                        <div class="profile-history-item">
                            <div>
                                <strong>${m.judul}</strong>
                                <small>${m.jenis} · ${m.info}</small>
                            </div>
                            <span class="status-pill ${cls}">${m.status}</span>
                        </div>
                    `;
                })
                .join("");
        } catch (err) {
            if (statEl) statEl.textContent = "0";
            box.innerHTML = `<p class="muted">Gagal memuat riwayat kiriman dari server.</p>`;
        }
    },
};