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
   MOBILE BOTTOM TAB BAR & CHAT DI MENU HAMBURGER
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
        .mobile-drawer-chat {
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
          #floatingChatBtn {
            display: none !important;
          }
          #floatingChatBox:not(.hidden) {
            display: flex !important;
            flex-direction: column !important;
            position: fixed !important;
            top: 0 !important;
            right: 0 !important;
            bottom: 0 !important;
            left: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            height: 100vh !important;
            height: 100dvh !important;
            max-height: 100dvh !important;
            margin: 0 !important;
            padding-bottom: calc(82px + env(safe-area-inset-bottom, 0px)) !important;
            background: #fbf6f0 !important;
            color: #2b1d14 !important;
            border-radius: 0 !important;
            border: none !important;
            box-shadow: none !important;
            overflow: hidden !important;
            z-index: 10000 !important;
          }
          #floatingChatBox .fchat-head {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 10px !important;
            padding: calc(12px + env(safe-area-inset-top, 0px)) 14px 12px !important;
            background: #2b1d14 !important;
            color: #fff !important;
            flex-shrink: 0 !important;
          }
          #floatingChatBox .fchat-head-left {
            display: flex !important;
            align-items: center !important;
            gap: 10px !important;
            min-width: 0 !important;
          }
          #floatingChatBox .fchat-head strong {
            display: block !important;
            font-size: 14px !important;
            color: #fff !important;
          }
          #floatingChatBox .fchat-head small {
            display: block !important;
            font-size: 11.5px !important;
            color: rgba(255, 255, 255, 0.72) !important;
          }
          #floatingChatBox .fchat-icon-btn:not(.hidden) {
            -webkit-appearance: none !important;
            appearance: none !important;
            width: 32px !important;
            height: 32px !important;
            border-radius: 50% !important;
            border: none !important;
            background: rgba(255, 255, 255, 0.12) !important;
            color: #fff !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            cursor: pointer !important;
            flex-shrink: 0 !important;
          }
          #floatingChatBox .fchat-body {
            flex: 1 1 auto !important;
            overflow-y: auto !important;
            padding: 14px !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 10px !important;
            background: #fbf6f0 !important;
          }
          #floatingChatBox .fchat-thread-btn {
            -webkit-appearance: none !important;
            appearance: none !important;
            width: 100% !important;
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 10px !important;
            padding: 12px !important;
            border-radius: 12px !important;
            border: 1px solid rgba(120, 75, 40, 0.14) !important;
            background: #fff !important;
            color: #2b1d14 !important;
            text-align: left !important;
            cursor: pointer !important;
          }
          #floatingChatBox .fchat-thread-btn strong {
            display: block !important;
            font-size: 13.5px !important;
            color: #2b1d14 !important;
          }
          #floatingChatBox .fchat-thread-btn small {
            display: block !important;
            font-size: 12px !important;
            color: #6b5b4f !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
          }
          #floatingChatBox .fchat-avatar:not(.hidden) {
            width: 28px !important;
            height: 28px !important;
            border-radius: 50% !important;
            background: #fdebd8 !important;
            color: #d97724 !important;
            font-weight: 700 !important;
            font-size: 12px !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            overflow: hidden !important;
            flex-shrink: 0 !important;
          }
          #floatingChatBox .fchat-avatar.lg:not(.hidden) {
            width: 36px !important;
            height: 36px !important;
            font-size: 14px !important;
          }
          #floatingChatBox .fchat-avatar img {
            width: 100% !important;
            height: 100% !important;
            object-fit: cover !important;
          }
          #floatingChatBox .fchat-row {
            display: flex !important;
            align-items: flex-end !important;
            gap: 8px !important;
          }
          #floatingChatBox .fchat-row.mine {
            justify-content: flex-end !important;
          }
          #floatingChatBox .fchat-msg {
            max-width: 78% !important;
            padding: 9px 12px !important;
            border-radius: 14px !important;
            font-size: 14px !important;
            line-height: 1.4 !important;
            word-break: break-word !important;
          }
          #floatingChatBox .fchat-msg.theirs {
            background: #fff !important;
            color: #2b1d14 !important;
            border: 1px solid rgba(120, 75, 40, 0.12) !important;
          }
          #floatingChatBox .fchat-msg.mine {
            background: #e07a2f !important;
            color: #fff !important;
          }
          #floatingChatBox .fchat-msg small {
            display: block !important;
            margin-top: 4px !important;
            font-size: 10.5px !important;
            opacity: 0.78 !important;
          }
          #floatingChatBox .fchat-del-btn {
            -webkit-appearance: none !important;
            appearance: none !important;
            border: none !important;
            background: transparent !important;
            color: #b91c1c !important;
            padding: 4px !important;
            cursor: pointer !important;
          }
          #floatingChatBox .fchat-foot:not(.hidden) {
            display: flex !important;
            align-items: center !important;
            gap: 8px !important;
            padding: 10px 12px !important;
            background: #fff !important;
            border-top: 1px solid rgba(120, 75, 40, 0.12) !important;
            flex-shrink: 0 !important;
          }
          #floatingChatBox .fchat-foot input {
            flex: 1 1 auto !important;
            min-width: 0 !important;
            width: 1% !important;
            padding: 10px 14px !important;
            border-radius: 999px !important;
            border: 1px solid rgba(120, 75, 40, 0.22) !important;
            background: #fff !important;
            color: #2b1d14 !important;
            font-size: 16px !important;
          }
          #floatingChatBox .fchat-foot button {
            -webkit-appearance: none !important;
            appearance: none !important;
            width: 40px !important;
            height: 40px !important;
            border-radius: 50% !important;
            border: none !important;
            background: #e07a2f !important;
            color: #fff !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            flex-shrink: 0 !important;
            cursor: pointer !important;
          }
          .mobile-drawer-chat {
            -webkit-appearance: none !important;
            appearance: none !important;
            display: flex !important;
            align-items: center !important;
            gap: 8px !important;
            width: 100% !important;
            margin-top: 6px !important;
            padding: 12px 14px !important;
            border: 1px solid rgba(224, 122, 47, 0.35) !important;
            border-radius: 12px !important;
            background: rgba(224, 122, 47, 0.14) !important;
            color: #f3934a !important;
            font-size: 13px !important;
            font-weight: 700 !important;
            letter-spacing: 0.4px !important;
            text-transform: uppercase !important;
            cursor: pointer !important;
            text-align: left !important;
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
            z-index: 10001 !important;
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
        }
        @media (max-width: 480px) {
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
          .svara-mtoast-overlay {
          position: fixed;
          inset: 0;
          background: rgba(20, 14, 10, 0.42);
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          z-index: 10050;
          opacity: 0;
          transition: opacity 0.2s ease;
        }
        .svara-mtoast-overlay.show {
          opacity: 1;
        }
        .svara-mtoast-card {
          width: 100%;
          max-width: 320px;
          background: #fbf6f0;
          color: #2b1d14;
          border: 1px solid rgba(120, 75, 40, 0.18);
          border-radius: 20px;
          padding: 20px 22px;
          text-align: center;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
          transform: scale(0.92);
          transition: transform 0.2s ease;
        }
        .svara-mtoast-overlay.show .svara-mtoast-card {
          transform: scale(1);
        }
        .svara-mtoast-icon {
          width: 44px;
          height: 44px;
          margin: 0 auto 10px;
          border-radius: 50%;
          background: rgba(224, 122, 47, 0.16);
          color: #e07a2f;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .svara-mtoast-msg {
          font-size: 14.5px;
          font-weight: 600;
          line-height: 1.45;
          margin: 0;
        }
      `;
      document.head.appendChild(style);
    }

    // 1. Bottom Tab Bar
    const desktopNav = topbar.querySelector("nav");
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
        const chatBox = document.getElementById("floatingChatBox");
        const isChatOpen = chatBox && !chatBox.classList.contains("hidden");
        bar.querySelectorAll(".mobile-bottom-item").forEach((btn) => {
          if (isChatOpen) {
            btn.classList.remove("active");
            return;
          }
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
          const chatBox = document.getElementById("floatingChatBox");
          if (chatBox && !chatBox.classList.contains("hidden")) {
            const closeBtn = document.getElementById("fchatCloseBtn");
            if (closeBtn) closeBtn.click();
            else chatBox.classList.add("hidden");
          }
          const target = findNavTarget(tab.match);
          if (target) target.click();
          setTimeout(syncActiveTab, 50);
        });
        bar.appendChild(btn);
      });

      document.body.appendChild(bar);
      syncActiveTab();

      if (desktopNav) {
        new MutationObserver(syncActiveTab).observe(desktopNav, {
          subtree: true,
          attributes: true,
          attributeFilter: ["class", "aria-current"],
        });
      }

      const watchChatBox = () => {
        const chatBox = document.getElementById("floatingChatBox");
        if (!chatBox) return false;
        new MutationObserver(syncActiveTab).observe(chatBox, {
          attributes: true,
          attributeFilter: ["class"],
        });
        syncActiveTab();
        return true;
      };
      if (!watchChatBox()) {
        setTimeout(watchChatBox, 500);
        setTimeout(watchChatBox, 1500);
      }
    }

    // 2. Chat Admin di menu hamburger (khusus mobile)
    if (desktopNav && !desktopNav.querySelector(".mobile-drawer-chat")) {
      const drawerChat = document.createElement("button");
      drawerChat.type = "button";
      drawerChat.className = "mobile-drawer-chat";
      drawerChat.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>Chat Admin</span>`;

      drawerChat.addEventListener("click", () => {
        const menuBtn = topbar.querySelector("button");
        if (menuBtn && getComputedStyle(desktopNav).display !== "none") {
          menuBtn.click();
        }
        if (typeof window.openFloatingChat === "function") {
          window.openFloatingChat();
        } else {
          document.getElementById("floatingChatBtn")?.click();
        }
      });

      desktopNav.appendChild(drawerChat);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupMobileNavAndChat);
  } else {
    setupMobileNavAndChat();
    // 3. Pop-up blur tengah layar untuk notifikasi toast di mobile
    let mToastTimer = null;
    const hookMobileCenterToast = () => {
      if (typeof window.toast !== "function" || window.toast._svaraMobileWrapped) return;
      const origToast = window.toast;
      const wrappedToast = (msg, ...rest) => {
        if (window.innerWidth > 900) {
          return origToast(msg, ...rest);
        }
        let overlay = document.getElementById("svaraMobileToast");
        if (!overlay) {
          overlay = document.createElement("div");
          overlay.id = "svaraMobileToast";
          overlay.className = "svara-mtoast-overlay";
          overlay.innerHTML = `
            <div class="svara-mtoast-card" role="status" aria-live="polite">
              <div class="svara-mtoast-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <p class="svara-mtoast-msg"></p>
            </div>
          `;
          overlay.addEventListener("click", () => {
            overlay.classList.remove("show");
            setTimeout(() => overlay.remove(), 200);
          });
          document.body.appendChild(overlay);
        }
        overlay.querySelector(".svara-mtoast-msg").textContent = String(msg || "");
        requestAnimationFrame(() => overlay.classList.add("show"));
        if (mToastTimer) clearTimeout(mToastTimer);
        mToastTimer = setTimeout(() => {
          overlay.classList.remove("show");
          setTimeout(() => overlay.remove(), 200);
        }, 2300);
      };
      wrappedToast._svaraMobileWrapped = true;
      window.toast = wrappedToast;
    };
    hookMobileCenterToast();
    setTimeout(hookMobileCenterToast, 400);
  }
})();