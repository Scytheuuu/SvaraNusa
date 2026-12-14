// ==============================================================
// CORE: [POP-UP & DROPDOWN] dialog kelas belajar, profil sanggar,
// detail budaya, detail acara, konfirmasi hapus, cari, notifikasi, & chat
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
    let x = sanggarData.find((v) => String(v.id) === String(id));
    if (!x) return;

    const fullAddress = x.address || x.alamat || `${x.name}, ${x.location}`;
    const rawPhone = String(x.phone || x.kontak || "0812-3456-7890").trim();
    const digitsOnly = rawPhone.replace(/\D/g, "");
    const waNumber = digitsOnly.startsWith("0") ? "62" + digitsOnly.slice(1) : digitsOnly;
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${fullAddress}, ${x.location}`)}`;
    const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(`Halo pengelola ${x.name}, saya tertarik untuk belajar langsung (offline) di sanggar.`)}`;

    let d = ensureLearningDialog();
    $("#learningDialogBody").innerHTML =
        `<div class="sanggar-detail-hero"><div class="sanggar-detail-icon"><i data-lucide="${x.icon}"></i></div><span class="eyebrow">${x.type}</span><h2>${x.name}</h2><p>${x.location} · ${x.focus}</p></div>` +
        `<div class="sanggar-detail-body"><div class="sanggar-maestro"><i data-lucide="award"></i><div><small>Pengajar / maestro</small><strong>${x.maestro}</strong></div></div>` +
        `<h3>Tentang komunitas</h3><p>${x.about}</p>` +
        `<h3>Kegiatan dan program</h3><ul>${(x.programs || []).map((v) => `<li>${v}</li>`).join("")}</ul>` +
        `<div style="margin:14px 0;padding:14px 16px;border-radius:14px;border:1px solid #eadfce;background:#fff8f0;">` +
            `<strong style="display:flex;align-items:center;gap:8px;font-size:14px;color:#231914;margin-bottom:8px;"><i data-lucide="map-pin" style="width:17px;height:17px;color:#d48a29;"></i> Informasi Belajar Langsung (Offline)</strong>` +
            `<div style="display:grid;gap:6px;font-size:13.5px;color:#4a3d36;">` +
                `<div><strong>Lokasi / Alamat:</strong> ${fullAddress} (<a href="${mapsUrl}" target="_blank" rel="noopener" style="color:#c47415;font-weight:600;text-decoration:underline;">Buka di Google Maps</a>)</div>` +
                `<div><strong>Kontak / WhatsApp:</strong> <a href="tel:${digitsOnly}" style="color:#231914;font-weight:600;">${rawPhone}</a></div>` +
                `<div><strong>Jadwal / Kegiatan:</strong> ${x.activity || "Hubungi pengelola untuk jadwal latihan tatap muka"}</div>` +
            `</div>` +
        `</div>` +
        `<div class="lesson-tip"><i data-lucide="book-open"></i><span><strong>Belajar online &amp; offline</strong><br>Materi pengantar tersedia di ruang Belajar SvaraNusa. Untuk latihan langsung bersama maestro, hubungi nomor pengelola di atas.</span></div>` +
        `<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">` +
            `<button class="btn btn-primary" id="openSanggarCourse">Buka kelas terkait <i data-lucide="arrow-right"></i></button>` +
            `<a class="btn btn-light" href="${waUrl}" target="_blank" rel="noopener"><i data-lucide="message-circle"></i> Hubungi via WhatsApp</a>` +
        `</div></div>`;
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
// SISTEM NOTIFIKASI AKTIVITAS (LOKAL + LINTAS AKUN DATABASE)
// ==============================================================
function getNotifUid() {
    return localStorage.getItem("nl_user_id") || sessionStorage.getItem("nl_user_id") || "guest";
}

function getNotifKey() {
    return `nl_notifs_${getNotifUid()}`;
}

function getBellNotifs() {
    try {
        return JSON.parse(localStorage.getItem(getNotifKey()) || "[]");
    } catch {
        return [];
    }
}

