// ==============================================================
// CORE: [POP-UP & DROPDOWN] dialog kelas belajar, profil sanggar,
// detail budaya, detail acara, serta dropdown cari & notifikasi
// ==============================================================

let activeCourse = null,
    activeLesson = 0;

function ensureLearningDialog() {
    let d = $("#learningDialog");
    if (!d) {
        d = document.createElement("dialog");
        d.id = "learningDialog";
        d.className = "learning-dialog";
        d.innerHTML =
            '<button class="learning-close" type="button" aria-label="Tutup" data-close-learning><i data-lucide="x"></i></button><div id="learningDialogBody"></div>';
        document.body.appendChild(d);
        d.addEventListener("click", (e) => {
            if (e.target === d) d.close();
        });
        d.addEventListener("close", () => {
            if (state.page === "learn" || state.page === "dashboard") render();
        });
        d.querySelector("[data-close-learning]").onclick = () => d.close();
    }
    return d;
}

function openCourse(id) {
    activeCourse = courseData.find((x) => x.id === id);
    if (!activeCourse) return;
    let done = JSON.parse(localStorage.getItem("nl_course_" + id) || "[]");
    activeLesson = activeCourse.modules.findIndex((m, i) => !done.includes(i));
    if (activeLesson < 0) activeLesson = 0;
    renderCourseLesson();
    let d = ensureLearningDialog();
    d.showModal();
    icons();
}

function renderCourseLesson() {
    let d = ensureLearningDialog(),
        done = JSON.parse(localStorage.getItem("nl_course_" + activeCourse.id) || "[]"),
        m = activeCourse.modules[activeLesson],
        pct = Math.round((done.length / activeCourse.modules.length) * 100);

    $("#learningDialogBody").innerHTML =
        `<div class="lesson-topline"><span class="eyebrow">RUANG PEMBELAJARAN</span><span class="learn-level">${activeCourse.level}</span></div>` +
        `<h2>${activeCourse.title}</h2>` +
        `<p class="lesson-sub">${activeCourse.category} · Materi ${activeLesson + 1} dari ${activeCourse.modules.length}</p>` +
        `<div class="lesson-progress"><span style="width:${pct}%"></span></div>` +
        `<div class="lesson-layout">` +
        `<aside class="lesson-list"><strong>Daftar materi</strong>${activeCourse.modules
            .map(
                (x, i) =>
                    `<button class="lesson-nav ${i === activeLesson ? "active" : ""} ${done.includes(i) ? "completed" : ""}" data-lesson="${i}"><span>${done.includes(i) ? "✓" : String(i + 1).padStart(2, "0")}</span>${x[0]}</button>`,
            )
            .join("")}</aside>` +
        `<article class="lesson-content"><span class="eyebrow">MATERI PEMBELAJARAN</span><h3>${m[0]}</h3><p>${m[1]}</p>` +
        `<div class="lesson-tip"><i data-lucide="lightbulb"></i><span><strong>Tips belajar</strong><br>Baca materi dengan saksama, lalu praktikkan secara bertahap. Jika belajar teknik yang membutuhkan alat, utamakan keselamatan dan pendampingan maestro.</span></div>` +
        `<div class="lesson-actions">` +
        `<button class="btn btn-light" data-prev-lesson ${activeLesson === 0 ? "disabled" : ""}>Sebelumnya</button>` +
        `<button class="btn btn-primary" data-complete-lesson>${done.includes(activeLesson) ? "Sudah selesai ✓" : "Tandai selesai"} <i data-lucide="check"></i></button>` +
        `<button class="btn btn-light" data-next-lesson ${activeLesson === activeCourse.modules.length - 1 ? "disabled" : ""}>Berikutnya <i data-lucide="arrow-right"></i></button>` +
        `</div>` +
        `<small class="lesson-saved">Progres tersimpan otomatis di browser ini · ${done.length}/${activeCourse.modules.length} materi selesai</small>` +
        `</article></div>`;

    $$("[data-lesson]").forEach(
        (b) =>
            (b.onclick = () => {
                activeLesson = Number(b.dataset.lesson);
                renderCourseLesson();
            }),
    );

    $("[data-prev-lesson]").onclick = () => {
        if (activeLesson > 0) {
            activeLesson--;
            renderCourseLesson();
        }
    };

    $("[data-next-lesson]").onclick = () => {
        if (activeLesson < activeCourse.modules.length - 1) {
            activeLesson++;
            renderCourseLesson();
        }
    };

    $("[data-complete-lesson]").onclick = () => {
        let list = JSON.parse(localStorage.getItem("nl_course_" + activeCourse.id) || "[]");
        if (!list.includes(activeLesson)) list.push(activeLesson);
        localStorage.setItem("nl_course_" + activeCourse.id, JSON.stringify(list));
        if (activeLesson < activeCourse.modules.length - 1) activeLesson++;
        renderCourseLesson();
        if (state.page === "learn" || state.page === "dashboard") render();
        if (list.length === activeCourse.modules.length) {
            toast("Selamat! Semua materi kelas telah diselesaikan.");
        }
    };

    icons();
}

