// ==============================================================
// DATA CONTOH: data (warisan budaya), events (agenda), courseData (kelas), sanggarData (sanggar)
// Ganti isi di sini kalau ingin mengubah data yang tampil di website.
// ==============================================================

const data = [
    {
        name: "Tari Saman",
        place: "Gayo Lues, Aceh",
        category: "Tari",
        status: "Lestari",
        icon: "music-2",
        tone: "linear-gradient(135deg,#df8b55,#a94f37)",
        desc: "Tarian tradisional dengan gerakan kompak dan ritmis yang sarat nilai kebersamaan.",
        foto: "images/koleksi/tari saman.jpg",
    },
    {
        name: "Batik Tulis",
        place: "Yogyakarta",
        category: "Kerajinan",
        status: "Lestari",
        icon: "palette",
        tone: "linear-gradient(135deg,#c28b58,#80513a)",
        desc: "Seni menghias kain menggunakan canting dan malam dengan motif penuh makna.",
        foto: "images/koleksi/batik tulis.jpg",
    },
    {
        name: "Angklung",
        place: "Jawa Barat",
        category: "Musik",
        status: "Lestari",
        icon: "music",
        tone: "linear-gradient(135deg,#78a68c,#39745e)",
        desc: "Alat musik bambu yang dimainkan dengan cara digoyangkan.",
        foto: "images/koleksi/angklung.jpeg",
    },
    {
        name: "Tenun Ikat Sumba",
        place: "Sumba, NTT",
        category: "Kerajinan",
        status: "Terancam",
        icon: "shapes",
        tone: "linear-gradient(135deg,#c56b55,#873e42)",
        desc: "Kain tradisional dengan motif dan proses pewarnaan khas masyarakat Sumba.",
        foto: "images/koleksi/tenun ikat sumba.jpg",
    },
    {
        name: "Wayang Kulit",
        place: "Jawa Tengah",
        category: "Pertunjukan",
        status: "Lestari",
        icon: "drama",
        tone: "linear-gradient(135deg,#9a8065,#554638)",
        desc: "Seni pertunjukan bayangan yang menyampaikan kisah dan nilai kehidupan.",
        foto: "images/koleksi/wayang kulit.jpg",
    },
    {
        name: "Upacara Ngaben",
        place: "Bali",
        category: "Upacara Adat",
        status: "Lestari",
        icon: "flame",
        tone: "linear-gradient(135deg,#e2a45e,#ad663c)",
        desc: "Ritual adat Bali yang memiliki makna spiritual dan sosial.",
        foto: "images/koleksi/upacara ngaben.jpg",
    },
    {
        name: "Rendang",
        place: "Sumatera Barat",
        category: "Kuliner",
        status: "Lestari",
        icon: "utensils",
        tone: "linear-gradient(135deg,#c8643a,#7a2e1a)",
        desc: "Masakan daging berbumbu rempah dan santan khas Minangkabau yang dimasak lama.",
        foto: "images/koleksi/rendang.webp",
    },
    {
        name: "Rumah Gadang",
        place: "Sumatera Barat",
        category: "Arsitektur",
        status: "Lestari",
        icon: "house",
        tone: "linear-gradient(135deg,#8fa1b3,#3f4f63)",
        desc: "Rumah adat Minangkabau dengan atap melengkung menyerupai tanduk kerbau.",
        foto: "images/koleksi/rumah gadang.png",
    },
    {
        name: "Aksara Lontara",
        place: "Sulawesi Selatan",
        category: "Bahasa & Aksara",
        status: "Lestari",
        icon: "book-open",
        tone: "linear-gradient(135deg,#b5a06a,#5d4d2a)",
        desc: "Aksara tradisional masyarakat Bugis-Makassar untuk menulis naskah dan catatan adat.",
        foto: "images/koleksi/Aksara Lontara.jpg",
    },
];
const events = [
    ["12 Des 2026", "Festival Budaya Nusantara", "Jakarta", "Rp50.000"],
    ["15 Des 2026", "Bazar Kriya & Ekonomi Kreatif", "Surabaya", "Gratis"],
    ["18 Des 2026", "Kelas Membatik Pemula", "Yogyakarta", "Gratis"],
    ["21 Des 2026", "Pentas Wayang & Gamelan Malam", "Surakarta", "Rp35.000"],
    ["25 Des 2026", "Pameran Tenun Nusantara", "Bandung", "Gratis"],
    ["29 Des 2026", "Lokakarya Anyaman & Kriya Lokal", "Ubud, Bali", "Rp40.000"],
];
const courseData = [
    {
        id: "batik",
        title: "Teknik mencanting garis dasar",
        category: "Kerajinan",
        icon: "palette",
        level: "Pemula",
        description: "Kenali alat, malam, dan cara membuat garis awal pada kain batik.",
        modules: [
            [
                "Mengenal batik tulis",
                "Batik tulis dibuat dengan menorehkan malam menggunakan canting. Motif terbentuk dari garis dan titik yang digambar secara bertahap. Pada materi ini, kenali perbedaan batik tulis dengan teknik batik lainnya.",
            ],
            [
                "Alat dan bahan mencanting",
                "Siapkan kain mori, canting, malam, wajan kecil, kompor khusus, gawangan, dan pensil pola. Gunakan area kerja yang berventilasi baik dan ikuti arahan pendamping saat bekerja dengan malam panas.",
            ],
            [
                "Mengenal canting",
                "Canting memiliki gagang, nyamplung sebagai penampung malam, dan cucuk sebagai ujung keluarnya malam. Ukuran cucuk memengaruhi ketebalan garis yang dihasilkan.",
            ],
            [
                "Membuat pola sederhana",
                "Mulailah dengan pola geometris atau motif daun sederhana. Gambar tipis pada kain agar garis panduan mudah diikuti ketika proses mencanting.",
            ],
            [
                "Latihan membuat garis",
                "Latih aliran malam pada kain percobaan. Jaga posisi canting tetap stabil, alirkan malam secara perlahan, dan hindari berhenti terlalu lama di satu titik.",
            ],
            [
                "Perawatan alat dan rangkuman",
                "Bersihkan alat setelah digunakan sesuai arahan pengajar. Evaluasi kerapian garis, konsistensi aliran malam, dan keselamatan selama praktik.",
            ],
        ],
    },
    {
        id: "saman",
        title: "Mengenal Tari Saman",
        category: "Tari",
        icon: "music-2",
        level: "Pemula",
        description: "Pelajari sejarah singkat, nilai kebersamaan, dan pola gerak Tari Saman.",
        modules: [
            [
                "Asal-usul Tari Saman",
                "Tari Saman berkembang di masyarakat Gayo, Aceh. Tarian ini dikenal dengan gerakan duduk berbaris yang mengandalkan kekompakan, tepukan, dan perubahan tempo.",
            ],
            [
                "Makna dan nilai kebersamaan",
                "Kekompakan menjadi unsur penting. Setiap penari perlu menjaga konsentrasi, disiplin, dan keselarasan agar gerakan kelompok tampak padu.",
            ],
            [
                "Posisi dasar dan sikap tubuh",
                "Pelajari posisi duduk berbaris, sikap tubuh tegak, serta kesiapan tangan dan bahu. Lakukan pemanasan dan ikuti kemampuan tubuh masing-masing.",
            ],
            [
                "Ritme dan latihan kelompok",
                "Mulai dengan pola tepukan sederhana dan tempo lambat. Tingkatkan kecepatan secara bertahap sambil mendengarkan aba-aba dan menjaga keseragaman gerak.",
            ],
        ],
    },
    {
        id: "angklung",
        title: "Dasar memainkan angklung",
        category: "Musik",
        icon: "music",
        level: "Pemula",
        description: "Kenali bagian angklung, cara memegang, menggoyangkan, dan bermain bersama.",
        modules: [
            [
                "Mengenal alat musik angklung",
                "Angklung merupakan alat musik bambu dari Jawa Barat. Nada dihasilkan dari tabung bambu yang bergetar ketika instrumen digoyangkan.",
            ],
            [
                "Bagian dan cara memegang",
                "Kenali rangka, tabung suara, dan pegangan angklung. Pegang pada bagian rangka dengan nyaman agar tabung dapat bergetar bebas.",
            ],
            [
                "Teknik menggoyangkan",
                "Goyangkan angklung ke kiri dan kanan secara teratur. Jaga pergelangan tangan tetap rileks dan hentikan gerakan sesuai durasi nada yang diinginkan.",
            ],
            [
                "Mengenal nada dan aba-aba",
                "Setiap angklung memiliki nada tertentu. Dalam kelompok, pemain mengikuti aba-aba konduktor atau notasi angka agar nada tersusun menjadi melodi.",
            ],
            [
                "Bermain bersama",
                "Latih pola nada sederhana bersama kelompok. Dengarkan pemain lain, jaga tempo, dan tunggu aba-aba sebelum memainkan nada.",
            ],
        ],
    },
];
const sanggarData = [
    {
        id: "gayo",
        name: "Sanggar Gayo Lues",
        type: "Komunitas tari",
        location: "Gayo Lues, Aceh",
        focus: "Tari Saman",
        icon: "users",
        maestro: "Pengajar Tari Saman",
        activity: "Latihan gerak & ritme",
        about: "Komunitas belajar dan pelestarian Tari Saman yang menekankan kekompakan, disiplin, dan pewarisan pengetahuan tari antargenerasi.",
        programs: [
            "Pengenalan sejarah dan nilai Tari Saman",
            "Latihan posisi dasar dan pola tepukan",
            "Latihan kelompok dan penguatan kekompakan",
        ],
        course: "saman",
    },
    {
        id: "sekar",
        name: "Sanggar Sekar Arum",
        type: "Sanggar seni tari",
        location: "Yogyakarta",
        focus: "Tari tradisional",
        icon: "flower-2",
        maestro: "Maestro tari tradisional",
        activity: "Kelas gerak & ekspresi",
        about: "Ruang belajar seni tari tradisional yang berfokus pada pengenalan gerak, irama, ekspresi, dan sikap saat membawakan tarian daerah.",
        programs: [
            "Pengenalan ragam gerak tradisional",
            "Latihan dasar ritme dan ekspresi",
            "Praktik tari dalam kelompok",
        ],
        course: "saman",
    },
    {
        id: "sumba",
        name: "Komunitas Tenun Sumba",
        type: "Komunitas perajin",
        location: "Sumba, Nusa Tenggara Timur",
        focus: "Tenun ikat",
        icon: "shapes",
        maestro: "Perajin dan maestro tenun",
        activity: "Belajar motif & teknik tenun",
        about: "Komunitas perajin yang menjaga pengetahuan tentang motif, bahan, dan proses pembuatan kain tenun ikat Sumba melalui kegiatan belajar dan praktik.",
        programs: ["Mengenal motif dan makna kain", "Pengenalan serat dan pewarnaan", "Praktik dasar proses tenun"],
        course: "batik",
    },
];