function updateNotifDot(forceShow = false) {
    const dot = $("#notifBtn .dot");
    if (!dot) return;
    const hasUnread = forceShow || getBellNotifs().some((n) => !n.read);
    dot.style.display = hasUnread ? "block" : "none";
}

function pushBellNotif(title, sub, icon = "bell", page = "dashboard") {
    const list = getBellNotifs();
    list.unshift({
        id: Date.now(),
        title,
        sub,
        icon,
        page,
        time: Date.now(),
        read: false,
    });
    localStorage.setItem(getNotifKey(), JSON.stringify(list.slice(0, 20)));
    updateNotifDot();
}

function formatNotifTime(ts) {
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return "Baru saja";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin} mnt lalu`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} jam lalu`;
    return new Date(ts).toLocaleDateString("id-ID");
}

(function hookApiNotifications() {
    if (window.__svNotifFetchHooked) return;
    window.__svNotifFetchHooked = true;
    const origFetch = window.fetch.bind(window);

    window.fetch = async (input, init = {}) => {
        const url = typeof input === "string" ? input : input?.url || "";
        const method = String(init?.method || "GET").toUpperCase();
        const res = await origFetch(input, init);

        if (["POST", "PUT", "DELETE"].includes(method) && url.includes("api/") && !url.includes("login.php") && !url.includes("register.php") && !url.includes("chat.php")) {
            res.clone()
                .json()
                .then((out) => {
                    if (!res.ok || out?.ok === false) return;
                    const msg = out?.message || "Perubahan berhasil disimpan.";

                    if (url.includes("contribute.php")) {
                        if (method === "POST") pushBellNotif("Kontribusi Dikirim", msg, "send", "profile");
                        else if (method === "PUT") pushBellNotif("Verifikasi Kontribusi", msg, "check-circle-2", "admin");
                        else if (method === "DELETE") pushBellNotif("Kontribusi Dihapus", msg, "trash-2", "admin");
                    } else if (url.includes("agenda.php")) {
                        if (method === "POST") pushBellNotif("Agenda Diajukan", msg, "calendar-plus", "agenda");
                        else if (method === "PUT") pushBellNotif("Verifikasi Agenda", msg, "check-circle-2", "admin");
                        else if (method === "DELETE") pushBellNotif("Agenda Dihapus", msg, "trash-2", "admin");
                    } else if (url.includes("sanggar.php")) {
                        if (method === "POST") pushBellNotif("Sanggar Didaftarkan", msg, "users", "sanggar");
                        else if (method === "PUT") pushBellNotif("Verifikasi Sanggar", msg, "check-circle-2", "admin");
                        else if (method === "DELETE") pushBellNotif("Sanggar Dihapus", msg, "trash-2", "admin");
                    } else if (url.includes("courses.php")) {
                        if (method === "POST") pushBellNotif("Kelas Baru Dipublikasikan", msg, "graduation-cap", "learn");
                        else if (method === "DELETE") pushBellNotif("Kelas Pembelajaran Dihapus", msg, "trash-2", "admin");
                    } else if (url.includes("users.php") && method === "PUT") {
                        pushBellNotif("Akun / Role Diperbarui", msg, "user-cog", "profile");
                    } else if (url.includes("donate.php") && method === "POST") {
                        pushBellNotif("Donasi Berhasil", msg, "heart-handshake", "donate");
                    }
                })
                .catch(() => {});
        }
        return res;
    };
})();

