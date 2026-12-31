/* Hands the Feed's data to Steam's Friend Activity page (webkit/FeedWeb.js). No other page is answered. */
(function () {
    "use strict";
    if (window.__sdFeedBridge) return;
    window.__sdFeedBridge = true;
    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const HOME = /^https:\/\/steamcommunity\.com\/(id|profiles)\/[^/]+\/home\/?([?#].*)?$/;
    const VARS = ["--sd-tm", "--sd-try-mode", "--sd-try-cur"];
    const F = () => window.__sdFeedData, P = () => window.__sdFeed;
    const onPage = () => { try { return HOME.test(String(O.MainWindowBrowserManager.m_URL || "")); } catch (e) { return false; } };
    const list = (a) => (Array.isArray(a) ? a : []);

    function game(id) {
        let o = null;
        try { o = O.appStore.GetAppOverviewByAppID(Number(id)) || null; } catch (e) { o = null; }
        return { d: F().game(id), o: o ? { display_name: o.display_name || o.strDisplayName || "", icon_hash: o.icon_hash || "", installed: !!o.installed } : null };
    }
    /* w: what the page has no answer for yet, by kind */
    function values(w) {
        const f = F(), out = { p: {}, g: {}, k: {}, b: {}, c: {}, a: {}, r: {}, s: {} };
        list(w.p).forEach((id) => { out.p[id] = f.person(id); });
        list(w.g).forEach((id) => { out.g[id] = game(id); });
        list(w.k).forEach((id) => { out.k[id] = f.pack(id); });
        list(w.b).forEach((id) => { out.b[id] = f.bundle(id); });
        list(w.c).forEach((id) => { out.c[id] = f.clan(id); });
        list(w.a).forEach((x) => { out.a[x[0] + ":" + x[1]] = f.achInfo(x[0], x[1]); });
        list(w.r).forEach((x) => { out.r[x[0] + ":" + x[1]] = f.curation(x[0], x[1]); });
        list(w.s).forEach((acc) => { out.s[acc] = f.clanStat(acc); });
        return out;
    }
    const slim = (p) => { const o = {}; Object.keys(p).forEach((k) => { const v = p[k]; if (v && !(Array.isArray(v) && !v.length)) o[k] = v; }); return o; };
    /* Posts the page does not have: at or after hi, at or before lo */
    function fresh(q) {
        const f = F();
        return { st: f.state(), fav: f.favorites(), posts: f.posts(0, 6).filter((p) => !q || !q.hi || p.t >= q.hi || p.t <= q.lo).map(slim) };
    }
    function around(posts) {
        const f = F(), w = { p: new Set(), g: new Set(), k: new Set(), c: new Set(), a: new Map() };
        posts.forEach((p) => {
            if (p.kind === "group" || p.kind === "curator") w.c.add(p.actor); else w.p.add(p.actor);
            if (p.kind === "social" && p.target) (p.type === 1 ? w.p : w.c).add(p.target);
            if (p.app) w.g.add(p.app);
            list(p.apps).forEach((a) => w.g.add(a));
            if (p.pkg) { w.k.add(p.pkg); const k = f.pack(p.pkg); list(k && k.apps).slice(0, 40).forEach((a) => w.g.add(a)); }
            list(p.achs).forEach((n) => w.a.set(p.app + ":" + n, [p.app, n]));
        });
        return values({ p: Array.from(w.p), g: Array.from(w.g), k: Array.from(w.k), c: Array.from(w.c), a: Array.from(w.a.values()) });
    }
    const CALLS = ["status", "review", "thread", "moreComments", "announcement", "eventBody", "legacyAnn", "gameDetail", "userDetail", "userExtra", "recentStats", "personLoad", "clanLoad", "votes", "voteUp", "clanRecentEvents", "fxRates", "playing"];
    const OPS = {
        init(q) {
            const css = getComputedStyle(document.documentElement), vars = {}, me = P().prefs(), r = fresh(null);
            VARS.forEach((v) => { vars[v] = css.getPropertyValue(v).trim(); });
            const f = F(), today = r.posts.filter((p) => f.dayIndex(p.t) === 0);
            return Object.assign(r, { vars: vars, val: around(today) }, me);
        },
        load: (q) => (q.more ? F().loadTo(Math.min(6, Number(q.days) || 0)) : F().refresh()).then(() => { const r = fresh(q); return Object.assign(r, { val: q.more ? null : around(r.posts) }); }),
        want: (q) => ({ val: values(q.w || {}) }),
        games: (q) => F().games(list(q.ids)).then(() => ({ val: values({ g: q.ids }) })),
        packages: (q) => F().packages(list(q.ids)).then(() => ({ val: values({ k: q.ids }) })),
        bundles: (q) => F().bundles(list(q.ids)).then(() => ({ val: values({ b: q.ids }) })),
        shots: (q) => Promise.all(list(q.ids).map((id) => F().shot(id))).then((v) => ({ v: v })),
        userdata: () => F().userdata().then(() => ({})),
        sources: () => ({ v: F().allSources() }),
        stats: (q) => F().loadClanStats(list(q.ids)).then(() => ({ val: values({ s: list(q.ids).map((x) => x.acc) }) })),
        prefetch: (q) => { F().prefetchDetails(list(q.ids)); return {}; },
        prefs: (q) => { P().prefs(q.v || {}); return {}; },
        call: (q) => (CALLS.indexOf(q.m) < 0 ? null : Promise.resolve(F()[q.m].apply(null, list(q.a))).then((v) => ({ v: v }))),
    };
    const type = (v) => Object.prototype.toString.call(v);
    const pack = (k, v) => (k === "event" ? undefined : type(v) === "[object Map]" ? { __m: Array.from(v) } : type(v) === "[object Set]" ? { __s: Array.from(v) } : v);

    const seen = new WeakSet();
    async function answer(br, raw) {
        let q = null, r = null;
        try { q = JSON.parse(raw); } catch (e) { return; }
        if (!q || !q.id || !Object.prototype.hasOwnProperty.call(OPS, q.op)) return;
        try { if (onPage() && F() && P() && P().prefs) r = await OPS[q.op](q); } catch (e) { r = null; }
        if (r && !onPage()) return;
        try { br.PostMessage("sd-fw-res", JSON.stringify(Object.assign({ id: q.id, ok: !!r }, r), pack)); } catch (e) {}
    }
    function attach() {
        let br = null;
        try { br = O.MainWindowBrowserManager && O.MainWindowBrowserManager.m_browser; } catch (e) { br = null; }
        if (!br || seen.has(br) || typeof br.on !== "function" || typeof br.PostMessage !== "function") return;
        seen.add(br);
        try { br.on("message", (msg, raw) => { if (msg === "sd-fw-req") answer(br, raw); }); } catch (e) {}
    }
    attach();
    setInterval(() => { if (!document.hidden) attach(); }, 2000);
})();
