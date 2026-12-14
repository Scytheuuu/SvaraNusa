// ==============================================================
// CORE: Peta Hologram Nusantara Bergerak (Login & Latar Website)
// ==============================================================

(function initAuthHoloMap() {
    const canvas = document.getElementById("authHoloMap");
    if (!canvas) return;

    // Pindahkan ke body agar tetap terlihat di belakang #app setelah login
    if (canvas.parentElement !== document.body) {
        document.body.prepend(canvas);
    }

    const ctx = canvas.getContext("2d");

    // Poligon kepulauan Indonesia (koordinat ternormalisasi 0..1)
    const islands = [
        // Sumatra
        [[0.07, 0.26], [0.12, 0.28], [0.18, 0.37], [0.24, 0.48], [0.27, 0.56], [0.22, 0.58], [0.16, 0.49], [0.10, 0.36]],
        // Jawa
        [[0.28, 0.62], [0.36, 0.63], [0.44, 0.65], [0.47, 0.68], [0.37, 0.68], [0.28, 0.66]],
        // Bali & Nusa Tenggara
        [[0.49, 0.67], [0.56, 0.68], [0.64, 0.69], [0.64, 0.72], [0.50, 0.70]],
        // Kalimantan
        [[0.36, 0.30], [0.45, 0.27], [0.51, 0.33], [0.50, 0.46], [0.45, 0.53], [0.37, 0.51], [0.34, 0.41]],
        // Sulawesi
        [[0.55, 0.36], [0.63, 0.34], [0.64, 0.40], [0.59, 0.44], [0.63, 0.52], [0.58, 0.55], [0.54, 0.47]],
        // Maluku
        [[0.69, 0.38], [0.74, 0.40], [0.73, 0.50], [0.68, 0.48]],
        // Papua
        [[0.77, 0.46], [0.85, 0.46], [0.93, 0.52], [0.95, 0.62], [0.87, 0.64], [0.79, 0.57], [0.75, 0.50]],
    ];

    const nodes = [
        { x: 0.14, y: 0.37 },
        { x: 0.25, y: 0.55 },
        { x: 0.36, y: 0.65 },
        { x: 0.44, y: 0.41 },
        { x: 0.58, y: 0.46 },
        { x: 0.71, y: 0.45 },
        { x: 0.87, y: 0.55 },
    ];

    const arcs = [
        [0, 3], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [2, 4],
    ];

    let dots = [];
    const particles = Array.from({ length: 28 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 0.8 + Math.random() * 1.4,
        vy: -0.00018 - Math.random() * 0.00025,
        alpha: 0.2 + Math.random() * 0.5,
    }));

    function pointInPoly(px, py, poly) {
        let inside = false;
        for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
            const xi = poly[i][0], yi = poly[i][1];
            const xj = poly[j][0], yj = poly[j][1];
            const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
            if (intersect) inside = !inside;
        }
        return inside;
    }

    function buildDots() {
        dots = [];
        const stepX = 0.0155;
        const stepY = 0.024;
        for (let x = 0.05; x <= 0.96; x += stepX) {
            for (let y = 0.22; y <= 0.75; y += stepY) {
                if (islands.some((poly) => pointInPoly(x, y, poly))) {
                    let colorLogin = "#4fd1c5";
                    if (x > 0.73) colorLogin = "#f0a854";
                    else if (x > 0.50) colorLogin = "#7ab8f5";

                    let colorApp = "#d89b48";
                    if (x > 0.73) colorApp = "#f5c774";
                    else if (x > 0.50) colorApp = "#6ec7bf";

                    dots.push({ x, y, colorLogin, colorApp, phase: Math.random() * Math.PI * 2 });
                }
            }
        }
    }

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = window.innerWidth;
        const h = window.innerHeight;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    buildDots();
    resize();
    window.addEventListener("resize", resize);

    let t = 0;
    function draw() {
        const authEl = document.getElementById("auth");
        const inApp = Boolean(authEl && authEl.classList.contains("hidden"));
        const w = window.innerWidth;
        const h = window.innerHeight;

        ctx.clearRect(0, 0, w, h);
        t += 0.018;

        // 1. Titik-titik peta Nusantara
        for (const d of dots) {
            const pulse = 0.45 + 0.35 * Math.sin(t * 1.4 + d.phase);
            ctx.globalAlpha = inApp ? pulse * 0.72 : pulse;
            ctx.fillStyle = inApp ? d.colorApp : d.colorLogin;
            ctx.beginPath();
            ctx.arc(d.x * w, d.y * h, w < 700 ? 1.5 : 2.1, 0, Math.PI * 2);
            ctx.fill();
        }

        // 2. Garis lengkung koneksi antar pulau
        ctx.lineWidth = 1.2;
        arcs.forEach(([aIdx, bIdx], idx) => {
            const a = nodes[aIdx];
            const b = nodes[bIdx];
            const ax = a.x * w, ay = a.y * h;
            const bx = b.x * w, by = b.y * h;
            const cx = (ax + bx) / 2;
            const cy = Math.min(ay, by) - Math.max(36, h * 0.09);

            ctx.save();
            ctx.globalAlpha = inApp ? 0.28 : 0.38;
            ctx.strokeStyle = inApp ? "#e8b366" : "#8fd6e8";
            ctx.setLineDash([5, 6]);
            ctx.lineDashOffset = -(t * 18 + idx * 10);
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.quadraticCurveTo(cx, cy, bx, by);
            ctx.stroke();
            ctx.restore();

            const p = (t * 0.22 + idx * 0.17) % 1;
            const inv = 1 - p;
            const px = inv * inv * ax + 2 * inv * p * cx + p * p * bx;
            const py = inv * inv * ay + 2 * inv * p * cy + p * p * by;
            ctx.globalAlpha = inApp ? 0.75 : 0.95;
            ctx.fillStyle = "#ffe5a3";
            ctx.beginPath();
            ctx.arc(px, py, 2.5, 0, Math.PI * 2);
            ctx.fill();
        });

        // 3. Lingkaran denyut simpul budaya
        nodes.forEach((n, idx) => {
            const nx = n.x * w;
            const ny = n.y * h;
            const ringR = 8 + ((t * 6 + idx * 3) % 10);
            const ringAlpha = Math.max(0, 0.55 - ((ringR - 8) / 10) * 0.55);

            ctx.globalAlpha = inApp ? ringAlpha * 0.7 : ringAlpha;
            ctx.strokeStyle = "#f0b85c";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(nx, ny, ringR, 0, Math.PI * 2);
            ctx.stroke();

            ctx.globalAlpha = inApp ? 0.75 : 0.95;
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(nx, ny, 3, 0, Math.PI * 2);
            ctx.fill();
        });

        // 4. Partikel emas halus
        for (const p of particles) {
            p.y += p.vy;
            if (p.y < 0) p.y = 1;
            ctx.globalAlpha = inApp ? p.alpha * 0.75 : p.alpha;
            ctx.fillStyle = "#f5c774";
            ctx.beginPath();
            ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.globalAlpha = 1;
        requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
})();