document.addEventListener("DOMContentLoaded", () => updateNotifDot());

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

    const activityList = getBellNotifs().map((n) => ({ ...n, read: true }));
    localStorage.setItem(getNotifKey(), JSON.stringify(activityList));
    updateNotifDot();

    const items = activityList.map((n) => ({
        icon: n.icon || "bell",
        title: n.title,
        sub: `${n.sub} · ${formatNotifTime(n.time)}`,
        action: () => {
            state.page = n.page || "dashboard";
            render();
        },
    }));

    const role = localStorage.getItem("nl_role") || sessionStorage.getItem("nl_role") || "user";
    const uid = getNotifUid();

    try {
        const toRows = (raw) => (Array.isArray(raw) ? raw : raw?.rows || []);
        const isPend = (s) => !s || s.toLowerCase().includes("menunggu");

        const [r1, r2, r3] = await Promise.all([
            fetch("api/contribute.php").then((r) => r.json()).catch(() => []),
            fetch("api/agenda.php").then((r) => r.json()).catch(() => []),
            fetch("api/sanggar.php").then((r) => r.json()).catch(() => []),
        ]);

        const cRows = toRows(r1);
        const aRows = toRows(r2);
        const sRows = toRows(r3);

        if (role === "admin" || role === "pemilik") {
            const pendC = cRows.filter((x) => isPend(x.status_verifikasi));
            const pendA = aRows.filter((x) => isPend(x.status_verifikasi));
            const pendS = sRows.filter((x) => isPend(x.status_verifikasi));
            const totalPending = pendC.length + pendA.length + pendS.length;

            if (totalPending > 0) {
                items.unshift({
                    icon: "shield-check",
                    title: `${totalPending} kiriman menunggu verifikasi`,
                    sub: "Klik untuk meninjau di halaman Verifikasi Admin.",
                    action: () => {
                        state.page = "admin";
                        render();
                    },
                });
            }

            pendC.slice(0, 2).forEach((x) =>
                items.push({
                    icon: "send",
                    title: `Kontribusi Baru: ${x.nama_warisan || "-"}`,
                    sub: `${x.daerah || "-"} · Menunggu persetujuan`,
                    action: () => {
                        state.page = "admin";
                        render();
                    },
                }),
            );
            pendA.slice(0, 2).forEach((x) =>
                items.push({
                    icon: "calendar-plus",
                    title: `Agenda Baru: ${x.nama_acara || "-"}`,
                    sub: `${x.tanggal || "-"} · Menunggu persetujuan`,
                    action: () => {
                        state.page = "admin";
                        render();
                    },
                }),
            );
            pendS.slice(0, 2).forEach((x) =>
                items.push({
                    icon: "users",
                    title: `Sanggar Baru: ${x.nama_sanggar || "-"}`,
                    sub: `${x.lokasi || "-"} · Menunggu persetujuan`,
                    action: () => {
                        state.page = "admin";
                        render();
                    },
                }),
            );
        } else if (uid !== "guest") {
            const mine = [
                ...cRows.filter((x) => String(x.user_id) === String(uid)).map((x) => ({ nama: x.nama_warisan, jenis: "Kontribusi", st: x.status_verifikasi || "Menunggu" })),
                ...aRows.filter((x) => String(x.user_id) === String(uid)).map((x) => ({ nama: x.nama_acara, jenis: "Agenda", st: x.status_verifikasi || "Menunggu" })),
                ...sRows.filter((x) => String(x.user_id) === String(uid)).map((x) => ({ nama: x.nama_sanggar, jenis: "Sanggar", st: x.status_verifikasi || "Menunggu" })),
            ];

            mine.slice(0, 5).forEach((m) => {
                const icon = m.st === "Disetujui" ? "check-circle-2" : m.st === "Ditolak" ? "x-circle" : "clock";
                items.push({
                    icon,
                    title: `${m.jenis} ${m.st}: ${m.nama || "-"}`,
                    sub: m.st === "Disetujui" ? "Sudah dipublikasikan di SvaraNusa." : m.st === "Ditolak" ? "Perlu perbaikan atau ditolak admin." : "Sedang menunggu peninjauan admin.",
                    action: () => {
                        state.page = "profile";
                        render();
                    },
                });
            });
        }
    } catch (err) {}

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

    pop.innerHTML = `
        <div class="nav-pop-head nav-pop-head-title" style="display:flex;justify-content:space-between;align-items:center">
            <strong>Notifikasi</strong>
            <div style="display:flex;gap:10px;align-items:center">
                <span>${items.length} info</span>
                ${activityList.length ? `<button type="button" class="text-link" id="clearNotifsBtn" style="font-size:12px">Bersihkan</button>` : ""}
            </div>
        </div>
        <div class="nav-pop-body">
            ${
                items.length
                    ? items
                          .map(
                              (it, idx) =>
                                  `<button type="button" class="nav-pop-item" data-notif-idx="${idx}"><i data-lucide="${it.icon}"></i><div><strong>${it.title}</strong><small>${it.sub}</small></div></button>`,
                          )
                          .join("")
                    : `<div class="nav-pop-empty">Belum ada notifikasi aktivitas.</div>`
            }
        </div>
    `;

    const clearBtn = $("#clearNotifsBtn", pop);
    if (clearBtn) {
        clearBtn.onclick = async (e) => {
            e.stopPropagation();
            localStorage.removeItem(getNotifKey());
            updateNotifDot();
            await ensureNotifPopover();
        };
    }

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