function openSanggar(id) {
    let x = sanggarData.find((v) => v.id === id);
    if (!x) return;
    let d = ensureLearningDialog();
    $("#learningDialogBody").innerHTML =
        `<div class="sanggar-detail-hero"><div class="sanggar-detail-icon"><i data-lucide="${x.icon}"></i></div><span class="eyebrow">${x.type}</span><h2>${x.name}</h2><p>${x.location} · ${x.focus}</p></div>` +
        `<div class="sanggar-detail-body"><div class="sanggar-maestro"><i data-lucide="award"></i><div><small>Pengajar / maestro</small><strong>${x.maestro}</strong></div></div>` +
        `<h3>Tentang komunitas</h3><p>${x.about}</p>` +
        `<h3>Kegiatan dan program</h3><ul>${x.programs.map((v) => `<li>${v}</li>`).join("")}</ul>` +
        `<div class="lesson-tip"><i data-lucide="book-open"></i><span><strong>Belajar bersama komunitas</strong><br>Materi pengantar tersedia di ruang Belajar SvaraNusa. Untuk latihan langsung, hubungi komunitas melalui pengelola sanggar setempat.</span></div>` +
        `<button class="btn btn-primary" id="openSanggarCourse">Buka kelas terkait <i data-lucide="arrow-right"></i></button></div>`;
    d.showModal();
    $("#openSanggarCourse").onclick = () => {
        d.close();
        state.page = "learn";
        render();
        setTimeout(() => openCourse(x.course), 30);
    };
    icons();
}

function openCulture(name) {
    let d = data.find((x) => x.name === name);
    if (!d) return;
    $("#detailTitle").textContent = d.name;
    $("#detailText").textContent = d.desc;

    let vis = $("#detailVisual");
    if (d.foto) {
        vis.style.background = `url("${d.foto}") center/cover no-repeat`;
    } else {
        vis.style.background = d.tone;
    }

    $("#detailMeta").innerHTML = `<span>${d.place}</span><span>${d.category}</span><span>${d.status}</span>`;
    $("#detailAction").onclick = () => {
        let saved = JSON.parse(localStorage.getItem("nl_saved") || "[]");
        if (!saved.includes(d.name)) saved.push(d.name);
        localStorage.setItem("nl_saved", JSON.stringify(saved));
        toast("Warisan ditambahkan ke daftar simpan.");
        $("#detailDialog").close();
    };
    $("#detailDialog").showModal();
    icons();
}
$("#closeDetail").onclick = () => $("#detailDialog").close();

function openEventDetail(index) {
    const e = events[index];
    if (!e) return;
    const defaultDescriptions = [
        "Festival Budaya Nusantara merupakan agenda perayaan keberagaman budaya Indonesia.",
        "Kelas Membatik Pemula merupakan kegiatan belajar pengenalan dasar seni membatik.",
        "Pameran Tenun Nusantara merupakan agenda untuk mengenal ragam karya dan tradisi tenun Indonesia.",
    ];
    $("#eventTitle").textContent = e[1];
    $("#eventDescription").textContent = e[4] || defaultDescriptions[index] || "Informasi acara sesuai daftar agenda.";
    $("#eventMeta").innerHTML =
        `<span><b>Tanggal:</b> ${e[0]}</span><span><b>Lokasi:</b> ${e[2]}</span><span><b>Tiket:</b> ${e[3]}</span>`;
    $("#eventDialog").showModal();
    icons();
}
$("#closeEvent").onclick = () => $("#eventDialog").close();
$("#eventCloseBtn").onclick = () => $("#eventDialog").close();
$("#eventDialog").addEventListener("click", (e) => {
    if (e.target === $("#eventDialog")) $("#eventDialog").close();
});
$("#detailDialog").addEventListener("click", (e) => {
    if (e.target === $("#detailDialog")) $("#detailDialog").close();
});

