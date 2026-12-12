// ==============================================================
// HALAMAN [PETA]  (state.page = "map")
// Menu utama: Peta Budaya
// Isi: peta interaktif Indonesia (Leaflet + OpenStreetMap) & daftar lokasi
// ==============================================================

Pages.map = {
    title: "Peta Budaya",
    render() {
        return `${head("Peta Budaya Indonesia", "Jelajahi persebaran warisan, sanggar, museum, dan kegiatan budaya.")}
        <div class="split">
            <section class="card">
                <div class="card-head">
                    <h3>Sebaran lokasi budaya</h3>
                    <span class="tag">Peta interaktif</span>
                </div>
                <div id="indonesiaMap"></div>
                <p class="muted" style="font-size:10px;margin-top:8px">Klik pin oranye pada peta atau pilih lokasi di samping untuk melihat detail warisan budaya.</p>
            </section>
            <section class="card">
                <div class="card-head"><h3>Lokasi pilihan (${data.length})</h3></div>
                <div class="feature-list" style="max-height:360px;overflow-y:auto;padding-right:4px">
                    ${data
                        .map(
                            (d) =>
                                `<div class="feature-row map-list-item" data-map-name="${d.name}" style="cursor:pointer">
                                    <div class="feature-thumb"><i data-lucide="map-pin"></i></div>
                                    <div><strong>${d.name}</strong><small>${d.place}</small></div>
                                </div>`,
                        )
                        .join("")}
                </div>
            </section>
        </div>`;
    },
    mount() {
        const el = $("#indonesiaMap");
        if (!el || !window.L) return;

        // Koordinat spesifik warisan bawaan
        const itemCoords = {
            "Tari Saman": [4.0, 97.3],
            "Batik Tulis": [-7.7956, 110.3695],
            "Angklung": [-6.9175, 107.6191],
            "Tenun Ikat Sumba": [-9.65, 120.26],
            "Wayang Kulit": [-7.55, 110.82],
            "Upacara Ngaben": [-8.4095, 115.1889],
            "Rendang": [-0.9471, 100.4172],
            "Rumah Gadang": [-0.3055, 100.3692],
            "Aksara Lontara": [-5.1477, 119.4327],
        };

        // Koordinat otomatis berdasarkan daerah/provinsi untuk kontribusi baru
        const regionCoords = {
            "aceh": [4.6951, 96.7494],
            "sumatera utara": [2.1154, 99.5451],
            "sumatera barat": [-0.7399, 100.8],
            "riau": [0.2933, 101.7068],
            "jambi": [-1.6101, 103.6131],
            "sumatera selatan": [-3.3194, 103.9144],
            "lampung": [-4.5586, 105.4068],
            "banten": [-6.4058, 106.064],
            "dki jakarta": [-6.2088, 106.8456],
            "jakarta": [-6.2088, 106.8456],
            "jawa barat": [-6.9175, 107.6191],
            "jawa tengah": [-7.151, 110.1403],
            "di yogyakarta": [-7.7956, 110.3695],
            "yogyakarta": [-7.7956, 110.3695],
            "jawa timur": [-7.5361, 112.2384],
            "bali": [-8.4095, 115.1889],
            "nusa tenggara barat": [-8.6529, 117.3616],
            "nusa tenggara timur": [-8.6574, 121.0794],
            "ntt": [-9.65, 120.26],
            "kalimantan barat": [-0.2788, 111.4753],
            "kalimantan tengah": [-1.6815, 113.3824],
            "kalimantan selatan": [-3.0926, 115.2838],
            "kalimantan timur": [0.5387, 116.4194],
            "sulawesi selatan": [-3.6688, 119.9741],
            "sulawesi tengah": [-1.43, 121.4456],
            "sulawesi utara": [0.6247, 123.975],
            "maluku": [-3.2385, 130.1453],
            "papua": [-4.2699, 138.0804],
        };

        const findCoords = (d, idx) => {
            if (itemCoords[d.name]) return itemCoords[d.name];
            const place = (d.place || "").toLowerCase();
            for (const key of Object.keys(regionCoords)) {
                if (place.includes(key)) {
                    const [lat, lng] = regionCoords[key];
                    // Geser tipis agar pin di provinsi yang sama tidak saling bertumpuk
                    const offset = ((idx % 5) - 2) * 0.18;
                    return [lat + offset, lng + offset];
                }
            }
            return null;
        };

        const map = L.map("indonesiaMap").setView([-2.5, 118], 4);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "&copy; OpenStreetMap",
        }).addTo(map);

        const markers = {};
        data.forEach((d, idx) => {
            const pos = findCoords(d, idx);
            if (!pos) return;
            const marker = L.circleMarker(pos, {
                radius: 8,
                color: "#fff",
                weight: 2,
                fillColor: "#e87935",
                fillOpacity: 0.95,
            }).addTo(map);

            marker.bindPopup(
                `<strong>${d.name}</strong><br><small>${d.place} · ${d.category}</small><br><button class="text-link" style="margin-top:6px" onclick="openCulture('${d.name.replace(/'/g, "\\'")}')">Lihat detail →</button>`,
            );
            markers[d.name] = marker;
        });

        $$("[data-map-name]").forEach((row) => {
            row.onclick = () => {
                const name = row.dataset.mapName;
                const m = markers[name];
                if (!m) {
                    toast("Koordinat daerah belum tersedia untuk lokasi ini.");
                    return;
                }
                map.flyTo(m.getLatLng(), 7, { duration: 0.8 });
                m.openPopup();
            };
        });
    },
};