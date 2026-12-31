/* Time and achievements while a game runs: in the Shift + Tab overlay and in the controller menu. */
(function () {
    "use strict";
    if (window.__sdInGame) return;
    window.__sdInGame = true;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const lang = (() => {
        try { return new URLSearchParams(O.location.search).get("LANGUAGE") || ""; } catch (e) { return ""; }
    })() || document.documentElement.lang || navigator.language || "";
    const TR = /^(turkish|tr)/i.test(lang), EN = /^en/i.test(lang), NUM = TR ? "tr-TR" : "en-US";
    const T = TR
        ? { h: (n) => n + " sa", m: (n) => n + " dk", session: "Bu oturum", now: (t) => "Bu oturum: " + t, ach: "Başarım", more: (n) => "Bu oturumda +" + n, open: "Başarımları aç", progress: "İlerleme", earned: "Bu oturumda kazandıkların", next: "Sıradakiler", rate: (n) => "Oyuncularda %" + n }
        : { h: (n) => n + "h", m: (n) => n + "m", session: "This session", now: (t) => t + " this session", ach: "Achievements", more: (n) => "+" + n + " this session", open: "Open achievements", progress: "Progress", earned: "Earned this session", next: "Next up", rate: (n) => n + "% of players" };

    /* Steam's parts this stands beside. */
    const CORNER = ".E7SNe9vaRLw-", SESSION = ".Or3T-oV-fWY-", EXIT = ".uWrnFHQrZ1I-";
    const VIEWS = "._85W1mzCisHc-", COLUMN = ".RdBSsYl-aoM-";
    const EVERY = 20000, MOST = 2;

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    /* Setting "In-Game Info": off, simple (no value) or detailed. */
    const mode = () => (window.sdCssVar ? window.sdCssVar("--sd-ig") : getComputedStyle(document.documentElement).getPropertyValue("--sd-ig")).trim() || "simple";

    function instance() {
        try {
            for (const i of O.SteamUIStore.WindowStore.m_mapOverlayPopupByPID.values()) if (i.BrowserWindow === window) return i;
        } catch (e) {}
        return null;
    }
    const isPad = (i) => { try { return i.IsGamepadUIOverlayWindow(); } catch (e) { return false; } };
    function appOf(i) {
        let ov = null;
        try { if (isPad(i)) ov = i.MenuStore.MainMenuStore.GetFocusedApp(); } catch (e) {}
        try { if (!ov && i.params.gameid) ov = O.appStore.GetAppOverviewByGameID(i.params.gameid); } catch (e) {}
        try { if (!ov) ov = O.appStore.GetAppOverviewByAppID(i.params.appid); } catch (e) {}
        return ov || null;
    }

    function span(minutes) {
        const h = Math.floor(minutes / 60), m = Math.floor(minutes % 60);
        return h ? T.h(h.toLocaleString(NUM)) + (m ? " " + T.m(m) : "") : T.m(Math.max(1, m));
    }
    function hours(h) {
        if (h > 0 && h < 1) return T.m(Math.max(1, Math.round(h * 60)));
        return T.h(h >= 100 ? Math.round(h).toLocaleString(NUM) : h.toLocaleString(NUM, { maximumFractionDigits: 1 }));
    }
    function sessionText(minutes) {
        if (!TR && !EN) {
            try {
                const s = O.LocalizationManager.LocalizeString("#AppOverlay_Playtime_ThisSession");
                if (s && s.indexOf("%1$s") >= 0) return s.replace("%1$s", span(minutes));
            } catch (e) {}
        }
        return T.now(span(minutes));
    }

    const within = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), new Promise((r) => setTimeout(() => r(null), ms))]);
    async function achievements(id) {
        try {
            const r = await within(O.SteamClient.Apps.GetMyAchievementsForApp(String(id)), 4000);
            const l = r && r.result === 1 && r.data && r.data.rgAchievements;
            return Array.isArray(l) ? l : [];
        } catch (e) { return []; }
    }
    /* How Long To Beat, from the plugin when it is there. One question for a game while this overlay lives. */
    const timesOf = new Map();
    function times(ov) {
        const id = ov.appid;
        if (!timesOf.has(id)) {
            let ask = Promise.resolve(null);
            try {
                const M = O.Millennium || window.Millennium;
                if (M && typeof M.callServerMethod === "function") ask = within(M.callServerMethod("hltb-for-millennium", "GetHltbData", { app_id: id, fallback_name: String(ov.display_name || ""), force_refresh: false }), 12000);
            } catch (e) {}
            timesOf.set(id, ask.then((r) => {
                const j = typeof r === "string" ? JSON.parse(r) : r, d = j && j.success && j.data;
                const v = d ? [d.comp_main, d.comp_plus, d.comp_100].map(Number).filter((n) => n > 0).sort((a, b) => a - b) : [];
                return v.filter((n, i) => v.indexOf(n) === i);
            }).catch(() => []));
        }
        return timesOf.get(id);
    }
    /* Half done or more first, nearest to the end on top; then what most players have. Hidden ones stay hidden. */
    function nextUp(list) {
        const done = (a) => (a.flMaxProgress > 1 && a.flCurrentProgress > 0 ? Math.min(1, a.flCurrentProgress / a.flMaxProgress) : 0);
        const open = list.filter((a) => !a.bAchieved && !a.bHidden);
        const near = open.filter((a) => done(a) >= 0.5).sort((a, b) => done(b) - done(a));
        const rest = open.filter((a) => done(a) < 0.5).sort((a, b) => (b.flAchieved || 0) - (a.flAchieved || 0));
        return near.concat(rest).slice(0, MOST);
    }
    async function read(ov, full) {
        const id = ov.appid, shortcut = id >= 2147483648;
        const pt = await within(O.SteamClient.Apps.GetPlaytime(id), 3000) || {};
        const start = Number(pt.rtLastTimePlayed) || Number(ov.rt_last_time_played) || 0;
        const list = shortcut ? [] : await achievements(id);
        const got = list.filter((a) => a.bAchieved), fresh = start ? got.filter((a) => a.rtUnlocked >= start).sort((a, b) => b.rtUnlocked - a.rtUnlocked) : [];
        let total = Number(pt.nPlaytimeForever) || Number(ov.minutes_playtime_forever) || 0;
        try { if (shortcut && O.__sdPlay) total = Math.max(total, O.__sdPlay.total(id)); } catch (e) {}
        return {
            id: id,
            session: start ? Math.max(0, Math.floor((Date.now() / 1000 - start) / 60)) : -1,
            have: got.length, all: list.length, fresh: fresh,
            next: full ? nextUp(list) : [],
            you: total / 60,
            times: full ? await times(ov) : [],
        };
    }

    function track(part) {
        const t = el("span", "sd-ig-track"), f = el("span", "sd-ig-fill");
        f.style.width = (Math.min(1, Math.max(0, part)) * 100).toFixed(2) + "%";
        t.append(f);
        return t;
    }
    function line(name, value, note) {
        const l = el("span", "sd-ig-line"), v = el("b", "", value);
        l.append(el("span", "", name));
        if (note) l.append(el("em", "", note));
        l.append(v);
        return l;
    }
    const count = (d) => d.have.toLocaleString(NUM) + " / " + d.all.toLocaleString(NUM);
    function item(a, own) {
        const r = el("span", "sd-ig-item" + (own ? "" : " is-locked")), t = el("span", "sd-ig-text"), i = el("img");
        i.alt = "";
        i.decoding = "async";
        i.src = a.strImage || "";
        i.addEventListener("error", () => i.remove());
        t.append(el("b", "", a.strName || ""));
        const going = !own && a.flMaxProgress > 1 && a.flCurrentProgress > 0;
        const words = [a.strDescription, !own && !going && a.flAchieved >= 1 ? T.rate(Math.round(a.flAchieved)) : ""].filter(Boolean);
        words.forEach((w, n) => t.append(el("span", n && words.length > 1 ? "sd-ig-rate" : "", w)));
        if (going) {
            const n = (x) => Math.floor(x).toLocaleString(NUM), p = el("span", "sd-ig-going");
            p.append(track(a.flCurrentProgress / a.flMaxProgress), el("span", "", n(Math.min(a.flCurrentProgress, a.flMaxProgress)) + " / " + n(a.flMaxProgress)));
            t.append(p);
        }
        r.append(i, t);
        return r;
    }
    function group(name, list, own, cls) {
        const g = el("div", "sd-ig-group" + (cls ? " " + cls : ""));
        g.append(el("span", "sd-ig-name", name), ...list.map((a) => item(a, own)));
        return g;
    }
    /* The bar of the game card: story, extras, everything. Beside it the time played and the next one to reach. */
    function progress(d) {
        const g = el("div", "sd-ig-group"), bar = el("span", "sd-ig-parts"), next = d.times.find((v) => v > d.you) || d.times[d.times.length - 1];
        let from = 0;
        d.times.forEach((v) => {
            const t = track(d.you <= from ? 0 : (d.you - from) / (v - from));
            t.style.flexGrow = String(v - from);
            bar.append(t);
            from = v;
        });
        g.append(line(T.progress, (d.you > 0 ? hours(d.you) : T.h(0)) + " / " + hours(next)), bar);
        return g;
    }
    function details(d, act) {
        const c = el("div", "sd-ig-card");
        if (d.times.length) c.append(progress(d));
        if (d.all) {
            const g = el(act ? "button" : "div", "sd-ig-group");
            if (act) { g.type = "button"; g.title = T.open; g.addEventListener("click", act); }
            g.append(line(T.ach, count(d)), track(d.have / d.all));
            c.append(g);
            if (d.fresh.length) c.append(group(T.earned, d.fresh.slice(0, MOST), true, "is-more"));
            if (d.next.length) c.append(group(T.next, d.next, false, "is-next"));
        }
        return c.childElementCount ? c : null;
    }

    function put(host, key, node, before) {
        const old = host.querySelector(":scope > .sd-ig-" + key);
        if (!node) { if (old) old.remove(); return; }
        node.classList.add("sd-ig-" + key);
        if (old && old.outerHTML === node.outerHTML && (!before || old.nextElementSibling === before)) return;
        if (old) old.remove();
        host.insertBefore(node, before || null);
    }
    function paintCorner(i, d, how) {
        const host = document.querySelector(CORNER);
        if (!host) return;
        const own = host.querySelector(":scope > " + SESSION), exit = host.querySelector(":scope > " + EXIT);
        if (own) {
            const text = how !== "off" && d && d.session >= 0 ? sessionText(d.session) : "";
            if (text) { if (own.getAttribute("data-sd-ig") !== text) own.setAttribute("data-sd-ig", text); } else own.removeAttribute("data-sd-ig");
        }
        const act = () => { try { i.DesktopOverlay.SetWindowVisibility("Achievements", 1); } catch (e) {} };
        let short = null, card = null;
        if (d && how === "simple" && d.all) {
            short = el("button");
            short.type = "button";
            short.title = T.open;
            short.addEventListener("click", act);
            short.append(line(T.ach, count(d)), track(d.have / d.all));
            if (d.fresh.length) short.append(el("em", "", T.more(d.fresh.length)));
        } else if (d && how === "detailed") card = details(d, act);
        put(host, "short", short, exit);
        put(host, "under", card);
    }

    /* The controller and quick access menus are pages of their own without the theme: they get its files here. */
    let menuDoc = null, menuWatch = null;
    function viewOf(node) {
        const k = node && Object.keys(node).find((x) => x.indexOf("__reactFiber") === 0);
        let f = k ? node[k] : null;
        for (let n = 0; f && n < 10; n++, f = f.return) {
            for (let h = f.memoizedState, j = 0; h && j < 30; h = h.next, j++) {
                const m = h.memoizedState;
                for (const c of [m, m && m.current, Array.isArray(m) && m[0]]) if (c && typeof c.GetRenderElement === "function") return c;
            }
        }
        return null;
    }
    /* Over a game it stays dark: Light gets the colours of Dark here. */
    function dress(doc) {
        const links = [...document.querySelectorAll('link[rel="stylesheet"][href*="/themes/"]')].map((l) => l.href.replace(/\/themes\/Light\.css/, "/themes/Dark.css"));
        const base = (links.find((h) => /\/overlay\/InGameOverlay\.css/.test(h)) || "").split("overlay/InGameOverlay.css")[0];
        if (!base) return false;
        links.filter((h) => /\/(themes\/\w+|config\/accent\/\w+|config\/font\/[^/]+)\.css/.test(h.slice(base.length - 1))).concat(base + "overlay/PadMenu.css").forEach((h) => {
            const l = doc.createElement("link");
            l.rel = "stylesheet";
            l.href = h;
            doc.head.append(l);
        });
        return true;
    }
    function pageOf(name) {
        let doc = null;
        for (const n of document.querySelectorAll(VIEWS)) {
            const v = viewOf(n), e = v && v.GetRenderElement();
            if (e && e.ownerDocument.title.indexOf(name) === 0) { doc = e.ownerDocument; break; }
        }
        if (!doc || !doc.head) return null;
        if (!doc.documentElement.hasAttribute("data-sd-menu")) {
            if (!dress(doc)) return null;
            doc.documentElement.setAttribute("data-sd-menu", "");
        }
        return doc;
    }
    function menu() {
        pageOf("QuickAccess");
        const doc = pageOf("MainMenu");
        if (doc && doc !== menuDoc) {
            menuDoc = doc;
            if (menuWatch) menuWatch.disconnect();
            menuWatch = new MutationObserver((list) => {
                const c = doc.querySelector(COLUMN);
                if (c && !c.hasAttribute("data-sd-ig") && list.some((m) => m.addedNodes.length)) soon();
            });
            menuWatch.observe(doc.body, { childList: true, subtree: true });
        }
        return doc;
    }
    function paintMenu(d, how) {
        const host = menuDoc && menuDoc.querySelector(COLUMN);
        if (!host) return;
        host.setAttribute("data-sd-ig", how);
        let short = null, card = null;
        if (d && how !== "off") {
            short = el("div");
            if (d.session >= 0) short.append(line(T.session, span(d.session)));
            if (how === "simple" && d.all) short.append(line(T.ach, count(d), d.fresh.length ? "+" + d.fresh.length : ""), track(d.have / d.all));
            if (!short.childElementCount) short = null;
            if (how === "detailed") card = details(d, null);
        }
        put(host, "short", short, [...host.children].find((n, x) => x > 0 && !/\bsd-ig-/.test(n.className)));
        put(host, "under", card);
    }

    /* Steam opens Game Overview and the friends list over a game by itself; a game starts without them. */
    let tidied = false;
    function tidy(i) {
        const d = i.DesktopOverlay;
        if (tidied || !d.IsInitialized()) return;
        tidied = true;
        ["GameOverview", "FriendsList"].forEach((w) => { if (d.BWindowVisible(w) && !d.BWindowPinned(w)) d.SetWindowVisibility(w, 0); });
    }

    let busy = false, again = false, queued = 0;
    async function run() {
        const i = instance();
        if (!i) return;
        const pad = isPad(i);
        if (!pad && mode() !== "off") tidy(i);
        if (pad) menu();
        if (!(pad ? menuDoc && menuDoc.querySelector(COLUMN) : document.querySelector(CORNER))) return;
        const how = mode(), ov = appOf(i);
        const d = ov && how !== "off" ? await read(ov, how === "detailed") : null;
        if (pad) paintMenu(d, how); else paintCorner(i, d, how);
    }
    async function refresh() {
        if (busy) { again = true; return; }
        busy = true;
        try { await run(); } catch (e) {}
        busy = false;
        if (again) { again = false; soon(); }
    }
    function soon() {
        if (queued) return;
        queued = setTimeout(() => { queued = 0; refresh(); }, 60);
    }

    /* While you play nothing runs: the clock ticks only with the overlay open. */
    let open = false;
    const active = () => {
        const i = instance();
        if (!i) return false;
        try { return isPad(i) ? open || i.MenuStore.IsAnySideMenuVisible() : open || i.DesktopOverlay.overlay_active; } catch (e) { return open; }
    };
    const subs = [];
    try {
        subs.push(O.SteamClient.Overlay.RegisterForOverlayActivated((pid, appid, on) => {
            const i = instance();
            if (!i || Number(appid) !== Number(i.params.appid)) return;
            open = !!on;
            if (on) refresh();
        }));
    } catch (e) {}
    try { subs.push(O.SteamClient.GameSessions.RegisterForAchievementNotification(() => { if (active()) setTimeout(refresh, 1500); })); } catch (e) {}
    const clock = setInterval(() => { if (active()) refresh(); }, EVERY);
    addEventListener("unload", () => {
        clearInterval(clock);
        if (menuWatch) menuWatch.disconnect();
        subs.forEach((s) => { try { s.unregister(); } catch (e) {} });
    });

    /* Steam draws its corner a little after this file, the controller menu when it first opens. */
    const start = new MutationObserver(() => {
        if (!document.querySelector(CORNER + ", " + VIEWS)) return;
        const i = instance();
        if (!i) return;
        if (!isPad(i) || menu()) start.disconnect();
        soon();
    });
    start.observe(document.documentElement, { childList: true, subtree: true });
    soon();
})();
