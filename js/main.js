// ==============================================================
// MAIN: dijalankan PALING AKHIR. Menyalakan sesi login, memuat data
// dari database MySQL (warisan, kelas, agenda, sanggar), & event global
// ==============================================================

function extractRows(raw) {
    if (Array.isArray(raw)) return raw;
    if (raw && Array.isArray(raw.rows)) return raw.rows;
    if (raw && Array.isArray(raw.data)) return raw.data;
    return [];
}

function mapCategoryIcon(cat) {
    const map = {
        Tari: "music-2",
        Musik: "music",
        Kerajinan: "palette",
        Pertunjukan: "drama",
        Kuliner: "utensils",
        Arsitektur: "house",
        "Upacara Adat": "flame",
        "Bahasa & Aksara": "book-open",
    };
    return map[cat] || "sparkles";
}

function mapCategoryTone(cat) {
    const map = {
        Tari: "linear-gradient(135deg,#df8b55,#a94f37)",
        Musik: "linear-gradient(135deg,#78a68c,#39745e)",
        Kerajinan: "linear-gradient(135deg,#c28b58,#80513a)",
        Pertunjukan: "linear-gradient(135deg,#9a8065,#554638)",
        Kuliner: "linear-gradient(135deg,#c8643a,#7a2e1a)",
        Arsitektur: "linear-gradient(135deg,#8fa1b3,#3f4f63)",
        "Upacara Adat": "linear-gradient(135deg,#e2a45e,#ad663c)",
        "Bahasa & Aksara": "linear-gradient(135deg,#b5a06a,#5d4d2a)",
    };
    return map[cat] || "linear-gradient(135deg,#e87935,#9e4e28)";
}

function parsePlainMateriToModules(defaultTitle, rawText) {
    const text = String(rawText || "").trim();
    if (!text) return [[defaultTitle || "Materi 1", ""]];

    const lines = text.split(/\r?\n/);
    const sections = [];
    let currentTitle = defaultTitle || "Materi 1";
    let buffer = [];

    const headerRegex = /^(?:PENDAHULUAN|RINGKASAN|PENUTUP|RANGKUMAN|KESIMPULAN|\d+\.\s+[A-Z][A-Z0-9\s,&\-()/]{3,})$/;

    for (const rawLine of lines) {
        const line = rawLine.trim();
        if (headerRegex.test(line)) {
            if (buffer.join("\n").trim()) {
                sections.push([currentTitle, buffer.join("\n").trim()]);
            }
            currentTitle = line.replace(/^\d+\.\s*/, "");
            buffer = [];
        } else {
            buffer.push(rawLine);
        }
    }

    if (buffer.join("\n").trim()) {
        sections.push([currentTitle, buffer.join("\n").trim()]);
    }

    return sections.length > 1 ? sections : [[defaultTitle || "Materi 1", text]];
}

async function loadApprovedWarisan() {
    try {
        const res = await fetch("API/contribute.php");
        const rows = extractRows(await res.json());

        rows.filter((r) => !r.status_verifikasi || r.status_verifikasi === "Disetujui").forEach((r) => {
            const name = (r.nama_warisan || r.nama || "").trim();
            if (!name || data.some((d) => d.name.toLowerCase() === name.toLowerCase())) return;
            const kategori = r.kategori || "Kerajinan";
            data.push({
                name,
                place: r.daerah || "Indonesia",
                category: kategori,
                status: r.status_pelestarian || r.status || "Lestari",
                icon: mapCategoryIcon(kategori),
                tone: mapCategoryTone(kategori),
                desc: r.deskripsi || "",
                foto: r.foto || "",
            });
        });
    } catch (e) {}
}

async function loadCustomCourses() {
    try {
        const res = await fetch("API/courses.php");
        const rows = extractRows(await res.json());

        rows.forEach((c) => {
            const id = "db_" + c.id;
            if (courseData.some((x) => x.id === id)) return;

            let modules = null;
            try {
                const parsed = JSON.parse(c.materi_isi);
                if (Array.isArray(parsed) && parsed.length) {
                    modules = parsed;
                }
            } catch (e) {}

            if (!modules) {
                modules = parsePlainMateriToModules(c.materi_judul || "Materi 1", c.materi_isi || "");
            }

            courseData.push({
                id,
                title: c.judul,
                category: c.kategori || "Kerajinan",
                icon: mapCategoryIcon(c.kategori),
                level: c.level || "Pemula",
                description: c.deskripsi || "",
                modules,
            });
        });
    } catch (e) {}
}

async function loadApprovedAgenda() {
    try {
        const res = await fetch("API/agenda.php");
        const rows = extractRows(await res.json());

        rows.filter((a) => !a.status_verifikasi || a.status_verifikasi === "Disetujui").forEach((a) => {
            const title = (a.nama_acara || "").trim();
            if (!title || events.some((ev) => ev[1].toLowerCase() === title.toLowerCase() && ev[0] === a.tanggal)) return;
            events.push([
                a.tanggal || "",
                title,
                a.lokasi || "Indonesia",
                a.tiket || "Gratis",
                a.deskripsi || "",
            ]);
        });
    } catch (e) {}
}

async function loadApprovedSanggar() {
    try {
        const res = await fetch("API/sanggar.php");
        const rows = extractRows(await res.json());

        rows.filter((s) => !s.status_verifikasi || s.status_verifikasi === "Disetujui").forEach((s) => {
            const id = "sanggar_db_" + s.id;
            const name = (s.nama_sanggar || "").trim();
            if (!name || sanggarData.some((x) => x.id === id || x.name.toLowerCase() === name.toLowerCase())) return;

            const programs = Array.isArray(s.program)
                ? s.program
                : String(s.program || "")
                      .split(/\r?\n|,/)
                      .map((v) => v.trim())
                      .filter(Boolean);

            sanggarData.push({
                id,
                name,
                type: s.jenis || "Sanggar",
                location: s.lokasi || "Indonesia",
                focus: s.fokus_budaya || "Seni & Tradisi",
                maestro: s.maestro || "Pengelola Sanggar",
                icon: "users",
                about: s.tentang || s.kegiatan || "",
                programs: programs.length ? programs : ["Latihan rutin dan lokakarya komunitas"],
                course: courseData[0]?.id || "batik",
            });
        });
    } catch (e) {}
}

document.addEventListener("DOMContentLoaded", () => {
    if (state.name) startApp();

    Promise.all([
        loadApprovedWarisan(),
        loadCustomCourses(),
        loadApprovedAgenda(),
        loadApprovedSanggar(),
    ]).then(() => {
        if (state.name) render();
    });
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        if (typeof closeNav === "function") closeNav();
        if (typeof closeTopPopovers === "function") closeTopPopovers();
    }
});

window.addEventListener("resize", () => window.__themeLayout && window.__themeLayout());