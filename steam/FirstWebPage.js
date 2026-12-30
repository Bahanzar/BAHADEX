/* The first web page after Steam starts loads twice, first without the theme: hidden until the theme is on. */
(function () {
    "use strict";
    if (window.__sdFirstPage) return;
    window.__sdFirstPage = true;
    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const WEB = /^https:\/\/(store\.steampowered|steamcommunity|help\.steampowered)\.com\//;
    const man = () => { try { return O.MainWindowBrowserManager || null; } catch (e) { return null; } };
    const hist = () => { try { return O.SteamUIStore.WindowStore.MainWindowInstance.m_history || null; } catch (e) { return null; } };
    const onWeb = () => { try { return /^\/browser/.test(hist().location.pathname); } catch (e) { return false; } };

    function cover(m) {
        const b = m.m_browser, t0 = Date.now();
        let alive = false, read = 0;
        const show = (on) => { try { b.SetVisible(on); } catch (e) {} };
        try { b.on("message", (msg) => { if (msg === "sd-alive") alive = true; }); } catch (e) { return; }
        show(false);
        const t = setInterval(() => {
            const now = Date.now();
            if (!read && !m.m_bLoading && WEB.test(String(m.m_URL || ""))) read = now;
            /* Without a word from the theme the page is shown anyway */
            if (onWeb() && !alive && now - t0 < 9000 && !(read && now - read > 2500)) { show(false); return; }
            clearInterval(t);
            if (onWeb()) show(true);
        }, 40);
    }
    let tries = 0;
    (function start() {
        const m = man(), h = hist();
        if (!m || !m.m_browser || !h) { if (tries++ < 120) setTimeout(start, 500); return; }
        if (onWeb() || WEB.test(String(m.m_URL || ""))) return;
        const off = h.listen(() => { if (!onWeb()) return; off(); cover(m); });
    })();
})();
