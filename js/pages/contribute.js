// ==============================================================
// HALAMAN [KONTRIBUSI]  (state.page = "contribute")
// Dropdown Partisipasi: Kirim Kontribusi
// Terhubung ke PHP + MySQL (api/contribute.php)
// ==============================================================

Pages.contribute = {
    title: "Kirim Kontribusi",
    render() {
        const daerahList = [
            "Aceh",
            "Sumatera Utara",
            "Sumatera Barat",
            "Riau",
            "Jambi",
            "Sumatera Selatan",
            "Lampung",
            "Banten",
            "DKI Jakarta",
            "Jawa Barat",
            "Jawa Tengah",
            "DI Yogyakarta",
            "Jawa Timur",
            "Bali",
            "Nusa Tenggara Barat",
            "Nusa Tenggara Timur",
            "Kalimantan Barat",
            "Kalimantan Tengah",
            "Kalimantan Selatan",
            "Kalimantan Timur",
            "Sulawesi Selatan",
            "Sulawesi Tengah",
            "Sulawesi Utara",
            "Maluku",
            "Papua",
        ];

        const kategoriList = [
            "Tari",
            "Kerajinan",
            "Musik",
            "Pertunjukan",
            "Upacara Adat",
            "Kuliner",
            "Arsitektur",
            "Bahasa & Aksara",
        ];

        return `${head("Kirim Kontribusi Warisan Budaya", "Bantu melengkapi pengetahuan budaya melalui informasi dan dokumentasi.")}
        <div class="card">
            <div class="notice"><strong>Informasi:</strong> Kontribusi akan diperiksa oleh admin sebelum ditampilkan kepada publik. Pastikan informasi dan sumber yang dikirim dapat dipertanggungjawabkan.</div>
            <form id="contribForm" class="form-grid">
                <div class="field">
                    <label>Nama warisan budaya</label>
                    <input id="contribName" required placeholder="Contoh: Tari tradisional daerah">
                </div>
                <div class="field">
                    <label>Kategori</label>
                    <select id="contribCategory" required>
                        <option value="">Pilih kategori</option>
                        ${kategoriList.map((k) => `<option>${k}</option>`).join("")}
                    </select>
                </div>
                <div class="field">
                    <label>Daerah asal</label>
                    <select id="contribRegion" required>
                        <option value="">Pilih daerah asal</option>
                        ${daerahList.map((d) => `<option>${d}</option>`).join("")}
                        <option value="custom">Daerah lainnya...</option>
                    </select>
                </div>
                <div class="field">
                    <label>Status pelestarian</label>
                    <select id="contribStatus">
                        <option>Belum diketahui</option>
                        <option>Lestari</option>
                        <option>Terancam</option>
                    </select>
                </div>
                <div class="field full hidden" id="customRegionWrap">
                    <label>Tulis daerah asal lainnya</label>
                    <input id="customRegion" placeholder="Contoh: Kabupaten/Kota, Provinsi">
                </div>
                <div class="field full">
                    <label>Deskripsi dan sejarah</label>
                    <textarea id="contribDesc" required placeholder="Ceritakan informasi budaya yang Anda ketahui…"></textarea>
                </div>
                <div class="field">
                    <label>Sumber referensi</label>
                    <input id="contribRef" placeholder="URL, buku, narasumber, dll.">
                </div>
                <div class="field">
                    <label>Unggah dokumentasi</label>
                    <input id="contribFile" type="file" accept="image/*">
                </div>
                <div class="field full">
                    <label>Catatan tambahan</label>
                    <textarea id="contribNote" placeholder="Informasi tambahan (opsional)"></textarea>
                </div>
                <div class="field full">
                    <button class="btn btn-primary">Kirim untuk ditinjau <i data-lucide="send"></i></button>
                </div>
            </form>
        </div>`;
    },
    mount() {
        const f = $("#contribForm");
        const regionSelect = $("#contribRegion");
        const customWrap = $("#customRegionWrap");
        const customInput = $("#customRegion");

        if (regionSelect) {
            regionSelect.onchange = () => {
                const isCustom = regionSelect.value === "custom";
                customWrap.classList.toggle("hidden", !isCustom);
                customInput.required = isCustom;
                if (isCustom) customInput.focus();
            };
        }

        if (f) {
            f.onsubmit = async (e) => {
                e.preventDefault();
                const daerah =
                    regionSelect.value === "custom" ? customInput.value.trim() : regionSelect.value;

                const fd = new FormData();
                fd.append("user_id", localStorage.getItem("nl_user_id") || sessionStorage.getItem("nl_user_id") || "");
                fd.append("nama_warisan", $("#contribName").value.trim());
                fd.append("kategori", $("#contribCategory").value);
                fd.append("daerah", daerah);
                fd.append("status_pelestarian", $("#contribStatus").value);
                fd.append("deskripsi", $("#contribDesc").value.trim());
                fd.append("referensi", $("#contribRef").value.trim());
                if ($("#contribFile").files[0]) {
                    fd.append("foto", $("#contribFile").files[0]);
                }

                try {
                    const res = await fetch("api/contribute.php", {
                        method: "POST",
                        body: fd,
                    });
                    const result = await res.json();
                    toast(result.message || "Kontribusi berhasil dikirim.");

                    if (result.ok) {
                        f.reset();
                        customWrap.classList.add("hidden");
                        customInput.required = false;
                    }
                } catch {
                    toast("Gagal terhubung ke server PHP.");
                }
            };
        }
    },
};