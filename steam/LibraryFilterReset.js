/* Puts the library's type filter back after the Soundtracks page. */
(function () {
    "use strict";
    if (window.__sdFilterReset) return;
    window.__sdFilterReset = true;

    const MUSIC = 8192;
    const TYPES = 0;
    const MUSIC_PAGE = /^\/library\/collection\/type-music\/?$/;
    const APP_PAGE = /^\/library\/app\//;

    function O() { try { return window.opener || window; } catch (e) { return window; } }
    function ui() { try { return O().uiStore || window.uiStore || null; } catch (e) { return null; } }
    function hist() { try { return O().SteamUIStore.WindowStore.MainWindowInstance.m_history; } catch (e) { return null; } }
    function path() { const h = hist(); return (h && h.location && h.location.pathname) || ""; }
    function hasMusic() {
        try {
            const g = ui().m_collectionsAppFilter.m_filterSpec.filterGroups[TYPES];
            return Array.isArray(g.rgOptions) && g.rgOptions.indexOf(MUSIC) >= 0;
        } catch (e) { return null; }
    }

    let inMusic = false;
    let hadBefore = false;
    let lastPath = null;

    function step() {
        const p = path();
        if (!p || p === lastPath) return;
        const has = hasMusic();
        if (has === null) return;
        lastPath = p;
        if (MUSIC_PAGE.test(p)) {
            if (!inMusic) inMusic = true;
            return;
        }
        if (inMusic) {
            if (APP_PAGE.test(p)) return;
            if (!/^\/library/.test(p)) return;
            inMusic = false;
            if (!hadBefore && has) {
                try { ui().SelectCollectionsAppFilterOption(TYPES, MUSIC, false); } catch (e) {}
            }
        }
        hadBefore = !!hasMusic();
    }

    let hooked = false, unlisten = null, timer = 0;
    function hook() {
        if (hooked) return;
        const h = hist();
        if (h && typeof h.listen === "function") {
            try {
                unlisten = h.listen(function () { try { step(); } catch (e) {} });
                hooked = true;
                if (timer) { clearInterval(timer); timer = 0; }
            } catch (e) {}
        }
    }
    window.addEventListener("unload", function () { if (unlisten) { try { unlisten(); } catch (e) {} unlisten = null; } });
    const round = function () { try { hook(); step(); } catch (e) {} };
    timer = setInterval(function () { if (!document.hidden) round(); }, 1000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) round(); });
    hook();
    try { step(); } catch (e) {}
})();