// ==============================================================
// DROPDOWN CARI & NOTIFIKASI DI TOPBAR
// ==============================================================
const topSearch = document.createElement("button");
topSearch.className = "icon-btn";
topSearch.id = "topSearchBtn";
topSearch.title = "Cari di website";
topSearch.innerHTML = '<i data-lucide="search"></i>';
$("#notifBtn").before(topSearch);

function closeTopPopovers() {
    $$(".nav-popover.open").forEach((el) => el.classList.remove("open"));
}

function ensureSearchPopover() {
    let pop = $("#searchPopover");
    if (pop) return pop;

    pop = document.createElement("div");
    pop.id = "searchPopover";
    pop.className = "nav-popover nav-popover-search";
    pop.innerHTML = `
        <div class="nav-pop-head">
            <div class="nav-search-box">
                <i data-lucide="search"></i>
                <input id="quickSearchInput" type="search" placeholder="Cari warisan, agenda, sanggar, atau kelas...">
            </div>
        </div>
        <div class="nav-pop-body" id="quickSearchResults"></div>
    `;

    const wrap = topSearch.parentElement;
    wrap.style.position = "relative";
    wrap.appendChild(pop);

    const input = $("#quickSearchInput", pop);
    const box = $("#quickSearchResults", pop);

    function renderQuickResults(raw) {
        const q = raw.trim().toLowerCase();
        if (!q) {
            box.innerHTML = `
                <div class="nav-pop-section">Pintasan cepat</div>
                <button type="button" class="nav-pop-item" data-jump-page="catalog"><i data-lucide="compass"></i><div><strong>Katalog Warisan</strong><small>Jelajahi seluruh koleksi budaya</small></div></button>
                <button type="button" class="nav-pop-item" data-jump-page="map"><i data-lucide="map"></i><div><strong>Peta Budaya</strong><small>Lihat sebaran warisan Nusantara</small></div></button>
                <button type="button" class="nav-pop-item" data-jump-page="agenda"><i data-lucide="calendar"></i><div><strong>Agenda Budaya</strong><small>Cek jadwal festival dan pameran</small></div></button>
                <button type="button" class="nav-pop-item" data-jump-page="learn"><i data-lucide="graduation-cap"></i><div><strong>Kelas Belajar</strong><small>Ikuti modul praktik budaya</small></div></button>
            `;
        } else {
            const results = [];
            data.filter((d) => d.name.toLowerCase().includes(q) || d.place.toLowerCase().includes(q) || d.category.toLowerCase().includes(q))
                .slice(0, 4)
                .forEach((d) => results.push({ type: "warisan", icon: "sparkles", title: d.name, sub: `${d.place} · ${d.category}`, key: d.name }));

            events.forEach((e, idx) => {
                if ((e[1] + " " + e[2]).toLowerCase().includes(q)) {
                    results.push({ type: "agenda", icon: "calendar", title: e[1], sub: `${e[0]} · ${e[2]}`, key: idx });
                }
            });

            sanggarData.filter((s) => (s.name + " " + s.location + " " + s.focus).toLowerCase().includes(q))
                .slice(0, 3)
                .forEach((s) => results.push({ type: "sanggar", icon: "users", title: s.name, sub: `${s.location} · ${s.type}`, key: s.id }));

            courseData.filter((c) => (c.title + " " + c.category).toLowerCase().includes(q))
                .slice(0, 3)
                .forEach((c) => results.push({ type: "kelas", icon: "book-open", title: c.title, sub: `${c.category} · ${c.level}`, key: c.id }));

            Object.keys(titles)
                .filter((k) => titles[k].toLowerCase().includes(q))
                .slice(0, 3)
                .forEach((k) => results.push({ type: "page", icon: "layout-grid", title: titles[k], sub: "Halaman", key: k }));

            box.innerHTML = results.length
                ? results
                      .map(
                          (r) =>
                              `<button type="button" class="nav-pop-item" data-res-type="${r.type}" data-res-key="${String(r.key).replace(/"/g, "&quot;")}"><i data-lucide="${r.icon}"></i><div><strong>${r.title}</strong><small>${r.sub}</small></div></button>`,
                      )
                      .join("")
                : `<div class="nav-pop-empty">Tidak ada hasil untuk "<strong>${raw}</strong>".</div>`;
        }

        $$("[data-jump-page]", box).forEach((b) => {
            b.onclick = () => {
                closeTopPopovers();
                state.page = b.dataset.jumpPage;
                render();
            };
        });

        $$("[data-res-type]", box).forEach((b) => {
            b.onclick = () => {
                const { resType, resKey } = b.dataset;
                closeTopPopovers();
                if (resType === "warisan") {
                    state.page = "catalog";
                    render();
                    setTimeout(() => openCulture(resKey), 40);
                } else if (resType === "agenda") {
                    state.page = "agenda";
                    render();
                    setTimeout(() => openEventDetail(Number(resKey)), 40);
                } else if (resType === "sanggar") {
                    state.page = "sanggar";
                    render();
                    setTimeout(() => openSanggar(resKey), 40);
                } else if (resType === "kelas") {
                    state.page = "learn";
                    render();
                    setTimeout(() => openCourse(resKey), 40);
                } else if (resType === "page") {
                    state.page = resKey;
                    render();
                }
            };
        });

        icons();
    }

    input.oninput = () => renderQuickResults(input.value);
    renderQuickResults("");
    return pop;
}

