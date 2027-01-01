/* A button on the hovered cover that starts or installs the game. Setting "Play from Cover". */
(function () {
    "use strict";
    if (window.__sdCoverPlay) return;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const root = document.documentElement;
    const TR = /^tr/i.test(root.lang || navigator.language || "");
    const T = TR ? { play: "Oyna", install: "Yükle", start: "Başlatılıyor", running: "Çalışıyor", load: "İndiriliyor" } : { play: "Play", install: "Install", start: "Starting", running: "Running", load: "Downloading" };
    const COVER = ".WYgDg9NyCcMIVuMyZ_NBC";
    /* The covers the theme's hover leaves alone, and the cover of the game page. */
    const SKIP = "._3J3TT6n8aRkFb-N931OMLl, ._6vZ6meNc3IOx5f_OdA1Ey, ._3VOR2AeYATx3qSE0I-Pm-5, [data-sd-cover-hover]";
    /* The pointer has to rest this long, so that no button flashes on the way across the covers. */
    const REST = 250, SMALL = 170;

    const mode = () => (window.sdCssVar ? window.sdCssVar("--sd-cover-play") : getComputedStyle(root).getPropertyValue("--sd-cover-play")).trim();
    const history = () => { try { return O.SteamUIStore.WindowStore.MainWindowInstance.m_history; } catch (e) { return null; } };
    const go = (p) => { const h = history(); if (h) h.push(p); };
    const overview = (id) => { try { return O.appStore.GetAppOverviewByAppID(id); } catch (e) { return null; } };

    function appOf(cover) {
        const k = Object.keys(cover).find((x) => x.startsWith("__reactFiber$"));
        for (let f = k ? cover[k] : null, i = 0; f && i < 14; i++, f = f.return) {
            const p = f.memoizedProps;
            if (!p || typeof p !== "object") continue;
            if (p.app && p.app.appid) return Number(p.app.appid);
            if (p.overview && p.overview.appid) return Number(p.overview.appid);
            if (typeof p.appid === "number" && p.appid > 0) return p.appid;
        }
        return 0;
    }

    /* Steam's display status of a game. Anything not named here gets no button. */
    const STATUS = {};
    [["start", [1]], ["running", [4, 36]], ["play", [11, 20, 34, 35]], ["install", [9, 10, 24]], ["load", [3, 5, 6, 7, 18, 19, 22, 23, 38, 39]]].forEach((s) => s[1].forEach((n) => { STATUS[n] = s[0]; }));
    /* Steam needs a moment after the press; until it reports the start, the button says so itself. */
    const SOON = 8000;
    let lastPlay = 0, lastApp = 0;
    function stateOf(a) {
        const s = STATUS[Number(a.display_status)] || "";
        return s === "play" && a.appid === lastApp && Date.now() - lastPlay < SOON ? "start" : s;
    }
    function partOf(a) {
        const c = a.local_per_client_data, n = Number((c && c.status_percentage) || 0);
        return Math.max(0, Math.min(100, Math.round(n)));
    }

    function act(a, state) {
        if (state === "running" || state === "start") { go("/library/app/" + a.appid); return; }
        if (state === "load") { go("/library/downloads"); return; }
        if (state === "install") {
            /* Steam's own install window; nothing is downloaded before it is confirmed there. */
            try { O.SteamClient.URL.ExecuteSteamURL("steam://install/" + a.appid); } catch (e) { go("/library/app/" + a.appid); }
            return;
        }
        try { O.SteamClient.Apps.RunGame(a.GetGameID(), "", -1, 100); } catch (e) { go("/library/app/" + a.appid); }
    }

    const NS = "http://www.w3.org/2000/svg";
    function shape(tag, set) {
        const e = document.createElementNS(NS, tag);
        Object.keys(set).forEach((k) => e.setAttribute(k, set[k]));
        return e;
    }
    function sign(state, part) {
        const s = shape("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" });
        if (state === "play") s.append(shape("path", { d: "M8 5.5v13l10.5-6.5z" }));
        else if (state === "install") s.append(shape("path", { d: "M12 4v10M7.5 10l4.5 4.5 4.5-4.5M5 19.5h14" }));
        else if (state === "running") s.append(shape("circle", { cx: 12, cy: 12, r: 6 }));
        else if (state === "start") s.append(shape("circle", { cx: 12, cy: 12, r: 9, "stroke-opacity": 0.28 }), shape("path", { d: "M12 3a9 9 0 0 1 9 9" }));
        else {
            const round = 2 * Math.PI * 9;
            s.append(shape("circle", { cx: 12, cy: 12, r: 9, "stroke-opacity": 0.28 }));
            if (part > 0) s.append(shape("circle", { cx: 12, cy: 12, r: 9, transform: "rotate(-90 12 12)", "stroke-dasharray": ((round * part) / 100).toFixed(1) + " " + round.toFixed(1) }));
        }
        return s;
    }

    let at = null, button = null, wait = 0, watch = 0, pressed = false;
    function paint() {
        const b = button, a = b && overview(b._sdApp), state = a ? stateOf(a) : "";
        if (!state) { drop(); return; }
        const part = state === "load" ? partOf(a) : 0, mark = state + part;
        if (b.dataset.mark === mark) return;
        b.dataset.mark = mark;
        b.dataset.state = state;
        const text = state === "load" ? (part ? (TR ? "%" + part : part + "%") : T.load) : T[state];
        const say = state === "load" && part ? T.load + ", " + text : text;
        b.title = say;
        b.setAttribute("aria-label", say + ": " + String(a.display_name).trim());
        const words = document.createElement("span"), bar = document.createElement("i");
        words.textContent = text;
        b.style.setProperty("--sd-part", String(part / 100));
        b.replaceChildren(...(state === "load" ? [bar] : []), sign(state, part), words);
    }
    function drop() {
        clearTimeout(wait);
        clearInterval(watch);
        const b = button;
        button = null;
        if (!b) return;
        b.classList.remove("is-on");
        setTimeout(() => b.remove(), 160);
    }
    function show() {
        const how = mode();
        if (!at || !at.isConnected || document.hidden || (how !== "corner" && how !== "strip")) return;
        const id = appOf(at), a = id && overview(id);
        if (!a || !stateOf(a)) return;
        drop();
        /* On the front of the 3D box the button turns with the cover. */
        const front = at.classList.contains("sd-box-on") && at.querySelector(":scope > .sd-box > .sd-box-front"), host = front || at;
        const b = button = document.createElement("button");
        b.type = "button";
        b.tabIndex = -1;
        b.className = "sd-cplay is-" + how + (host.offsetWidth < SMALL ? " is-small" : "");
        b._sdApp = id;
        b.addEventListener("click", (e) => {
            /* With Ctrl or Shift Steam selects covers. */
            if (e.ctrlKey || e.shiftKey || e.metaKey) return;
            e.preventDefault();
            e.stopPropagation();
            const now = overview(id), state = now ? stateOf(now) : "";
            if (!state) return;
            if (Date.now() - lastPlay < 3000) return;
            if (state === "play") {
                lastPlay = Date.now();
                lastApp = now.appid;
            }
            act(now, state);
            if (button === b) paint();
        });
        b.addEventListener("pointerdown", () => { pressed = true; });
        b.addEventListener("dblclick", (e) => { e.preventDefault(); e.stopPropagation(); });
        paint();
        if (button !== b) return;
        host.append(b);
        requestAnimationFrame(() => requestAnimationFrame(() => { if (button === b) b.classList.add("is-on"); }));
        watch = setInterval(() => {
            if (!button || !at) return;
            if (!button.isConnected || mode() !== how) { drop(); arm(); return; }
            paint();
        }, 1000);
    }
    function arm() {
        clearTimeout(wait);
        if (at && mode()) wait = setTimeout(show, REST);
    }

    document.addEventListener("mouseover", (e) => {
        let c = e.target && e.target.closest ? e.target.closest(COVER) : null;
        if (c && c.closest(SKIP)) c = null;
        if (c === at) return;
        drop();
        at = c;
        arm();
    }, { capture: true, passive: true });
    root.addEventListener("mouseleave", () => { drop(); at = null; });
    /* Not while the page moves under the pointer or a cover is being dragged. */
    const again = () => { if (at) { drop(); arm(); } };
    document.addEventListener("scroll", again, { capture: true, passive: true });
    document.addEventListener("wheel", again, { capture: true, passive: true });
    document.addEventListener("dragstart", (e) => {
        /* A hand that shakes a little on the button presses it; it does not drag the cover. */
        if (pressed) { e.preventDefault(); e.stopPropagation(); return; }
        drop();
        at = null;
    }, true);
    ["pointerup", "pointercancel"].forEach((t) => document.addEventListener(t, () => { pressed = false; }, { capture: true, passive: true }));
    window.addEventListener("focus", () => { if (at && !button) arm(); });

    /* How far the cover may still turn: 1 away from the button, 0 on it. k: how much the cover grew. */
    const NEAR = 8, FAR = 90;
    function calm(card, cell, k, dy, x, y) {
        const b = button;
        if (!b || card !== at) return 1;
        const right = cell.left + (cell.width * (1 + k)) / 2, bottom = cell.top + (cell.height * (1 + k)) / 2 + dy;
        const strip = b.classList.contains("is-strip"), gap = strip ? 0 : b.classList.contains("is-small") ? 7 : 10;
        const w = strip ? cell.width * k : b.offsetWidth, h = b.offsetHeight;
        const ox = Math.max(right - gap - w - x, x - (right - gap), 0), oy = Math.max(bottom - gap - h - y, y - (bottom - gap), 0);
        return Math.max(0, Math.min(1, (Math.hypot(ox, oy) - NEAR) / (FAR - NEAR)));
    }

    window.__sdCoverPlay = { calm };
})();
