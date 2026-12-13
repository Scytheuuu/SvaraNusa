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
/* =========================================
   MOBILE BOTTOM TAB BAR & TOPBAR CHAT BUTTON
   ========================================= */
(() => {
  function setupMobileNavAndChat() {
    const topbar = document.querySelector(".topbar");
    if (!topbar) return;

    if (!document.getElementById("svara-mobile-nav-style")) {
      const style = document.createElement("style");
      style.id = "svara-mobile-nav-style";
      style.textContent = `
        .mobile-bottom-nav,
        .mobile-chat-btn {
          display: none;
        }
        @media (max-width: 900px) {
          .main {
            padding-top: 76px !important;
            padding-bottom: 88px !important;
          }
          .topbar,
          .topbar.scrolled {
            position: fixed !important;
            top: 10px !important;
            left: 50% !important;
            transform: translateX(-50%) !important;
            z-index: 1000 !important;
            width: calc(100% - 16px) !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 6px 10px !important;
            border-radius: 18px !important;
            gap: 6px !important;
            flex-wrap: nowrap !important;
            justify-content: space-between !important;
            align-items: center !important;
          }
          .svara-desktop-chat-fab {
            display: none !important;
          }
          .mobile-chat-btn {
            -webkit-appearance: none !important;
            appearance: none !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            width: 34px !important;
            height: 34px !important;
            border-radius: 10px !important;
            border: 1px solid rgba(255, 255, 255, 0.14) !important;
            background: rgba(255, 255, 255, 0.08) !important;
            color: #f5efe6 !important;
            cursor: pointer !important;
            flex-shrink: 0 !important;
            padding: 0 !important;
          }
          .mobile-bottom-nav {
            display: grid !important;
            grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
            align-items: center !important;
            position: fixed !important;
            bottom: calc(10px + env(safe-area-inset-bottom, 0px)) !important;
            left: 50% !important;
            transform: translateX(-50%) !important;
            width: calc(100% - 16px) !important;
            max-width: 520px !important;
            padding: 6px !important;
            background: rgba(28, 20, 16, 0.94) !important;
            backdrop-filter: blur(14px) !important;
            -webkit-backdrop-filter: blur(14px) !important;
            border: 1px solid rgba(255, 255, 255, 0.12) !important;
            border-radius: 20px !important;
            box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35) !important;
            z-index: 9999 !important;
            gap: 2px !important;
          }
          .mobile-bottom-item {
            -webkit-appearance: none !important;
            appearance: none !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 3px !important;
            padding: 6px 2px !important;
            border: none !important;
            background: transparent !important;
            color: rgba(245, 239, 230, 0.68) !important;
            font-size: 10.5px !important;
            font-weight: 500 !important;
            border-radius: 14px !important;
            cursor: pointer !important;
            min-width: 0 !important;
          }
          .mobile-bottom-item svg {
            width: 19px !important;
            height: 19px !important;
            flex-shrink: 0 !important;
          }
          .mobile-bottom-item span {
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            max-width: 100% !important;
          }
          .mobile-bottom-item.active {
            background: rgba(224, 122, 47, 0.18) !important;
            color: #f3934a !important;
            font-weight: 600 !important;
          }
          .fchat-window,
          .fchat-panel,
          .fchat-box {
            bottom: 84px !important;
            max-height: 68vh !important;
            max-height: 68dvh !important;
          }
        }
        @media (max-width: 480px) {
          .mobile-chat-btn {
            width: 30px !important;
            height: 30px !important;
            border-radius: 9px !important;
          }
          .topbar,
          .topbar.scrolled {
            padding: 6px 8px !important;
            gap: 4px !important;
          }
          .topbar .avatar,
          .topbar #topAvatar {
            width: 30px !important;
            height: 30px !important;
            flex-shrink: 0 !important;
          }
        }
      `;
      document.head.appendChild(style);
    }

    // 1. Bottom Tab Bar (Beranda, Jelajah, Peta, Agenda, Sanggar)
    if (!document.querySelector(".mobile-bottom-nav")) {
      const tabs = [
        {
          label: "Beranda",
          match: "beranda",
          icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>`,
        },
        {
          label: "Jelajah",
          match: "jelajah",
          icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
        },
        {
          label: "Peta",
          match: "peta",
          icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
        },
        {
          label: "Agenda",
          match: "agenda",
          icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
        },
        {
          label: "Sanggar",
          match: "sanggar",
          icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
        },
      ];

      const bar = document.createElement("nav");
      bar.className = "mobile-bottom-nav";
      bar.setAttribute("aria-label", "Navigasi bawah");

      const findNavTarget = (keyword) => {
        const items = topbar.querySelectorAll("nav a, nav button");
        return Array.from(items).find((el) =>
          (el.textContent || "").toLowerCase().includes(keyword)
        );
      };

      const syncActiveTab = () => {
        bar.querySelectorAll(".mobile-bottom-item").forEach((btn) => {
          const target = findNavTarget(btn.dataset.match);
          const isActive =
            target &&
            (target.classList.contains("active") ||
              target.getAttribute("aria-current") === "page");
          btn.classList.toggle("active", Boolean(isActive));
        });
      };

      tabs.forEach((tab) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mobile-bottom-item";
        btn.dataset.match = tab.match;
        btn.innerHTML = `${tab.icon}<span>${tab.label}</span>`;
        btn.addEventListener("click", () => {
          const target = findNavTarget(tab.match);
          if (target) target.click();
          setTimeout(syncActiveTab, 50);
        });
        bar.appendChild(btn);
      });

      document.body.appendChild(bar);
      syncActiveTab();

      const desktopNav = topbar.querySelector("nav");
      if (desktopNav) {
        new MutationObserver(syncActiveTab).observe(desktopNav, {
          subtree: true,
          attributes: true,
          attributeFilter: ["class", "aria-current"],
        });
      }
    }

    // 2. Pindahkan pemicu Chat Admin ke topbar di mobile
    const getDesktopChatFab = () => {
      const candidates = document.querySelectorAll(
        "button, .fchat-fab, .fchat-launcher, .fchat-toggle"
      );
      return Array.from(candidates).find((el) => {
        if (topbar.contains(el)) return false;
        const txt = (el.textContent || "").toLowerCase();
        return (
          txt.includes("chat admin") ||
          el.classList.contains("fchat-fab") ||
          el.classList.contains("fchat-launcher") ||
          el.classList.contains("fchat-toggle")
        );
      });
    };

    const tagDesktopFab = () => {
      const fab = getDesktopChatFab();
      if (fab) fab.classList.add("svara-desktop-chat-fab");
      return fab;
    };

    if (!topbar.querySelector(".mobile-chat-btn")) {
      const chatBtn = document.createElement("button");
      chatBtn.type = "button";
      chatBtn.className = "mobile-chat-btn";
      chatBtn.title = "Chat Admin";
      chatBtn.setAttribute("aria-label", "Chat Admin");
      chatBtn.innerHTML = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;

      chatBtn.addEventListener("click", () => {
        const fab = tagDesktopFab();
        if (fab) fab.click();
      });

      const rightGroup =
        topbar.querySelector(".nav-actions, .topbar-actions, .actions") ||
        topbar.lastElementChild;
      if (rightGroup && rightGroup !== topbar.firstElementChild) {
        rightGroup.prepend(chatBtn);
      } else {
        topbar.appendChild(chatBtn);
      }
    }

    tagDesktopFab();
    setTimeout(tagDesktopFab, 600);
    setTimeout(tagDesktopFab, 1500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupMobileNavAndChat);
  } else {
    setupMobileNavAndChat();
  }
})();