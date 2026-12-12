// ==============================================================
// HALAMAN [DONASI]  (state.page = "donate")
// Terhubung ke PHP + MySQL (api/donate.php)
// ==============================================================

Pages.donate = {
    title: "Dukung Pelestarian",
    render() {
        return `${head("Dukung Pelestarian Budaya", "Dukungan Anda membantu komunitas, sanggar, dan pengrajin lokal menjaga tradisi sekaligus menggerakkan ekonomi kreatif.")}
        <div class="welcome">
            <div>
                <span class="eyebrow">DUKUNG KOMUNITAS</span>
                <h2>Selamatkan Tenun Ikat Sumba</h2>
                <p>Bantu menjaga keterampilan dan pengetahuan tenun tradisional lintas generasi.</p>
                <button class="btn btn-primary" data-jump="contribute">Bagikan informasi budaya</button>
            </div>
            <div class="welcome-art"><i data-lucide="heart-handshake"></i></div>
        </div>
        <div class="grid stats">
            ${stat("heart", "Dukungan terkumpul", '<span id="donateTotal">Rp0</span>', "Total dukungan dari database")}
            ${stat("users", "Pendukung", '<span id="donateCount">0</span>', "Kontributor komunitas")}
            ${stat("target", "Target kampanye", '<span id="donatePct">0%</span>', "Dari target Rp5.000.000")}
        </div>
        <section class="card">
            <div class="card-head"><h3>Form dukungan</h3></div>
            <form id="donateForm" class="form-grid">
                <div class="field">
                    <label>Nama pendukung</label>
                    <input id="donateName" required placeholder="Nama Anda">
                </div>
                <div class="field">
                    <label>Nominal dukungan</label>
                    <select id="donateAmount">
                        <option value="10000">Rp10.000</option>
                        <option value="25000" selected>Rp25.000</option>
                        <option value="50000">Rp50.000</option>
                        <option value="100000">Rp100.000</option>
                        <option value="250000">Rp250.000</option>
                        <option value="500000">Rp500.000</option>
                        <option value="1000000">Rp1.000.000</option>
                        <option value="custom">Nominal lainnya...</option>
                    </select>
                </div>
                <div class="field full hidden" id="customAmountWrap">
                    <label>Masukkan nominal lainnya (Rp)</label>
                    <input id="customAmount" type="number" min="1000" step="1000" placeholder="Contoh: 150000">
                </div>
                <div class="field full">
                    <label>Pesan dukungan</label>
                    <textarea id="donateMessage" placeholder="Tulis pesan untuk komunitas…"></textarea>
                </div>
                <div class="field full">
                    <button class="btn btn-primary">Kirim dukungan</button>
                </div>
            </form>
        </section>`;
    },
    mount() {
        const target = 5000000;
        const loadStats = async () => {
            try {
                const res = await fetch("api/donate.php");
                const data = await res.json();
                if (!data.ok) return;
                const pct = Math.min(100, Math.round((data.total / target) * 100));
                $("#donateTotal").textContent = "Rp" + data.total.toLocaleString("id-ID");
                $("#donateCount").textContent = data.count;
                $("#donatePct").textContent = pct + "%";
            } catch {
                // abaikan jika tidak dijalankan lewat localhost
            }
        };
        loadStats();

        const f = $("#donateForm");
        const select = $("#donateAmount");
        const customWrap = $("#customAmountWrap");
        const customInput = $("#customAmount");

        if (select) {
            select.onchange = () => {
                const isCustom = select.value === "custom";
                customWrap.classList.toggle("hidden", !isCustom);
                customInput.required = isCustom;
                if (isCustom) customInput.focus();
            };
        }

        if (f) {
            f.onsubmit = async (e) => {
                e.preventDefault();
                const nominal = select.value === "custom" ? Number(customInput.value) : Number(select.value);
                if (!nominal || nominal < 1000) {
                    toast("Masukkan nominal minimal Rp1.000.");
                    return;
                }

                try {
                    const res = await fetch("api/donate.php", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            user_id: Number(sessionStorage.getItem("nl_user_id")) || null,
                            nama_pendukung: $("#donateName").value.trim(),
                            nominal,
                            pesan: $("#donateMessage").value.trim(),
                        }),
                    });
                    const result = await res.json();
                    toast(result.message || "Dukungan berhasil dikirim.");
                    if (result.ok) {
                        f.reset();
                        customWrap.classList.add("hidden");
                        customInput.required = false;
                        loadStats();
                    }
                } catch {
                    toast("Gagal terhubung ke server PHP.");
                }
            };
        }
    },
};