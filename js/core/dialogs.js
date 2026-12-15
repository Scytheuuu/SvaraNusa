// ==============================================================
// CORE: [POP-UP & DROPDOWN] dialog kelas belajar, profil sanggar,
// detail budaya, detail acara, konfirmasi hapus, cari, notifikasi, & chat
// ==============================================================

let activeCourse = null,
    activeLesson = 0,
    activeLessonTab = "tips";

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
    activeLessonTab = "tips";
    renderCourseLesson();
    let d = ensureLearningDialog();
    d.showModal();
    icons();
}

function printLessonPdf(course, lessonIdx) {
    const m = course.modules[lessonIdx];
    if (!m) return;
    const win = window.open("", "_blank", "width=760,height=700");
    if (!win) {
        toast("Izinkan pop-up browser untuk mengunduh materi PDF.");
        return;
    }
    win.document.write(`<!doctype html><html lang="id"><head><meta charset="UTF-8"><title>${m[0]} — SvaraNusa</title>
        <style>body{font-family:Arial,sans-serif;padding:36px;color:#1f1714;line-height:1.65;max-width:720px;margin:auto}h1{margin:6px 0 10px;font-size:24px}.meta{color:#6c5a50;font-size:13px;margin-bottom:20px;padding-bottom:12px;border-bottom:1px solid #e5d8ce}</style>
        </head><body>
        <div style="font-size:12px;font-weight:700;color:#b86c14;letter-spacing:.08em;">MATERI PEMBELAJARAN SVARANUSA</div>
        <h1>${m[0]}</h1>
        <div class="meta">${course.title} · ${course.category} · Materi ${lessonIdx + 1} dari ${course.modules.length}</div>
        <p>${m[1]}</p>
        <script>window.onload=()=>{window.print();}<\/script></body></html>`);
    win.document.close();
}

function printCourseCertificate(course) {
    const studentName = localStorage.getItem("nl_name") || sessionStorage.getItem("nl_name") || "Peserta SvaraNusa";
    const dateStr = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    const win = window.open("", "_blank", "width=920,height=660");
    if (!win) {
        toast("Izinkan pop-up browser untuk mencetak sertifikat.");
        return;
    }
    win.document.write(`<!doctype html><html lang="id"><head><meta charset="UTF-8"><title>Sertifikat — ${course.title}</title>
        <style>
            body{font-family:Georgia,serif;background:#faf7f2;margin:0;padding:32px;color:#231914}
            .cert{border:8px double #d48a29;background:#fffcf7;padding:48px 40px;text-align:center;max-width:780px;margin:auto;border-radius:12px}
            .eyebrow{font-family:Arial,sans-serif;font-size:12px;letter-spacing:.18em;color:#b86c14;font-weight:700}
            h1{font-size:36px;margin:10px 0 8px}
            .name{font-size:30px;color:#b86c14;border-bottom:2px solid #eadfce;display:inline-block;padding:6px 28px;margin:14px 0}
            .course{font-size:20px;font-weight:700;margin:8px 0 18px}
            .foot{display:flex;justify-content:space-between;margin-top:42px;font-family:Arial,sans-serif;font-size:13px;color:#5c4d45}
        </style></head><body>
        <div class="cert">
            <div class="eyebrow">SVARANUSA · RUANG BUDAYA INDONESIA</div>
            <h1>Sertifikat Penyelesaian</h1>
            <p>Diberikan dengan bangga kepada:</p>
            <div class="name">${studentName}</div>
            <p>Telah menyelesaikan seluruh materi (${course.modules.length} modul) pada kelas:</p>
            <div class="course">${course.title}</div>
            <p style="font-size:14px;color:#6c5a50;">Kategori: ${course.category} · Tingkat: ${course.level}</p>
            <div class="foot">
                <span>Diterbitkan pada ${dateStr}</span>
                <span><strong>Tim Kurator SvaraNusa</strong></span>
            </div>
        </div>
        <script>window.onload=()=>{window.print();}<\/script></body></html>`);
    win.document.close();
}