// ==============================================================
// TEMA CAROUSEL "Explore by theme" (halaman Explore)
// - nama  : judul label biru. HARUS sama dengan kategori di data di atas (Tari, Kerajinan, ...)
//           kalau ingin klik kartu memfilter koleksi. "Semua kategori" = tampilkan semua.
// - teks  : deskripsi yang muncul di kartu tengah
// - foto  : path gambar (mis. "images/tema/tari.jpg"). Kosong = pakai ikon + warna gradasi
// - ikon  : nama ikon Lucide (dipakai jika foto kosong)
// - warna : gradasi latar (dipakai jika foto kosong / saat foto belum termuat)
// ==============================================================
const themeData = [
    {
        nama: "Tari",
        ikon: "music-2",
        warna: "linear-gradient(145deg,#d78b58,#773c32)",
        teks: "Tarian tradisional dari berbagai daerah Indonesia.",
        foto: "images/tema/tari saman.jpg",
        galeri: [
            { foto: "images/tema/tari saman.jpg", nama: "Tari Saman" },
            { foto: "images/tema/tari reog.jpg", nama: "Tari Reog" },
            { foto: "images/tema/tari piring.jpg", nama: "Tari Piring" },
        ],
    },
    {
        nama: "Kerajinan",
        ikon: "palette",
        warna: "linear-gradient(145deg,#c49a65,#68452f)",
        teks: "Karya seni, kain, dan kerajinan yang dibuat dengan keterampilan turun-temurun.",
        foto: "images/tema/topeng barong.jpg",
        galeri: [
            { foto: "images/tema/topeng barong.jpg", nama: "Topeng Barong" },
            { foto: "images/tema/wayang kulit.jpg", nama: "Wayang Kulit" },
            { foto: "images/tema/Batik.jpg", nama: "Batik" },
        ],
    },
    {
        nama: "Musik",
        ikon: "music",
        warna: "linear-gradient(145deg,#78a68c,#285a50)",
        teks: "Kenali alat musik dan tradisi bunyi yang hidup di tengah masyarakat.",
        foto: "images/tema/angklung.jpg",
        galeri: [
            { foto: "images/tema/angklung.jpg", nama: "Angklung" },
            { foto: "images/tema/gambus.webp", nama: "Gambus" },
            { foto: "images/tema/kendang.webp", nama: "Kendang" },
            { foto: "images/tema/saron.webp", nama: "Saron" },
            { foto: "images/tema/sasando.webp", nama: "Sasando" },
        ],
    },
    {
        nama: "Pertunjukan",
        ikon: "drama",
        warna: "linear-gradient(145deg,#a68aaf,#514064)",
        teks: "Cerita, gerak, dan ekspresi dalam seni pertunjukan Nusantara.",
        foto: "images/tema/Reog Ponorogo.jpg",
        galeri: [
            { foto: "images/tema/Reog Ponorogo.jpg", nama: "Reog Ponorogo" },
            { foto: "images/tema/Kecak.jpg", nama: "Kecak" },
            { foto: "images/tema/Wayang.jpeg", nama: "Wayang" },
            { foto: "images/tema/Ketoprak.jpg", nama: "Ketoprak" },
        ],
    },
    {
        nama: "Upacara Adat",
        ikon: "flame",
        warna: "linear-gradient(145deg,#d9a05e,#86452e)",
        teks: "Tradisi dan upacara yang memiliki makna bagi masyarakat.",
        foto: "images/tema/Ngaben.webp",
        galeri: [
            { foto: "images/tema/Ngaben.webp", nama: "Ngaben" },
            { foto: "images/tema/Rambu Solo.jpg", nama: "Rambu Solo" },
            { foto: "images/tema/Bakar Batu.webp", nama: "Bakar Batu" },
            { foto: "images/tema/Tabuik.webp", nama: "Tabuik" },
        ],
    },
    {
        nama: "Kuliner",
        ikon: "utensils",
        warna: "linear-gradient(145deg,#c8643a,#7a2e1a)",
        teks: "Masakan dan tradisi makan yang diwariskan dari generasi ke generasi.",
        foto: "images/tema/rendang.png",
        galeri: [
            { foto: "images/tema/rendang.png", nama: "Rendang" },
            { foto: "images/tema/rawon.jpg", nama: "Rawon" },
            { foto: "images/tema/kerak telor.jpg", nama: "Kerak Telor" },
            { foto: "images/tema/papeda.webp", nama: "Papeda" },
        ],
    },
    {
        nama: "Arsitektur",
        ikon: "house",
        warna: "linear-gradient(145deg,#8fa1b3,#3f4f63)",
        teks: "Rumah adat dan bangunan tradisional dengan makna filosofis.",
        foto: "images/tema/Rumah Gadang.jpg",
        galeri: [
            { foto: "images/tema/Rumah Gadang.jpg", nama: "Rumah Gadang" },
            { foto: "images/tema/Rumah Bolon.jpeg", nama: "Rumah Bolon" },
            { foto: "images/tema/Rumah Joglo.webp", nama: "Rumah Joglo" },
            { foto: "images/tema/Mbaru Niang.jpeg", nama: "Mbaru Niang" },
        ],
    },
    {
        nama: "Bahasa & Aksara",
        ikon: "book-open",
        warna: "linear-gradient(145deg,#b5a06a,#5d4d2a)",
        teks: "Bahasa daerah dan aksara tradisional sebagai penanda identitas.",
        foto: "images/tema/Aksara Batak.jpg",
        galeri: [
            { foto: "images/tema/Aksara Batak.jpg", nama: "Aksara Batak" },
            { foto: "images/tema/Aksara Jawa.png", nama: "Aksara Jawa" },
            { foto: "images/tema/Aksara Ulu.jpeg", nama: "Aksara Ulu" },
            { foto: "images/tema/Aksara Lontara.jpg", nama: "Aksara Lontara" },
        ],
    },
    {
        nama: "Semua kategori",
        ikon: "landmark",
        warna: "linear-gradient(145deg,#8c9ba8,#465363)",
        teks: "Lihat seluruh koleksi warisan budaya dari berbagai wilayah Indonesia.",
        foto: "images/tema/Candi Borobudur.jpeg",
        galeri: [
            { foto: "images/tema/Candi Borobudur.jpeg", nama: "Candi Borobudur" },
            { foto: "images/tema/Ragam Pakaian Adat.jpeg", nama: "Ragam Pakaian Adat" },
            { foto: "images/tema/Candi Prambanan.jpeg", nama: "Candi Prambanan" },
        ],
    },
];