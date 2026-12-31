/* Activity tab in the friends window: a short list of what friends did, read by the Feed's own data code. */
(function () {
    "use strict";
    if (window.__sdFriendsActivity) return;
    window.__sdFriendsActivity = true;

    const O = window.opener || window;
    const KEY = "sd-fact-v1", ID = "activity", DAYS = 6, FRESH = 90000;
    const lang = (() => { try { return new URLSearchParams(O.location.search).get("LANGUAGE") || ""; } catch (e) { return ""; } })() || document.documentElement.lang || navigator.language || "";
    const TR = /^(turkish|tr)/i.test(lang);
    const t = (en, tr) => (TR ? tr : en);
    const many = (n, one, more, tr) => (TR ? n + " " + tr : n + " " + (n === 1 ? one : more));
    const KINDS = [
        ["ach", t("Achievements", "Başarımlar"), "M8 4h8v6a4 4 0 0 1-8 0zM8 6H4c0 3 1.500 5 4 5M16 6h4c0 3-1.500 5-4 5M12 14v4M8 20h8"],
        ["shot", t("Screenshots", "Ekran görüntüleri"), "M4 8h4l1.500-3h5L16 8h4v11H4zM12 10.200a3 3 0 1 1 0 6 3 3 0 0 1 0-6"],
        ["buy", t("Purchases", "Satın alınanlar"), "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"],
        ["wish", t("Wishlist", "İstek listesi"), "M12 20C6 15.500 4 12.500 4 9.500A4 4 0 0 1 12 8a4 4 0 0 1 8 1.500c0 3-2 6-8 10.500z"],
        ["first", t("First played", "İlk kez oynananlar"), "M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM10 8.500v7l5.500-3.500z"],
        ["review", t("Reviews", "İncelemeler"), "M12 4l2.500 5.200 5.700.7-4.200 3.900 1.100 5.600L12 16.600 6.900 19.400 8 13.800 3.800 9.900l5.700-.7z"],
    ];
    const T = {
        tab: t("Activity", "Aktivite"), all: t("All kinds", "Hepsi"), only: (x) => t(x + " only", "Yalnız " + x.toLocaleLowerCase("tr")),
        some: (n) => t(n + " of " + KINDS.length + " kinds", n + " / " + KINDS.length + " tür"),
        today: t("Today", "Bugün"), yesterday: t("Yesterday", "Dün"), loading: t("Loading…", "Yükleniyor…"),
        empty: t("Nothing from your friends in the last seven days.", "Son yedi günde arkadaşlarından bir şey yok."),
        fail: t("Steam did not answer.", "Steam yanıt vermedi."), again: t("Try again", "Yeniden dene"),
        main: t("Open the Steam window once, then come back to this tab.", "Steam penceresini bir kez aç, sonra bu sekmeye dön."),
        page: t("Open Friend Activity", "Arkadaş Etkinliği'ni aç"), aGame: t("a game", "bir oyun"),
        more: (n) => t("and " + n + " more", "ve " + n + " oyun daha"),
        link: t(" ", ": "),
        ach: (n) => many(n, "achievement in", "achievements in", "başarım"), shot: (n) => many(n, "screenshot of", "screenshots of", "ekran görüntüsü"),
        buy: () => t("Bought", "Satın aldı"), wish: () => t("Wishlisted", "İstek listesine ekledi"), first: () => t("First played", "İlk kez oynadı"), review: () => t("Reviewed", "İnceledi"),
        min: (n) => t(n + "m", n + " dk"), hour: (n) => t(n + "h", n + " sa"), now: t("now", "şimdi"),
    };

    let off = new Set();
    try { off = new Set((JSON.parse(localStorage.getItem(KEY) || "{}").off || []).filter((k) => KINDS.some((x) => x[0] === k))); } catch (e) {}
    if (off.size >= KINDS.length) off.clear();
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ off: Array.from(off) })); } catch (e) {} };

    let main = null, panel = null, list = null, note = null, chips = null, on = false, days = 0, busy = false, failed = false, last = "", raf = 0, minute = 0;
    let made = new Map();
    const open = new Set(), FEW = 4;
    const asked = new Set();

    function home() {
        try { if (main && !main.closed && main.__sdFeedData) return main; } catch (e) {}
        main = null;
        try {
            for (const p of O.g_PopupManager.GetPopups()) {
                let w = null;
                try { w = p.m_popup; if (w && w.__sdFeedData) { main = w; break; } } catch (e) {}
            }
        } catch (e) {}
        return main;
    }
    const data = () => { const w = home(); return w ? w.__sdFeedData : null; };
    function muted() {
        try { return JSON.parse((main.sdCache || localStorage).getItem("sd-feed-v1") || "{}").muted || {}; } catch (e) { return {}; }
    }
    function friend(steamid) {
        try {
            const p = O.g_FriendsUIApp.FriendStore.GetPlayer(Number(BigInt(steamid) & 0xffffffffn));
            return p && p.is_friend ? p : null;
        } catch (e) { return null; }
    }
    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    function svg(d) {
        const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
        s.setAttribute("viewBox", "0 0 24 24");
        s.setAttribute("aria-hidden", "true");
        p.setAttribute("d", d);
        s.append(p);
        return s;
    }
    const visit = (url) => { try { O.SteamClient.URL.ExecuteSteamURL("steam://openurl/" + url); } catch (e) {} };
    const once = (key) => (asked.has(key) ? false : !!asked.add(key));

    /* One card for each friend and day, with a part for each kind of event. */
    function rows(F) {
        const hide = muted(), map = new Map();
        F.posts(0, days).forEach((p) => {
            if (off.has(p.kind) || !KINDS.some((k) => k[0] === p.kind) || hide["f:" + p.actor] || (p.kind === "ach" && hide["fa:" + p.actor])) return;
            if (p.kind === "shot" && p.file) {
                const sx = F.shotSync(p.file);
                if (!sx) {
                    if (once("s" + p.file)) F.shot(p.file).then((v) => { if (v && !v.denied) draw(); }, () => {});
                    return;
                }
                if (sx.denied) return;
            }
            const who = friend(p.actor);
            if (!who) return;
            const day = F.dayIndex(p.t), key = day + "|" + p.actor;
            let r = map.get(key);
            if (!r) map.set(key, r = { key: key, day: day, actor: p.actor, who: who, t: p.t, parts: {}, files: [] });
            r.t = Math.max(r.t, p.t);
            const part = r.parts[p.kind] || (r.parts[p.kind] = { n: 0, games: new Map() });
            const n = p.kind === "ach" ? Math.max(1, p.achs.length) : 1;
            part.n += n;
            const put = (id, g) => { const o = part.games.get(id) || part.games.set(id, g).get(id); o.n = (o.n || 0) + n; };
            const apps = p.apps && p.apps.length ? p.apps : p.app ? [p.app] : [];
            if (p.kind === "buy" && p.pkg && apps.length > 1) put("p" + p.pkg, { pkg: p.pkg, app: apps[0], apps: apps });
            else apps.forEach((a) => put(a, { app: a }));
            if (p.kind === "shot" && p.file) r.files.push(p.file);
        });
        return Array.from(map.values()).sort((a, b) => a.day - b.day || b.t - a.t);
    }
    const kindsOf = (r) => KINDS.filter((k) => r.parts[k[0]]);
    const gamesOf = (part) => Array.from(part.games.values());
    const single = (r) => { const k = kindsOf(r); return k.length === 1 && r.parts[k[0][0]].games.size < 2 && r.files.length < 2; };
    function markOf(F, g) {
        const x = (g.apps || [g.app]).map((a) => F.game(a));
        return x.every((y) => y.owned) ? "is-own" : x.some((y) => y.wish) ? "is-wish" : "";
    }
    function nameOf(F, g) {
        if (g.pkg) { const k = F.pack(g.pkg); if (k && k.name && !k.hidden) return k.name; }
        const n = F.game(g.app).name;
        return n && !/^App \d+$/.test(n) ? n : "";
    }
    function fetchMissing(F, all, shots) {
        const apps = [], packs = [], files = [];
        all.forEach((r) => {
            Object.keys(r.parts).forEach((k) => r.parts[k].games.forEach((g) => {
                if (g.app && !F.game(g.app).name && once("a" + g.app)) apps.push(g.app);
                if (g.pkg && !F.pack(g.pkg) && once("p" + g.pkg)) packs.push(g.pkg);
            }));
            if (shots || open.has(r.key)) r.files.slice(0, open.has(r.key) ? 40 : FEW).forEach((f) => { if (!F.shotSync(f) && once("s" + f)) files.push(f); });
        });
        if (apps.length) F.games(apps).then(draw, () => {});
        if (packs.length) F.packages(packs).then(draw, () => {});
        if (files.length) Promise.all(files.map((f) => F.shot(f))).then(draw, () => {});
    }
    function when(r) {
        if (r.day) return new Date(r.t * 1000).toLocaleTimeString(TR ? "tr-TR" : [], { hour: "2-digit", minute: "2-digit" });
        const m = Math.max(0, Math.floor(Date.now() / 60000 - r.t / 60));
        return m < 1 ? T.now : m < 60 ? T.min(m) : T.hour(Math.floor(m / 60));
    }
    const dayName = (r) => (r.day === 0 ? T.today : r.day === 1 ? T.yesterday : new Date(r.t * 1000).toLocaleDateString(TR ? "tr-TR" : "en-US", { weekday: "long", day: "numeric", month: "long" }));
    function picture(url, cls) {
        const i = el("img", cls);
        i.alt = "";
        i.loading = "lazy";
        i.decoding = "async";
        i.addEventListener("error", () => i.classList.add("is-lost"), { once: true });
        i.src = url;
        return i;
    }
    /* Steam scales the picture to the asked width; the next step up from what the window needs. */
    const width = () => [640, 960, 1280, 1920].find((x) => x >= (panel.clientWidth - 60) * (window.devicePixelRatio || 1)) || 1920;
    function sized(url, wide, half) {
        const w = half ? wide / 2 : wide;
        return url.indexOf("?") < 0 ? url + "?imw=" + w + "&imh=" + w + "&ima=fit&impolicy=Letterbox&letterbox=false" : url;
    }
    const gameNode = (F, g) => el("span", "sd-fact-game " + markOf(F, g), nameOf(F, g) || T.aGame);
    function names(F, part, most) {
        const out = [], all = gamesOf(part);
        all.slice(0, most).forEach((g, i) => { if (i) out.push(", "); out.push(gameNode(F, g)); });
        if (all.length > most) out.push(" " + T.more(all.length - most));
        return out;
    }
    function target(r, k, g) {
        return k === "shot" && r.files.length === 1 ? "https://steamcommunity.com/sharedfiles/filedetails/?id=" + r.files[0]
            : k === "review" ? "https://steamcommunity.com/profiles/" + r.actor + "/recommended/" + g.app : "https://store.steampowered.com/app/" + g.app;
    }
    function button(cls, label, fn) {
        const b = el("button", cls);
        b.type = "button";
        if (label) b.setAttribute("aria-label", label);
        b.addEventListener("click", fn);
        return b;
    }
    function flipOpen(key) {
        if (open.has(key)) open.delete(key); else open.add(key);
        draw();
    }
    function shotGrid(F, r, wide, all) {
        const files = r.files.filter((f) => { const s = F.shotSync(f); return s && !s.denied && s.url && !s.spoiler; });
        if (!files.length) return null;
        const some = all ? files.slice(0, 40) : files.slice(0, FEW), g = el("div", "sd-fact-shots" + (some.length > 1 ? " is-many" : ""));
        some.forEach((f, i) => {
            const left = !all && i === FEW - 1 ? files.length - FEW : 0;
            const b = button("", left ? T.shot(files.length) : T.shot(1), () => (left ? flipOpen(r.key) : visit("https://steamcommunity.com/sharedfiles/filedetails/?id=" + f)));
            b.append(picture(sized(F.shotSync(f).url, wide, some.length > 1), ""));
            if (left) b.append(el("span", "", "+" + left));
            g.append(b);
        });
        return g;
    }
    function details(F, r) {
        const box = el("div", "sd-fact-more");
        kindsOf(r).forEach((k) => {
            const part = r.parts[k[0]], games = gamesOf(part), long = r.key + "|" + k[0], most = open.has(long) ? games.length : 8;
            games.slice(0, most).forEach((g) => {
                const b = button("sd-fact-line", "", () => visit(target(r, k[0], g)));
                b.append(svg(k[2]), gameNode(F, g));
                if (g.n > 1 && (k[0] === "ach" || k[0] === "shot")) b.append(el("span", "sd-fact-when", String(g.n)));
                b.title = k[1];
                box.append(b);
            });
            if (games.length > most) {
                const b = button("sd-fact-line is-more", "", () => flipOpen(long));
                b.textContent = T.more(games.length - most);
                box.append(b);
            }
            if (k[0] === "shot") { const g = shotGrid(F, r, width(), true); if (g) box.append(g); }
        });
        return box;
    }
    function row(F, r, shots) {
        const who = r.who.primary_display_name || r.who.display_name || "", ks = kindsOf(r), one = single(r), wide = open.has(r.key);
        const box = el("div", "sd-fact-row" + (wide ? " is-open" : "")), top = el("div", "sd-fact-top");
        const face = button("sd-fact-face", who, () => visit("https://steamcommunity.com/profiles/" + r.actor));
        face.title = who;
        face.append(picture((r.who.persona && r.who.persona.avatar_url_medium) || "", ""));
        const go = button("sd-fact-go", "", () => (one ? visit(target(r, ks[0][0], gamesOf(r.parts[ks[0][0]])[0] || {})) : flipOpen(r.key)));
        if (!one) go.setAttribute("aria-expanded", String(wide));
        const text = el("span", "sd-fact-text"), what = el("span", "sd-fact-what"), short = el("span", "sd-fact-short"), marks = el("span", "sd-fact-marks");
        ks.forEach((k, i) => {
            const part = r.parts[k[0]];
            if (i) what.append(" \u00B7 ");
            what.append(el("span", "sd-fact-verb", T[k[0]](part.n)), T.link, ...names(F, part, 2));
            marks.append(svg(k[2]));
        });
        const seen = new Map();
        ks.forEach((k) => r.parts[k[0]].games.forEach((g, id) => { if (!seen.has(id)) seen.set(id, g); }));
        short.append(...names(F, { games: seen }, 2));
        text.append(el("b", "", who), what, short);
        go.append(text, marks, el("span", "sd-fact-when"));
        box.sdWhen = go.lastElementChild;
        top.append(face, go);
        box.append(top);
        if (shots) { const g = shotGrid(F, r, shots, wide); if (g) box.append(g); } else if (wide && !one) box.append(details(F, r));
        return box;
    }
    function say(text, action) {
        const m = el("div", "sd-fact-say", text);
        if (action) {
            const b = el("button", "", T.again);
            b.type = "button";
            b.addEventListener("click", action);
            m.append(b);
        }
        return m;
    }
    function paint() {
        raf = 0;
        if (!on || !panel) return;
        KINDS.forEach((k, i) => chips.children[i].setAttribute("aria-pressed", String(!off.has(k[0]))));
        const used = KINDS.filter((k) => !off.has(k[0])), shots = used.length === 1 && used[0][0] === "shot" ? width() : 0;
        note.textContent = !off.size ? T.all : used.length === 1 ? T.only(used[0][1]) : T.some(used.length);
        const F = data();
        if (!F) { last = ""; list.replaceChildren(say(T.main)); return; }
        const all = rows(F);
        fetchMissing(F, all, shots);
        const next = new Map(), out = [];
        let key = [shots, busy, failed, days].join();
        let day = -1;
        all.forEach((r) => {
            if (r.day !== day) { day = r.day; out.push(el("div", "sd-fact-day", dayName(r))); }
            const wide = open.has(r.key), files = shots || wide ? r.files.slice(0, wide ? 40 : FEW).map((f) => { const s = F.shotSync(f); return s && !s.denied ? 1 : 0; }).join("") : "";
            const sig = [shots, wide, r.who.primary_display_name, r.files.length, files].concat(kindsOf(r).map((k) => k[0] + r.parts[k[0]].n + open.has(r.key + "|" + k[0]) +
                gamesOf(r.parts[k[0]]).map((g) => nameOf(F, g) + markOf(F, g)).join())).join("|");
            const old = made.get(r.key), it = old && old.sig === sig ? old : { sig: sig, node: row(F, r, shots) };
            const time = when(r);
            if (it.node.sdWhen.textContent !== time) it.node.sdWhen.textContent = time;
            next.set(r.key, it);
            key += "\n" + r.key + sig;
            out.push(it.node);
        });
        made = next;
        if (key === last) return;
        last = key;
        if (failed) out.push(say(T.fail, () => { failed = false; load(false); }));
        else if (busy) out.push(say(T.loading));
        else if (!all.length && days >= DAYS) out.push(say(T.empty));
        const y = list.scrollTop, held = document.activeElement && list.contains(document.activeElement);
        list.replaceChildren(...out);
        list.scrollTop = y;
        if (held) list.focus({ preventScroll: true });
        if (!busy && !failed && days < DAYS && list.scrollHeight <= list.clientHeight + 40) load(true);
    }
    function draw() { if (!raf) raf = requestAnimationFrame(paint); }
    async function load(older) {
        if (busy) return;
        const F = data();
        if (!F) { draw(); return; }
        busy = true;
        try {
            if (older && days < DAYS) days++;
            await F.loadTo(days);
            F.userdata().then(draw, () => {});
            if (!older && Date.now() - F.state().at > FRESH) await F.refresh();
            failed = false;
        } catch (e) { failed = true; }
        busy = false;
        draw();
    }
    function flip(id) {
        if (!off.size) KINDS.forEach((k) => { if (k[0] !== id) off.add(k[0]); });
        else if (off.has(id)) off.delete(id);
        else if (off.size === KINDS.length - 1) off.clear();
        else off.add(id);
        save();
        list.scrollTop = 0;
        draw();
    }
    function build() {
        panel = el("div", "sd-fact");
        chips = el("div", "sd-fact-kinds");
        KINDS.forEach((k) => {
            const b = el("button");
            b.type = "button";
            b.title = k[1];
            b.setAttribute("aria-label", k[1]);
            b.append(svg(k[2]));
            b.addEventListener("click", () => flip(k[0]));
            chips.append(b);
        });
        note = el("div", "sd-fact-note");
        list = el("div", "sd-fact-list");
        list.tabIndex = -1;
        list.addEventListener("scroll", () => { if (!busy && !failed && days < DAYS && list.scrollTop + list.clientHeight > list.scrollHeight - 300) load(true); }, { passive: true });
        const all = el("button", "sd-fact-all", T.page);
        all.type = "button";
        all.addEventListener("click", () => visit("https://steamcommunity.com/my/home/"));
        panel.append(chips, note, list, all);
    }
    function show(yes, root) {
        const at = root && root.querySelector(".friendlist");
        if (yes && at) {
            if (!panel) build();
            if (panel.parentNode !== at) at.append(panel);
        }
        if (yes === on) return;
        on = yes;
        if (!on) return;
        last = "";
        draw();
        load(false);
    }

    let added = false;
    function tick() {
        if (document.hidden) return;
        const tabs = window.__sdFriendsTabs;
        const want = (window.sdCssVar ? window.sdCssVar("--sd-fact") : getComputedStyle(document.documentElement).getPropertyValue("--sd-fact")).trim() === "on";
        if (tabs && want !== added) {
            added = want;
            if (want) tabs.add({ id: ID, label: T.tab, show: show }); else { tabs.remove(ID); if (panel) panel.remove(); }
        }
        if (on && Date.now() - minute > 60000) { minute = Date.now(); load(false); draw(); }
    }
    function begin() {
        setInterval(tick, 1500);
        tick();
        window.addEventListener("load", tick, { once: true });
    }
    /* In the main window it waits for the panel (FriendsPanel.js). */
    if (document.title !== "Steam" || document.documentElement.classList.contains("friendsui-container") || (window.__sdFriendsPanel && window.__sdFriendsPanel.host)) begin();
    else (window.__sdFpJobs = window.__sdFpJobs || []).push(begin);
    window.addEventListener("resize", () => { if (on) draw(); }, { passive: true });
})();
