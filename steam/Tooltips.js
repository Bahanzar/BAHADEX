/* The theme's own tooltips. */
(function () {
    "use strict";
    if (window.__sdTooltips) return;
    window.__sdTooltips = true;

    const DELAY = 450;
    let tip = null, cur = null, timer = 0, px = 0, py = 0;
    const watch = new MutationObserver(function () {
        if (!cur) return;
        const t = cur.getAttribute("title");
        if (t == null) return;
        cur.removeAttribute("title");
        cur.setAttribute("data-sd-title", t);
        if (!t.trim()) { if (tip) tip.classList.remove("is-on"); return; }
        if (tip && tip.classList.contains("is-on") && tip.textContent !== t.trim()) show();
    });

    function ensure() {
        if (tip && tip.isConnected) return tip;
        tip = document.createElement("div");
        tip.className = "sd-tip";
        tip.setAttribute("role", "tooltip");
        (document.body || document.documentElement).append(tip);
        return tip;
    }

    function textOf(el) {
        return (el.getAttribute("data-sd-title") || "").trim();
    }

    function show() {
        timer = 0;
        if (!cur || !cur.isConnected) { if (cur) release(); return; }
        const t = textOf(cur);
        if (!t) return;
        const el = ensure();
        el.textContent = t;
        el.style.left = "0px";
        el.style.top = "0px";
        el.classList.add("is-on");
        const w = el.offsetWidth, h = el.offsetHeight;
        let x = px + 12, y = py + 20;
        if (x + w > innerWidth - 6) x = Math.max(6, innerWidth - 6 - w);
        if (y + h > innerHeight - 6) y = Math.max(6, py - 10 - h);
        el.style.left = Math.round(x) + "px";
        el.style.top = Math.round(y) + "px";
    }

    function hide() {
        if (timer) { clearTimeout(timer); timer = 0; }
        if (tip && tip.classList.contains("is-on")) tip.classList.remove("is-on");
    }

    function release() {
        hide();
        watch.disconnect();
        const el = cur;
        cur = null;
        if (!el) return;
        const t = el.getAttribute("data-sd-title");
        el.removeAttribute("data-sd-title");
        if (t != null && !el.hasAttribute("title")) el.setAttribute("title", t);
    }

    function enter(el) {
        if (el === cur) return;
        release();
        const t = el.getAttribute("title");
        if (!t || !t.trim()) return;
        cur = el;
        el.setAttribute("data-sd-title", t);
        el.removeAttribute("title");
        watch.observe(el, { attributes: true, attributeFilter: ["title"] });
        timer = setTimeout(show, DELAY);
    }

    document.addEventListener("pointerover", (e) => {
        px = e.clientX; py = e.clientY;
        const t = e.target;
        const el = t && t.closest ? t.closest("[title], [data-sd-title]") : null;
        if (!el) { if (cur && !(cur.contains && cur.contains(t))) release(); return; }
        if (el === cur) return;
        if (el.hasAttribute("data-sd-title") && !el.hasAttribute("title")) {
            el.setAttribute("title", el.getAttribute("data-sd-title"));
            el.removeAttribute("data-sd-title");
        }
        enter(el);
    }, true);

    document.addEventListener("pointermove", (e) => {
        px = e.clientX; py = e.clientY;
        if (cur && timer) { clearTimeout(timer); timer = setTimeout(show, DELAY); }
    }, { capture: true, passive: true });

    document.addEventListener("pointerout", (e) => {
        if (!cur) return;
        const to = e.relatedTarget;
        if (to && cur.contains(to)) return;
        if (to && to.closest && to.closest("[title], [data-sd-title]") === cur) return;
        release();
    }, true);

    ["pointerdown", "keydown", "wheel"].forEach((t) => document.addEventListener(t, hide, { capture: true, passive: true }));
    document.addEventListener("focusin", (e) => {
        const t = e.target;
        const el = t && t.closest ? t.closest("[title], [data-sd-title]") : null;
        if (!el || el === cur) return;
        try { if (!t.matches(":focus-visible")) return; } catch (x) {}
        const r = el.getBoundingClientRect();
        px = r.left + r.width / 2;
        py = r.bottom - 10;
        if (el.hasAttribute("data-sd-title") && !el.hasAttribute("title")) {
            el.setAttribute("title", el.getAttribute("data-sd-title"));
            el.removeAttribute("data-sd-title");
        }
        enter(el);
    }, true);
    document.addEventListener("focusout", (e) => {
        if (cur && (e.target === cur || cur.contains(e.target))) release();
    }, true);
    document.addEventListener("scroll", hide, { capture: true, passive: true });
    window.addEventListener("blur", release);
})();
