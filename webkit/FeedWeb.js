/* Friend Activity as the Feed's Friends tab: steam/Feed.js, with data from steam/FeedBridge.js. */
(function () {
    "use strict";
    if (window.__sdFeedWeb) return;
    if (!/^\/(id|profiles)\/[^/]+\/home\/?$/.test(location.pathname)) return;
    const root = document.documentElement;
    let settle = null;
    window.__sdFeedWeb = new Promise((res) => { settle = res; });

    function sdBus() {
        if (window.__sdBV) return window.__sdBV;
        const bv = window.SteamClient && window.SteamClient.BrowserView;
        if (!bv || typeof bv.PostMessageToParent !== "function" || typeof bv.RegisterForMessageFromParent !== "function") return null;
        const subs = new Set();
        try {
            bv.RegisterForMessageFromParent((msg, raw) => subs.forEach((f) => { try { f(msg, raw); } catch (e) {} }));
        } catch (e) { return null; }
        return (window.__sdBV = { on(f) { subs.add(f); return () => subs.delete(f); }, post(m, d) { bv.PostMessageToParent(m, d); } });
    }
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const wait = new Map();
    let bus = null, seq = 0;
    /* Web pages cannot open the client's own picture address */
    const webAv = (t) => t.replace(/https:\/\/steamloopback\.host\/clientassets\/avatars\/(?=[0-9a-f]{40})/g, "https://avatars.fastly.steamstatic.com/");
    const revive = (k, v) => (v && v.__m ? new Map(v.__m) : v && v.__s ? new Set(v.__s) : v);
    function ask(op, q, ms) {
        return new Promise((res) => {
            const id = "fw" + (++seq) + "-" + Date.now();
            const done = (v) => { clearTimeout(t); wait.delete(id); res(v && v.ok ? v : null); };
            const t = setTimeout(() => done(null), ms || 15000);
            wait.set(id, done);
            try { bus.post("sd-fw-req", JSON.stringify(Object.assign({ id: id, op: op }, q))); } catch (e) { done(null); }
        });
    }

    const EMPTY = { id: "", t: 0, type: 0, kind: "", actor: "", target: "", app: 0, apps: [], pkg: 0, file: "", ann: "", achs: [] };
    const posts = new Map(), val = { p: {}, g: {}, k: {}, b: {}, c: {}, a: {}, r: {}, s: {} };
    let st = { posts: 0, oldest: Infinity, newest: 0, full: false, at: 0 }, favs = [], sources = null, fx = null;
    let lo = 0, hi = 0;
    const span = () => ({ lo: lo, hi: hi });
    const redraw = () => { if (window.__sdFeed && window.__sdFeed.changed) window.__sdFeed.changed(); };
    function take(r) {
        if (!r) return false;
        if (r.val) Object.keys(r.val).forEach((k) => Object.assign(val[k], r.val[k]));
        if (r.st) { st = r.st; if (st.oldest === null) st.oldest = Infinity; }
        if (r.fav) favs = r.fav;
        (r.posts || []).forEach((p) => {
            if (!posts.has(p.id)) posts.set(p.id, Object.assign({}, EMPTY, p));
            hi = Math.max(hi, p.t);
            lo = lo ? Math.min(lo, p.t) : p.t;
        });
        return true;
    }
    /* What a drawing asks for and is not here yet goes out in one message, then the page is drawn again */
    let need = {}, needT = 0;
    const asked = new Set();
    function want(kind, key, x) {
        if (asked.has(kind + key)) return;
        asked.add(kind + key);
        (need[kind] = need[kind] || []).push(x === undefined ? key : x);
        if (!needT) needT = setTimeout(() => { needT = 0; const w = need; need = {}; ask("want", { w: w }).then((r) => { if (take(r)) redraw(); }); }, 20);
    }
    const get = (kind, key, none, x) => { const v = val[kind][key]; if (v === undefined) want(kind, key, x); return v === undefined || v === null ? none : v; };
    const midnight = (t) => { const d = new Date(t * 1000); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 1000; };
    const dayIndex = (t) => Math.max(0, Math.round((midnight(Date.now() / 1000) - midnight(t)) / 86400));

    const memo = new Map();
    const call = (m, a, ms) => ask("call", { m: m, a: a }, ms).then((r) => (r && r.v !== undefined ? r.v : null));
    const once = (key, fn) => {
        if (!memo.has(key)) { const p = fn().then((v) => { if (v == null) memo.delete(key); return v; }); memo.set(key, p); }
        return memo.get(key);
    };
    const about = (p) => ({ id: p.id, kind: p.kind, type: p.type, t: p.t, actor: p.actor, target: p.target, app: p.app, file: p.file, ann: p.ann });
    const shots = new Map(), details = new Map(), users = new Map(), extra = new Map(), recent = new Map(), shotQ = new Map();
    let shotT = 0;
    function shot(id) {
        id = String(id || "");
        if (!id) return Promise.resolve(null);
        return once("pf:" + id, () => new Promise((res) => {
            shotQ.set(id, res);
            if (!shotT) shotT = setTimeout(() => {
                shotT = 0;
                const q = Array.from(shotQ);
                shotQ.clear();
                ask("shots", { ids: q.map((x) => x[0]) }, 20000).then((r) => q.forEach((x, i) => { const v = (r && r.v[i]) || null; if (v) shots.set(x[0], v); x[1](v); }));
            }, 20);
        }));
    }
    const keepIn = (map, key) => (v) => { if (v) map.set(String(key), v); return v; };
    const DATA = {
        state: () => Object.assign({}, st, { posts: posts.size }),
        loadTo: (days) => ask("load", Object.assign({ more: true, days: days }, span()), 60000).then(take),
        refresh: () => ask("load", span(), 30000).then(take),
        userdata: () => ask("userdata", {}, 20000).then((r) => {
            /* Now the curators have names, and "owned" and "wishlist" are known */
            if (r) ["c", "r", "g"].forEach((k) => { val[k] = {}; Array.from(asked).forEach((x) => { if (x[0] === k) asked.delete(x); }); });
            return true;
        }),
        posts: (from, to) => Array.from(posts.values()).filter((p) => { const d = dayIndex(p.t); return d >= from && d <= to; }).sort((a, b) => b.t - a.t),
        dayIndex: dayIndex, midnight: midnight,
        achInfo: (app, name) => get("a", app + ":" + name, { name: name, icon: "", pct: null }, [app, name]),
        achIcon: (app, icon) => (icon ? "https://shared.fastly.steamstatic.com/community_assets/images/apps/" + app + "/" + icon : ""),
        person: (id) => get("p", id, { name: "", nick: "", avatar: "", fav: false }),
        personLoad: (id) => once("pl:" + id, () => call("personLoad", [id]).then((v) => { if (v) val.p[id] = v; return v; })),
        favorites: () => favs, isFav: () => false,
        clan: (id) => get("c", id, { name: "", avatar: "", curator: false, app: 0, members: 0 }),
        clanLoad: (id) => once("cl:" + id, () => call("clanLoad", [id]).then((v) => { if (v) val.c[id] = v; return v || DATA.clan(id); })),
        curation: (id, app) => get("r", id + ":" + app, null, [id, app]),
        allSources: () => { if (!sources) { sources = []; ask("sources", {}).then((r) => { if (r && r.v) { sources = r.v; redraw(); } }); } return sources; },
        setCuratorLocal: () => {},
        clanRecentEvents: (id) => call("clanRecentEvents", [id], 25000).then((v) => v || []),
        clanStat: (acc) => val.s[acc] || null,
        loadClanStats: (l) => ask("stats", { ids: (l || []).map((x) => (typeof x === "object" ? { acc: x.acc, isCurator: !!x.isCurator } : { acc: x })) }, 60000).then((r) => { if (take(r)) redraw(); }),
        status: (p) => once("st:" + p.id, () => call("status", [about(p)])),
        review: (p) => once("rv:" + p.id, () => call("review", [about(p)])),
        announcement: (p) => once("an:" + p.ann, () => call("announcement", [about(p)], 20000).then((a) => {
            if (a && a.clan) posts.forEach((x) => { if (x.kind === "group" && x.ann === p.ann) x.actor = a.clan; });
            return a;
        })),
        eventBody: (gid) => once("ev:" + gid, () => call("eventBody", [gid], 20000)),
        legacyAnn: (id, ann) => once("la:" + id + ":" + ann, () => call("legacyAnn", [id, ann], 20000)),
        shot: shot, shotSync: (id) => shots.get(String(id || "")) || null,
        votes: (ids) => call("votes", [ids], 20000).then((v) => v || new Set()),
        voteUp: (id) => call("voteUp", [id], 20000).then((v) => !!v),
        thread: (p, owner) => once("th:" + p.id + ":" + (owner || ""), () => call("thread", [about(p), owner || ""], 20000)),
        moreComments: (p, max, owner) => call("moreComments", [about(p), max, owner || ""], 20000),
        games: (ids) => ask("games", { ids: ids }, 25000).then(take),
        game: (id) => { const v = get("g", id, null); return v && v.d ? v.d : null; },
        gameDetail: (id) => once("gd:" + id, () => call("gameDetail", [id]).then(keepIn(details, id))),
        gameDetailSync: (id) => details.get(String(id)) || null,
        prefetchDetails: (ids) => ask("prefetch", { ids: ids }),
        userDetail: (id) => once("ud:" + id, () => call("userDetail", [id]).then(keepIn(users, id))),
        userDetailSync: (id) => users.get(String(id)) || null,
        userExtra: (id) => once("ux:" + id, () => call("userExtra", [id], 20000).then(keepIn(extra, id))),
        userExtraSync: (id) => extra.get(String(id)) || null,
        recentStats: (id) => once("rs:" + id, () => call("recentStats", [id], 60000).then(keepIn(recent, id))),
        recentStatsSync: (id) => recent.get(String(id)) || null,
        packages: (ids) => ask("packages", { ids: ids }, 25000).then(take), pack: (id) => get("k", id, null),
        bundles: (ids) => ask("bundles", { ids: ids }, 25000).then(take), bundle: (id) => get("b", id, null),
        playing: () => call("playing", []),
        fxRatesSync: () => fx, fxRates: () => call("fxRates", []).then((v) => (fx = v || fx)),
        tryRateSync: () => (fx && fx.TRY) || 0, tryRate: () => DATA.fxRates().then((m) => (m && m.TRY) || 0),
    };

    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    const LIKES = { buy: 1, shot: 1, workshop: 1 };
    const opened = new Set(), mounted = new Map();
    function home(box) {
        Array.from(box.firstChild.children).forEach((n) => { if (n.__sdHome) { if (n.__sdHome.isConnected) n.__sdHome.replaceWith(n); n.__sdHome = null; } });
        box.remove();
    }
    function mount(into, nodes) {
        const box = el("div", "sd-act-card sd-fw-steam"), l = el("div", "sd-act-sl");
        nodes.forEach((n) => { if (!n.__sdHome) { n.__sdHome = document.createComment(""); n.before(n.__sdHome); } l.append(n); });
        box.append(l);
        into.append(box);
        return box;
    }
    function host(r, S) {
        const TR = /^(turkish|tr)/i.test(r.lang);
        const T = TR ? { title: "Arkadaş Etkinliği", react: "Beğen ya da yorum yap", less: "daha az göster", wait: "Steam'in gönderisi yükleniyor…", none: "Steam bu etkinlik için gönderi göstermiyor", post: "Durum paylaş", close: "Kapat", events: "Yaklaşan etkinlikler", mine: "Etkinliğim", set: "Steam etkinlik ayarları", sent: "Paylaşıldı" }
            : { title: "Friend Activity", react: "Like or comment", less: "show less", wait: "Loading Steam's post…", none: "Steam shows no post for this activity", post: "Post a status", close: "Close", events: "Upcoming events", mine: "My Activity", set: "Steam activity settings", sent: "Posted" };
        const mem = {};
        Object.keys(r.ls).forEach((k) => { mem[k] = JSON.stringify(r.ls[k]); });
        const acc = (id) => { try { return Number(BigInt(id) - 76561197960265728n); } catch (e) { return 0; } };
        const nodesOf = (c, k, l) => S.find(acc(c.actor), c.d, k, l || [c.p]);
        const typing = () => { const a = document.activeElement; return !!(a && /^(TEXTAREA|INPUT)$/.test(a.tagName) && a.closest(".sd-fd-main .sd-fw-steam")); };

        let form = null;
        function postStatus() {
            const wrap = document.querySelector(".sd-fd.is-web .sd-fd-body");
            if (!wrap || !S.form) return;
            if (!form) {
                form = el("section", "sd-act-box sd-act-post is-open sd-fw-post");
                const head = el("button", "sd-act-postbtn"), pf = el("div", "sd-act-postform"), sent = el("div", "sd-fw-sent");
                head.type = "button";
                head.setAttribute("aria-label", T.close);
                head.append(el("span", "", "✕"), el("span", "", T.post));
                head.addEventListener("click", () => { form.hidden = true; });
                pf.append(S.form);
                form.append(head, pf, sent);
                /* Steam puts the new post among its own, which are out of sight here */
                const mine = () => Array.from(S.content.querySelectorAll('[id^="userstatus_"][id$="_' + r.uid + '"]'));
                const had = new Set(mine().map((n) => n.id));
                new MutationObserver(() => mine().forEach((n) => {
                    if (had.has(n.id)) return;
                    had.add(n.id);
                    const b = n.closest(".blotter_block");
                    if (!b) return;
                    S.tag();
                    sent.append(el("b", "", T.sent));
                    mount(sent, [b]);
                })).observe(S.content, { childList: true, subtree: true });
                wrap.before(form);
            } else form.hidden = !form.hidden;
            const ta = document.getElementById("blotter_statuspost_textarea");
            if (!form.hidden && ta) ta.focus();
        }
        return {
            lang: r.lang, uid: r.uid, title: T.title, tabs: ["friends", "groups"], mount: S.content, postStatus: postStatus, canPost: !!S.form,
            links: S.links(T),
            css: (n) => r.vars[n] || "",
            store: {
                ready: Promise.resolve(),
                getItem: (k) => (k in mem ? mem[k] : null),
                setItem: (k, v) => {
                    mem[k] = v;
                    if (k !== r.key) return;
                    try { ask("prefs", { v: JSON.parse(v).byUid[r.uid] }); } catch (e) {}
                },
                removeItem: (k) => { delete mem[k]; },
            },
            overview: (id) => { const v = get("g", id, null); return v ? v.o : null; },
            busy: typing,
            /* Steam's posts go back to their place before their row is drawn again */
            clear: (scope) => mounted.forEach((box, key) => { if (scope && !scope.contains(box)) return; home(box); mounted.delete(key); }),
            likes: (k) => !!LIKES[k],
            /* The link on a line, and Steam's post under it */
            post(c, k, l, line, body, cls, label) {
                const key = c.id + ":" + k, b = el("button", cls, "");
                b.type = "button";
                const name = () => { b.textContent = opened.has(key) && !label ? T.less : label || T.react; b.classList.toggle("is-open", opened.has(key)); };
                const show = () => {
                    if (mounted.has(key) && body.contains(mounted.get(key))) return true;
                    const nodes = nodesOf(c, k, l);
                    if (nodes.length) { mounted.set(key, mount(body, nodes)); return true; }
                    return false;
                };
                b.addEventListener("click", (e) => {
                    e.stopPropagation();
                    if (opened.has(key)) {
                        opened.delete(key);
                        const box = mounted.get(key);
                        if (box) { home(box); mounted.delete(key); }
                        name();
                        return;
                    }
                    opened.add(key);
                    name();
                    if (show()) return;
                    const msg = el("p", "sd-fd-msg", T.wait);
                    body.append(msg);
                    S.need(c.d).then(() => {
                        if (!body.isConnected || !opened.has(key)) { msg.remove(); return; }
                        if (show()) { msg.remove(); return; }
                        opened.delete(key);
                        name();
                        msg.textContent = T.none;
                        setTimeout(() => msg.remove(), 5000);
                    });
                });
                name();
                line.append(b);
                if (opened.has(key)) show();
            },
        };
    }

    async function start() {
        for (let i = 0; i < 20 && !(bus = sdBus()); i++) await sleep(50);
        if (!bus) return false;
        bus.on((msg, raw) => {
            if (msg !== "sd-fw-res") return;
            let p = null;
            try { p = JSON.parse(webAv(raw), revive); } catch (e) { return; }
            const f = p && wait.get(p.id);
            if (f) f(p);
        });
        let r = null;
        for (const until = Date.now() + 3200; !r && Date.now() < until;) { r = await ask("init", {}, 1200); if (!r) await sleep(100); }
        if (!r) return false;
        for (let i = 0; i < 60 && !(window.__sdFeedStart && window.__sdActivitySteam); i++) await sleep(50);
        const go = window.__sdFeedStart, S = window.__sdActivitySteam;
        if (!go || !S) return false;
        take(r);
        window.__sdFeedData = DATA;
        const H = window.__sdFeedHost = host(r, S);
        S.host();
        try { go(); } catch (e) {}
        if (!window.__sdFeed || !document.querySelector(".sd-fd.is-web .sd-fd-body")) return false;
        root.classList.add("sd-fw", "sd-act-ready");
        /* "Post a status" of the Feed comes here with ?status=1 */
        if (/[?&]status=1\b/.test(location.search)) {
            try { window.history.replaceState(window.history.state, "", location.pathname + location.hash); } catch (e) {}
            setTimeout(H.postStatus, 0);
        }
        return true;
    }
    start().then(settle, () => settle(false));
})();
