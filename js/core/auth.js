// ==============================================================
// CORE: [LOGIN] login / daftar / lupa kata sandi, captcha, role & sesi
// HTML-nya: <section id="auth"> di index.html
// ==============================================================

let currentCaptcha = "";

function generateCaptcha() {
    const canvas = $("#captchaCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    currentCaptcha = Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#1a141f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = i % 2 === 0 ? "rgba(243, 154, 88, 0.32)" : "rgba(255, 255, 255, 0.16)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
        ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
        ctx.stroke();
    }

    for (let i = 0; i < currentCaptcha.length; i++) {
        ctx.save();
        ctx.font = "bold 20px 'Plus Jakarta Sans', sans-serif";
        ctx.fillStyle = i % 2 === 0 ? "#f7b277" : "#fff3e8";
        const x = 14 + i * 23;
        const y = 29 + (Math.random() * 6 - 3);
        ctx.translate(x, y);
        ctx.rotate((Math.random() - 0.5) * 0.35);
        ctx.fillText(currentCaptcha[i], 0, 0);
        ctx.restore();
    }
}

function showAuth(id) {
    ["login", "signup", "forgot"].forEach((x) => {
        let el = $("#" + x);
        if (!el) return;
        el.classList.toggle("active", x === id);
        if (x !== id) {
            el.reset();
            const note = el.querySelector(".auth-note");
            if (note) note.textContent = "";
        }
    });
    $("#authBox").dataset.view = id;
    $("#authBox").style.setProperty("--auth-h", id === "signup" ? "680px" : id === "login" ? "700px" : "480px");
    if (id === "login") generateCaptcha();
    icons();
}

$$("[data-auth]").forEach(
    (a) =>
        (a.onclick = (e) => {
            e.preventDefault();
            showAuth(a.dataset.auth);
        }),
);

$$("[data-show]").forEach(
    (b) =>
        (b.onclick = () => {
            const input = b.parentElement.querySelector("input");
            if (!input) return;
            input.type = input.type === "password" ? "text" : "password";
            b.innerHTML = input.type === "password" ? '<i data-lucide="eye"></i>' : '<i data-lucide="eye-off"></i>';
            icons();
        }),
);

// Login Sosial (Google, Facebook, X)
function openSocialLoginModal(provider) {
    const labels = { google: "Google", facebook: "Facebook", x: "X (Twitter)" };
    const providerName = labels[provider] || provider;

    let dlg = $("#socialLoginDialog");
    if (!dlg) {
        dlg = document.createElement("dialog");
        dlg.id = "socialLoginDialog";
        dlg.className = "confirm-dialog";
        document.body.appendChild(dlg);
        dlg.addEventListener("click", (e) => {
            if (e.target === dlg) dlg.close();
        });
    }

    dlg.innerHTML = `
        <form id="socialLoginForm" style="padding:4px 0;">
            <h3 style="margin:0 0 6px;">Masuk dengan ${providerName}</h3>
            <p style="margin:0 0 14px;font-size:13px;opacity:0.85;">Konfirmasi nama dan email akun ${providerName} Anda untuk melanjutkan ke SvaraNusa.</p>
            <div style="display:grid;gap:10px;text-align:left;">
                <label style="font-size:13px;font-weight:600;">Nama Lengkap</label>
                <input id="socialNameInput" type="text" required placeholder="Contoh: Budi Santoso"
                    style="padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,0.18);background:rgba(255,255,255,0.06);color:inherit;font-size:15px;">
                <label style="font-size:13px;font-weight:600;">Email ${providerName}</label>
                <input id="socialEmailInput" type="email" required placeholder="nama@email.com"
                    style="padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,0.18);background:rgba(255,255,255,0.06);color:inherit;font-size:15px;">
            </div>
            <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px;">
                <button type="button" class="btn btn-light" id="socialCancelBtn">Batal</button>
                <button type="submit" class="btn btn-primary">Lanjutkan</button>
            </div>
        </form>
    `;

    dlg.showModal();
    $("#socialCancelBtn").onclick = () => dlg.close();
    $("#socialLoginForm").onsubmit = (e) => {
        e.preventDefault();
        const sName = $("#socialNameInput").value.trim();
        const sEmail = $("#socialEmailInput").value.trim();
        if (!sName || !sEmail) return;

        state.name = sName;
        localStorage.setItem("nl_user_id", "");
        localStorage.setItem("nl_name", sName);
        localStorage.setItem("nl_email", sEmail);
        localStorage.setItem("nl_phone", "");
        localStorage.setItem("nl_role", "user");
        localStorage.setItem("nl_auth_provider", provider);
        sessionStorage.setItem("nl_name", sName);

        dlg.close();
        toast(`Berhasil masuk menggunakan ${providerName}.`);
        startApp();
    };
}

$$("[data-social-login]").forEach((btn) => {
    btn.onclick = () => openSocialLoginModal(btn.dataset.socialLogin);
});

if ($("#refreshCaptcha")) {
    $("#refreshCaptcha").onclick = () => {
        generateCaptcha();
        if ($("#loginCaptchaInput")) $("#loginCaptchaInput").value = "";
    };
}

$("#authBox").style.setProperty("--auth-h", "700px");
generateCaptcha();
icons();

const signupForm = $("#signup");
if (signupForm && signupForm.elements.confirm && signupForm.elements.password) {
    signupForm.elements.confirm.addEventListener("input", (e) =>
        e.target.setCustomValidity(
            e.target.value === signupForm.elements.password.value ? "" : "Kata sandi tidak sama",
        ),
    );
    signupForm.elements.password.addEventListener("input", () =>
        signupForm.elements.confirm.setCustomValidity(
            signupForm.elements.confirm.value === signupForm.elements.password.value ? "" : "Kata sandi tidak sama",
        ),
    );
}