function renderCourseLesson() {
    ensureLearningDialog();
    const uid = localStorage.getItem("nl_user_id") || sessionStorage.getItem("nl_user_id") || "guest";
    const done = JSON.parse(localStorage.getItem("nl_course_" + activeCourse.id) || "[]");
    const m = activeCourse.modules[activeLesson];
    const total = activeCourse.modules.length;
    const pct = Math.round((done.length / total) * 100);
    const isCompletedAll = done.length >= total;

    const noteKey = `nl_note_${uid}_${activeCourse.id}_${activeLesson}`;
    const savedNote = localStorage.getItem(noteKey) || "";
    const discKey = `nl_disc_${activeCourse.id}`;
    const discussions = JSON.parse(localStorage.getItem(discKey) || "[]");
    const instructor = activeCourse.instructor || activeCourse.maestro || "Maestro & Kurator SvaraNusa";
    const videoUrl = m[2] || activeCourse.video || "";
    const isMobile = window.innerWidth <= 860;

    let extraPanelHtml = "";
    if (activeLessonTab === "notes") {
        extraPanelHtml = `
            <div style="margin-top:16px;padding:16px;border-radius:12px;border:1px solid #e6d9cd;background:#fff8f0;">
                <strong style="display:block;font-size:13.5px;color:#1f1714;margin-bottom:8px;">Catatan Saya — Materi ${activeLesson + 1}</strong>
                <textarea id="lessonNoteInput" rows="3" placeholder="Tulis catatan belajar Anda di sini (tersimpan otomatis)..."
                    style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid #dfd3c8;background:#fff;color:#1f1714;font-family:inherit;font-size:13.5px;">${savedNote.replace(/</g, "&lt;")}</textarea>
            </div>`;
    } else if (activeLessonTab === "discussion") {
        extraPanelHtml = `
            <div style="margin-top:16px;padding:16px;border-radius:12px;border:1px solid #e6d9cd;background:#fff8f0;">
                <strong style="display:block;font-size:13.5px;color:#1f1714;margin-bottom:10px;">Diskusi Kelas (${discussions.length})</strong>
                <div style="max-height:150px;overflow-y:auto;display:grid;gap:8px;margin-bottom:10px;">
                    ${
                        discussions.length
                            ? discussions
                                  .map(
                                      (cm) => `
                                <div style="padding:8px 10px;border-radius:10px;background:#fff;border:1px solid #eadfce;font-size:13px;color:#1f1714;">
                                    <strong>${cm.author}</strong> <small style="color:#6c5a50;">· ${cm.time}</small>
                                    <div style="margin-top:3px;color:#4a3d36;">${cm.text}</div>
                                </div>`,
                                  )
                                  .join("")
                            : `<p style="margin:0;font-size:13px;color:#6c5a50;">Belum ada diskusi. Jadilah yang pertama bertanya atau berbagi pengalaman.</p>`
                    }
                </div>
                <form id="lessonDiscForm" style="display:flex;gap:8px;">
                    <input id="lessonDiscInput" required placeholder="Tulis pertanyaan atau komentar..."
                        style="flex:1;padding:9px 12px;border-radius:10px;border:1px solid #dfd3c8;background:#fff;color:#1f1714;font-size:13.5px;">
                    <button type="submit" class="btn btn-primary" style="padding:8px 14px;">Kirim</button>
                </form>
            </div>`;
    } else {
        extraPanelHtml = `
            <div class="lesson-tip" style="margin-top:16px;">
                <i data-lucide="lightbulb"></i>
                <span><strong>Tips belajar</strong><br>Baca materi dengan saksama, lalu praktikkan secara bertahap. Jika belajar teknik yang membutuhkan alat, utamakan keselamatan dan pendampingan maestro.</span>
            </div>`;
    }

    const videoBoxHtml = videoUrl
        ? `<div style="border-radius:14px;overflow:hidden;background:#160c09;aspect-ratio:16/9;margin-bottom:16px;">
                <iframe src="${videoUrl}" title="${m[0]}" style="width:100%;height:100%;border:0;" allowfullscreen></iframe>
           </div>`
        : `<div style="border-radius:14px;background:linear-gradient(135deg,#231510 0%,#3a2117 100%);color:#fff;aspect-ratio:16/9;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;margin-bottom:16px;border:1px solid rgba(240,184,92,0.28);">
                <div style="width:54px;height:54px;border-radius:50%;background:rgba(240,184,92,0.18);display:grid;place-items:center;margin-bottom:10px;color:#f3c169;">
                    <i data-lucide="play-circle" style="width:28px;height:28px;"></i>
                </div>
                <strong style="font-size:16px;margin-bottom:4px;">Pemutar Video Pembelajaran</strong>
                <span style="font-size:12.5px;opacity:0.8;max-width:340px;">${m[0]} · Tonton referensi praktik atau pelajari panduan materi di bawah ini.</span>
                <a href="https://www.youtube.com/results?search_query=${encodeURIComponent(activeCourse.title + " " + m[0])}" target="_blank" rel="noopener"
                    class="btn btn-primary" style="margin-top:12px;padding:8px 16px;font-size:12.5px;">
                    Tonton Video Referensi <i data-lucide="external-link"></i>
                </a>
           </div>`;

    $("#learningDialogBody").innerHTML = `
        <div style="padding:${isMobile ? "18px 16px 22px" : "24px 28px 28px"};">
            <div style="padding-right:44px;margin-bottom:16px;font-size:13px;color:#6c5a50;">
                Belajar / ${activeCourse.title} / <strong style="color:#1f1714;">Materi ${activeLesson + 1}</strong>
            </div>

            <div style="display:grid;grid-template-columns:${isMobile ? "1fr" : "minmax(0,1.65fr) minmax(280px,1fr)"};gap:22px;align-items:start;">
                <div>
                    ${videoBoxHtml}
                    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">
                        <span class="eyebrow">MATERI ${activeLesson + 1} DARI ${total}</span>
                        <span class="learn-level">${activeCourse.level}</span>
                    </div>
                    <h2 style="margin:0 0 10px;font-size:22px;">${m[0]}</h2>
                    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
                        <span style="font-size:12.5px;padding:5px 12px;border-radius:999px;border:1px solid #dfd3c8;background:#fff;color:#4a3d36;">10–15 menit</span>
                        <span style="font-size:12.5px;padding:5px 12px;border-radius:999px;border:1px solid #dfd3c8;background:#fff;color:#4a3d36;">Pengajar: ${instructor}</span>
                    </div>
                    <p style="margin:0 0 16px;line-height:1.68;color:#3d302a;">${m[1]}</p>

                    <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding-top:14px;border-top:1px solid #eadfce;">
                        <div style="display:flex;flex-wrap:wrap;gap:8px;">
                            <button type="button" class="btn btn-light" id="btnLessonPdf" style="padding:8px 13px;font-size:12.5px;">
                                <i data-lucide="file-text"></i> Materi PDF
                            </button>
                            <button type="button" class="btn ${activeLessonTab === "discussion" ? "btn-primary" : "btn-light"}" id="btnLessonDisc" style="padding:8px 13px;font-size:12.5px;">
                                <i data-lucide="message-square"></i> Diskusi (${discussions.length})
                            </button>
                            <button type="button" class="btn ${activeLessonTab === "notes" ? "btn-primary" : "btn-light"}" id="btnLessonNotes" style="padding:8px 13px;font-size:12.5px;">
                                <i data-lucide="notebook-pen"></i> Catatan saya
                            </button>
                        </div>
                        <div style="display:flex;flex-wrap:wrap;gap:8px;">
                            <button class="btn btn-light" data-prev-lesson ${activeLesson === 0 ? "disabled" : ""} style="padding:8px 14px;">Sebelumnya</button>
                            <button class="btn btn-primary" data-complete-lesson style="padding:8px 16px;">
                                ${done.includes(activeLesson) ? "Sudah selesai" : "Tandai selesai, lanjut"} <i data-lucide="check"></i>
                            </button>
                        </div>
                    </div>
                    ${extraPanelHtml}
                </div>

                <aside style="display:grid;gap:14px;">
                    <div style="padding:16px 18px;border-radius:14px;border:1px solid #e6d9cd;background:#fffcf7;">
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                            <strong style="font-size:14px;color:#1f1714;">Progres kelas</strong>
                            <strong style="font-size:13.5px;color:#b86c14;">${pct}%</strong>
                        </div>
                        <div style="font-size:12.5px;color:#5c4d45;margin-bottom:10px;">${done.length} dari ${total} materi selesai</div>
                        <div class="lesson-progress" style="margin:0;"><span style="width:${pct}%"></span></div>
                    </div>

                    <div style="padding:16px 18px;border-radius:14px;border:1px solid #e6d9cd;background:#fffcf7;">
                        <strong style="display:block;font-size:14px;color:#1f1714;margin-bottom:10px;">Daftar materi</strong>
                        <div class="lesson-list" style="display:grid;gap:8px;max-height:260px;overflow-y:auto;padding-right:4px;">
                            ${activeCourse.modules
                                .map((x, i) => {
                                    const isDone = done.includes(i);
                                    const isCurrent = i === activeLesson;
                                    const statusText = isCurrent ? "Sedang" : isDone ? "Selesai" : "Belum";
                                    return `<button type="button" class="lesson-nav ${isCurrent ? "active" : ""} ${isDone ? "completed" : ""}" data-lesson="${i}" style="display:flex;justify-content:space-between;align-items:center;gap:10px;text-align:left;width:100%;padding:10px 12px;">
                                        <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                                            <span style="flex-shrink:0;">${isDone ? "✓" : String(i + 1).padStart(2, "0")}</span>
                                            <div style="font-size:13px;font-weight:600;line-height:1.35;color:inherit;word-break:break-word;">${x[0]}</div>
                                        </div>
                                        <small style="font-size:11px;opacity:0.78;flex-shrink:0;">${statusText}</small>
                                    </button>`;
                                })
                                .join("")}
                        </div>
                    </div>

                    <div style="padding:16px 18px;border-radius:14px;border:1px solid ${isCompletedAll ? "#d48a29" : "#e6d9cd"};background:${isCompletedAll ? "#fff8eb" : "#fffcf7"};">
                        <strong style="display:flex;align-items:center;gap:6px;font-size:14px;color:#1f1714;margin-bottom:6px;">
                            <i data-lucide="award" style="width:16px;height:16px;color:#d48a29;"></i> Sertifikat Digital
                        </strong>
                        <p style="margin:0 0 ${isCompletedAll ? "12px" : "0"};font-size:12.5px;color:#5c4d45;line-height:1.55;">
                            ${isCompletedAll ? "Selamat! Anda telah menyelesaikan semua materi kelas ini." : "Selesaikan semua materi untuk membuka sertifikat digital."}
                        </p>
                        ${isCompletedAll ? `<button type="button" class="btn btn-primary" id="btnPrintCert" style="width:100%;justify-content:center;padding:9px 14px;font-size:13px;"><i data-lucide="download"></i> Unduh / Cetak Sertifikat</button>` : ""}
                    </div>
                </aside>
            </div>
        </div>
    `;

    $$("[data-lesson]").forEach((b) => {
        b.onclick = () => {
            activeLesson = Number(b.dataset.lesson);
            renderCourseLesson();
        };
    });

    $("[data-prev-lesson]").onclick = () => {
        if (activeLesson > 0) {
            activeLesson--;
            renderCourseLesson();
        }
    };

    $("[data-complete-lesson]").onclick = () => {
        let list = JSON.parse(localStorage.getItem("nl_course_" + activeCourse.id) || "[]");
        if (!list.includes(activeLesson)) list.push(activeLesson);
        localStorage.setItem("nl_course_" + activeCourse.id, JSON.stringify(list));
        if (activeLesson < total - 1) activeLesson++;
        renderCourseLesson();
        if (state.page === "learn" || state.page === "dashboard") render();
        if (list.length === total) {
            toast("Selamat! Semua materi selesai dan Sertifikat Digital sudah terbuka.");
        }
    };

    if ($("#btnLessonPdf")) $("#btnLessonPdf").onclick = () => printLessonPdf(activeCourse, activeLesson);
    if ($("#btnLessonDisc")) {
        $("#btnLessonDisc").onclick = () => {
            activeLessonTab = activeLessonTab === "discussion" ? "tips" : "discussion";
            renderCourseLesson();
        };
    }
    if ($("#btnLessonNotes")) {
        $("#btnLessonNotes").onclick = () => {
            activeLessonTab = activeLessonTab === "notes" ? "tips" : "notes";
            renderCourseLesson();
        };
    }
    if ($("#lessonNoteInput")) {
        $("#lessonNoteInput").oninput = (e) => {
            localStorage.setItem(noteKey, e.target.value);
        };
    }
    if ($("#lessonDiscForm")) {
        $("#lessonDiscForm").onsubmit = (e) => {
            e.preventDefault();
            const txt = $("#lessonDiscInput").value.trim();
            if (!txt) return;
            const author = localStorage.getItem("nl_name") || sessionStorage.getItem("nl_name") || "Pengguna";
            discussions.unshift({
                author,
                text: txt,
                time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
            });
            localStorage.setItem(discKey, JSON.stringify(discussions.slice(0, 30)));
            renderCourseLesson();
        };
    }
    if ($("#btnPrintCert")) {
        $("#btnPrintCert").onclick = () => printCourseCertificate(activeCourse);
    }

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
    btn.title = "Chat Admin SvaraNusa";
    btn.setAttribute("aria-label", "Chat Admin SvaraNusa");
    btn.innerHTML = `<i data-lucide="message-circle"></i>`;

    const emojis = ["😊", "🙏", "👍", "❤️", "🔥", "✨", "🎉", "👋", "😅", "🙌", "🎭", "🎶", "🏛️", "📌", "💡", "✅"];

    const box = document.createElement("div");
    box.id = "floatingChatBox";
    box.className = "fchat-box hidden";
    box.innerHTML = `
        <div class="fchat-head">
            <div class="fchat-head-left">
                <button type="button" class="fchat-icon-btn hidden" id="fchatBackBtn" title="Kembali"><i data-lucide="arrow-left"></i></button>
                <span class="fchat-avatar lg hidden" id="fchatHeadAvatar"></span>
                <div class="fchat-head-info">
                    <strong id="fchatTitle">Chat Admin SvaraNusa</strong>
                    <small id="fchatSub"><span class="fchat-status-dot"></span>Tanyakan seputar budaya &amp; kontribusi</small>
                </div>
            </div>
            <button type="button" class="fchat-icon-btn" id="fchatCloseBtn" title="Tutup"><i data-lucide="x"></i></button>
        </div>
        <div class="fchat-body" id="fchatBody"></div>
        <div class="fchat-emoji-pop hidden" id="fchatEmojiPop">
            ${emojis.map((em) => `<button type="button" class="fchat-emoji-btn" data-emoji="${em}">${em}</button>`).join("")}
        </div>
        <div class="fchat-file-preview hidden" id="fchatFilePreview">
            <span class="fchat-file-name" id="fchatFileName"></span>
            <button type="button" class="fchat-file-remove" id="fchatFileRemove" title="Hapus lampiran"><i data-lucide="x"></i></button>
        </div>
        <form class="fchat-foot" id="fchatForm">
            <input type="file" id="fchatFileInput" accept="image/*,.pdf,.doc,.docx,.txt" hidden>
            <button type="button" class="fchat-tool-btn" id="fchatAttachBtn" title="Lampirkan file atau gambar" aria-label="Lampirkan file"><i data-lucide="paperclip"></i></button>
            <button type="button" class="fchat-tool-btn" id="fchatEmojiBtn" title="Pilih emote" aria-label="Pilih emote"><i data-lucide="smile"></i></button>
            <input id="fchatInput" placeholder="Tulis pesan..." autocomplete="off">
            <button type="submit" class="fchat-send-btn" aria-label="Kirim"><i data-lucide="send"></i></button>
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

    const formatPreview = (raw) => {
        const str = String(raw || "");
        const m = str.match(/^\[FILE\|([^|\]]+)\|([^\]]+)\](?:\n([\s\S]*))?$/);
        if (!m) return esc(str);
        return m[3]?.trim() ? `📎 ${esc(m[2])} — ${esc(m[3].trim())}` : `📎 ${esc(m[2])}`;
    };

    const renderMessageContent = (raw) => {
        const str = String(raw || "");
        const m = str.match(/^\[FILE\|([^|\]]+)\|([^\]]+)\](?:\n([\s\S]*))?$/);
        if (!m) return `<div>${esc(str)}</div>`;
        const fileUrl = esc(m[1]);
        const fileName = esc(m[2]);
        const caption = (m[3] || "").trim();
        const isImg = /\.(jpg|jpeg|png|webp|gif)$/i.test(m[1]);
        const attHtml = isImg
            ? `<a href="${fileUrl}" target="_blank" rel="noopener" class="fchat-att-link"><img src="${fileUrl}" alt="${fileName}" class="fchat-att-img"></a>`
            : `<a href="${fileUrl}" target="_blank" rel="noopener" class="fchat-att-file"><i data-lucide="file-text"></i><span>${fileName}</span></a>`;
        return `${attHtml}${caption ? `<div style="margin-top:6px;">${esc(caption)}</div>` : ""}`;
    };

    let activeThreadUid = null;
    let activeThreadName = "";
    let pollTimer = null;
    let pendingFile = null;

    const fileInput = $("#fchatFileInput");
    const filePreview = $("#fchatFilePreview");
    const fileNameEl = $("#fchatFileName");
    const emojiPop = $("#fchatEmojiPop");

    function updateFilePreview() {
        if (pendingFile) {
            fileNameEl.textContent = `📎 ${pendingFile.name}`;
            filePreview.classList.remove("hidden");
        } else {
            fileNameEl.textContent = "";
            filePreview.classList.add("hidden");
        }
    }

    $("#fchatAttachBtn").onclick = () => fileInput.click();
    fileInput.onchange = () => {
        const f = fileInput.files?.[0];
        if (!f) return;
        if (f.size > 5 * 1024 * 1024) {
            toast("Ukuran file maksimal 5 MB.");
            fileInput.value = "";
            return;
        }
        pendingFile = f;
        updateFilePreview();
    };
    $("#fchatFileRemove").onclick = () => {
        pendingFile = null;
        fileInput.value = "";
        updateFilePreview();
    };

    $("#fchatEmojiBtn").onclick = (e) => {
        e.stopPropagation();
        emojiPop.classList.toggle("hidden");
    };
    $$("[data-emoji]", emojiPop).forEach((eb) => {
        eb.onclick = () => {
            const input = $("#fchatInput");
            const start = input.selectionStart ?? input.value.length;
            const end = input.selectionEnd ?? input.value.length;
            input.value = input.value.slice(0, start) + eb.dataset.emoji + input.value.slice(end);
            input.focus();
            emojiPop.classList.add("hidden");
        };
    });
    document.addEventListener("click", (e) => {
        if (!e.target.closest("#fchatEmojiPop") && !e.target.closest("#fchatEmojiBtn")) {
            emojiPop.classList.add("hidden");
        }
    });

    async function loadChatView() {
        const { uid, role } = getAuth();
        const isAdmin = role === "admin" || role === "pemilik";
        const bodyEl = $("#fchatBody");
        const formEl = $("#fchatForm");
        const backBtn = $("#fchatBackBtn");
        const headAv = $("#fchatHeadAvatar");

        if (isAdmin && !activeThreadUid) {
            $("#fchatTitle").textContent = "Pesan Masuk Pengguna";
            $("#fchatSub").innerHTML = `<span class="fchat-status-dot"></span>Pilih pengguna untuk membalas`;
            backBtn.classList.add("hidden");
            headAv.classList.add("hidden");
            formEl.classList.add("hidden");
            emojiPop.classList.add("hidden");

            const res = await fetch("api/chat.php?threads=1").then((r) => r.json()).catch(() => ({ rows: [] }));
            const rows = res.rows || [];
            bodyEl.innerHTML = rows.length
                ? `<div class="fchat-inbox-meta"><span>Percakapan Terbaru</span><span class="fchat-count">${rows.length} aktif</span></div>` +
                  rows
                      .map(
                          (t) => `
                        <button type="button" class="fchat-thread-btn" data-chat-uid="${t.user_id}" data-chat-name="${esc(t.username)}">
                            <div class="fchat-thread-left">
                                <span class="fchat-avatar lg">${avatarContent(t.user_id, t.username)}</span>
                                <div class="fchat-thread-text">
                                    <strong>${esc(t.username)}</strong>
                                    <small>${formatPreview(t.last_message)}</small>
                                </div>
                            </div>
                            <span class="fchat-thread-arrow"><i data-lucide="chevron-right"></i></span>
                        </button>`,
                      )
                      .join("")
                : `<div class="fchat-empty"><i data-lucide="inbox"></i><strong>Belum ada pesan masuk</strong><small>Pesan dari pengguna akan muncul di sini.</small></div>`;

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
            $("#fchatSub").innerHTML = `<span class="fchat-status-dot"></span>Anggota Komunitas`;
            headAv.innerHTML = avatarContent(targetUid, activeThreadName);
            headAv.classList.remove("hidden");
            backBtn.classList.remove("hidden");
        } else {
            $("#fchatTitle").textContent = "Chat Admin SvaraNusa";
            $("#fchatSub").innerHTML = `<span class="fchat-status-dot"></span>Tanyakan seputar budaya &amp; kontribusi`;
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
                            ${renderMessageContent(m.message)}
                            <small>${roleLabel(m.sender_role)} · ${jam}</small>
                        </div>`;
                      return `<div class="fchat-row ${isMine ? "mine" : "theirs"}">${isMine ? delBtn + bubble + av : av + bubble + delBtn}</div>`;
                  })
                  .join("")
            : `<div class="fchat-empty"><i data-lucide="message-square"></i><strong>Belum ada percakapan</strong><small>Mulai kirim pesan, gambar, atau file di bawah.</small></div>`;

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
        btn.classList.toggle("is-open", opening);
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
            btn.classList.add("is-open");
            loadChatView();
            if (!pollTimer) pollTimer = setInterval(loadChatView, 5000);
        }
    };

    $("#fchatCloseBtn").onclick = () => {
        box.classList.add("hidden");
        btn.classList.remove("is-open");
        emojiPop.classList.add("hidden");
        if (pollTimer) {
            clearInterval(pollTimer);
            pollTimer = null;
        }
    };

    $("#fchatBackBtn").onclick = () => {
        activeThreadUid = null;
        activeThreadName = "";
        pendingFile = null;
        fileInput.value = "";
        updateFilePreview();
        loadChatView();
    };

    $("#fchatForm").onsubmit = async (e) => {
        e.preventDefault();
        const input = $("#fchatInput");
        let message = input.value.trim();
        if (!message && !pendingFile) return;

        const { uid, name, role } = getAuth();
        const isAdmin = role === "admin" || role === "pemilik";
        const targetUid = isAdmin ? activeThreadUid : uid;
        if (!targetUid) return;

        if (pendingFile) {
            const fd = new FormData();
            fd.append("file", pendingFile);
            const up = await fetch("api/chat_upload.php", { method: "POST", body: fd })
                .then((r) => r.json())
                .catch(() => ({ ok: false, message: "Gagal mengunggah file." }));
            if (!up.ok) {
                toast(up.message || "Gagal mengunggah file.");
                return;
            }
            message = `[FILE|${up.url}|${up.name}]${message ? "\n" + message : ""}`;
            pendingFile = null;
            fileInput.value = "";
            updateFilePreview();
        }

        input.value = "";
        emojiPop.classList.add("hidden");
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
// ==============================================================
// PENGHITUNG TOTAL PENGUNJUNG REAL-TIME (FOOTER)
// ==============================================================
(function initVisitorCounter() {
    const el = document.getElementById("visitorCount");
    if (!el) return;

    const updateVisitor = async (method = "GET") => {
        try {
            const res = await fetch("api/visitors.php", { method });
            const out = await res.json();
            if (out && out.ok) {
                el.textContent = Number(out.total || 0).toLocaleString("id-ID");
            }
        } catch {
            // abaikan jika server belum aktif
        }
    };

    const alreadyCounted = sessionStorage.getItem("sv_visited");
    if (!alreadyCounted) {
        sessionStorage.setItem("sv_visited", "1");
        updateVisitor("POST");
    } else {
        updateVisitor("GET");
    }

    setInterval(() => updateVisitor("GET"), 15000);
})();