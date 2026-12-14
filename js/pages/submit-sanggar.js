// ==============================================================
// HALAMAN [DAFTAR SANGGAR]  (state.page = "submitSanggar")
// Dropdown Partisipasi: Daftarkan Sanggar
// Terhubung ke PHP + MySQL (api/sanggar.php)
// ==============================================================

Pages.submitSanggar = {
    title: "Daftarkan Sanggar",
    render() {
        return `${head("Daftarkan Sanggar & Komunitas", "Daftarkan komunitas budaya, sanggar seni, atau kelompok pengrajin ekonomi kreatif Anda.")}
        <div class="card">
            <div class="notice"><strong>Informasi:</strong> Pendaftaran sanggar akan ditinjau oleh admin atau pemilik sebelum tampil di halaman Sanggar & Maestro.</div>
            <form id="sanggarSubmitForm" class="form-grid">
                <div class="field">
                    <label>Nama sanggar / komunitas</label>
                    <input id="sgName" required placeholder="Contoh: Sanggar Tari Kencana">
                </div>
                <div class="field">
                    <label>Jenis komunitas</label>
                    <select id="sgType" required>
                        <option value="">Pilih jenis komunitas</option>
                        <option>Komunitas tari</option>
                        <option>Sanggar seni tari</option>
                        <option>Sanggar musik tradisi</option>
                        <option>Komunitas perajin</option>
                        <option>Komunitas teater &amp; pertunjukan</option>
                        <option>Komunitas kuliner &amp; budaya</option>
                    </select>
                </div>
                <div class="field">
                    <label>Lokasi (Kota / Provinsi)</label>
                    <input id="sgLocation" required placeholder="Contoh: Bandung, Jawa Barat">
                </div>
                <div class="field">
                    <label>Nomor telepon / WhatsApp</label>
                    <input id="sgContact" type="tel" required placeholder="Contoh: 081234567890">
                </div>
                <div class="field full">
                    <label>Alamat lengkap sanggar (untuk belajar offline)</label>
                    <input id="sgAddress" required placeholder="Contoh: Jl. Braga No. 45, Kec. Sumur Bandung, Kota Bandung">
                </div>
                <div class="field">
                    <label>Fokus seni / budaya</label>
                    <input id="sgFocus" required placeholder="Contoh: Tari Jaipong / Batik Tulis">
                </div>
                <div class="field">
                    <label>Nama pengajar / maestro</label>
                    <input id="sgMaestro" required placeholder="Contoh: Ki Darmawan / Ibu Sari">
                </div>
                <div class="field full">
                    <label>Kegiatan utama &amp; jadwal latihan</label>
                    <input id="sgActivity" required placeholder="Contoh: Latihan rutin &amp; lokakarya akhir pekan (Sabtu 09.00 WIB)">
                </div>
                <div class="field full">
                    <label>Tentang komunitas</label>
                    <textarea id="sgAbout" required placeholder="Ceritakan profil singkat, sejarah, dan misi komunitas Anda…"></textarea>
                </div>
                <div class="field full">
                    <label>Program &amp; kegiatan (pisahkan tiap poin dengan baris baru)</label>
                    <textarea id="sgPrograms" required placeholder="Contoh:&#10;Pengenalan teknik dasar&#10;Latihan rutin mingguan&#10;Pementasan kolaborasi"></textarea>
                </div>
                <div class="field full">
                    <button class="btn btn-primary">Kirim pendaftaran komunitas <i data-lucide="send"></i></button>
                </div>
            </form>
        </div>`;
    },
    mount() {
        const form = $("#sanggarSubmitForm");
        if (!form) return;

        form.onsubmit = async (e) => {
            e.preventDefault();
            try {
                const userId =
                    Number(localStorage.getItem("nl_user_id") || sessionStorage.getItem("nl_user_id")) || null;
                const res = await fetch("api/sanggar.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        user_id: userId,
                        nama_sanggar: $("#sgName").value.trim(),
                        jenis: $("#sgType").value,
                        lokasi: $("#sgLocation").value.trim(),
                        alamat: $("#sgAddress").value.trim(),
                        kontak: $("#sgContact").value.trim(),
                        fokus_budaya: $("#sgFocus").value.trim(),
                        maestro: $("#sgMaestro").value.trim(),
                        kegiatan: $("#sgActivity").value.trim(),
                        tentang: $("#sgAbout").value.trim(),
                        program: $("#sgPrograms").value.trim(),
                    }),
                });
                const out = await res.json();
                toast(out.message || "Pendaftaran terkirim.");
                if (out.ok) form.reset();
            } catch {
                toast("Gagal terhubung ke server PHP.");
            }
        };
    },
};