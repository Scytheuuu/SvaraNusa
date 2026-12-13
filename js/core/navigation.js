// ==============================================================
// CORE: [NAVBAR] navigasi atas, dropdown Partisipasi & Akun, menu mobile
// HTML-nya: <header class="topbar"> di index.html
// ==============================================================

$$(".tnav-item").forEach(
    (b) =>
        (b.onclick = () => {
            state.page = b.dataset.page;
            closeNav();
            render();
        }),
);
function closeDD() {
    $$(".dd-menu").forEach((m) => m.classList.remove("open"));
    $$("[data-dd]").forEach((b) => b.setAttribute("aria-expanded", "false"));
}
function closeNav() {
    $("#topnav").classList.remove("open");
    closeDD();
}
$("#menuToggle").onclick = (e) => {
    e.stopPropagation();
    closeDD();
    $("#topnav").classList.toggle("open");
};
$$("[data-dd]").forEach(
    (b) =>
        (b.onclick = (e) => {
            e.stopPropagation();
            let m = $("#dd-" + b.dataset.dd),
                o = !m.classList.contains("open");
            closeDD();
            if (o) {
                m.classList.add("open");
                b.setAttribute("aria-expanded", "true");
            }
        }),
);
document.addEventListener("click", (e) => {
    if (!e.target.closest(".dd-wrap")) closeDD();
});
window.addEventListener(
    "scroll",
    () => {
        const topbar = document.querySelector(".topbar");
        if (topbar) {
            topbar.classList.toggle("scrolled", window.scrollY > 36);
        }
    },
    { passive: true },
);