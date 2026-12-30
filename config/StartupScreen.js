/* The screen shown while Steam starts. */
(function () {
    "use strict";
    if (window.__sdStartupScreen) return;
    window.__sdStartupScreen = true;

    const THROBBER = 'img[alt="Steam Spinner"], img[src*="steam_spinner"], .SpinnerLoaderContainer > img, .SteamLogoThrobber, .RwxfguS9Nxc- img, .RwxfguS9Nxc- svg, .RwxfguS9Nxc-';
    const GAME = ".Rt1W3uXgXFk-";
    const HOME = "._3Sb2o_mQ30IDRh0C72QUUu";
    const NAV = "._2D64jIEK7wpUR_NlObDW76";
    const MAX_MS = 12000;
    const MAX_THROBBER_MS = 35000;
    const POST_THROBBER_MAX_MS = 10000;
    const GAME_PAGE_MS = 400;
    const OTHER_PAGE_MS = 4000;
    const COVERS_ENOUGH = 12;
    const FADE_MS = 380;
    const BAR_MS = 8000;

    const t0 = performance.now();
    const root = document.documentElement;

    function coversLoaded(home) {
        const h = window.innerHeight;
        const imgs = home.querySelectorAll("img");
        let onScreen = 0, loaded = 0;
        for (let i = 0; i < imgs.length; i++) {
            const im = imgs[i];
            if (!im.getAttribute("src")) continue;
            const r = im.getBoundingClientRect();
            if (r.width < 20 || r.bottom < 0 || r.top > h) continue;
            onScreen++;
            if (im.complete) loaded++;
        }
        if (loaded >= COVERS_ENOUGH) return true;
        return onScreen > 0 && loaded === onScreen;
    }

    function findSteamThrobber(excludeRoot) {
        const list = document.querySelectorAll(THROBBER);
        for (let i = 0; i < list.length; i++) {
            const el = list[i];
            if (excludeRoot && excludeRoot.contains(el)) continue;
            const r = el.getBoundingClientRect();
            if (r.width >= 20 && r.height >= 20) return el;
        }
        return null;
    }

    const initHome = document.querySelector(HOME);
    if (!findSteamThrobber(null) && ((initHome && coversLoaded(initHome)) || document.querySelector(GAME))) return;

    const cover = document.createElement("div");
    cover.id = "sd-startup";
    cover.setAttribute("aria-hidden", "true");
    cover.style.cssText = [
        "position:fixed", "inset:0", "z-index:2147483646", "pointer-events:none",
        "display:flex", "align-items:center", "justify-content:center",
        "background:var(--bx-window, #191919)", "opacity:1",
        "transition:opacity " + FADE_MS + "ms cubic-bezier(0.4, 0, 0.2, 1)",
    ].join(";");
    root.appendChild(cover);

    let copied = false;
    let seenThrobber = false;
    let throbberGoneAt = 0;
    let navAt = 0;
    let gameAt = 0;
    let readySince = 0;
    let done = false;
    let mo = null;

    function copyThrobber(el) {
        if (copied) return;
        const r = el.getBoundingClientRect();
        if (r.width < 40) return;
        const c = el.cloneNode(true);
        c.style.setProperty("width", r.width + "px");
        c.style.setProperty("height", r.height + "px");
        c.style.setProperty("flex", "none");
        c.style.setProperty("filter", "var(--sd-spin-filter, var(--sd-spin-fallback, none))");
        cover.style.setProperty("--sd-st", r.width + "px");
        cover.appendChild(c);
        const walker = document.createElement("i");
        walker.className = "sd-st-cat";
        cover.appendChild(walker);
        cover.className = "is-spin";
        copied = true;
    }

    function isReady(now) {
        if (now - t0 >= MAX_THROBBER_MS) return true;
        const thr = findSteamThrobber(cover);
        if (thr) {
            seenThrobber = true;
            throbberGoneAt = 0;
            copyThrobber(thr);
            return false;
        }
        if (seenThrobber && !throbberGoneAt) throbberGoneAt = now;
        const sinceReadyBase = throbberGoneAt || t0;
        if (seenThrobber && now - throbberGoneAt >= POST_THROBBER_MAX_MS) return true;
        if (!seenThrobber && now - t0 >= MAX_MS) return true;
        const nav = document.querySelector(NAV);
        if (nav && !navAt) navAt = now;
        const vx = document.getElementById("sd-vx");
        if (!vx && now - sinceReadyBase < BAR_MS) return false;
        if (vx && now - sinceReadyBase < BAR_MS) {
            const av = vx.querySelector(".sd-vx-av");
            if (av && (!av.getAttribute("src") || !av.complete)) return false;
        }
        const home = document.querySelector(HOME);
        if (home) return !!nav && coversLoaded(home);
        if (document.querySelector(GAME)) {
            if (!gameAt) gameAt = now;
            return now - gameAt >= GAME_PAGE_MS;
        }
        return !!navAt && now - navAt >= OTHER_PAGE_MS;
    }

    function finish() {
        if (done) return;
        done = true;
        if (mo) mo.disconnect();
        cover.style.opacity = "0";
        setTimeout(function () { cover.remove(); }, FADE_MS + 60);
    }

    let queued = false;
    function check() {
        queued = false;
        if (done) return;
        const now = performance.now();
        if (isReady(now)) {
            if (!readySince) readySince = now;
            else if (now - readySince >= 120) return finish();
        } else readySince = 0;
        queue();
    }
    function queue() {
        if (queued || done) return;
        queued = true;
        requestAnimationFrame(check);
    }

    mo = new MutationObserver(queue);
    mo.observe(root, { childList: true, subtree: true });
    queue();
    setTimeout(finish, MAX_THROBBER_MS + 500);
})();