// ==============================================================
// MODAL KONFIRMASI HAPUS CUSTOM
// ==============================================================
window.confirmAction = (message, title = "Konfirmasi Hapus") =>
    new Promise((resolve) => {
        let d = $("#confirmDialog");
        if (!d) {
            d = document.createElement("dialog");
            d.id = "confirmDialog";
            d.className = "confirm-dialog";
            d.innerHTML = `
                <div class="confirm-dialog-head">
                    <div class="confirm-dialog-icon"><i data-lucide="trash-2"></i></div>
                    <h3 id="confirmDialogTitle"></h3>
                </div>
                <p id="confirmDialogMsg"></p>
                <div class="confirm-dialog-actions">
                    <button type="button" class="btn btn-light" id="confirmNoBtn">Batal</button>
                    <button type="button" class="btn btn-danger" id="confirmYesBtn">Ya, Hapus</button>
                </div>
            `;
            document.body.appendChild(d);
        }

        $("#confirmDialogTitle", d).textContent = title;
        $("#confirmDialogMsg", d).textContent = message;

        const finish = (val) => {
            if (d.open) d.close();
            resolve(val);
        };

        $("#confirmNoBtn", d).onclick = () => finish(false);
        $("#confirmYesBtn", d).onclick = () => finish(true);
        d.onclick = (e) => {
            if (e.target === d) finish(false);
        };
        d.oncancel = (e) => {
            e.preventDefault();
            finish(false);
        };

        d.showModal();
        if (typeof icons === "function") icons();
    });

