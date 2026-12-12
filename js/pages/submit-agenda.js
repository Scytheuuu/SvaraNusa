// ==============================================================
// HALAMAN [AJUKAN AGENDA]  (state.page = "submitAgenda")
// Dropdown Partisipasi: Ajukan Agenda
// Terhubung ke PHP + MySQL (api/agenda.php)
// ==============================================================

Pages.submitAgenda = {
    title: "Ajukan Agenda",
    render() {
        return `${head("Ajukan Agenda & Acara Budaya", "Bagikan informasi festival, lokakarya, atau pameran budaya daerah Anda.")}
        <div class="card">
            <div class="notice"><strong>Informasi:</strong> Pengajuan agenda akan ditinjau oleh admin atau pemilik sebelum ditampilkan di kalender dan daftar acara.</div>
            <form id="agendaSubmitForm" class="form-grid">
                <div class="field">
                    <label>Nama acara</label>
                    <input id="agName" required placeholder="Contoh: Festival Batik Pesisir">
                </div>
                <div class="field">
                    <label>Tanggal pelaksanaan</label>
                    <input id="agDate" type="date" required>
                </div>
                <div class="field">
                    <label>Lokasi (Kota / Daerah)</label>
                    <input id="agPlace" required placeholder="Contoh: Pekalongan">
                </div>
                <div class="field">
                    <label>Harga tiket</label>
                    <input id="agTicket" placeholder="Contoh: Gratis atau Rp25.000">
                </div>
                <div class="field">
                    <label>Penanggung jawab</label>
                    <input id="agPic" required placeholder="Nama lengkap penanggung jawab">
                </div>
                <div class="field">
                    <label>Nama instansi / komunitas</label>
                    <input id="agOrg" required placeholder="Contoh: Sanggar Batik Nusantara">
                </div>
                <div class="field full">
                    <label>Deskripsi singkat acara</label>
                    <textarea id="agDesc" required placeholder="Jelaskan kegiatan, waktu, dan info penting acara…"></textarea>
                </div>
                <div class="field full">
                    <button class="btn btn-primary">Kirim pengajuan agenda <i data-lucide="send"></i></button>
                </div>
            </form>
        </div>`;
    },
    mount() {
        const agForm = $("#agendaSubmitForm");
        if (!agForm) return;

        agForm.onsubmit = async (e) => {
            e.preventDefault();
            try {
                const res = await fetch("api/agenda.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        user_id: Number(sessionStorage.getItem("nl_user_id")) || null,
                        nama_acara: $("#agName").value.trim(),
                        tanggal: $("#agDate").value,
                        lokasi: $("#agPlace").value.trim(),
                        tiket: $("#agTicket").value.trim() || "Gratis",
                        penanggung_jawab: $("#agPic").value.trim(),
                        nama_instansi: $("#agOrg").value.trim(),
                        deskripsi: $("#agDesc").value.trim(),
                    }),
                });
                const out = await res.json();
                toast(out.message || "Pengajuan terkirim.");
                if (out.ok) agForm.reset();
            } catch {
                toast("Gagal terhubung ke server PHP.");
            }
        };
    },
};