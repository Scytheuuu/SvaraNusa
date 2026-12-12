// ==============================================================
// CORE: router. render() memilih halaman berdasarkan state.page
// lalu memanggil Pages[halaman].render() dan .mount()
// ==============================================================

const titles = Object.fromEntries(Object.entries(Pages).map(([key, page]) => [key, page.title]));

function render() {
    const p = state.page,
        page = Pages[p];
    $("#crumb").textContent = "Beranda / " + titles[p];
    $("#pageContent").innerHTML = page.render();
    $$(".tnav-item").forEach((b) => b.classList.toggle("active", b.dataset.page === p));
    $$("[data-dd]").forEach((b) => b.classList.toggle("active", !!$("#dd-" + b.dataset.dd + " .tnav-item.active")));
    $$("[data-jump]").forEach(
        (b) =>
            (b.onclick = () => {
                state.page = b.dataset.jump;
                render();
            }),
    );
    if (page.mount) page.mount();
    icons();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Tombol umum di dalam halaman (detail budaya, kelas, sanggar). Memakai event delegation
// supaya tombol tetap berfungsi walau daftar kartu di-render ulang oleh filter.
$("#pageContent").addEventListener("click", (e) => {
    const d = e.target.closest(".detail-btn");
    if (d) return openCulture(d.dataset.name);
    const c = e.target.closest("[data-course]");
    if (c) return openCourse(c.dataset.course);
    const s = e.target.closest("[data-sanggar]");
    if (s) openSanggar(s.dataset.sanggar);
});
