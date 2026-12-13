// ==============================================================
// HALAMAN [AGENDA]  (state.page = "agenda")
// Menu utama: Agenda & Acara
// Isi: kalender interaktif, acara bulan/tanggal terpilih, & daftar acara
// ==============================================================

Pages.agenda = {
    title: "Agenda & Acara",
    render() {
        return `${head("Agenda & Acara Budaya", "Temukan festival, lokakarya, pameran karya kreatif, dan kegiatan budaya lokal.")}
        <div class="split">
            <section class="card">
                <div class="card-head">
                    <h3 id="calTitle">Desember 2026</h3>
                    <div class="cal-nav">
                        <button type="button" class="icon-btn" id="calPrev" aria-label="Bulan sebelumnya"><i data-lucide="chevron-left"></i></button>
                        <button type="button" class="icon-btn" id="calNext" aria-label="Bulan berikutnya"><i data-lucide="chevron-right"></i></button>
                    </div>
                </div>
                <div class="calendar" id="calGrid"></div>
                <p class="muted" style="font-size:10px;margin-top:10px">Klik tanggal untuk melihat agenda. Tanggal berwarna krem menandakan ada acara budaya.</p>
            </section>
            <section class="card">
                <div class="card-head">
                    <h3 id="agendaSideTitle">Acara bulan ini</h3>
                    <button type="button" class="text-link hidden" id="calReset">Semua bulan ini</button>
                </div>
                <div class="feature-list" id="agendaSideList"></div>
            </section>
        </div>
        <section class="card" style="margin-top:18px">
            <div class="card-head"><h3>Daftar semua acara</h3></div>
            <div class="table-wrap">
                <table>
                    <thead>
                        <tr><th>Tanggal</th><th>Nama acara</th><th>Lokasi</th><th>Tiket</th><th>Aksi</th></tr>
                    </thead>
                    <tbody>
                        ${events
                            .map(
                                (e, idx) => `<tr>
                                    <td>${e[0]}</td>
                                    <td><strong>${e[1]}</strong></td>
                                    <td>${e[2]}</td>
                                    <td>${e[3]}</td>
                                    <td><button class="text-link" type="button" onclick="openEventDetail(${idx})">Lihat detail</button></td>
                                </tr>`,
                            )
                            .join("")}
                    </tbody>
                </table>
            </div>
        </section>`;
    },
    mount() {
        const monthNames = [
            "Januari", "Februari", "Maret", "April", "Mei", "Juni",
            "Juli", "Agustus", "September", "Oktober", "November", "Desember",
        ];
        const shortMonth = {
            jan: 0, feb: 1, mar: 2, apr: 3, mei: 4, may: 4, jun: 5,
            jul: 6, agu: 7, aug: 7, sep: 8, okt: 9, oct: 9, nov: 10, des: 11, dec: 11,
        };

        const parseEventDate = (str) => {
            const s = String(str || "").trim();
            const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
            if (iso) {
                return {
                    year: parseInt(iso[1], 10),
                    month: parseInt(iso[2], 10) - 1,
                    day: parseInt(iso[3], 10),
                };
            }
            const parts = s.split(/\s+/);
            if (parts.length < 3) return null;
            const day = parseInt(parts[0], 10);
            const month = shortMonth[parts[1].slice(0, 3).toLowerCase()];
            const year = parseInt(parts[2], 10);
            if (isNaN(day) || month === undefined || isNaN(year)) return null;
            return { day, month, year };
        };

        const today = new Date();
        let viewYear = 2026;
        let viewMonth = 11; // 11 = Desember 2026
        let selectedDay = null;

        const renderSideList = (monthEvents) => {
            const list = selectedDay
                ? monthEvents.filter((item) => item.parsed.day === selectedDay)
                : monthEvents;

            $("#agendaSideTitle").textContent = selectedDay
                ? `Acara ${selectedDay} ${monthNames[viewMonth]}`
                : `Acara ${monthNames[viewMonth]}`;
            $("#calReset").classList.toggle("hidden", selectedDay === null);

            $("#agendaSideList").innerHTML = list.length
                ? list
                      .map(
                          ({ ev, idx }) => `
                        <div class="feature-row" style="cursor:pointer" onclick="openEventDetail(${idx})">
                            <div class="feature-thumb"><i data-lucide="ticket"></i></div>
                            <div><strong>${ev[1]}</strong><small>${ev[0]} · ${ev[2]}</small></div>
                            <span class="right">${ev[3]}</span>
                        </div>`,
                      )
                      .join("")
                : `<p class="muted" style="font-size:12px;margin:8px 0">Tidak ada acara pada ${selectedDay ? `tanggal ${selectedDay} ` : ""}${monthNames[viewMonth]} ${viewYear}.</p>`;
            icons();
        };

        const drawCalendar = () => {
            $("#calTitle").textContent = `${monthNames[viewMonth]} ${viewYear}`;
            const firstDay = new Date(viewYear, viewMonth, 1).getDay();
            const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

            const monthEvents = events
                .map((ev, idx) => ({ ev, idx, parsed: parseEventDate(ev[0]) }))
                .filter((x) => x.parsed && x.parsed.month === viewMonth && x.parsed.year === viewYear);

            const eventDays = new Set(monthEvents.map((x) => x.parsed.day));

            const headers = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"]
                .map((d) => `<div class="cal-day">${d}</div>`)
                .join("");

            const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();
            const blanks = Array.from({ length: firstDay }, (_, i) => {
                const d = prevMonthDays - firstDay + 1 + i;
                return `<div class="cal-date other-month">${d}</div>`;
            }).join("");

            const dates = Array.from({ length: daysInMonth }, (_, i) => {
                const day = i + 1;
                const isToday =
                    today.getFullYear() === viewYear &&
                    today.getMonth() === viewMonth &&
                    today.getDate() === day;
                const hasEvent = eventDays.has(day);
                const isSelected = selectedDay === day;

                const cls = [
                    "cal-date",
                    "clickable",
                    hasEvent ? "event" : "",
                    isToday ? "today" : "",
                    isSelected ? "selected" : "",
                ]
                    .filter(Boolean)
                    .join(" ");

                return `<button type="button" class="${cls}" data-day="${day}">${day}</button>`;
            }).join("");

            const totalCells = firstDay + daysInMonth;
            const trailingCount = (7 - (totalCells % 7)) % 7;
            const trailing = Array.from({ length: trailingCount }, (_, i) => {
                return `<div class="cal-date other-month">${i + 1}</div>`;
            }).join("");

            $("#calGrid").innerHTML = headers + blanks + dates + trailing;

            $$("#calGrid [data-day]").forEach((btn) => {
                btn.onclick = () => {
                    const day = Number(btn.dataset.day);
                    selectedDay = selectedDay === day ? null : day;
                    drawCalendar();
                };
            });

            renderSideList(monthEvents);
        };

        $("#calPrev").onclick = () => {
            viewMonth--;
            if (viewMonth < 0) {
                viewMonth = 11;
                viewYear--;
            }
            selectedDay = null;
            drawCalendar();
        };

        $("#calNext").onclick = () => {
            viewMonth++;
            if (viewMonth > 11) {
                viewMonth = 0;
                viewYear++;
            }
            selectedDay = null;
            drawCalendar();
        };

        $("#calReset").onclick = () => {
            selectedDay = null;
            drawCalendar();
        };

        drawCalendar();
    },
};