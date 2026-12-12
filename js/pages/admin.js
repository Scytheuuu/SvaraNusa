// ==============================================================
// HALAMAN [ADMIN & PEMILIK]  (state.page = "admin")
// - Admin: Verifikasi Kontribusi, Agenda, & Sanggar
// - Pemilik: Semua verifikasi di atas + Kelola Pengguna & Role
// Terhubung ke PHP + MySQL (api/contribute.php, api/agenda.php, api/sanggar.php, api/users.php)
// ==============================================================

Pages.admin = {
    title: "Verifikasi & Kelola",
    render() {
        const role = localStorage.getItem("nl_role") || sessionStorage.getItem("nl_role") || "user";
        if (role !== "admin" && role !== "pemilik") {
            return `${head("Akses Terbatas", "Halaman ini hanya dapat diakses oleh Admin atau Pemilik.")}
            <div class="notice">Anda masuk sebagai anggota komunitas. Gunakan akun Admin atau Pemilik untuk mengakses halaman ini.</div>`;
        }

        const ownerSection =
            role === "pemilik"
                ? `<section class="card" style="margin-top:18px">
                    <div class="card-head">
                        <h3>Kelola Pengguna &amp; Role</h3>
                        <span class="tag orange">Khusus Pemilik</span>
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
                            <tbody id="ownerUserRows"></tbody>
                        </table>
                    </div>
                </section>`
                : "";

        return `${head(
            role === "pemilik" ? "Panel Pemilik & Verifikasi" : "Verifikasi Kontribusi, Agenda & Sanggar",
            role === "pemilik"
                ? "Tinjau kiriman komunitas, agenda acara, pendaftaran sanggar, dan kelola hak akses pengguna."
                : "Tinjau kiriman budaya, agenda acara, dan pendaftaran sanggar sebelum dipublikasikan.",
        )}
        <section class="card">
            <div class="card-head">
                <h3>Antrean verifikasi kontribusi</h3>
                <span class="tag orange" id="pendingCount">Memuat…</span>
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
                    <tbody id="adminRows"></tbody>
                </table>
            </div>
        </section>
        <section class="card" style="margin-top:18px">
            <div class="card-head">
                <h3>Antrean verifikasi agenda &amp; acara</h3>
                <span class="tag orange" id="agendaPendingCount">Memuat…</span>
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
                    <tbody id="adminAgendaRows"></tbody>
                </table>
            </div>
        </section>
        <section class="card" style="margin-top:18px">
            <div class="card-head">
                <h3>Antrean verifikasi sanggar &amp; komunitas</h3>
                <span class="tag orange" id="sanggarPendingCount">Memuat…</span>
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
                    <tbody id="adminSanggarRows"></tbody>
                </table>
            </div>
        </section>
        ${ownerSection}`;
    },
    async mount() {
        const role = sessionStorage.getItem("nl_role") || "user";
        if (role !== "admin" && role !== "pemilik") return;

        // 1) Antrean Kontribusi Warisan
        const tbody = $("#adminRows");
        const badge = $("#pendingCount");
        const loadQueue = async () => {
            try {
                const res = await fetch("api/contribute.php");
                const result = await res.json();
                const rows = result.rows || [];
                const pending = rows.filter((r) => r.status_verifikasi === "Menunggu").length;
                badge.textContent = `${pending} menunggu`;

                tbody.innerHTML = rows.length
                    ? rows
                          .map(
                              (r) => `<tr>
                                  <td><strong>${r.nama_warisan}</strong><br><small class="muted">${r.daerah}</small></td>
                                  <td>${r.pengirim || "Anggota komunitas"}</td>
                                  <td>${r.kategori}</td>
                                  <td><span class="status ${r.status_verifikasi === "Disetujui" ? "" : r.status_verifikasi === "Ditolak" ? "rejected" : "pending"}">${r.status_verifikasi}</span></td>
                                  <td>
                                      ${
                                          r.status_verifikasi === "Menunggu"
                                              ? `<button class="text-link" data-approve="${r.id}">Setujui</button> · <button class="text-link" style="color:var(--red)" data-reject="${r.id}">Tolak</button>`
                                              : `<span class="muted">Selesai</span>`
                                      }
                                  </td>
                              </tr>`,
                          )
                          .join("")
                    : '<tr><td colspan="5" class="muted">Belum ada kontribusi masuk.</td></tr>';

                const updateStatus = async (id, status) => {
                    const resPut = await fetch("api/contribute.php", {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: Number(id), status }),
                    });
                    const out = await resPut.json();
                    toast(out.message || "Status diperbarui.");
                    if (window.loadApprovedWarisan) await window.loadApprovedWarisan();
                    loadQueue();
                };

                $$("[data-approve]").forEach((b) => (b.onclick = () => updateStatus(b.dataset.approve, "Disetujui")));
                $$("[data-reject]").forEach((b) => (b.onclick = () => updateStatus(b.dataset.reject, "Ditolak")));
            } catch {
                tbody.innerHTML = '<tr><td colspan="5" class="muted">Gagal memuat data dari server PHP.</td></tr>';
            }
        };
        loadQueue();

        // 2) Antrean Agenda & Acara
        const agTbody = $("#adminAgendaRows");
        const agBadge = $("#agendaPendingCount");
        const loadAgendaQueue = async () => {
            try {
                const res = await fetch("api/agenda.php");
                const result = await res.json();
                const rows = result.rows || [];
                const pending = rows.filter((r) => r.status_verifikasi === "Menunggu").length;
                agBadge.textContent = `${pending} menunggu`;

                agTbody.innerHTML = rows.length
                    ? rows
                          .map(
                              (r) => `<tr>
                                  <td><strong>${r.nama_acara}</strong><br><small class="muted">${r.lokasi} · ${r.tiket}</small></td>
                                  <td>${r.penanggung_jawab || r.pengaju || "Anggota komunitas"}<br><small class="muted">${r.nama_instansi || ""}</small></td>
                                  <td>${r.tanggal}</td>
                                  <td><span class="status ${r.status_verifikasi === "Disetujui" ? "" : r.status_verifikasi === "Ditolak" ? "rejected" : "pending"}">${r.status_verifikasi}</span></td>
                                  <td>
                                      ${
                                          r.status_verifikasi === "Menunggu"
                                              ? `<button class="text-link" data-ag-ok="${r.id}">Setujui</button> · <button class="text-link" style="color:var(--red)" data-ag-no="${r.id}">Tolak</button>`
                                              : `<span class="muted">Selesai</span>`
                                      }
                                  </td>
                              </tr>`,
                          )
                          .join("")
                    : '<tr><td colspan="5" class="muted">Belum ada pengajuan agenda.</td></tr>';

                const updateAg = async (id, status) => {
                    const resPut = await fetch("api/agenda.php", {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: Number(id), status }),
                    });
                    const out = await resPut.json();
                    toast(out.message || "Status agenda diperbarui.");
                    if (window.loadApprovedAgenda) await window.loadApprovedAgenda();
                    loadAgendaQueue();
                };

                $$("[data-ag-ok]").forEach((b) => (b.onclick = () => updateAg(b.dataset.agOk, "Disetujui")));
                $$("[data-ag-no]").forEach((b) => (b.onclick = () => updateAg(b.dataset.agNo, "Ditolak")));
            } catch {
                agTbody.innerHTML = '<tr><td colspan="5" class="muted">Gagal memuat antrean agenda.</td></tr>';
            }
        };
        loadAgendaQueue();

        // 3) Antrean Sanggar & Komunitas
        const sgTbody = $("#adminSanggarRows");
        const sgBadge = $("#sanggarPendingCount");
        const loadSanggarQueue = async () => {
            try {
                const res = await fetch("api/sanggar.php");
                const result = await res.json();
                const rows = result.rows || [];
                const pending = rows.filter((r) => r.status_verifikasi === "Menunggu").length;
                sgBadge.textContent = `${pending} menunggu`;

                sgTbody.innerHTML = rows.length
                    ? rows
                          .map(
                              (r) => `<tr>
                                  <td><strong>${r.nama_sanggar}</strong><br><small class="muted">${r.jenis} · ${r.fokus_budaya}</small></td>
                                  <td>${r.maestro}</td>
                                  <td>${r.lokasi}</td>
                                  <td><span class="status ${r.status_verifikasi === "Disetujui" ? "" : r.status_verifikasi === "Ditolak" ? "rejected" : "pending"}">${r.status_verifikasi}</span></td>
                                  <td>
                                      ${
                                          r.status_verifikasi === "Menunggu"
                                              ? `<button class="text-link" data-sg-ok="${r.id}">Setujui</button> · <button class="text-link" style="color:var(--red)" data-sg-no="${r.id}">Tolak</button>`
                                              : `<span class="muted">Selesai</span>`
                                      }
                                  </td>
                              </tr>`,
                          )
                          .join("")
                    : '<tr><td colspan="5" class="muted">Belum ada pendaftaran sanggar.</td></tr>';

                const updateSg = async (id, status) => {
                    const resPut = await fetch("api/sanggar.php", {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: Number(id), status }),
                    });
                    const out = await resPut.json();
                    toast(out.message || "Status sanggar diperbarui.");
                    if (window.loadApprovedSanggar) await window.loadApprovedSanggar();
                    loadSanggarQueue();
                };

                $$("[data-sg-ok]").forEach((b) => (b.onclick = () => updateSg(b.dataset.sgOk, "Disetujui")));
                $$("[data-sg-no]").forEach((b) => (b.onclick = () => updateSg(b.dataset.sgNo, "Ditolak")));
            } catch {
                sgTbody.innerHTML = '<tr><td colspan="5" class="muted">Gagal memuat antrean sanggar.</td></tr>';
            }
        };
        loadSanggarQueue();

        // 4) Kelola Pengguna (Khusus Pemilik)
        if (role === "pemilik") {
            const userTbody = $("#ownerUserRows");
            const loadUsers = async () => {
                try {
                    const res = await fetch("api/users.php");
                    const result = await res.json();
                    const users = result.rows || [];
                    userTbody.innerHTML = users
                        .map(
                            (u) => `<tr>
                                <td><strong>${u.username}</strong></td>
                                <td>${u.email}</td>
                                <td><span class="tag ${u.role !== "user" ? "orange" : ""}">${u.role}</span></td>
                                <td>
                                    <select class="role-select" data-uid="${u.id}">
                                        <option value="user" ${u.role === "user" ? "selected" : ""}>user</option>
                                        <option value="admin" ${u.role === "admin" ? "selected" : ""}>admin</option>
                                        <option value="pemilik" ${u.role === "pemilik" ? "selected" : ""}>pemilik</option>
                                    </select>
                                </td>
                            </tr>`,
                        )
                        .join("");

                    $$(".role-select").forEach((sel) => {
                        sel.onchange = async () => {
                            const resPut = await fetch("api/users.php", {
                                method: "PUT",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ id: Number(sel.dataset.uid), role: sel.value }),
                            });
                            const out = await resPut.json();
                            toast(out.message || "Role diperbarui.");
                            loadUsers();
                        };
                    });
                } catch {
                    userTbody.innerHTML = '<tr><td colspan="4" class="muted">Gagal memuat daftar pengguna.</td></tr>';
                }
            };
            loadUsers();
        }
    },
};