/* "Next Up": the games you mean to play, in your order; beside Continue Playing or on its own shelf. */
(function () {
    "use strict";
    if (window.__sdNextUp) return;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const root = document.documentElement;
    const HOME = "._3Sb2o_mQ30IDRh0C72QUUu", ROUTE = /^\/library\/home\/?$/;
    const TR = /^tr/i.test(root.lang || navigator.language || ""), LANG = TR ? "tr-TR" : "en-US";
    const T = TR
        ? { name: "Sıradakiler", add: "Sıradakilere ekle", rem: "Sıradakilerden çıkar", put: "Oyun ekle", find: "Eklenecek oyunu ara", none: "Eşleşen oyun yok", games: (n) => n + " oyun", fresh: "Hiç oynanmadı",
            empty: "Oynamayı düşündüğün oyunları buraya ekle. Bir oyuna sağ tıklayıp da ekleyebilirsin.", rule: "30 dakika oynadığın oyun listeden kendiliğinden çıkar.", close: "Kapat", move: (n) => n + ": yerini yukarı ve aşağı oklarıyla değiştir",
            play: "Oyna", running: "Çalışıyor", install: "Yükle", h: (n) => n + " sa", m: (n) => n + " dk" }
        : { name: "Next Up", add: "Add to Next Up", rem: "Remove from Next Up", put: "Add a game", find: "Find a game to add", none: "No matching games", games: (n) => n + (n === 1 ? " game" : " games"), fresh: "Not played yet",
            empty: "Add the games you mean to play. Right-clicking a game works too.", rule: "A game leaves the list by itself once you have played it for 30 minutes.", close: "Close", move: (n) => n + ": change its place with the up and down arrows",
            play: "Play", running: "Running", install: "Install", h: (n) => n + "h", m: (n) => n + "m" };

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    function svg(d, box, line) {
        const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
        s.setAttribute("viewBox", "0 0 " + box + " " + box);
        s.setAttribute("aria-hidden", "true");
        if (line) s.setAttribute("class", "is-line");
        p.setAttribute("d", d);
        s.append(p);
        return s;
    }
    const SIGN = { play: "M4 2.5v11l9-5.5z", running: "M4 4h8v8H4z", install: "M7 2h2v6h3l-4 4-4-4h3zM3 13h10v1.5H3z" };
    const PLUS = "M12 5v14M5 12h14", CROSS = "M7 7l10 10M17 7L7 17", GRIP = "M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01";
    const path = () => { try { return O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname; } catch (e) { return ""; } };
    const go = (p) => { try { O.SteamUIStore.Navigate(p); } catch (e) {} };
    const css = (n) => getComputedStyle(root).getPropertyValue(n).trim();
    const mode = () => css("--sd-next");
    /* Beside Continue Playing there is a place for the list only while that is on; without it the list is a shelf. */
    const asShelf = () => { const m = mode(); return m === "shelf" || (m === "inside" && !css("--sd-continue")); };
    const appOf = (id) => { try { return O.appStore.GetAppOverviewByAppID(Number(id)); } catch (e) { return null; } };
    function ask(store, fn, arg) { try { return O[store][fn](arg); } catch (e) { return null; } }
    const local = (u) => (/^\//.test(u) ? "https://steamloopback.host" + u : u);
    const tall = (a) => [].concat(ask("appStore", "GetCustomVerticalCapsuleURLs", a) || [], ask("appStore", "GetCachedVerticalCapsuleURL", a) || [],
        ask("appStore", "GetVerticalCapsuleURLForApp", a) || [], ask("appStore", "GetPregeneratedVerticalCapsuleForApp", a) || []).filter((u) => typeof u === "string" && u).map(local);
    function picture(list) {
        const urls = list.filter((u, i) => list.indexOf(u) === i), i = el("img");
        i.alt = "";
        i.decoding = "async";
        i.draggable = false;
        const next = () => { const u = urls.shift(); if (u) i.src = u; else i.hidden = true; };
        i.addEventListener("error", next);
        next();
        return i;
    }
    const nameOf = (a) => String(a.display_name || "").trim();
    const played = (a) => Number(a.minutes_playtime_forever) || 0;

    /* The list: [game, minutes played when it was added]. */
    const KEY = "sd-next-v1", MAX = 100, ENOUGH = 30;
    let data = [];
    function read() {
        try {
            const d = JSON.parse(localStorage.getItem(KEY) || "null");
            data = (d && Array.isArray(d.list) ? d.list : []).filter((x) => Array.isArray(x) && Number(x[0]) > 0).map((x) => [Number(x[0]), Number(x[1]) || 0]).slice(0, MAX);
        } catch (e) { data = []; }
    }
    function write() {
        try { localStorage.setItem(KEY, JSON.stringify({ v: 1, list: data })); } catch (e) {}
        tell();
    }
    const tell = () => { document.dispatchEvent(new CustomEvent("sd-next")); draw(); if (panel) rows(); };
    /* Only games that are in the library now and not hidden; the others stay in the record and come back with it. */
    function list() {
        let h = null;
        try { h = O.collectionStore.GetCollection("hidden").apps; } catch (e) {}
        return data.map((x) => appOf(x[0])).filter((a) => a && !(h && typeof h.has === "function" && h.has(a.appid)));
    }
    const has = (id) => data.some((x) => x[0] === Number(id));
    function add(...ids) {
        const n = data.length;
        for (const id of ids) {
            const a = appOf(id);
            if (a && !has(id) && data.length < MAX) data.push([Number(a.appid), played(a)]);
        }
        if (data.length !== n) write();
    }
    function remove(...ids) {
        const n = data.length;
        data = data.filter((x) => !ids.some((id) => Number(id) === x[0]));
        if (data.length !== n) write();
    }
    function move(id, to) {
        const seen = list().map((a) => a.appid), next = seen[to], i = data.findIndex((x) => x[0] === Number(id)), j = data.findIndex((x) => x[0] === next);
        if (i < 0 || j < 0 || i === j) return;
        data.splice(j, 0, data.splice(i, 1)[0]);
        write();
    }
    function sweep() {
        const left = data.filter((x) => { const a = appOf(x[0]); return !a || played(a) - x[1] < ENOUGH; });
        if (left.length === data.length) return;
        data = left;
        write();
    }

    const RUNNING = 4;
    const state = (a) => (Number(a.display_status) === RUNNING ? "running" : a.installed ? "play" : "install");
    function start(a) {
        const s = state(a);
        if (s === "running") { go("/library/app/" + a.appid); return; }
        if (s === "install") { try { O.SteamClient.URL.ExecuteSteamURL("steam://install/" + a.appid); } catch (e) { go("/library/app/" + a.appid); } return; }
        try { O.SteamClient.Apps.RunGame(a.GetGameID(), "", -1, 100); } catch (e) { go("/library/app/" + a.appid); }
    }
    function menu(e, a) {
        if (window.__sdAppMenu && window.__sdAppMenu(a.appid, e)) { e.preventDefault(); e.stopPropagation(); }
    }
    function button(cls, label, act) {
        const b = el("button", cls);
        b.type = "button";
        if (label) { b.title = label; b.setAttribute("aria-label", label); }
        b.addEventListener("click", (e) => { e.stopPropagation(); act(e); });
        return b;
    }
    /* The name of the list with its length; a click opens the list. Used here and by Continue Playing. */
    function heading(cls) {
        const b = button(cls, "", () => { if (Date.now() - shutAt > 300) open(); });
        b.append(T.name, el("small", "", String(list().length || "")));
        return b;
    }

    /* The shelf on the library home. */
    let shelf = null, made = "";
    function build(games) {
        const s = el("section", "sd-nx");
        s.style.display = "none";
        s.setAttribute("aria-label", T.name);
        const top = el("div", "sd-nx-top"), row = el("div", "sd-nx-row");
        top.append(heading("sd-nx-head"), el("span", "sd-nx-rule"));
        games.forEach((a, i) => {
            const c = button("sd-nx-cover", nameOf(a), () => go("/library/app/" + a.appid));
            c.addEventListener("contextmenu", (e) => menu(e, a));
            c.append(picture(tall(a)), el("b", "", String(i + 1)));
            row.append(c);
        });
        const p = button("sd-nx-plus", T.put, () => open(true));
        p.append(svg(PLUS, 24, true));
        row.append(p);
        if (!games.length) row.append(el("p", "sd-nx-hint", T.empty));
        s.append(top, row);
        return s;
    }
    function drop() { if (shelf) { shelf.remove(); shelf = null; made = ""; } }
    function draw() {
        const home = ROUTE.test(path()) && asShelf() ? document.querySelector(HOME) : null, area = home && home.parentElement;
        if (!area) { drop(); return; }
        const games = list(), sig = games.map((a) => [a.appid, a.display_name, a.rt_custom_image_mtime].join()).join("|") || "-";
        if (sig !== made || !shelf) {
            const n = build(games);
            if (shelf) shelf.replaceWith(n);
            shelf = n;
            made = sig;
        }
        const after = area.querySelector(":scope > .sd-cp");
        if (shelf.parentElement !== area || shelf.previousElementSibling !== after) {
            if (after) after.after(shelf); else area.prepend(shelf);
            area.dispatchEvent(new Event("scroll"));
        }
    }

    /* The list itself, at the right of the window: order, remove, add, play. */
    let panel = null, body = null, count = null, adder = null, opener = null, shutAt = 0;
    function open(adding) {
        if (/^\/browser/.test(path())) { go("/library/home"); setTimeout(() => open(adding), 400); return; }
        if (!panel) {
            opener = document.activeElement;
            panel = el("aside", "sd-nxp");
            panel.style.display = "none";
            panel.setAttribute("role", "dialog");
            panel.setAttribute("aria-label", T.name);
            const top = el("div", "sd-nxp-top"), x = button("sd-nxp-x", T.close, close);
            count = el("span", "sd-nxp-count");
            x.append(svg(CROSS, 24, true));
            top.append(el("h2", "", T.name), count, x);
            body = el("div", "sd-nxp-list");
            adder = el("div", "sd-nxp-add");
            panel.append(top, body, adder, el("p", "sd-nxp-rule", T.rule));
            panel.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } });
            document.body.append(panel);
            rows();
            addButton();
        }
        if (adding) addField();
        else x0().focus();
    }
    const x0 = () => panel.querySelector(".sd-nxp-x");
    function close() {
        if (!panel) return;
        panel.remove();
        shutAt = Date.now();
        panel = body = adder = count = null;
        if (opener && opener.isConnected) opener.focus({ preventScroll: true });
        opener = null;
    }
    function line(a) {
        const min = played(a);
        if (!a.rt_last_time_played && !min) return T.fresh;
        const h = min / 60, t = min ? (min < 60 ? T.m(Math.round(min)) : T.h((h < 10 ? Math.round(h * 10) / 10 : Math.round(h)).toLocaleString(LANG))) : "";
        const d = a.rt_last_time_played ? new Date(a.rt_last_time_played * 1000) : null;
        return [t, d && d.toLocaleDateString(LANG, d.getFullYear() === new Date().getFullYear() ? { day: "numeric", month: "long" } : { day: "numeric", month: "long", year: "numeric" })].filter(Boolean).join(", ");
    }
    function rows(focus) {
        const games = list(), kept = body.scrollTop;
        count.textContent = T.games(games.length);
        body.replaceChildren(...games.map((a, i) => {
            const r = el("div", "sd-nxp-row"), grip = button("sd-nxp-grip", T.move(nameOf(a)), () => {}), text = el("div", "sd-nxp-text"), pic = el("span", "sd-nxp-pic");
            r.__app = a;
            grip.append(svg(GRIP, 24, true));
            grip.addEventListener("keydown", (e) => {
                const to = e.key === "ArrowUp" ? i - 1 : e.key === "ArrowDown" ? i + 1 : -1;
                if (to < 0 || to >= games.length) return;
                e.preventDefault();
                move(a.appid, to);
                body.children[to].querySelector(".sd-nxp-grip").focus();
            });
            pic.append(picture(tall(a)));
            const name = button("sd-nxp-name", "", () => { close(); go("/library/app/" + a.appid); });
            name.textContent = nameOf(a);
            text.append(name, el("span", "sd-nxp-sub", line(a)));
            r.append(grip, el("span", "sd-nxp-n", String(i + 1)), pic, text);
            if (!i) {
                const s = state(a), p = button("sd-nxp-go is-" + s, "", () => { close(); start(a); });
                p.append(svg(SIGN[s], 16), el("span", "", T[s]));
                r.append(p);
            }
            const out = button("sd-nxp-out", T.rem, () => { remove(a.appid); const n = body && (body.children[i] || body.lastElementChild), b = n && n.querySelector(".sd-nxp-out"); if (b) b.focus(); });
            out.append(svg(CROSS, 24, true));
            r.append(out);
            r.addEventListener("contextmenu", (e) => menu(e, a));
            r.addEventListener("pointerdown", (e) => { if (e.button === 0 && !e.target.closest(".sd-nxp-go, .sd-nxp-out")) drag(e, r, i); });
            return r;
        }));
        if (!games.length) body.append(el("p", "sd-nxp-empty", T.empty));
        body.scrollTop = kept;
    }
    /* Dragging: the row follows the mouse and the others make room; the order is written when it is let go. */
    function drag(e, r, from) {
        const all = Array.from(body.children), y0 = e.clientY, s0 = body.scrollTop, tallRow = r.offsetHeight;
        let to = from, on = false;
        const at = (ev) => {
            const y = ev.clientY - y0 + body.scrollTop - s0;
            if (!on) {
                if (Math.abs(y) < 5) return;
                on = true;
                r.setPointerCapture(e.pointerId);
                panel.classList.add("is-moving");
                r.classList.add("is-held");
            }
            const b = body.getBoundingClientRect();
            if (ev.clientY < b.top + 30) body.scrollTop -= 8; else if (ev.clientY > b.bottom - 30) body.scrollTop += 8;
            to = Math.max(0, Math.min(all.length - 1, from + Math.round(y / tallRow)));
            r.style.transform = "translateY(" + Math.max(-from * tallRow, Math.min((all.length - 1 - from) * tallRow, y)) + "px)";
            all.forEach((o, i) => { if (o !== r) o.style.transform = i > from && i <= to ? "translateY(" + -tallRow + "px)" : i < from && i >= to ? "translateY(" + tallRow + "px)" : ""; });
        };
        const end = (ev) => {
            r.removeEventListener("pointermove", at);
            r.removeEventListener("pointerup", end);
            r.removeEventListener("pointercancel", end);
            if (!on || !panel) return;
            panel.classList.remove("is-moving");
            /* The click that ends a drag is not a click on the name. */
            r.addEventListener("click", (c) => { c.preventDefault(); c.stopPropagation(); }, { capture: true, once: true });
            if (ev.type === "pointerup" && to !== from) move(r.__app.appid, to); else rows();
        };
        r.addEventListener("pointermove", at);
        r.addEventListener("pointerup", end);
        r.addEventListener("pointercancel", end);
    }
    function addButton() {
        const b = button("sd-nxp-put", "", addField);
        b.append(svg(PLUS, 24, true), el("span", "", T.put));
        adder.replaceChildren(b);
    }
    function addField() {
        const f = el("input", "sd-nxp-find"), out = el("div", "sd-nxp-found");
        f.type = "text";
        f.placeholder = T.find;
        f.setAttribute("aria-label", T.find);
        f.spellcheck = false;
        const show = () => {
            const q = f.value.trim(), S = window.__sdSearch, found = q && S && S.games ? S.games(q, 40).filter((a) => !has(a.appid)).slice(0, 5) : [];
            out.replaceChildren(...found.map((a) => {
                const b = button("sd-nxp-hit", "", () => { add(a.appid); f.value = ""; show(); f.focus(); body.scrollTop = body.scrollHeight; }), pic = el("span", "sd-nxp-pic");
                pic.append(picture(tall(a)));
                b.append(pic, el("span", "", nameOf(a)), svg(PLUS, 24, true));
                return b;
            }));
            if (q && !found.length) out.append(el("p", "sd-nxp-empty", T.none));
        };
        f.addEventListener("input", show);
        f.addEventListener("keydown", (e) => {
            if (e.key === "Enter" && !e.isComposing && out.querySelector("button")) { e.preventDefault(); out.querySelector("button").click(); }
            if (e.key === "ArrowDown" && out.querySelector("button")) { e.preventDefault(); out.querySelector("button").focus(); }
        });
        adder.replaceChildren(f, out);
        f.focus();
    }
    document.addEventListener("pointerdown", (e) => { if (panel && !panel.contains(e.target)) close(); }, true);

    let raf = 0;
    const soon = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
    const later = (ms) => setTimeout(() => { if (!document.hidden) { sweep(); draw(); } }, ms);
    /* The home is drawn again on every visit; its first frame already has the shelf. */
    new MutationObserver((l) => {
        if ((shelf && shelf.isConnected) || !ROUTE.test(path())) return;
        for (const m of l) for (const n of m.addedNodes) if (n.nodeType === 1 && (n.matches(HOME) || (n.firstElementChild && n.querySelector(HOME)))) { draw(); return; }
    }).observe(document.body, { subtree: true, childList: true });
    try { O.SteamUIStore.WindowStore.MainWindowInstance.m_history.listen(() => { close(); soon(); }); } catch (e) {}
    try { O.SteamClient.GameSessions.RegisterForAppLifetimeNotifications(() => { later(1000); later(6000); }); } catch (e) {}
    document.addEventListener("sd-setting", (e) => {
        if (!e.detail || !/^(Next Up|Continue Playing)$/.test(e.detail.name)) return;
        const again = () => { draw(); document.dispatchEvent(new CustomEvent("sd-next")); };
        again();
        document.querySelectorAll('link[href*="/config/Next"], link[href*="/config/Continue"]').forEach((l) => l.addEventListener("load", again, { once: true }));
    });
    let at = 0;
    setInterval(() => {
        if (document.hidden) return;
        if (data.length && Date.now() - at > 60000) { at = Date.now(); sweep(); }
        if (!ROUTE.test(path())) return;
        const want = asShelf();
        if (want !== !!shelf || (want && (!shelf.isConnected || shelf.previousElementSibling !== shelf.parentElement.querySelector(":scope > .sd-cp")))) draw();
    }, 2000);

    window.__sdNextUp = {
        /* For Continue Playing: the first games when the list stands beside it, otherwise nothing. */
        beside: () => (mode() === "inside" ? list() : []),
        heading, has, add, remove, open, close,
        /* After the record was changed elsewhere (steam/SettingsWindow.js). */
        reload: () => { read(); tell(); },
        /* The line in Steam's own menu on a game (steam/LibraryMenu.js). */
        action: (ids) => (!mode() ? null : ids.every(has) ? { label: T.rem, run: () => remove(...ids) } : { label: T.add, run: () => add(...ids) }),
        page: () => (mode() ? { name: T.name, sub: T.games(list().length), open: () => open() } : null),
    };
    read();
    (function begin(n) {
        draw();
        document.dispatchEvent(new CustomEvent("sd-next"));
        if (n < 40 && (!O.appStore || !O.appStore.m_mapApps || !O.appStore.m_mapApps.size || (asShelf() && !shelf))) setTimeout(() => begin(n + 1), 250);
    })(0);
})();
