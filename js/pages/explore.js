// ==============================================================
// HALAMAN [EXPLORE]  (state.page = "catalog")
// Menu utama: Jelajah
// Isi: hero + pencarian, carousel tema (slideshow saat tema dipilih), Koleksi pilihan, Temuan terbaru
// Teks & gambar carousel tema: ubah di js/data/data.js (themeData)
// Gaya (css/style.css): [EXPLORE] .explore-*, .theme-*  dan  [KATALOG] .culture-card
// ==============================================================

Pages.catalog = {
    title: "Jelajah",
    render() {
        return `
<section class="explore-hero">
  <div class="explore-hero-copy"><span class="eyebrow">RUANG JELAJAH SVARANUSA</span><h1>Temukan cerita di balik<br><em>warisan budaya Indonesia.</em></h1><p>Jelajahi tradisi, karya, musik, dan kisah dari berbagai daerah. Mulai dari hal yang menarik rasa ingin tahumu.</p>
    <div class="explore-search"><i data-lucide="search"></i><input id="catalogSearch" type="search" placeholder="Cari budaya, daerah, atau cerita…"><button type="button" id="exploreSearchBtn">Jelajahi</button></div>
    <div class="explore-hero-meta"><span><i data-lucide="sparkles"></i> Cerita pilihan Nusantara</span><span><i data-lucide="map-pin"></i> Dari berbagai daerah Indonesia</span></div>
  </div><div class="explore-hero-art"><div class="explore-art-orbit orbit-one"></div><div class="explore-art-orbit orbit-two"></div><div class="explore-art-center"><i data-lucide="landmark"></i><span>JEJAK<br>NUSANTARA</span></div><span class="explore-art-note note-top">Ragam tradisi</span><span class="explore-art-note note-bottom">Cerita lintas generasi</span></div>
</section>
<section class="explore-section explore-theme-section">
<div class="explore-section-head"><div><span class="eyebrow">MULAI MENJELAJAH</span><h2>Jelajahi berdasarkan tema</h2><p>Pilih kartu tema untuk melihatnya lebih dekat, lalu klik kembali untuk menjelajahi koleksinya.</p></div><span class="explore-count">Pilih tema favoritmu</span></div>
<div class="theme-carousel" id="themeCarousel" aria-label="Jelajahi tema budaya">
  <div class="theme-carousel-track">
    ${themeData
        .map(
            (t, i) =>
                `<button class="theme-slide" type="button" data-theme="${t.nama}" data-theme-index="${i}" aria-label="Pilih tema ${t.nama}"><span class="theme-slide-art${t.foto ? " has-img" : ""}" style="background:${t.warna}"><i data-lucide="${t.ikon}"></i>${t.foto ? `<img src="${fotoSrc(t.foto)}" alt="${t.nama}" data-foto="${t.foto}" onerror="fotoFallback(this)">` : ""}</span><span class="theme-slide-info"><strong>${t.nama}</strong><span class="tsd">${t.teks}</span></span></button>`,
        )
        .join("")}
  </div>
  <div class="theme-carousel-hint"><span><i data-lucide="mouse-pointer-click"></i> Klik kartu untuk memilih tema</span><span class="theme-nav"><button type="button" id="themePrev" aria-label="Tema sebelumnya"><i data-lucide="chevron-left"></i></button><b id="themeCarouselPosition">05 / 09</b><button type="button" id="themeNext" aria-label="Tema berikutnya"><i data-lucide="chevron-right"></i></button></span></div>
</div>
</section>
<section class="explore-section"><div class="explore-section-head"><div><span class="eyebrow">DIKURASI UNTUKMU</span><h2>Koleksi pilihan</h2><p>Kenali beberapa warisan budaya yang menyimpan cerita dan makna.</p></div><button class="explore-see-all" type="button" data-show-all>Jelajahi semua <i data-lucide="arrow-right"></i></button></div><div id="featuredResults">${cultureCards(data.slice(0, 3))}</div></section>
<section class="explore-section explore-latest"><div class="explore-section-head"><div><span class="eyebrow">TEMUKAN LEBIH BANYAK</span><h2>Temuan terbaru</h2><p>Jelajahi koleksi lainnya dari berbagai wilayah Indonesia.</p></div></div>
<div class="toolbar explore-toolbar"><div class="searchbox"><i data-lucide="search"></i><input id="exploreFilterSearch" placeholder="Saring koleksi…"></div><select id="categoryFilter"><option>Semua kategori</option>${["Tari", "Kerajinan", "Musik", "Pertunjukan", "Upacara Adat", "Kuliner", "Arsitektur", "Bahasa & Aksara"].map((x) => `<option>${x}</option>`).join("")}</select><select id="statusFilter"><option>Semua status</option><option>Lestari</option><option>Terancam</option></select></div><div id="catalogResults">${cultureCards(data.slice(3))}</div></section>`;
    },
    mount() {
        let activeExploreQuery = "";
        let filter = () => {
            let q = ($("#exploreFilterSearch")?.value || activeExploreQuery).toLowerCase(),
                cat = $("#categoryFilter").value,
                st = $("#statusFilter").value;
            let list = data.filter(
                (d) =>
                    (d.name + " " + d.place + " " + d.category + " " + d.desc).toLowerCase().includes(q) &&
                    (cat === "Semua kategori" || d.category === cat) &&
                    (st === "Semua status" || d.status === st),
            );
            $("#catalogResults").innerHTML = cultureCards(list);
            icons();
        };
        let searchExplore = () => {
            activeExploreQuery = $("#catalogSearch").value.trim();
            $("#exploreFilterSearch").value = activeExploreQuery;
            filter();
            $("#catalogResults").scrollIntoView({ behavior: "smooth", block: "start" });
        };
        $("#exploreSearchBtn").onclick = searchExplore;
        $("#catalogSearch").addEventListener("keydown", (e) => {
            if (e.key === "Enter") searchExplore();
        });
        $("#exploreFilterSearch").oninput = filter;
        $("#categoryFilter").onchange = filter;
        $("#statusFilter").onchange = filter;

        const slides = $$(".theme-slide"),
            N = slides.length,
            car = $("#themeCarousel"),
            track = $(".theme-carousel-track");
        let ai = Math.floor(N / 2);

        const getThemeGallery = (idx) => {
            const t = themeData[idx];
            const items = [];
            const seen = new Set();
            const pushItem = (src, label = "") => {
                if (!src || seen.has(src)) return;
                seen.add(src);
                items.push({ src, label });
            };

            if (Array.isArray(t.galeri)) {
                t.galeri.forEach((g) => {
                    if (typeof g === "string") pushItem(g, t.nama);
                    else if (g && g.foto) pushItem(g.foto, g.nama || t.nama);
                });
            }

            data.filter(
                (d) =>
                    d.foto &&
                    (t.nama === "Semua kategori" || d.category.toLowerCase() === t.nama.toLowerCase()),
            ).forEach((d) => pushItem(d.foto, d.name));

            if (!items.length && t.foto) pushItem(t.foto, t.nama);
            return items;
        };

        const setSlideImage = (art, src, label) => {
            let img = art.querySelector("img");
            if (!img) {
                img = document.createElement("img");
                art.appendChild(img);
            }
            art.classList.add("has-img");
            img.classList.remove("is-fade");
            void img.offsetWidth;
            img.dataset.foto = src;
            delete img.dataset.coba;
            img.alt = label || "";
            img.onerror = () => fotoFallback(img);
            img.src = fotoSrc(src);
            img.classList.add("is-fade");

            let badge = art.querySelector(".theme-slide-badge");
            if (label) {
                if (!badge) {
                    badge = document.createElement("span");
                    badge.className = "theme-slide-badge";
                    art.appendChild(badge);
                }
                badge.textContent = label;
            } else if (badge) {
                badge.remove();
            }
        };

        const resetSlideImage = (art, idx) => {
            const t = themeData[idx];
            const badge = art.querySelector(".theme-slide-badge");
            if (badge) badge.remove();

            let img = art.querySelector("img");
            if (t.foto) {
                setSlideImage(art, t.foto, "");
            } else {
                if (img) img.remove();
                art.classList.remove("has-img");
            }
        };

        let slideTimer = null;
        let activeSlideIdx = null;

        const stopActiveSlideshow = () => {
            if (slideTimer) {
                clearInterval(slideTimer);
                slideTimer = null;
            }
            if (activeSlideIdx !== null && slides[activeSlideIdx]) {
                const art = slides[activeSlideIdx].querySelector(".theme-slide-art");
                if (art) resetSlideImage(art, activeSlideIdx);
            }
            activeSlideIdx = null;
        };

        const startSelectedSlideshow = (idx) => {
            stopActiveSlideshow();
            const b = slides[idx];
            if (!b) return;
            activeSlideIdx = idx;

            const gallery = getThemeGallery(idx);
            if (!gallery.length) return;

            const art = b.querySelector(".theme-slide-art");
            let step = 0;
            setSlideImage(art, gallery[0].src, gallery[0].label);

            if (gallery.length > 1) {
                slideTimer = setInterval(() => {
                    if (!car.isConnected) {
                        stopActiveSlideshow();
                        return;
                    }
                    step = (step + 1) % gallery.length;
                    setSlideImage(art, gallery[step].src, gallery[step].label);
                }, 1400);
            }
        };

        const CW = 360,
            CH = 420,
            SW = [360, 240, 224, 210, 198],
            SH = [420, 372, 336, 306, 280],
            G = [0, 126, 104, 88, 76],
            GC = [0, 126, 230, 318, 394];
        const layout = () => {
            if (!car.isConnected) return;
            const w = car.clientWidth || 900;
            let md = 4,
                s = 1;
            for (; md >= 1; md--) {
                s = Math.min(1, (w - 16) / (CW + 2 * GC[md]));
                if (s >= 0.62 || md === 1) break;
            }
            track.style.height = Math.round(CH * s + 12) + "px";
            slides.forEach((b, i) => {
                const d = i - ai,
                    a = Math.min(Math.abs(d), 4),
                    vis = Math.abs(d) <= md,
                    wd = SW[a] * s,
                    ht = SH[a] * s,
                    half = (CW * s) / 2;
                let x = d === 0 ? -wd / 2 : d < 0 ? -half - GC[a] * s : half + GC[a] * s - wd;
                b.style.width = wd + "px";
                b.style.height = ht + "px";
                b.style.top = (CH * s - ht) / 2 + 6 + "px";
                b.style.transform = `translateX(${x}px)`;
                b.style.zIndex = 20 - Math.abs(d);
                b.style.opacity = vis ? 1 : 0;
                b.style.pointerEvents = vis ? "auto" : "none";
                b.tabIndex = vis ? 0 : -1;
                b.classList.toggle("is-active", d === 0);
                b.setAttribute("aria-pressed", d === 0 ? "true" : "false");
            });
            $("#themeCarouselPosition").textContent =
                `${String(ai + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}`;
        };
        const go = (i) => {
            ai = (i + N) % N;
            layout();
            startSelectedSlideshow(ai);
        };
        slides.forEach((b) => {
            const idx = Number(b.dataset.themeIndex);
            b.onclick = () => {
                if (idx !== ai) {
                    go(idx);
                    return;
                }
                $("#categoryFilter").value = b.dataset.theme;
                filter();
                $("#catalogResults").scrollIntoView({ behavior: "smooth", block: "start" });
            };
        });
        $("#themePrev").onclick = () => go(ai - 1);
        $("#themeNext").onclick = () => go(ai + 1);
        car.addEventListener("keydown", (e) => {
            if (e.key === "ArrowLeft") {
                e.preventDefault();
                go(ai - 1);
            }
            if (e.key === "ArrowRight") {
                e.preventDefault();
                go(ai + 1);
            }
        });
        let sx = null;
        car.addEventListener("pointerdown", (e) => {
            sx = e.clientX;
        });
        car.addEventListener("pointerup", (e) => {
            if (sx !== null && Math.abs(e.clientX - sx) > 60) {
                go(ai + (e.clientX < sx ? 1 : -1));
                car.dataset.swiped = "1";
                setTimeout(() => delete car.dataset.swiped, 50);
            }
            sx = null;
        });
        slides.forEach((b) =>
            b.addEventListener(
                "click",
                (e) => {
                    if (car.dataset.swiped) e.stopImmediatePropagation();
                },
                true,
            ),
        );
        window.__themeLayout = layout;
        layout();
        startSelectedSlideshow(ai);
        $("[data-show-all]").onclick = () => {
            $("#categoryFilter").value = "Semua kategori";
            $("#statusFilter").value = "Semua status";
            $("#exploreFilterSearch").value = "";
            activeExploreQuery = "";
            filter();
            $("#catalogResults").scrollIntoView({ behavior: "smooth", block: "start" });
        };
    },
};