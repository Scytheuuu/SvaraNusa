// ==============================================================
// HALAMAN [DONASI]  (state.page = "donate")
// Terhubung ke PHP + MySQL (api/donate.php)
// ==============================================================

Pages.donate = {
    title: "Dukung Pelestarian",
    transactions: [],
    selectedMethod: "QRIS",

    paymentInfoHtml(method) {
        if (method === "QRIS") {
            return `<strong style="color:#1f1714;">Pembayaran via QRIS</strong><p style="margin:6px 0 0;color:#52433b;">Mendukung GoPay, OVO, DANA, ShopeePay, dan seluruh aplikasi mobile banking berlogo QRIS.</p>`;
        }
        if (method === "Kartu Kredit") {
            return `<strong style="color:#1f1714;">Pembayaran via Kartu Kredit / Debit Online</strong><p style="margin:6px 0 0;color:#52433b;">Mendukung Visa, Mastercard, dan JCB dengan verifikasi OTP 3D Secure.</p>`;
        }
        if (method === "E-Wallet") {
            return `<strong style="color:#1f1714;">Pembayaran via E-Wallet</strong><p style="margin:6px 0 0;color:#52433b;">Pilih dompet digital favorit Anda (GoPay, OVO, DANA, atau LinkAja) untuk konfirmasi instan.</p>`;
        }
        return `<strong style="color:#1f1714;">Pembayaran via Transfer Bank (Virtual Account)</strong><p style="margin:6px 0 0;color:#52433b;">Tersedia Virtual Account BCA, Mandiri, BNI, dan BRI dengan verifikasi otomatis.</p>`;
    },

    daysLeftInMonth() {
        const now = new Date();
        const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        return Math.max(0, lastDay - now.getDate());
    },

    currentMonthLabel() {
        return new Date().toLocaleDateString("id-ID", { month: "long", year: "numeric" });
    },

    render() {
        const defaultName = localStorage.getItem("nl_name") || sessionStorage.getItem("nl_name") || "";
        const role = (localStorage.getItem("nl_role") || sessionStorage.getItem("nl_role") || "user").toLowerCase();
        const isAdmin = role === "admin" || role === "pemilik";

        const methods = [
            { id: "QRIS", label: "QRIS", sub: "Scan semua e-wallet & bank", icon: "qr-code" },
            { id: "Kartu Kredit", label: "Kartu Kredit", sub: "Visa / Mastercard / JCB", icon: "credit-card" },
            { id: "E-Wallet", label: "E-Wallet", sub: "GoPay, OVO, DANA, ShopeePay", icon: "wallet" },
            { id: "Transfer Bank", label: "Transfer Bank", sub: "VA BCA, Mandiri, BNI, BRI", icon: "landmark" },
        ];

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
            ${stat("target", "Target per bulan", '<span id="donatePct">0%</span>', "Dari target Rp100.000.000")}
        </div>

        <section class="card" style="margin-bottom:20px;">
            <div class="card-head" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">
                <div>
                    <span class="eyebrow" style="color:#c47415;">TRANSPARANSI DANA · ${this.currentMonthLabel().toUpperCase()}</span>
                    <h3 style="margin:4px 0 0;">Selamatkan Tenun Ikat Sumba dari Kepunahan</h3>
                </div>
                <span class="tag">Laporan Bulanan</span>
            </div>

            <div style="margin-top:8px;">
                <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px;">
                    <strong id="trTotal" style="font-size:22px;color:#1f1714;">Rp0</strong>
                    <span style="font-size:13.5px;color:#5c4d45;">dari target <strong style="color:#1f1714;">Rp100.000.000</strong> / bulan</span>
                </div>
                <div style="width:100%;height:11px;border-radius:999px;background:#ece2d7;overflow:hidden;">
                    <div id="trBar" style="width:0%;height:100%;border-radius:999px;background:linear-gradient(90deg,#f3c169,#d4832a);transition:width .4s ease;"></div>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:13px;color:#5c4d45;">
                    <span><strong id="trDonors" style="color:#1f1714;">0</strong> donatur berpartisipasi</span>
                    <span><strong style="color:#1f1714;">${this.daysLeftInMonth()} hari</strong> lagi di bulan ini</span>
                </div>
            </div>

            <div style="margin-top:18px;padding-top:16px;border-top:1px solid #eadfce;">
                <h4 style="margin:0 0 6px;font-size:15px;color:#1f1714;">Cerita &amp; Rencana Penggunaan Dana</h4>
                <p style="margin:0;font-size:13.5px;line-height:1.6;color:#4a3d36;">
                    Setiap donasi bulanan disalurkan secara transparan untuk menjaga keberlanjutan penenun tradisional:
                    membiayai kelas pendampingan generasi muda bersama maestro, pengadaan benang dan pewarna alami,
                    serta dokumentasi motif langka dan operasional sanggar lokal agar tetap lestari.
                </p>
            </div>

            <div style="margin-top:16px;">
                <h4 style="margin:0 0 10px;font-size:15px;color:#1f1714;">Laporan Alokasi Dana Terkumpul</h4>
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;">
                    <div style="padding:14px;border-radius:12px;border:1px solid #e6d9cd;background:#fff8f0;">
                        <small style="display:block;font-size:12px;color:#b86c14;font-weight:700;">50% ALOKASI</small>
                        <strong id="trAllocTrain" style="display:block;font-size:18px;color:#1f1714;margin:4px 0;">Rp0</strong>
                        <span style="display:block;font-size:13px;color:#4a3d36;">Pelatihan &amp; kelas penenun muda</span>
                        <small style="display:block;font-size:11.5px;color:#6c5a50;margin-top:4px;">Target porsi: Rp50.000.000</small>
                    </div>
                    <div style="padding:14px;border-radius:12px;border:1px solid #e6d9cd;background:#fff8f0;">
                        <small style="display:block;font-size:12px;color:#b86c14;font-weight:700;">30% ALOKASI</small>
                        <strong id="trAllocMaterial" style="display:block;font-size:18px;color:#1f1714;margin:4px 0;">Rp0</strong>
                        <span style="display:block;font-size:13px;color:#4a3d36;">Bahan benang &amp; pewarna alami</span>
                        <small style="display:block;font-size:11.5px;color:#6c5a50;margin-top:4px;">Target porsi: Rp30.000.000</small>
                    </div>
                    <div style="padding:14px;border-radius:12px;border:1px solid #e6d9cd;background:#fff8f0;">
                        <small style="display:block;font-size:12px;color:#b86c14;font-weight:700;">20% ALOKASI</small>
                        <strong id="trAllocDoc" style="display:block;font-size:18px;color:#1f1714;margin:4px 0;">Rp0</strong>
                        <span style="display:block;font-size:13px;color:#4a3d36;">Dokumentasi motif &amp; sanggar</span>
                        <small style="display:block;font-size:11.5px;color:#6c5a50;margin-top:4px;">Target porsi: Rp20.000.000</small>
                    </div>
                </div>
            </div>
        </section>

        <section class="card">
            <div class="card-head"><h3>Form dukungan</h3></div>
            <form id="donateForm" class="form-grid">
                <div class="field">
                    <label>Nama pendukung</label>
                    <input id="donateName" required placeholder="Nama Anda" value="${defaultName.replace(/"/g, "&quot;")}">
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
                    <label>Metode pembayaran</label>
                    <div id="paymentMethodsGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-top:4px;">
                        ${methods
                            .map(
                                (m, idx) => `
                            <button type="button" class="pay-method-btn ${idx === 0 ? "active" : ""}" data-pay-method="${m.id}"
                                style="display:flex;align-items:flex-start;gap:10px;padding:12px 14px;border-radius:12px;border:1.5px solid ${idx === 0 ? "#e67e22" : "#dfd3c8"};background:${idx === 0 ? "#fff1e3" : "#ffffff"};color:#1f1714;text-align:left;cursor:pointer;transition:all .15s ease;">
                                <i data-lucide="${m.icon}" style="width:18px;height:18px;flex-shrink:0;margin-top:2px;color:#d96b1f;"></i>
                                <span>
                                    <strong style="display:block;font-size:14px;color:#1f1714;">${m.label}</strong>
                                    <small style="display:block;font-size:12px;color:#5c4d45;margin-top:2px;">${m.sub}</small>
                                </span>
                            </button>`,
                            )
                            .join("")}
                    </div>
                    <div id="paymentMethodNote" style="margin-top:10px;padding:12px 14px;border-radius:12px;background:#fff7ef;border:1px solid #ebd7c5;color:#2b211c;font-size:13px;">
                        ${this.paymentInfoHtml("QRIS")}
                    </div>
                </div>

                <div class="field full">
                    <label>Pesan dukungan</label>
                    <textarea id="donateMessage" placeholder="Tulis pesan untuk komunitas…"></textarea>
                </div>
                <div class="field full">
                    <button class="btn btn-primary" type="submit">Kirim dukungan</button>
                </div>
            </form>
        </section>

        <section class="card" style="margin-top:20px;">
            <div class="card-head" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;">
                <div>
                    <h3>Riwayat Pembayaran &amp; Transaksi</h3>
                    <p style="margin:2px 0 0;font-size:13px;color:#63534b;">
                        ${isAdmin ? "Menampilkan seluruh riwayat transaksi donasi dari semua pengguna." : "Menampilkan riwayat transaksi donasi khusus akun Anda."}
                    </p>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-light" id="btnDownloadCsv">
                        <i data-lucide="download"></i> Unduh CSV
                    </button>
                    <button type="button" class="btn btn-light" id="btnPrintHistory">
                        <i data-lucide="printer"></i> Cetak / PDF
                    </button>
                </div>
            </div>
            <div id="donateHistoryContainer">
                <p style="text-align:center;color:#63534b;margin:12px 0;">Memuat riwayat transaksi...</p>
            </div>
        </section>`;
    },

    formatDate(dt) {
        if (!dt) return "-";
        const d = new Date(String(dt).replace(" ", "T"));
        if (isNaN(d.getTime())) return dt;
        return d.toLocaleString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    },

    renderHistoryRows() {
        const container = $("#donateHistoryContainer");
        if (!container) return;

        if (!this.transactions.length) {
            container.innerHTML = `<p style="text-align:center;color:#63534b;margin:12px 0;">Belum ada riwayat transaksi untuk akun ini.</p>`;
            return;
        }

        const isMobile = window.innerWidth <= 768;

        if (isMobile) {
            container.innerHTML = `
                <div style="display:grid;gap:10px;">
                    ${this.transactions
                        .map(
                            (t, idx) => `
                        <div style="border:1px solid #e6d9cd;border-radius:12px;padding:12px 14px;background:#fffcf8;color:#1f1714;">
                            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
                                <code style="font-size:12px;color:#5c4d45;word-break:break-all;">${t.kode_transaksi || "-"}</code>
                                <span class="status" style="flex-shrink:0;">${t.status_pembayaran || "Berhasil"}</span>
                            </div>
                            <div style="font-size:17px;font-weight:700;color:#1f1714;margin-bottom:4px;">
                                Rp${Number(t.nominal || 0).toLocaleString("id-ID")}
                            </div>
                            <div style="font-size:13px;color:#4a3d36;margin-bottom:10px;">
                                <strong>${t.nama_pendukung || "-"}</strong> · ${t.metode_pembayaran || "QRIS"}
                            </div>
                            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:8px;border-top:1px dashed #e6d9cd;">
                                <small style="font-size:12px;color:#63534b;">${this.formatDate(t.created_at)}</small>
                                <button type="button" class="btn btn-light" style="padding:6px 12px;font-size:12px;" data-receipt-idx="${idx}">
                                    Lihat Bukti
                                </button>
                            </div>
                        </div>`,
                        )
                        .join("")}
                </div>`;
        } else {
            container.innerHTML = `
                <div style="width:100%;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;">
                    <table class="data-table" id="donateHistoryTable" style="width:100%;min-width:680px;">
                        <thead>
                            <tr>
                                <th>Kode Transaksi</th>
                                <th>Pendukung</th>
                                <th>Metode</th>
                                <th>Nominal</th>
                                <th>Status</th>
                                <th>Tanggal</th>
                                <th>Bukti</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.transactions
                                .map(
                                    (t, idx) => `
                                <tr>
                                    <td><code>${t.kode_transaksi || "-"}</code></td>
                                    <td><strong>${t.nama_pendukung || "-"}</strong></td>
                                    <td>${t.metode_pembayaran || "QRIS"}</td>
                                    <td>Rp${Number(t.nominal || 0).toLocaleString("id-ID")}</td>
                                    <td><span class="status">${t.status_pembayaran || "Berhasil"}</span></td>
                                    <td>${this.formatDate(t.created_at)}</td>
                                    <td>
                                        <button type="button" class="btn btn-light" style="padding:5px 10px;font-size:12px;" data-receipt-idx="${idx}">
                                            Bukti
                                        </button>
                                    </td>
                                </tr>`,
                                )
                                .join("")}
                        </tbody>
                    </table>
                </div>`;
        }

        $$("[data-receipt-idx]").forEach((btn) => {
            btn.onclick = () => {
                const tx = this.transactions[Number(btn.dataset.receiptIdx)];
                if (tx) this.printReceipt(tx);
            };
        });
    },

    downloadCsv() {
        if (!this.transactions.length) {
            toast("Belum ada data transaksi untuk diunduh.");
            return;
        }
        const headers = ["Kode Transaksi", "Nama Pendukung", "Metode Pembayaran", "Nominal (Rp)", "Status", "Pesan", "Tanggal"];
        const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
        const lines = [
            headers.map(esc).join(","),
            ...this.transactions.map((t) =>
                [
                    t.kode_transaksi,
                    t.nama_pendukung,
                    t.metode_pembayaran,
                    t.nominal,
                    t.status_pembayaran,
                    t.pesan,
                    t.created_at,
                ]
                    .map(esc)
                    .join(","),
            ),
        ];
        const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `riwayat-donasi-svaranusa-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        toast("Riwayat transaksi CSV berhasil diunduh.");
    },

    printHistory() {
        if (!this.transactions.length) {
            toast("Belum ada data transaksi untuk dicetak.");
            return;
        }
        const win = window.open("", "_blank", "width=900,height=650");
        if (!win) {
            toast("Izinkan pop-up browser untuk mencetak riwayat.");
            return;
        }
        const rowsHtml = this.transactions
            .map(
                (t) => `
            <tr>
                <td>${t.kode_transaksi || "-"}</td>
                <td>${t.nama_pendukung || "-"}</td>
                <td>${t.metode_pembayaran || "QRIS"}</td>
                <td>Rp${Number(t.nominal || 0).toLocaleString("id-ID")}</td>
                <td>${t.status_pembayaran || "Berhasil"}</td>
                <td>${this.formatDate(t.created_at)}</td>
            </tr>`,
            )
            .join("");
        win.document.write(`<!doctype html><html lang="id"><head><meta charset="UTF-8"><title>Riwayat Donasi SvaraNusa</title>
            <style>body{font-family:Arial,sans-serif;padding:28px;color:#1b1b1b}h2{margin:0 0 6px}p{margin:0 0 18px;color:#555}table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid #ddd;padding:8px 10px;text-align:left}th{background:#f5f5f5}</style>
            </head><body>
            <h2>Riwayat Transaksi Donasi — SvaraNusa</h2>
            <p>Dicetak pada ${new Date().toLocaleString("id-ID")}</p>
            <table><thead><tr><th>Kode</th><th>Pendukung</th><th>Metode</th><th>Nominal</th><th>Status</th><th>Tanggal</th></tr></thead>
            <tbody>${rowsHtml}</tbody></table>
            <script>window.onload=()=>{window.print();}<\/script></body></html>`);
        win.document.close();
    },

    printReceipt(t) {
        const win = window.open("", "_blank", "width=560,height=600");
        if (!win) {
            toast("Izinkan pop-up browser untuk melihat bukti transaksi.");
            return;
        }
        win.document.write(`<!doctype html><html lang="id"><head><meta charset="UTF-8"><title>Bukti Transaksi ${t.kode_transaksi}</title>
            <style>body{font-family:Arial,sans-serif;padding:28px;color:#1b1b1b}.box{border:1px solid #ddd;border-radius:12px;padding:22px;max-width:460px;margin:auto}.row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed #e2e2e2;font-size:14px}.row:last-child{border-bottom:none}</style>
            </head><body><div class="box">
            <h2 style="margin:0 0 4px;">Bukti Donasi SvaraNusa</h2>
            <p style="margin:0 0 16px;color:#666;font-size:13px;">Terima kasih atas dukungan pelestarian budaya Nusantara.</p>
            <div class="row"><span>Kode Transaksi</span><strong>${t.kode_transaksi || "-"}</strong></div>
            <div class="row"><span>Nama Pendukung</span><strong>${t.nama_pendukung || "-"}</strong></div>
            <div class="row"><span>Metode Pembayaran</span><strong>${t.metode_pembayaran || "QRIS"}</strong></div>
            <div class="row"><span>Nominal</span><strong>Rp${Number(t.nominal || 0).toLocaleString("id-ID")}</strong></div>
            <div class="row"><span>Status</span><strong>${t.status_pembayaran || "Berhasil"}</strong></div>
            <div class="row"><span>Tanggal</span><span>${this.formatDate(t.created_at)}</span></div>
            <div class="row"><span>Pesan</span><span>${t.pesan || "-"}</span></div>
            </div><script>window.onload=()=>{window.print();}<\/script></body></html>`);
        win.document.close();
    },

    mount() {
        const target = 100000000;
        this.selectedMethod = "QRIS";

        const loadStats = async () => {
            try {
                const userId = localStorage.getItem("nl_user_id") || sessionStorage.getItem("nl_user_id") || "";
                const role = (localStorage.getItem("nl_role") || sessionStorage.getItem("nl_role") || "user").toLowerCase();
                const nama = localStorage.getItem("nl_name") || sessionStorage.getItem("nl_name") || "";
                const qs = new URLSearchParams({ user_id: userId, role, nama }).toString();

                const res = await fetch(`api/donate.php?${qs}`);
                const data = await res.json();
                if (!data.ok) return;

                const total = Number(data.total || 0);
                const rawPct = Math.min(100, (total / target) * 100);
                const pctText = rawPct.toFixed(1).replace(/\.0$/, "") + "%";

                $("#donateTotal").textContent = "Rp" + total.toLocaleString("id-ID");
                $("#donateCount").textContent = data.count;
                $("#donatePct").textContent = pctText;

                // Update bagian Transparansi Dana
                if ($("#trTotal")) $("#trTotal").textContent = "Rp" + total.toLocaleString("id-ID");
                if ($("#trBar")) $("#trBar").style.width = Math.max(total > 0 ? 2 : 0, rawPct) + "%";
                if ($("#trDonors")) $("#trDonors").textContent = data.count;
                if ($("#trAllocTrain")) $("#trAllocTrain").textContent = "Rp" + Math.round(total * 0.5).toLocaleString("id-ID");
                if ($("#trAllocMaterial")) $("#trAllocMaterial").textContent = "Rp" + Math.round(total * 0.3).toLocaleString("id-ID");
                if ($("#trAllocDoc")) $("#trAllocDoc").textContent = "Rp" + Math.round(total * 0.2).toLocaleString("id-ID");

                this.transactions = Array.isArray(data.rows) ? data.rows : [];
                this.renderHistoryRows();
            } catch {
                // abaikan jika tidak dijalankan lewat localhost
            }
        };
        loadStats();

        if (!this._resizeBound) {
            this._resizeBound = true;
            window.addEventListener("resize", () => {
                if (state.page === "donate" && $("#donateHistoryContainer")) {
                    this.renderHistoryRows();
                }
            });
        }

        $$("[data-pay-method]").forEach((btn) => {
            btn.onclick = () => {
                this.selectedMethod = btn.dataset.payMethod;
                $$("[data-pay-method]").forEach((b) => {
                    const active = b === btn;
                    b.classList.toggle("active", active);
                    b.style.borderColor = active ? "#e67e22" : "#dfd3c8";
                    b.style.background = active ? "#fff1e3" : "#ffffff";
                });
                if ($("#paymentMethodNote")) {
                    $("#paymentMethodNote").innerHTML = this.paymentInfoHtml(this.selectedMethod);
                }
            };
        });

        if ($("#btnDownloadCsv")) $("#btnDownloadCsv").onclick = () => this.downloadCsv();
        if ($("#btnPrintHistory")) $("#btnPrintHistory").onclick = () => this.printHistory();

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
                    const userId =
                        Number(localStorage.getItem("nl_user_id") || sessionStorage.getItem("nl_user_id")) || null;
                    const res = await fetch("api/donate.php", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            user_id: userId,
                            nama_pendukung: $("#donateName").value.trim(),
                            nominal,
                            pesan: $("#donateMessage").value.trim(),
                            metode_pembayaran: this.selectedMethod,
                        }),
                    });
                    const result = await res.json();
                    toast(result.message || "Dukungan berhasil dikirim.");
                    if (result.ok) {
                        f.reset();
                        const savedName = localStorage.getItem("nl_name") || sessionStorage.getItem("nl_name") || "";
                        if (savedName && $("#donateName")) $("#donateName").value = savedName;
                        customWrap.classList.add("hidden");
                        customInput.required = false;
                        loadStats();
                    }
                } catch {
                    toast("Gagal terhubung ke server PHP.");
                }
            };
        }

        if (typeof icons === "function") icons();
    },
};