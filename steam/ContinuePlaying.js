/* Library home: the last game you played, ready to go on with. Setting "Continue Playing": One Line, Band or Stage. */
(function () {
    "use strict";
    if (window.__sdContinue) return;
    window.__sdContinue = true;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const root = document.documentElement;
    const HOME = "._3Sb2o_mQ30IDRh0C72QUUu", BAR = "._39oUCO1OuizVPwcnnv88no", ROUTE = /^\/library\/home\/?$/;
    const TR = /^tr/i.test(root.lang || navigator.language || ""), LANG = TR ? "tr-TR" : "en-US";
    const T = TR
        ? { label: "Devam et", play: "Oyna", running: "Çalışıyor", install: "Yükle", today: "Bugün", yesterday: "Dün", last: "Son oynama", total: "Oynama süresi", h: (n) => n + " sa", m: (n) => n + " dk" }
        : { label: "Continue playing", play: "Play", running: "Running", install: "Install", today: "Today", yesterday: "Yesterday", last: "Last played", total: "Play time", h: (n) => n + "h", m: (n) => n + "m" };

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    /* Hidden by itself and shown by the stylesheet, so nothing is ever seen without its look. */
    function bare(e) { e.style.display = "none"; return e; }
    const path = () => { try { return O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname; } catch (e) { return ""; } };
    const mode = () => getComputedStyle(root).getPropertyValue("--sd-continue").trim();
    const go = (id) => { try { O.SteamUIStore.Navigate("/library/app/" + id); } catch (e) {} };

    function latest(n) {
        let all = [], hidden = null;
        try {
            const cs = O.collectionStore;
            all = (cs.__sdOrigGetCollection || cs.GetCollection).call(cs, "type-games").allApps || [];
            const h = cs.GetCollection("hidden");
            hidden = h && h.apps && typeof h.apps.has === "function" ? h.apps : null;
        } catch (e) {}
        const top = [];
        all.forEach((a) => {
            const t = a.rt_last_time_played || 0;
            if (!t || (hidden && hidden.has(a.appid)) || (top.length === n && t <= top[n - 1].rt_last_time_played)) return;
            top.push(a);
            top.sort((x, y) => y.rt_last_time_played - x.rt_last_time_played);
            top.length = Math.min(top.length, n);
        });
        return top;
    }

    const dayOf = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    function when(sec) {
        const d = new Date(sec * 1000), now = new Date(), days = Math.round((dayOf(now) - dayOf(d)) / 864e5);
        if (days <= 0) return T.today;
        if (days === 1) return T.yesterday;
        if (days < 7) return d.toLocaleDateString(LANG, { weekday: "long" });
        return d.toLocaleDateString(LANG, d.getFullYear() === now.getFullYear() ? { day: "numeric", month: "long" } : { day: "numeric", month: "long", year: "numeric" });
    }
    function span(min) {
        if (min < 60) return T.m(Math.max(1, Math.round(min)));
        const h = min / 60;
        return T.h((h < 10 ? Math.round(h * 10) / 10 : Math.round(h)).toLocaleString(LANG));
    }
    const CDN = "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/";
    const local = (u) => (/^\//.test(u) ? "https://steamloopback.host" + u : u);
    function ask(store, fn, arg) { try { return O[store][fn](arg); } catch (e) { return null; } }
    /* The address of a new game's picture is only in the details Steam loads when asked. */
    const hero = (id) => async () => {
        const D = O.appDetailsStore, url = () => { try { return D.GetAppDetails(id).libraryAssets.strHeroURL || ""; } catch (e) { return ""; } };
        if (!url()) try { await Promise.race([D.RequestAppDetails(id), new Promise((ok) => setTimeout(ok, 3000))]); } catch (e) {}
        return local(url());
    };
    function wide(a) {
        return [].concat(ask("appStore", "GetCustomHeroImageURLs", a) || [], hero(a.appid),
            [a.library_hero_filename ? "https://steamloopback.host/assets/" + a.appid + "/" + a.library_hero_filename : "",
                "https://steamloopback.host/assets/" + a.appid + "/library_hero.jpg", CDN + a.appid + "/library_hero.jpg", CDN + a.appid + "/header.jpg"]).filter(Boolean).map(local);
    }
    function tall(a) {
        return [].concat(ask("appStore", "GetCustomVerticalCapsuleURLs", a) || [], ask("appStore", "GetCachedVerticalCapsuleURL", a) || [],
            ask("appStore", "GetVerticalCapsuleURLForApp", a) || [], ask("appStore", "GetPregeneratedVerticalCapsuleForApp", a) || []).filter((u) => typeof u === "string" && u).map(local);
    }
    const icon = (a) => [ask("appStore", "GetIconURLForApp", a)].filter(Boolean).map(local).concat(tall(a), wide(a));
    function picture(list, cls) {
        const urls = list.filter((u, i) => list.indexOf(u) === i), i = el("img", cls);
        i.alt = "";
        i.decoding = "async";
        i.draggable = false;
        const next = () => {
            const u = urls.shift();
            if (typeof u === "function") u().then((x) => { if (x) i.src = x; else next(); });
            else if (u) i.src = u;
            else i.hidden = true;
        };
        i.addEventListener("error", next);
        next();
        return i;
    }

    const RUNNING = 4;
    const state = (a) => (Number(a.display_status) === RUNNING ? "running" : a.installed ? "play" : "install");
    function start(a) {
        const s = state(a);
        if (s === "running") { go(a.appid); return; }
        if (s === "install") { try { O.SteamClient.URL.ExecuteSteamURL("steam://install/" + a.appid); } catch (e) { go(a.appid); } return; }
        try { O.SteamClient.Apps.RunGame(a.GetGameID(), "", -1, 100); } catch (e) { go(a.appid); }
    }
    function svg(d, size) {
        const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
        s.setAttribute("viewBox", "0 0 " + (size || 16) + " " + (size || 16));
        s.setAttribute("aria-hidden", "true");
        p.setAttribute("d", d);
        p.setAttribute("fill-rule", "evenodd");
        s.append(p);
        return s;
    }
    const SIGN = { play: "M4 2.5v11l9-5.5z", running: "M4 4h8v8H4z", install: "M7 2h2v6h3l-4 4-4-4h3zM3 13h10v1.5H3z" };
    function button(cls, a, act, label) {
        const b = el("button", cls);
        b.type = "button";
        if (label) b.setAttribute("aria-label", label);
        b.addEventListener("click", (e) => { e.stopPropagation(); act(a); });
        b.addEventListener("contextmenu", (e) => menu(e, a));
        return b;
    }
    function menu(e, a) {
        if (window.__sdAppMenu && window.__sdAppMenu(a.appid, e)) { e.preventDefault(); e.stopPropagation(); }
    }
    function goBtn(a) {
        const b = button("sd-cp-go", a, start);
        paintGo(b, a);
        return b;
    }
    function paintGo(b, a) {
        const s = state(a);
        if (b.dataset.state === s) return;
        b.dataset.state = s;
        b.replaceChildren(svg(SIGN[s]), el("span", "", T[s]));
    }
    const MARK = {
        day: "M9.5 7V5a1.6 1.6 0 0 1 3.2 0V7H23.3V5a1.6 1.6 0 0 1 3.2 0V7H27A4.5 4.5 0 0 1 31.5 11.5V27A4.5 4.5 0 0 1 27 31.5H9A4.5 4.5 0 0 1 4.5 27V11.5A4.5 4.5 0 0 1 9 7ZM8 15.5V26.5A1.5 1.5 0 0 0 9.5 28H26.5A1.5 1.5 0 0 0 28 26.5V15.5ZM19.5 19.5H24.5V24.5H19.5Z",
        clock: "M3.4 18a14.6 14.6 0 1 1 29.2 0a14.6 14.6 0 1 1 -29.2 0ZM19.55 9.6L19.55 17.63L24.88 20.2A1.55 1.55 0 0 1 23.52 23L17.32 20A1.55 1.55 0 0 1 16.45 18.6L16.45 9.6A1.55 1.55 0 0 1 19.55 9.6Z",
    };
    function fact(mark, name, value) {
        const f = el("span", "sd-cp-fact");
        f.title = name + ": " + value;
        f.append(svg(MARK[mark], 36), el("span", "", value));
        return f;
    }
    function facts(a) {
        const f = el("div", "sd-cp-facts"), min = Number(a.minutes_playtime_forever) || 0;
        f.append(fact("day", T.last, when(a.rt_last_time_played)));
        if (min) f.append(fact("clock", T.total, span(min)));
        return f;
    }

    let box = null, made = "", first = null;
    function build(kind, list, next) {
        const a = list[0];
        const b = bare(el("section", "sd-cp is-" + kind));
        b.setAttribute("aria-label", T.label);
        const card = el("div", "sd-cp-main"), text = el("div", "sd-cp-text");
        card.addEventListener("contextmenu", (e) => menu(e, a));
        const name = button("sd-cp-name", a, (x) => go(x.appid));
        name.textContent = a.display_name;
        if (kind === "line") card.append(picture(icon(a), "sd-cp-icon"));
        else { const art = el("span", "sd-cp-art"); art.append(picture(wide(a))); card.append(art); }
        text.append(name);
        if (kind === "stage") {
            const acts = el("div", "sd-cp-acts");
            acts.append(goBtn(a), facts(a));
            text.append(acts);
        } else text.append(facts(a));
        card.append(text);
        const others = el("div", "sd-cp-more");
        /* With "Next Up" beside it, the games to come take the place of the ones before. */
        const room = next.length ? el("div", "sd-cp-next") : others;
        if (next.length) others.append(window.__sdNextUp.heading("sd-cp-head"), room);
        (next.length ? next : list.slice(1)).forEach((x, i) => {
            const note = next.length ? "" : when(x.rt_last_time_played);
            const o = button("sd-cp-other", x, (y) => go(y.appid), x.display_name + (note && ", " + note));
            o.title = x.display_name + (note && "\n" + note);
            if (kind === "line") o.append(picture(icon(x)));
            else if (kind === "stage") o.append(picture(tall(x)));
            else {
                const art = el("span", "sd-cp-art");
                art.append(picture(wide(x)));
                o.append(art, el("b", "", x.display_name));
                if (note) o.append(el("span", "", note)); else o.children[1].before(el("span", "", String(i + 1)));
            }
            if (next.length && kind === "stage") o.append(el("b", "sd-cp-n", String(i + 1)));
            room.append(o);
        });
        if (kind === "line") card.append(others, goBtn(a));
        else if (kind === "band") { card.append(goBtn(a)); b.append(card, others); return b; }
        else card.append(others);
        b.append(card);
        return b;
    }

    /* Stage: the same picture is drawn behind the search bar, and a scroll timeline moves both as one. */
    let sky = null;
    /* Position without the page transition's own movement. */
    function placeOf(e) {
        let x = 0, y = 0;
        for (; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
        return { x, y };
    }
    /* The page fades and slides in; the part behind the search bar does the same, at the same moment. */
    function follow() {
        for (let e = box.parentElement; e; e = e.parentElement) e.getAnimations().forEach((a) => {
            const m = sky.animate(a.effect.getKeyframes(), a.effect.getTiming());
            if (a.startTime != null) m.startTime = a.startTime;
        });
    }
    function lift() {
        const bar = document.querySelector(BAR), on = !!box && box.isConnected && box.clientHeight > 0 && box.classList.contains("is-stage");
        if (!on || !bar) {
            if (sky) { sky.remove(); sky = null; }
            document.querySelectorAll("[data-sd-cp]").forEach((x) => x.removeAttribute("data-sd-cp"));
            if (box) box.style.removeProperty("--sd-cp-rise");
            return;
        }
        if (!sky || sky.parentElement !== bar || sky.__of !== box) {
            if (sky) sky.remove();
            sky = bare(el("div", "sd-cp-sky"));
            sky.__of = box;
            sky.setAttribute("aria-hidden", "true");
            const art = el("span", "sd-cp-art"), own = box.querySelector(".sd-cp-art img"), i = own.cloneNode();
            own.addEventListener("load", () => { if (i.src !== own.src) i.src = own.src; });
            art.append(i);
            sky.append(art);
            bar.append(sky);
            bar.setAttribute("data-sd-cp", "");
            box.parentElement.style.setProperty("scroll-timeline", "--sd-cp block");
            follow();
        }
        const b = placeOf(bar), s = placeOf(box.parentElement), rise = s.y - b.y + "px";
        const put = (e, k, v) => { if (e.style.getPropertyValue(k) !== v) e.style.setProperty(k, v); };
        put(box, "--sd-cp-rise", rise);
        put(sky, "--sd-cp-rise", rise);
        put(sky, "--sd-cp-tall", box.clientHeight + "px");
        put(sky, "left", s.x - b.x + "px");
        put(sky, "width", box.clientWidth + "px");
    }
    const sizes = new ResizeObserver(lift);

    function drop() { if (box) { sizes.disconnect(); box.remove(); box = null; first = null; made = ""; lift(); } }
    /* First in the scrolling area, above Steam's own home, so its shelves and sticky headers stay as they are. */
    function draw() {
        const kind = mode(), home = ROUTE.test(path()) && kind ? document.querySelector(HOME) : null;
        if (!home || !home.parentElement) { drop(); return; }
        const list = latest(kind === "stage" ? 5 : 4);
        if (!list.length) { drop(); return; }
        const a = list[0], N = window.__sdNextUp, all = N ? N.beside() : [], next = all.slice(0, kind === "stage" ? 4 : 3);
        const sig = [kind, dayOf(new Date()), all.length].concat(list.concat(next).map((x) => [x.appid, x.rt_last_time_played, x.minutes_playtime_forever, x.display_name, x.rt_custom_image_mtime].join())).join("|");
        if (sig !== made || !box) {
            const n = build(kind, list, next);
            if (box) box.replaceWith(n);
            box = n;
            sizes.disconnect();
            sizes.observe(box);
            made = sig;
            first = a;
        }
        if (box.parentElement !== home.parentElement || box.previousElementSibling) {
            home.parentElement.prepend(box);
            sizes.disconnect();
            sizes.observe(box);
            home.parentElement.dispatchEvent(new Event("scroll"));
        }
    }
    const later = (ms) => setTimeout(() => { if (!document.hidden) draw(); }, ms);

    let raf = 0;
    const soon = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
    /* The home is drawn again on every visit; its first frame already has the section. */
    new MutationObserver((list) => {
        if (box && box.isConnected) return;
        if (!ROUTE.test(path())) return;
        for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1 && (n.matches(HOME) || (n.firstElementChild && n.querySelector(HOME)))) { draw(); return; }
    }).observe(document.body, { subtree: true, childList: true });
    try { O.SteamUIStore.WindowStore.MainWindowInstance.m_history.listen(() => { soon(); later(300); }); } catch (e) {}
    try { O.SteamClient.GameSessions.RegisterForAppLifetimeNotifications(() => { later(500); later(4000); }); } catch (e) {}
    /* A change in the settings window: off at once, another look as soon as its stylesheet is in. */
    document.addEventListener("sd-setting", (e) => {
        if (!e.detail || e.detail.name !== "Continue Playing") return;
        draw();
        document.querySelectorAll('link[href*="/config/Continue"]').forEach((l) => l.addEventListener("load", draw, { once: true }));
    });
    document.addEventListener("sd-next", () => { if (ROUTE.test(path())) draw(); });
    let at = 0;
    setInterval(() => {
        if (document.hidden || !ROUTE.test(path())) return;
        const kind = mode();
        if (!kind || !box || !box.isConnected || !box.classList.contains("is-" + kind) || box.previousElementSibling || Date.now() - at > 60000) { at = Date.now(); draw(); }
        const b = box && first && box.querySelector(".sd-cp-go");
        if (b) paintGo(b, first);
    }, 2000);
    (function begin(n) {
        draw();
        if (!box && n < 40) setTimeout(() => begin(n + 1), 250);
    })(0);
})();
