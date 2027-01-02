/* Setting "Page Transition" = On: a short press effect on covers, soft page changes. */
(function () {
    "use strict";
    if (window.__sdPageTransition) return;
    window.__sdPageTransition = true;
    document.documentElement.classList.add("sd-pt");

    const BOX = ".WYgDg9NyCcMIVuMyZ_NBC";
    const HERO = ".NZMJ6g2iVnFsOOp-lDmIP";
    const BLUR = "HSQWw9HUAP6jtA2OZjS-u";
    const MAX_HOLD = 540;
    const NO_HERO = 150;

    document.addEventListener("pointerdown", function (e) {
        if (e.button !== 0) return;
        const box = e.target && e.target.closest && e.target.closest(BOX);
        /* The Play button on a cover (CoverPlay.js) and the game page showcase cover do not open a page. */
        if (!box || box.classList.contains("sd-gpm-cover") || e.target.closest(".sd-cplay")) return;
        box.classList.remove("sd-press");
        void box.offsetWidth;
        box.classList.add("sd-press");
        setTimeout(function () { box.classList.remove("sd-press"); }, 400);
    }, { capture: true, passive: true });
    document.addEventListener("animationend", function (e) {
        if (e.animationName !== "sd-press-flash") return;
        const box = e.target.closest && e.target.closest(BOX);
        if (box) box.classList.remove("sd-press");
    }, true);

    function heroImg(hero) {
        const imgs = hero.querySelectorAll("img.HNbe3eZf6H7dtJ042x1vM");
        for (let i = 0; i < imgs.length; i++) {
            if (!imgs[i].classList.contains(BLUR) && imgs[i].getAttribute("src")) return imgs[i];
        }
        return null;
    }
    function curAppId() {
        try {
            const p = (window.opener || window).SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname || "";
            const m = /^\/library\/app\/(\d+)/.exec(p);
            return m ? m[1] : "";
        } catch (e) { return ""; }
    }
    function gameHasAch(wantApp) {
        if (!wantApp) return false;
        try {
            const w = window.opener || window;
            const mc = w && w.appAchievementProgressCache && w.appAchievementProgressCache.m_achievementProgress && w.appAchievementProgressCache.m_achievementProgress.mapCache;
            const v = mc && mc.get(Number(wantApp));
            return !!(v && Number(v.total) > 0);
        } catch (e) { return false; }
    }
    function ready(main, t0, wantApp) {
        const age = performance.now() - t0;
        if (age >= MAX_HOLD) return true;
        const hero = main.querySelector(HERO);
        if (!hero) return age >= NO_HERO;
        const img = heroImg(hero);
        if (!img) return age >= NO_HERO;
        if (!img.complete) return false;
        if (img.naturalWidth && !hero.style.getPropertyValue("--header-height")) return false;
        if (document.documentElement.classList.contains("sd-gpm")) {
            const info = main.querySelector(".sd-gpm-info");
            if (!info) return false;
            if (wantApp && info.getAttribute("data-sd-app") && info.getAttribute("data-sd-app") !== wantApp) return false;
            if (info.hasAttribute("data-sd-desc-wait")) return false;
        }
        if (gameHasAch(wantApp)) {
            const ach = main.querySelector('.sd-ach[data-state="ok"]');
            if (!ach) return false;
            if (wantApp && ach.getAttribute("data-appid") && ach.getAttribute("data-appid") !== wantApp) return false;
        }
        return true;
    }
    function watch(main) {
        if (main.__sdWatch) return;
        main.__sdWatch = true;
        const t0 = performance.now();
        const wantApp = curAppId();
        let settle = 0, done = false;
        const finish = function () {
            if (done) return;
            done = true;
            if (main.isConnected) main.setAttribute("data-sd-ready", "");
        };
        const tick = function () {
            if (done || !main.isConnected) return;
            if (ready(main, t0, wantApp)) {
                if (++settle >= 2) return finish();
            }
            requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        setTimeout(finish, MAX_HOLD + 20);
    }
    document.addEventListener("animationstart", function (e) {
        if (e.animationName === "sd-page-hold") watch(e.target);
    }, true);
    (function hookAppSwitch() {
        let h = null;
        try { h = (window.opener || window).SteamUIStore.WindowStore.MainWindowInstance.m_history; } catch (e) { h = null; }
        if (!h || typeof h.listen !== "function") { setTimeout(hookAppSwitch, 500); return; }
        let lastApp = curAppId();
        h.listen(function (loc) {
            const p = (loc && loc.pathname) || "";
            const m = /^\/library\/app\/(\d+)/.exec(p);
            const app = m ? m[1] : "";
            if (app && lastApp && app !== lastApp) {
                const el = document.querySelector(".Rt1W3uXgXFk-");
                if (el) {
                    el.__sdWatch = false;
                    el.removeAttribute("data-sd-ready");
                    el.removeAttribute("data-sd-dir");
                }
            }
            lastApp = app;
        });
    })();
})();
