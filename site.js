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
