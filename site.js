(() => {
    const root = document.documentElement;
    try {
        if (localStorage.getItem('theme') === 'dark') root.dataset.theme = 'dark';
    } catch { /* Storage may be disabled. */ }

    document.addEventListener('DOMContentLoaded', () => {
        const button = document.getElementById('theme-toggle');
        function updateButton() {
            const dark = root.dataset.theme === 'dark';
            button.setAttribute('aria-pressed', String(dark));
            button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
        }
        updateButton();
        button.hidden = false;
        button.addEventListener('click', () => {
            root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
            updateButton();
            try {
                localStorage.setItem('theme', root.dataset.theme);
            } catch { /* Keep the current page usable without storage. */ }
        });
    });
})();

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.className = 'particle-network';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const dots = [];
    let width, height, pointer, frame, lastTime;

    function resize() {
        const scale = Math.min(devicePixelRatio || 1, 2);
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        const count = Math.min(140, Math.round(width * height / 12000));
        dots.length = Math.min(count, dots.length);
        for (const dot of dots) {
            dot.x %= width;
            dot.y %= height;
        }
        while (dots.length < count) {
            const angle = Math.random() * 2 * Math.PI;
            const speed = 12 + Math.random() * 15;
            dots.push({
                x: Math.random() * width, y: Math.random() * height,
                vx: speed * Math.cos(angle), vy: speed * Math.sin(angle),
                radius: 1 + Math.random() * 1.3
            });
        }
        restart();
    }

    // Fade into the text column, keeping the outer margins more visible.
    function visibility(x) {
        const edge = Math.min(x, width - x);
        const margin = Math.max(0, (width - 936) / 2);
        return 0.16 + 0.84 * Math.max(0, Math.min(1, (margin + 46 - edge) / 125));
    }

    function connect(a, b, range, opacity) {
        const dx = a.x - b.x, dy = a.y - b.y;
        const distance2 = dx * dx + dy * dy;
        if (distance2 >= range * range) return;
        ctx.globalAlpha = opacity * (1 - Math.sqrt(distance2) / range);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
    }

    function draw(time) {
        const dt = Math.min((time - lastTime) / 1000, 0.05);
        lastTime = time;
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = ctx.strokeStyle =
            document.documentElement.dataset.theme === 'dark' ? '#65dce7' : '#477c99';
        ctx.lineWidth = 0.8;
        for (const dot of dots) {
            dot.x = (dot.x + dot.vx * dt + width) % width;
            dot.y = (dot.y + dot.vy * dt + height) % height;
            dot.alpha = visibility(dot.x);
        }
        dots.forEach((dot, i) => {
            for (let j = 0; j < i; j++) {
                connect(dot, dots[j], 130, 0.55 * Math.min(dot.alpha, dots[j].alpha));
            }
            if (pointer) connect(dot, pointer, 180, 0.38 + 0.5 * dot.alpha);
            ctx.globalAlpha = 0.76 * dot.alpha;
            ctx.beginPath();
            ctx.arc(dot.x, dot.y, dot.radius, 0, 2 * Math.PI);
            ctx.fill();
        });
        if (!reduced.matches) frame = requestAnimationFrame(draw);
    }

    function restart() {
        cancelAnimationFrame(frame);
        if (document.hidden || !width || !height) return;
        lastTime = performance.now();
        draw(lastTime);
    }

    window.addEventListener('pointermove', event => {
        if (event.pointerType !== 'touch' && !reduced.matches) {
            pointer = { x: event.clientX, y: event.clientY };
        }
    });
    window.addEventListener('blur', () => { pointer = null; });
    document.documentElement.addEventListener('pointerleave', () => { pointer = null; });
    reduced.addEventListener('change', () => { pointer = null; restart(); });
    document.addEventListener('visibilitychange', restart);
    document.getElementById('theme-toggle').addEventListener('click', restart);
    window.addEventListener('resize', resize);
    resize();
});