// ==============================================================
// FLOATING CHAT ADMIN (USER <-> ADMIN / PEMILIK)
// ==============================================================
(function initFloatingChat() {
    const appEl = document.getElementById("app");
    if (!appEl || document.getElementById("floatingChatBtn")) return;

    const btn = document.createElement("button");
    btn.id = "floatingChatBtn";
    btn.type = "button";
    btn.className = "fchat-btn";
    btn.innerHTML = `<i data-lucide="message-circle"></i><span>Chat Admin</span>`;

    const box = document.createElement("div");
    box.id = "floatingChatBox";
    box.className = "fchat-box hidden";
    box.innerHTML = `
        <div class="fchat-head">
            <div class="fchat-head-left">
                <button type="button" class="fchat-icon-btn hidden" id="fchatBackBtn" title="Kembali"><i data-lucide="arrow-left"></i></button>
                <span class="fchat-avatar lg hidden" id="fchatHeadAvatar"></span>
                <div>
                    <strong id="fchatTitle">Chat Admin SvaraNusa</strong>
                    <small id="fchatSub">Tanyakan seputar budaya &amp; kontribusi</small>
                </div>
            </div>
            <button type="button" class="fchat-icon-btn" id="fchatCloseBtn" title="Tutup"><i data-lucide="x"></i></button>
        </div>
        <div class="fchat-body" id="fchatBody"></div>
        <form class="fchat-foot" id="fchatForm">
            <input id="fchatInput" placeholder="Tulis pesan..." autocomplete="off" required>
            <button type="submit" aria-label="Kirim"><i data-lucide="send"></i></button>
        </form>
    `;

    appEl.appendChild(btn);
    appEl.appendChild(box);
    if (typeof icons === "function") icons();

    const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const roleLabel = (r) => {
        const v = (r || "user").toLowerCase();
        if (v === "pemilik") return "Pemilik";
        if (v === "admin") return "Admin";
        return "Anggota";
    };
    const avatarContent = (uid, name) => {
        const av = uid ? localStorage.getItem(`nl_avatar_${uid}`) : "";
        return av ? `<img src="${av}" alt="">` : esc((String(name || "U").trim()[0] || "U").toUpperCase());
    };
    const getAuth = () => ({
        uid: localStorage.getItem("nl_user_id") || sessionStorage.getItem("nl_user_id") || "",
        name: localStorage.getItem("nl_name") || sessionStorage.getItem("nl_name") || "Pengguna",
        role: (localStorage.getItem("nl_role") || sessionStorage.getItem("nl_role") || "user").toLowerCase(),
    });

    let activeThreadUid = null;
    let activeThreadName = "";
    let pollTimer = null;

    async function loadChatView() {
        const { uid, role } = getAuth();
        const isAdmin = role === "admin" || role === "pemilik";
        const bodyEl = $("#fchatBody");
        const formEl = $("#fchatForm");
        const backBtn = $("#fchatBackBtn");
        const headAv = $("#fchatHeadAvatar");

        if (isAdmin && !activeThreadUid) {
            $("#fchatTitle").textContent = "Pesan Masuk Pengguna";
            $("#fchatSub").textContent = "Pilih pengguna untuk membalas";
            backBtn.classList.add("hidden");
            headAv.classList.add("hidden");
            formEl.classList.add("hidden");

            const res = await fetch("api/chat.php?threads=1").then((r) => r.json()).catch(() => ({ rows: [] }));
            const rows = res.rows || [];
            bodyEl.innerHTML = rows.length
                ? rows
                      .map(
                          (t) => `
                        <button type="button" class="fchat-thread-btn" data-chat-uid="${t.user_id}" data-chat-name="${esc(t.username)}">
                            <div style="display:flex;align-items:center;gap:10px;min-width:0">
                                <span class="fchat-avatar lg">${avatarContent(t.user_id, t.username)}</span>
                                <div style="min-width:0">
                                    <strong>${esc(t.username)}</strong>
                                    <small>${esc(t.last_message)}</small>
                                </div>
                            </div>
                            <i data-lucide="chevron-right"></i>
                        </button>`,
                      )
                      .join("")
                : `<p class="muted" style="text-align:center;margin:auto">Belum ada pesan masuk dari pengguna.</p>`;

            $$("[data-chat-uid]", bodyEl).forEach((b) => {
                b.onclick = () => {
                    activeThreadUid = b.dataset.chatUid;
                    activeThreadName = b.dataset.chatName;
                    loadChatView();
                };
            });
            if (typeof icons === "function") icons();
            return;
        }

        const targetUid = isAdmin ? activeThreadUid : uid;
        if (isAdmin) {
            $("#fchatTitle").textContent = activeThreadName || `User #${targetUid}`;
            $("#fchatSub").textContent = "Anggota Komunitas";
            headAv.innerHTML = avatarContent(targetUid, activeThreadName);
            headAv.classList.remove("hidden");
            backBtn.classList.remove("hidden");
        } else {
            $("#fchatTitle").textContent = "Chat Admin SvaraNusa";
            $("#fchatSub").textContent = "Tanyakan seputar budaya & kontribusi";
            headAv.classList.add("hidden");
            backBtn.classList.add("hidden");
        }
        formEl.classList.remove("hidden");

        const res = await fetch(`api/chat.php?user_id=${encodeURIComponent(targetUid)}`).then((r) => r.json()).catch(() => ({ rows: [] }));
        const msgs = res.rows || [];
        bodyEl.innerHTML = msgs.length
            ? msgs
                  .map((m) => {
                      const isMine = isAdmin ? m.sender_role !== "user" : m.sender_role === "user";
                      const senderUid = m.sender_id || (m.sender_role === "user" ? m.user_id : "");
                      const av = `<span class="fchat-avatar">${avatarContent(senderUid, m.sender_name)}</span>`;
                      const rawTs = String(m.created_at || "").trim().replace(" ", "T");
                      const dt = rawTs ? new Date(/[zZ]|[+-]\d{2}:?\d{2}$/.test(rawTs) ? rawTs : rawTs + "Z") : new Date();
                      const jam = dt.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });
                      const delBtn = isAdmin
                          ? `<button type="button" class="fchat-del-btn" data-del-chat="${m.id}" title="Hapus pesan"><i data-lucide="trash-2"></i></button>`
                          : "";
                      const bubble = `
                        <div class="fchat-msg ${isMine ? "mine" : "theirs"}">
                            ${esc(m.message)}
                            <small>${roleLabel(m.sender_role)} · ${jam}</small>
                        </div>`;
                      return `<div class="fchat-row ${isMine ? "mine" : "theirs"}">${isMine ? delBtn + bubble + av : av + bubble + delBtn}</div>`;
                  })
                  .join("")
            : `<p class="muted" style="text-align:center;margin:auto">Belum ada percakapan. Mulai kirim pesan di bawah.</p>`;

        $$("[data-del-chat]", bodyEl).forEach((dBtn) => {
            dBtn.onclick = async () => {
                const ok =
                    typeof confirmAction === "function"
                        ? await confirmAction("Pesan chat ini akan dihapus permanen dari database.", "Hapus Pesan?")
                        : confirm("Hapus pesan ini?");
                if (!ok) return;
                const r = await fetch("api/chat.php", {
                    method: "DELETE",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id: dBtn.dataset.delChat }),
                });
                const out = await r.json().catch(() => ({}));
                if (r.ok && out.ok !== false) {
                    toast("Pesan dihapus.");
                    loadChatView();
                } else {
                    toast(out.message || "Gagal menghapus pesan.");
                }
            };
        });

        if (typeof icons === "function") icons();
        bodyEl.scrollTop = bodyEl.scrollHeight;
    }

    btn.onclick = () => {
        const opening = box.classList.contains("hidden");
        box.classList.toggle("hidden", !opening);
        if (opening) {
            loadChatView();
            pollTimer = setInterval(loadChatView, 5000);
        } else if (pollTimer) {
            clearInterval(pollTimer);
            pollTimer = null;
        }
    };

    window.openFloatingChat = () => {
        if (box.classList.contains("hidden")) {
            box.classList.remove("hidden");
            loadChatView();
            if (!pollTimer) pollTimer = setInterval(loadChatView, 5000);
        }
    };

    $("#fchatCloseBtn").onclick = () => {
        box.classList.add("hidden");
        if (pollTimer) {
            clearInterval(pollTimer);
            pollTimer = null;
        }
    };

    $("#fchatBackBtn").onclick = () => {
        activeThreadUid = null;
        activeThreadName = "";
        loadChatView();
    };

    $("#fchatForm").onsubmit = async (e) => {
        e.preventDefault();
        const input = $("#fchatInput");
        const message = input.value.trim();
        if (!message) return;

        const { uid, name, role } = getAuth();
        const isAdmin = role === "admin" || role === "pemilik";
        const targetUid = isAdmin ? activeThreadUid : uid;
        if (!targetUid) return;

        input.value = "";
        await fetch("api/chat.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                user_id: targetUid,
                sender_id: uid,
                sender_name: name,
                sender_role: role,
                message,
            }),
        });
        loadChatView();
    };
})();

// ==============================================================
// PERTAHANKAN HALAMAN AKTIF & AVATAR SAAT REFRESH
// ==============================================================
(function preservePageAndAvatar() {
    const origRender = window.render;
    let restored = false;

    if (typeof origRender === "function") {
        window.render = function (...args) {
            if (!restored) {
                restored = true;
                const savedPage = sessionStorage.getItem("nl_last_page");
                if (savedPage && typeof Pages !== "undefined" && Pages[savedPage]) {
                    state.page = savedPage;
                }
            } else if (state && state.page) {
                sessionStorage.setItem("nl_last_page", state.page);
            }
            const res = origRender.apply(this, args);
            if (typeof syncNavbarAvatar === "function") syncNavbarAvatar();
            return res;
        };
    }

    document.addEventListener("click", (e) => {
        if (e.target.closest("#logout")) {
            sessionStorage.removeItem("nl_last_page");
        }
    });

    window.addEventListener("load", () => {
        if (typeof syncNavbarAvatar === "function") syncNavbarAvatar();
    });
})();