async function ensureNotifPopover() {
    let pop = $("#notifPopover");
    if (!pop) {
        pop = document.createElement("div");
        pop.id = "notifPopover";
        pop.className = "nav-popover nav-popover-notif";
        const wrap = $("#notifBtn").parentElement;
        wrap.style.position = "relative";
        wrap.appendChild(pop);
    }

    const items = [];
    if (events.length) {
        const nextEv = events[0];
        items.push({
            icon: "calendar",
            title: `Agenda terdekat: ${nextEv[1]}`,
            sub: `${nextEv[0]} · ${nextEv[2]} (${nextEv[3]})`,
            action: () => {
                state.page = "agenda";
                render();
            },
        });
    }

    const role = localStorage.getItem("nl_role") || "user";
    if (role === "admin" || role === "pemilik") {
        try {
            const [r1, r2, r3] = await Promise.all([
                fetch("api/contribute.php").then((r) => r.json()).catch(() => []),
                fetch("api/agenda.php").then((r) => r.json()).catch(() => []),
                fetch("api/sanggar.php").then((r) => r.json()).catch(() => []),
            ]);
            const pendingCount =
                (Array.isArray(r1) ? r1.filter((x) => x.status_verifikasi === "Menunggu Verifikasi").length : 0) +
                (Array.isArray(r2) ? r2.filter((x) => x.status_verifikasi === "Menunggu Verifikasi").length : 0) +
                (Array.isArray(r3) ? r3.filter((x) => x.status_verifikasi === "Menunggu Verifikasi").length : 0);

            if (pendingCount > 0) {
                items.unshift({
                    icon: "shield-check",
                    title: `${pendingCount} kiriman menunggu verifikasi`,
                    sub: "Buka Panel Admin untuk meninjau kiriman pengguna.",
                    action: () => {
                        state.page = "admin";
                        render();
                    },
                });
            }
        } catch (err) {}
    }

    items.push({
        icon: "sparkles",
        title: `Selamat datang di SvaraNusa, ${state.name || "Pengguna"}!`,
        sub: "Jelajahi warisan budaya, ikuti kelas belajar, atau kirim kontribusi daerah Anda.",
        action: () => {
            state.page = "contribute";
            render();
        },
    });

    pop.innerHTML = `
        <div class="nav-pop-head nav-pop-head-title">
            <strong>Notifikasi</strong>
            <span>${items.length} info</span>
        </div>
        <div class="nav-pop-body">
            ${items
                .map(
                    (it, idx) =>
                        `<button type="button" class="nav-pop-item" data-notif-idx="${idx}"><i data-lucide="${it.icon}"></i><div><strong>${it.title}</strong><small>${it.sub}</small></div></button>`,
                )
                .join("")}
        </div>
    `;

    $$("[data-notif-idx]", pop).forEach((b) => {
        b.onclick = () => {
            const it = items[Number(b.dataset.notifIdx)];
            closeTopPopovers();
            if (it && it.action) it.action();
        };
    });

    icons();
    return pop;
}

topSearch.onclick = (e) => {
    e.stopPropagation();
    const pop = ensureSearchPopover();
    const wasOpen = pop.classList.contains("open");
    closeTopPopovers();
    if (!wasOpen) {
        pop.classList.add("open");
        setTimeout(() => $("#quickSearchInput", pop)?.focus(), 20);
    }
};

$("#notifBtn").onclick = async (e) => {
    e.stopPropagation();
    const pop = await ensureNotifPopover();
    const wasOpen = pop.classList.contains("open");
    closeTopPopovers();
    if (!wasOpen) pop.classList.add("open");
};

document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-popover") && !e.target.closest("#topSearchBtn") && !e.target.closest("#notifBtn")) {
        closeTopPopovers();
    }
});