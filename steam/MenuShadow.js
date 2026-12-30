/* The side menu's shadow on store and community pages: they draw it (WebTheme.js) and ask here for the side. */
(function () {
    "use strict";
    if (window.__sdMenuShadow) return;
    window.__sdMenuShadow = true;
    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const root = document.documentElement;
    let page = null, told = null;
    function side() {
        const s = root.classList.contains("sd-vx") ? root.getAttribute("data-sd-vx-side") || "left" : "";
        /* The friends panel can stand between the menu and the page */
        return s && root.classList.contains("sd-fp-room") && root.getAttribute("data-sd-fp") === s ? "" : s;
    }
    function tell(force) {
        const s = side();
        if (!page || (!force && s === told)) return;
        told = s;
        try { page.PostMessage("sd-menu", s); } catch (e) {}
    }
    /* Steam moves the open page only when its size changes, not when the menu changes sides. */
    function move() {
        root.classList.add("sd-vx-moved");
        setTimeout(() => root.classList.remove("sd-vx-moved"), 150);
    }
    let tries = 0;
    (function start() {
        try { page = O.MainWindowBrowserManager.m_browser || null; } catch (e) {}
        if (!page) { if (tries++ < 120) setTimeout(start, 500); return; }
        try { page.on("message", (msg) => { if (msg === "sd-menu?") tell(true); }); } catch (e) { return; }
        new MutationObserver((ms) => {
            tell(false);
            if (ms.some((m) => m.attributeName === "data-sd-vx-side" && m.oldValue && m.oldValue !== root.getAttribute("data-sd-vx-side"))) move();
        }).observe(root, { attributes: true, attributeOldValue: true, attributeFilter: ["class", "data-sd-vx-side", "data-sd-fp"] });
    })();
})();