$("#login").onsubmit = async (e) => {
    e.preventDefault();
    const note = e.target.querySelector(".auth-note");
    note.textContent = "";

    const inputCaptcha = ($("#loginCaptchaInput")?.value || "").trim().toUpperCase();
    if (!inputCaptcha || inputCaptcha !== currentCaptcha) {
        note.textContent = "Kode captcha tidak sesuai. Silakan coba lagi.";
        generateCaptcha();
        if ($("#loginCaptchaInput")) $("#loginCaptchaInput").value = "";
        return;
    }

    const username = e.target.elements.username.value.trim();
    const password = e.target.elements.password.value;

    try {
        const res = await fetch("api/login.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                username,
                identity: username,
                email: username,
                password,
            }),
        });
        const out = await res.json();

        if (!res.ok || out.ok === false) {
            note.textContent = out.message || out.error || "Username/email atau kata sandi salah.";
            generateCaptcha();
            if ($("#loginCaptchaInput")) $("#loginCaptchaInput").value = "";
            return;
        }

        const u = out.user || out;
        state.name = u.username || username;
        localStorage.setItem("nl_user_id", u.id || "");
        localStorage.setItem("nl_name", state.name);
        localStorage.setItem("nl_email", u.email || "");
        localStorage.setItem("nl_phone", u.no_telp || "");
        localStorage.setItem("nl_role", u.role || "user");
        localStorage.setItem("nl_auth_provider", "local");
        sessionStorage.setItem("nl_name", state.name);

        startApp();
    } catch (err) {
        note.textContent = "Gagal terhubung ke server login.";
    }
};

$("#signup").onsubmit = async (e) => {
    e.preventDefault();
    const note = e.target.querySelector(".auth-note");
    note.textContent = "";

    const username = e.target.elements.username.value.trim();
    const email = e.target.elements.email.value.trim();
    const no_telp = e.target.elements.no_telp ? e.target.elements.no_telp.value.trim() : "";
    const password = e.target.elements.password.value;
    const confirm = e.target.elements.confirm.value;

    if (password !== confirm) {
        note.textContent = "Konfirmasi kata sandi belum cocok.";
        return;
    }

    try {
        const res = await fetch("api/register.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, email, no_telp, password }),
        });
        const out = await res.json();

        if (!res.ok || out.ok === false) {
            note.textContent = out.message || out.error || "Pendaftaran gagal.";
            return;
        }

        if (out.user) {
            const u = out.user;
            state.name = u.username || username;
            localStorage.setItem("nl_user_id", u.id || "");
            localStorage.setItem("nl_name", state.name);
            localStorage.setItem("nl_email", u.email || email);
            localStorage.setItem("nl_phone", u.no_telp || no_telp);
            localStorage.setItem("nl_role", u.role || "user");
            localStorage.setItem("nl_auth_provider", "local");
            sessionStorage.setItem("nl_name", state.name);
            note.textContent = "Akun berhasil dibuat. Membuka dashboard…";
            setTimeout(startApp, 500);
        } else {
            note.textContent = "Akun berhasil dibuat! Silakan masuk.";
            setTimeout(() => showAuth("login"), 900);
        }
    } catch (err) {
        note.textContent = "Gagal terhubung ke server pendaftaran.";
    }
};

$("#forgot").onsubmit = (e) => {
    e.preventDefault();
    e.target.querySelector(".auth-note").textContent =
        "Simulasi: instruksi pemulihan akan dikirim jika layanan email sudah dihubungkan.";
};

// ==============================================================
// MASUK & KELUAR APLIKASI (startApp, logout, applyTopAvatar)
// ==============================================================
function applyTopAvatar() {
    const uid = localStorage.getItem("nl_user_id") || state.name || "guest";
    const profile = JSON.parse(localStorage.getItem("nl_profile_" + uid) || "{}");
    const initial = (state.name[0] || "U").toUpperCase();

    ["#miniAvatar", "#topAvatar"].forEach((sel) => {
        const el = $(sel);
        if (!el) return;
        if (profile.avatar) {
            el.innerHTML = `<img src="${profile.avatar}" alt="Avatar" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
        } else {
            el.textContent = initial;
        }
    });
}

function startApp() {
    if (!state.name) state.name = localStorage.getItem("nl_name") || "";
    if (!state.name) return;

    $("#auth").classList.add("hidden");
    $("#app").classList.remove("hidden");

    const role = localStorage.getItem("nl_role") || "user";
    const roleLabel =
        role === "pemilik" ? "Pemilik SvaraNusa" : role === "admin" ? "Admin Kurator" : "Anggota komunitas";

    if ($("#miniName")) $("#miniName").textContent = state.name;
    if ($("#miniRole")) $("#miniRole").textContent = roleLabel;
    applyTopAvatar();

    const adminBtn = $("#adminMenuBtn") || $('[data-page="admin"]');
    if (adminBtn) {
        adminBtn.classList.toggle("hidden", role !== "admin" && role !== "pemilik");
    }

    render();
    icons();
}

$("#logout").onclick = () => {
    sessionStorage.removeItem("nl_name");
    ["nl_name", "nl_user_id", "nl_email", "nl_phone", "nl_role", "nl_auth_provider"].forEach((k) =>
        localStorage.removeItem(k),
    );
    state.name = "";
    $("#app").classList.add("hidden");
    $("#auth").classList.remove("hidden");
    $("#login").reset();
    showAuth("login");
};
$("#logout").title = "Keluar";