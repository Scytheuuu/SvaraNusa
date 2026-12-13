// ==============================================================
// HALAMAN [ADMIN] (state.page = "admin")
// Dropdown Akun: Verifikasi Admin (khusus role admin & pemilik)
// Isi: verifikasi & hapus kontribusi, agenda, sanggar, kelas belajar, & role user
// ==============================================================

Pages.admin = {
    title: "Verifikasi Admin",

    getRole() {
        return localStorage.getItem("nl_role") || sessionStorage.getItem("nl_role") || "user";
    },

    toRows(raw) {
        if (Array.isArray(raw)) return raw;
        if (raw && Array.isArray(raw.rows)) return raw.rows;
        if (raw && Array.isArray(raw.users)) return raw.users;
        if (raw && Array.isArray(raw.data)) return raw.data;
        return [];
    },

    isPending(status) {
        const s = (status || "").trim().toLowerCase();
        return !s || s.includes("menunggu");
    },

    statusBadge(status) {
        const s = status || "Menunggu Verifikasi";
        const cls = s === "Disetujui" ? "" : s === "Ditolak" ? "rejected" : "pending";
        return `<span class="status ${cls}">${s}</span>`;
    },

    actionCell(status, okAttr, noAttr, delAttr, id) {
        const delBtn = `<button type="button" class="text-link" style="color:var(--red)" ${delAttr}="${id}">Hapus</button>`;
        if (!this.isPending(status)) {
            return `<span class="muted">Terverifikasi</span> · ${delBtn}`;
        }
        return `
            <button type="button" class="text-link" ${okAttr}="${id}">Setujui</button> ·
            <button type="button" class="text-link" style="color:var(--red)" ${noAttr}="${id}">Tolak</button> ·
            ${delBtn}
        `;
    },

    render() {
        const role = this.getRole();
        if (role !== "admin" && role !== "pemilik") {
            return `
                ${head("Akses Terbatas", "Halaman ini hanya dapat diakses oleh Admin atau Pemilik.")}
                <div class="notice">
                    Anda masuk sebagai anggota komunitas. Gunakan akun Admin atau Pemilik untuk mengakses halaman ini.
                </div>
            `;
        }

        return `
            ${head("Verifikasi Admin", "Tinjau, kelola, atau hapus kiriman kontribusi warisan, agenda, sanggar, dan kelas belajar.")}

            <section class="card">
                <div class="card-head">
                    <h3>Antrean verifikasi kontribusi</h3>
                    <span class="tag orange" id="badgeContribCount">Memuat...</span>
                </div>
                <div class="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Kontribusi</th>
                                <th>Pengirim</th>
                                <th>Kategori</th>
                                <th>Status</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody id="adminContribRows">
                            <tr><td colspan="5" class="muted">Memuat data kontribusi...</td></tr>
                        </tbody>
                    </table>
                </div>
            </section>

            <section class="card" style="margin-top:18px">
                <div class="card-head">
                    <h3>Antrean verifikasi agenda &amp; acara</h3>
                    <span class="tag orange" id="badgeAgendaCount">Memuat...</span>
                </div>
                <div class="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Acara</th>
                                <th>Penanggung Jawab / Instansi</th>
                                <th>Tanggal</th>
                                <th>Status</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody id="adminAgendaRows">
                            <tr><td colspan="5" class="muted">Memuat data agenda...</td></tr>
                        </tbody>
                    </table>
                </div>
            </section>

            <section class="card" style="margin-top:18px">
                <div class="card-head">
                    <h3>Antrean verifikasi sanggar &amp; komunitas</h3>
                    <span class="tag orange" id="badgeSanggarCount">Memuat...</span>
                </div>
                <div class="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Sanggar / Komunitas</th>
                                <th>Maestro</th>
                                <th>Lokasi</th>
                                <th>Status</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody id="adminSanggarRows">
                            <tr><td colspan="5" class="muted">Memuat data sanggar...</td></tr>
                        </tbody>
                    </table>
                </div>
            </section>

            <section class="card" style="margin-top:18px">
                <div class="card-head">
                    <h3>Kelola Kelas Pembelajaran (Belajar)</h3>
                    <span class="tag orange" id="badgeCourseCount">Memuat...</span>
                </div>
                <div class="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Judul Kelas</th>
                                <th>Kategori</th>
                                <th>Tingkat</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody id="adminCourseRows">
                            <tr><td colspan="4" class="muted">Memuat data kelas...</td></tr>
                        </tbody>
                    </table>
                </div>
            </section>

            ${
                role === "pemilik"
                    ? `
                <section class="card" style="margin-top:18px">
                    <div class="card-head">
                        <h3>Kelola Pengguna &amp; Role</h3>
                        <span class="tag">Khusus Pemilik</span>
                    </div>
                    <div class="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Username</th>
                                    <th>Email</th>
                                    <th>Role Saat Ini</th>
                                    <th>Ubah Role</th>
                                </tr>
                            </thead>
                            <tbody id="adminUserRows">
                                <tr><td colspan="4" class="muted">Memuat daftar pengguna...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </section>
            `
                    : ""
            }
        `;
    },

    mount() {
        const role = this.getRole();
        if (role !== "admin" && role !== "pemilik") return;

        this.loadContributions();
        this.loadAgendas();
        this.loadSanggars();
        this.loadCourses();
        if (role === "pemilik") this.loadUsers();
    },

    async updateStatus(endpoint, id, status) {
        try {
            const res = await fetch(endpoint, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, status_verifikasi: status }),
            });
            const out = await res.json();
            if (!res.ok || out.ok === false) {
                toast(out.message || out.error || "Gagal memperbarui status.");
                return false;
            }
            toast(`Status diubah menjadi ${status}.`);
            return true;
        } catch {
            toast("Gagal terhubung ke server.");
            return false;
        }
    },

    async deleteItem(endpoint, id, label) {
        const ok =
        typeof confirmAction === "function"
        ? await confirmAction(`Data ${label} ini akan dihapus permanen dari database.`, `Hapus ${label}?`)
        : confirm(`Yakin ingin menghapus ${label} ini?`);
        if (!ok) return false;
        try {
            const res = await fetch(endpoint, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
            });
            const out = await res.json();
            if (!res.ok || out.ok === false) {
                toast(out.message || out.error || `Gagal menghapus ${label}.`);
                return false;
            }
            toast(out.message || `${label} berhasil dihapus.`);
            return true;
        } catch {
            toast("Gagal terhubung ke server.");
            return false;
        }
    },

    async loadContributions() {
        const tbody = $("#adminContribRows");
        const badge = $("#badgeContribCount");
        if (!tbody) return;

        try {
            const res = await fetch("api/contribute.php");
            const rows = this.toRows(await res.json());
            const pending = rows.filter((r) => this.isPending(r.status_verifikasi)).length;
            if (badge) badge.textContent = `${pending} menunggu`;

            tbody.innerHTML = rows.length
                ? rows
                      .map(
                          (r) => `
                        <tr>
                            <td><strong>${r.nama_warisan || "-"}</strong><br><small class="muted">${r.daerah || "-"}</small></td>
                            <td>${r.pengirim || (r.user_id ? "User #" + r.user_id : "Anggota komunitas")}</td>
                            <td>${r.kategori || "-"}</td>
                            <td>${this.statusBadge(r.status_verifikasi)}</td>
                            <td style="white-space:nowrap">${this.actionCell(r.status_verifikasi, "data-c-ok", "data-c-no", "data-c-del", r.id)}</td>
                        </tr>`,
                      )
                      .join("")
                : `<tr><td colspan="5" class="muted">Belum ada kiriman kontribusi.</td></tr>`;

            $$("[data-c-ok]", tbody).forEach((b) => {
                b.onclick = async () => {
                    if (await this.updateStatus("api/contribute.php", b.dataset.cOk, "Disetujui")) {
                        if (typeof loadApprovedWarisan === "function") await loadApprovedWarisan();
                        this.loadContributions();
                    }
                };
            });
            $$("[data-c-no]", tbody).forEach((b) => {
                b.onclick = async () => {
                    if (await this.updateStatus("api/contribute.php", b.dataset.cNo, "Ditolak")) {
                        this.loadContributions();
                    }
                };
            });
            $$("[data-c-del]", tbody).forEach((b) => {
                b.onclick = async () => {
                    if (await this.deleteItem("api/contribute.php", b.dataset.cDel, "kontribusi")) {
                        if (typeof loadApprovedWarisan === "function") await loadApprovedWarisan();
                        this.loadContributions();
                    }
                };
            });
        } catch {
            if (badge) badge.textContent = "Error";
            tbody.innerHTML = `<tr><td colspan="5" class="muted">Gagal memuat data kontribusi.</td></tr>`;
        }
    },

    async loadAgendas() {
        const tbody = $("#adminAgendaRows");
        const badge = $("#badgeAgendaCount");
        if (!tbody) return;

        try {
            const res = await fetch("api/agenda.php");
            const rows = this.toRows(await res.json());
            const pending = rows.filter((r) => this.isPending(r.status_verifikasi)).length;
            if (badge) badge.textContent = `${pending} menunggu`;

            tbody.innerHTML = rows.length
                ? rows
                      .map(
                          (r) => `
                        <tr>
                            <td><strong>${r.nama_acara || "-"}</strong><br><small class="muted">${r.lokasi || "-"}</small></td>
                            <td>${r.penanggung_jawab || "-"}<br><small class="muted">${r.nama_instansi || ""}</small></td>
                            <td>${r.tanggal || "-"}</td>
                            <td>${this.statusBadge(r.status_verifikasi)}</td>
                            <td style="white-space:nowrap">${this.actionCell(r.status_verifikasi, "data-a-ok", "data-a-no", "data-a-del", r.id)}</td>
                        </tr>`,
                      )
                      .join("")
                : `<tr><td colspan="5" class="muted">Belum ada pengajuan agenda.</td></tr>`;

            $$("[data-a-ok]", tbody).forEach((b) => {
                b.onclick = async () => {
                    if (await this.updateStatus("api/agenda.php", b.dataset.aOk, "Disetujui")) {
                        if (typeof loadApprovedAgenda === "function") await loadApprovedAgenda();
                        this.loadAgendas();
                    }
                };
            });
            $$("[data-a-no]", tbody).forEach((b) => {
                b.onclick = async () => {
                    if (await this.updateStatus("api/agenda.php", b.dataset.aNo, "Ditolak")) {
                        this.loadAgendas();
                    }
                };
            });
            $$("[data-a-del]", tbody).forEach((b) => {
                b.onclick = async () => {
                    if (await this.deleteItem("api/agenda.php", b.dataset.aDel, "agenda")) {
                        if (typeof loadApprovedAgenda === "function") await loadApprovedAgenda();
                        this.loadAgendas();
                    }
                };
            });
        } catch {
            if (badge) badge.textContent = "Error";
            tbody.innerHTML = `<tr><td colspan="5" class="muted">Gagal memuat data agenda.</td></tr>`;
        }
    },

    async loadSanggars() {
        const tbody = $("#adminSanggarRows");
        const badge = $("#badgeSanggarCount");
        if (!tbody) return;

        try {
            const res = await fetch("api/sanggar.php");
            const rows = this.toRows(await res.json());
            const pending = rows.filter((r) => this.isPending(r.status_verifikasi)).length;
            if (badge) badge.textContent = `${pending} menunggu`;

            tbody.innerHTML = rows.length
                ? rows
                      .map(
                          (r) => `
                        <tr>
                            <td><strong>${r.nama_sanggar || "-"}</strong><br><small class="muted">${r.jenis || "Sanggar"}</small></td>
                            <td>${r.maestro || "-"}</td>
                            <td>${r.lokasi || "-"}</td>
                            <td>${this.statusBadge(r.status_verifikasi)}</td>
                            <td style="white-space:nowrap">${this.actionCell(r.status_verifikasi, "data-s-ok", "data-s-no", "data-s-del", r.id)}</td>
                        </tr>`,
                      )
                      .join("")
                : `<tr><td colspan="5" class="muted">Belum ada pendaftaran sanggar.</td></tr>`;

            $$("[data-s-ok]", tbody).forEach((b) => {
                b.onclick = async () => {
                    if (await this.updateStatus("api/sanggar.php", b.dataset.sOk, "Disetujui")) {
                        if (typeof loadApprovedSanggar === "function") await loadApprovedSanggar();
                        this.loadSanggars();
                    }
                };
            });
            $$("[data-s-no]", tbody).forEach((b) => {
                b.onclick = async () => {
                    if (await this.updateStatus("api/sanggar.php", b.dataset.sNo, "Ditolak")) {
                        this.loadSanggars();
                    }
                };
            });
            $$("[data-s-del]", tbody).forEach((b) => {
                b.onclick = async () => {
                    if (await this.deleteItem("api/sanggar.php", b.dataset.sDel, "sanggar")) {
                        if (typeof loadApprovedSanggar === "function") await loadApprovedSanggar();
                        this.loadSanggars();
                    }
                };
            });
        } catch {
            if (badge) badge.textContent = "Error";
            tbody.innerHTML = `<tr><td colspan="5" class="muted">Gagal memuat data sanggar.</td></tr>`;
        }
    },

    async loadCourses() {
        const tbody = $("#adminCourseRows");
        const badge = $("#badgeCourseCount");
        if (!tbody) return;

        try {
            const res = await fetch("api/courses.php");
            const rows = this.toRows(await res.json());
            if (badge) badge.textContent = `${rows.length} kelas`;

            tbody.innerHTML = rows.length
                ? rows
                      .map(
                          (c) => `
                        <tr>
                            <td><strong>${c.judul || "-"}</strong><br><small class="muted">${c.deskripsi || ""}</small></td>
                            <td>${c.kategori || "-"}</td>
                            <td><span class="tag">${c.level || "-"}</span></td>
                            <td style="white-space:nowrap">
                                <button type="button" class="text-link" style="color:var(--red)" data-k-del="${c.id}">Hapus</button>
                            </td>
                        </tr>`,
                      )
                      .join("")
                : `<tr><td colspan="4" class="muted">Belum ada kelas pembelajaran tambahan.</td></tr>`;

            $$("[data-k-del]", tbody).forEach((b) => {
                b.onclick = async () => {
                    if (await this.deleteItem("api/courses.php", b.dataset.kDel, "kelas pembelajaran")) {
                        if (typeof loadCustomCourses === "function") await loadCustomCourses();
                        this.loadCourses();
                    }
                };
            });
        } catch {
            if (badge) badge.textContent = "Error";
            tbody.innerHTML = `<tr><td colspan="4" class="muted">Gagal memuat data kelas.</td></tr>`;
        }
    },

    async loadUsers() {
        const tbody = $("#adminUserRows");
        if (!tbody) return;

        try {
            const res = await fetch("api/users.php");
            const rows = this.toRows(await res.json());

            tbody.innerHTML = rows.length
                ? rows
                      .map(
                          (u) => `
                        <tr>
                            <td><strong>${u.username}</strong></td>
                            <td>${u.email || "-"}</td>
                            <td><span class="tag">${!u.role || u.role === "user" ? "anggota" : u.role}</span></td>
                            <td>
                                <div style="display:flex;gap:8px;align-items:center">
                                    <select data-role-select="${u.id}" style="padding:6px 10px;border-radius:8px;border:1px solid var(--line)">
                                        <option value="user" ${!u.role || u.role === "user" ? "selected" : ""}>anggota</option>
                                        <option value="admin" ${u.role === "admin" ? "selected" : ""}>admin</option>
                                        <option value="pemilik" ${u.role === "pemilik" ? "selected" : ""}>pemilik</option>
                                    </select>
                                    <button type="button" class="btn btn-light" style="padding:6px 12px" data-save-role="${u.id}">Simpan</button>
                                </div>
                            </td>
                        </tr>`,
                      )
                      .join("")
                : `<tr><td colspan="4" class="muted">Belum ada data pengguna.</td></tr>`;

            $$("[data-save-role]", tbody).forEach((btn) => {
                btn.onclick = async () => {
                    const id = btn.dataset.saveRole;
                    const newRole = $(`[data-role-select="${id}"]`, tbody)?.value || "user";
                    try {
                        const r = await fetch("api/users.php", {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ id, role: newRole }),
                        });
                        const out = await r.json();
                        if (!r.ok || out.ok === false) {
                            toast(out.message || out.error || "Gagal mengubah role.");
                            return;
                        }
                        toast("Role pengguna berhasil diperbarui.");
                        this.loadUsers();
                    } catch {
                        toast("Gagal terhubung ke server.");
                    }
                };
            });
        } catch {
            tbody.innerHTML = `<tr><td colspan="4" class="muted">Gagal memuat daftar pengguna.</td></tr>`;
        }
    },
};