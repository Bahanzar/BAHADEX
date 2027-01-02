/* Answers the store and community pages: friends of a game, the card on a person, this PC. */
(function () {
    "use strict";
    if (window.__sdStoreFriends) return;
    window.__sdStoreFriends = true;
    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();

    let req = null;
    const mods = {};
    function webpack() {
        if (req) return req;
        try { O.webpackChunksteamui.push([[Symbol("sdStoreFriends")], {}, (r) => { req = r; }]); } catch (e) { req = null; }
        return req;
    }
    function src(id) { try { return req.m[id].toString(); } catch (e) { return ""; } }
    function findMod(key, needle) {
        if (mods[key] !== undefined) return mods[key];
        if (!webpack()) return null;
        for (const id in req.m) {
            if (src(id).indexOf(needle) >= 0) { try { return (mods[key] = req(id)); } catch (e) {} }
        }
        return (mods[key] = null);
    }
    function svcOf(mod, method) {
        if (!mod) return null;
        for (const k in mod) { const v = mod[k]; if (v && typeof v === "object" && typeof v[method] === "function") return v; }
        return null;
    }
    function classOf(mod, name) {
        if (!mod) return null;
        for (const k in mod) {
            const v = mod[k];
            if (typeof v !== "function" || !v.prototype || typeof v.prototype.getClassName !== "function") continue;
            try { if (new v().getClassName() === name) return v; } catch (e) {}
        }
        return null;
    }
    let wrapper = null;
    function wrap(Req) {
        if (wrapper) return wrapper.Init(Req);
        try {
            const vp = window.sdViteProto;
            if (vp) { const w = vp.getWrapper(); if (w) { wrapper = w; return wrapper.Init(Req); } }
        } catch (e) {}
        if (!webpack()) return null;
        for (const id in req.m) {
            const s = src(id);
            if (s.length > 20000 || s.indexOf("static Init(") < 0 || s.indexOf("Body()") < 0 || s.indexOf("GetEResult") < 0) continue;
            let m; try { m = req(id); } catch (e) { continue; }
            for (const k in m) {
                const v = m[k];
                if (!v || typeof v.Init !== "function") continue;
                try { const w = v.Init(Req); if (w && typeof w.Body === "function" && w.Body()) { wrapper = v; return w; } } catch (e) {}
            }
        }
        return null;
    }
    function transport() {
        try { return O.appActivityStore.m_CMInterface.GetServiceTransport(); } catch (e) {}
        try { return O.App.m_CMInterface.GetServiceTransport(); } catch (e) { return null; }
    }
    const withTimeout = (p, ms) => {
        let tid = 0;
        return Promise.race([p, new Promise((_, rej) => { tid = setTimeout(() => rej(new Error("timeout")), ms); })])
            .finally(() => { if (tid) clearTimeout(tid); });
    };
    async function call(key, needle, method, reqName, fill) {
        const vp = window.sdViteProto;
        const m = findMod(key, needle);
        const svc = svcOf(m, method) || (vp && vp.findSvc(method));
        const R = classOf(m, reqName) || (vp && vp.findClass(reqName));
        const tr = transport();
        if (!svc || !tr) throw new Error("no " + method);
        let q = null;
        if (R) {
            q = wrap(R);
            if (!q) throw new Error("no wrapper");
            fill(q.Body());
        } else if (method === "GetIndividualRecommendations" && vp) {
            const reqs = [];
            fill({ add_requests: () => { const it = { s: "", a: 0, set_steamid(v) { this.s = String(v); }, set_appid(v) { this.a = Number(v); } }; reqs.push(it); return it; } });
            let bytes = [];
            reqs.forEach((it) => {
                const sub = vp.encUInt(1, BigInt(it.s || "0")).concat(vp.encUInt(2, it.a));
                bytes = bytes.concat(vp.encBytes(1, sub));
            });
            q = vp.wrapRaw(bytes, reqName);
            if (!q) throw new Error("no wrapper");
        } else {
            throw new Error("no " + method);
        }
        const r = await withTimeout(svc[method](tr, q), 9000);
        if (r && typeof r.BSuccess === "function" && !r.BSuccess()) throw new Error(method + " " + (r.GetEResult ? r.GetEResult() : ""));
        return r.Body().toObject();
    }
    const GP = '"Player.GetFriendsGameplayInfo#1"', UR = '"UserReviews.GetFriendsRecommendedApp#1"';

    const BASE = 76561197960265728n;
    const sidOf = (acc) => (BASE + BigInt(acc)).toString();
    const accOf = (sid) => { try { return Number(BigInt(String(sid)) - BASE); } catch (e) { return 0; } };
    /* Web pages cannot open the client's own picture address */
    const webAv = (t) => String(t || "").replace(/https:\/\/steamloopback\.host\/clientassets\/avatars\/(?=[0-9a-f]{40})/g, "https://avatars.fastly.steamstatic.com/");
    function person(acc, appid) {
        let f = null;
        try { f = O.friendStore.GetFriendState(acc); } catch (e) { f = null; }
        const p = (f && f.m_persona) || {};
        const g = (fn) => { try { return fn(); } catch (e) { return undefined; } };
        const name = g(() => f.display_name) || p.m_strPlayerName || "";
        const inGame = !!g(() => p.is_ingame), online = !!g(() => p.is_online);
        let rp = "";
        if (inGame) {
            const here = Number(p.m_unGamePlayedAppID) === Number(appid);
            const rich = here ? g(() => f.current_game_rich_presence) : "";
            rp = (typeof rich === "string" && rich.trim()) || g(() => f.current_game_name) || p.m_strGameExtraInfo || "";
        }
        return { n: String(name), av: webAv(g(() => p.avatar_url_medium)), st: inGame ? "game" : online ? "on" : "off", rp: String(rp || "") };
    }

    const cache = new Map();
    const fresh = (k) => { const c = cache.get(k); return c && Date.now() - c.at < 300000 ? c.v : null; };
    async function friends(appid) {
        const key = "f" + appid;
        const hit = fresh(key);
        if (hit) return hit;
        const [gp, ur] = await Promise.all([
            call("gp", GP, "GetFriendsGameplayInfo", "CPlayer_GetFriendsGameplayInfo_Request", (b) => b.set_appid(appid)),
            call("ur", UR, "GetFriendsRecommendedApp", "CUserReviews_GetFriendsRecommendedApp_Request", (b) => b.set_appid(appid)).catch(() => null),
        ]);
        const people = {};
        const add = (acc) => { if (acc && !people[acc]) people[acc] = person(acc, appid); return acc; };
        const list = (a) => (Array.isArray(a) ? a : []).map((x) => [add(accOf(x.steamid)), Number(x.minutes_played || 0), Number(x.minutes_played_forever || 0)]).filter((x) => x[0]);
        const v = {
            inGame: list(gp.in_game), recent: list(gp.played_recently), ever: list(gp.played_ever),
            owns: list(gp.owns).map((x) => x[0]), want: list(gp.in_wishlist).map((x) => x[0]),
            rec: ur ? (ur.accountids_recommended || []).map((a) => add(Number(a))) : null,
            not: ur ? (ur.accountids_not_recommended || []).map((a) => add(Number(a))) : null,
            people,
        };
        cache.set(key, { at: Date.now(), v });
        return v;
    }
    /* The same list for the game card on a cover. */
    window.__sdFriendsOf = friends;
    async function reviews(appid, accs) {
        const want = (Array.isArray(accs) ? accs : []).map(Number).filter((a) => a > 0).slice(0, 60);
        const out = {};
        const todo = [];
        want.forEach((a) => { const h = fresh("r" + appid + ":" + a); if (h) out[a] = h; else todo.push(a); });
        if (todo.length) {
            const o = await call("ur", UR, "GetIndividualRecommendations", "CUserReviews_GetIndividualRecommendations_Request", (b) => {
                todo.forEach((a) => { const it = b.add_requests(); it.set_steamid(sidOf(a)); it.set_appid(appid); });
            });
            (o.recommendations || []).forEach((x) => {
                const a = accOf(x.steamid);
                if (!a) return;
                const v = {
                    text: String(x.review || ""), up: !!x.voted_up, t: Number(x.time_created || 0),
                    atRev: Number(x.playtime_at_review || 0), all: Number(x.playtime_forever || 0),
                    vu: Number(x.votes_up || 0), vf: Number(x.votes_funny || 0), cm: Number(x.comment_count || 0),
                };
                cache.set("r" + appid + ":" + a, { at: Date.now(), v });
                out[a] = v;
            });
        }
        return out;
    }

    function geo() {
        const b = document.querySelector(".BrowserWrapper .Browser") || document.querySelector(".Browser");
        if (!b) return null;
        const r = b.getBoundingClientRect();
        if (!(r.width > 0 && r.height > 0)) return null;
        return { W: innerWidth, H: innerHeight, x: r.left, y: r.top, dpr: devicePixelRatio || 1 };
    }

    const onStore = () => {
        try {
            const m = O.MainWindowBrowserManager, at = (u) => /^https:\/\/store\.steampowered\.com\//.test(String(u || ""));
            return at(m.m_URL) && at(m.m_URLRequested || m.m_URL);
        } catch (e) { return false; }
    };
    async function arrived() {
        for (let i = 0; i < 16; i++) {
            let busy = true;
            try { busy = !!O.MainWindowBrowserManager.m_bLoading; } catch (e) { return false; }
            if (!busy) break;
            await new Promise((r) => setTimeout(r, 500));
        }
        return onStore();
    }
    /* Processor, graphics card and memory for the card under the requirements. The PC's name stays here. */
    let pcP = null;
    async function pc() {
        if (!onStore() && !(await arrived())) return { ok: false };
        if (!pcP) pcP = O.SteamClient.System.GetSystemInfo();
        let i = null;
        try { i = await pcP; } catch (e) { i = null; }
        if (!i) { pcP = null; return { ok: false }; }
        const gb = (v) => Math.round((Number(v) || 0) / 102.4) / 10;
        return { ok: true, pc: { cpu: String(i.sCPUName || "").trim(), gpu: String(i.sVideoCardName || "").trim(), ram: gb(i.nSystemRAMSizeMB), vram: gb(i.nVideoRAMSizeMB) } };
    }

    const cardPage = () => {
        try { return /^https:\/\/(steamcommunity\.com\/(id|profiles)\/[^/]+\/home\/?([?#].*)?$|store\.steampowered\.com\/app\/\d+)/.test(String(O.MainWindowBrowserManager.m_URL || "")); } catch (e) { return false; }
    };
    async function userCard(p) {
        if (!cardPage() || typeof window.__sdUserCard !== "function") return { ok: false };
        if (p.acc === 0) return { ok: true };
        const acc = Number(p.acc);
        if (!Number.isInteger(acc) || acc < 1 || acc > 0xffffffff) return { ok: false };
        const c = await window.__sdUserCard(String(76561197960265728n + BigInt(acc)), p.hint === "none" ? "none" : "", Number(p.app) || 0, p.full === true);
        return c ? { ok: true, html: webAv(c.html), more: c.more } : { ok: false };
    }

    function playtime() {
        const pt = {};
        try {
            const m = O.appStore && O.appStore.m_mapApps;
            if (!m || typeof m.forEach !== "function") return null;
            m.forEach((a, id) => {
                if (!a) return;
                const mins = Number(a.minutes_playtime_forever || 0);
                if (mins > 0) pt[Number(id)] = mins;
            });
            return pt;
        } catch (e) { return null; }
    }

    const onProfile = () => {
        try {
            const m = O.MainWindowBrowserManager, at = (u) => /^https:\/\/steamcommunity\.com\/(id|profiles)\/[^/?#]+\/?([?#].*)?$/.test(String(u || ""));
            return at(m.m_URL) || at(m.m_URLRequested);
        } catch (e) { return false; }
    };
    async function arrivedProfile() {
        for (let i = 0; i < 12; i++) {
            if (onProfile()) return true;
            await new Promise((r) => setTimeout(r, 250));
        }
        return onProfile();
    }
    const OG = '"Player.GetOwnedGames#1"';
    function appIconHash(id) {
        try {
            const ov = O.appStore && typeof O.appStore.GetAppOverviewByAppID === "function" && O.appStore.GetAppOverviewByAppID(Number(id));
            const h = ov && typeof ov.icon_hash === "string" ? ov.icon_hash.trim() : "";
            return /^[0-9a-f]{32,64}$/i.test(h) ? h : "";
        } catch (e) { return ""; }
    }
    async function profileStats(sid, recentIds) {
        if (!/^\d{17}$/.test(String(sid || ""))) return { ok: false };
        const wantIds = Array.isArray(recentIds)
            ? recentIds.map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 6)
            : [];
        const wantSet = new Set(wantIds);
        const ownSid = (() => {
            try { return String((O.App && O.App.m_CurrentUser && O.App.m_CurrentUser.strSteamID) || ""); } catch (e) { return ""; }
        })();
        if (ownSid && sid === ownSid) {
            try {
                const cs = O.collectionStore;
                const col = (cs && (cs.allGamesCollection || (typeof cs.GetCollection === "function" && cs.GetCollection("type-games")))) || null;
                const all = (col && Array.isArray(col.allApps)) ? col.allApps : [];
                let totalMins = 0, playedGames = 0;
                const top = [];
                const recent2w = {};
                const recentIcons = {};
                all.forEach((a) => {
                    if (!a || a.appid >= 0x80000000 || a.app_type === 1073741824) return;
                    const id = Number(a.appid);
                    const m = Number(a.minutes_playtime_forever) || 0;
                    const m2 = Number(a.minutes_playtime_last_two_weeks) || 0;
                    if (m2 > 0) {
                        recent2w[id] = m2;
                        if (typeof a.icon_hash === "string" && /^[0-9a-f]{32,64}$/i.test(a.icon_hash)) recentIcons[id] = a.icon_hash;
                    }
                    if (m > 0) {
                        totalMins += m;
                        playedGames++;
                        top.push({ appid: id, name: String(a.display_name || ""), mins: m });
                    }
                });
                wantIds.forEach((id) => {
                    if (!recentIcons[id]) { const h = appIconHash(id); if (h) recentIcons[id] = h; }
                });
                top.sort((a, b) => b.mins - a.mins);
                let perfectGames = 0;
                try {
                    const mc = O.appAchievementProgressCache && O.appAchievementProgressCache.m_achievementProgress && O.appAchievementProgressCache.m_achievementProgress.mapCache;
                    if (mc && typeof mc.forEach === "function") {
                        mc.forEach((v) => {
                            const u = Number(v && v.unlocked) || 0, n = Number(v && v.total) || 0;
                            if (n > 0 && u >= n) perfectGames++;
                        });
                    }
                } catch (e) {}
                return {
                    ok: true,
                    totalHours: Math.round(totalMins / 60),
                    playedGames,
                    perfectGames,
                    recent2w,
                    recentIcons,
                    top3: top.slice(0, 3).map((g) => ({ appid: g.appid, name: g.name, hrs: Math.round(g.mins / 60) })),
                };
            } catch (e) { return { ok: false }; }
        }
        const key = "ps:" + sid;
        const hit = fresh(key);
        if (hit) {
            if (wantIds.length) {
                const icons = Object.assign({}, hit.recentIcons || {});
                wantIds.forEach((id) => { if (!icons[id]) { const h = appIconHash(id); if (h) icons[id] = h; } });
                return Object.assign({}, hit, { recentIcons: icons });
            }
            return hit;
        }
        try {
            const o = await call("og", OG, "GetOwnedGames", "CPlayer_GetOwnedGames_Request", (b) => {
                b.set_steamid(sid);
                b.set_include_appinfo(true);
                b.set_include_played_free_games(true);
            });
            const list = Array.isArray(o && o.games) ? o.games : [];
            let totalMins = 0, playedGames = 0;
            const played = [];
            const recent2w = {};
            const recentIcons = {};
            list.forEach((g) => {
                const id = Number(g && g.appid) || 0;
                const m = Number(g && g.playtime_forever) || 0;
                const m2 = Number(g && g.playtime_2weeks) || 0;
                const ih = typeof (g && g.img_icon_url) === "string" ? g.img_icon_url.trim() : "";
                if (m2 > 0) recent2w[id] = m2;
                if ((m2 > 0 || wantSet.has(id)) && /^[0-9a-f]{32,64}$/i.test(ih)) recentIcons[id] = ih;
                if (m > 0) {
                    totalMins += m;
                    playedGames++;
                    played.push({ appid: id, name: String(g.name || ""), mins: m });
                }
            });
            wantIds.forEach((id) => {
                if (!recentIcons[id]) { const h = appIconHash(id); if (h) recentIcons[id] = h; }
            });
            played.sort((a, b) => b.mins - a.mins);
            const v = {
                ok: true,
                totalHours: Math.round(totalMins / 60),
                playedGames,
                perfectGames: 0,
                recent2w,
                recentIcons,
                top3: played.slice(0, 3).map((g) => ({ appid: g.appid, name: g.name, hrs: Math.round(g.mins / 60) })),
            };
            cache.set(key, { at: Date.now(), v });
            return v;
        } catch (e) {
            if (wantIds.length) {
                const recentIcons = {};
                wantIds.forEach((id) => { const h = appIconHash(id); if (h) recentIcons[id] = h; });
                if (Object.keys(recentIcons).length) return { ok: true, totalHours: 0, playedGames: 0, perfectGames: 0, recent2w: {}, recentIcons, top3: [] };
            }
            return { ok: false };
        }
    }

    const seen = new WeakSet();
    function answer(br, raw) {
        let p = null;
        try { p = JSON.parse(raw); } catch (e) { return; }
        if (!p || !p.reqId) return;
        const appid = Number(p.appid);
        const reply = (v) => { try { br.PostMessage("sd-sf-res", JSON.stringify(Object.assign({ reqId: p.reqId }, v))); } catch (e) {} };
        if (p.op === "geo") { const g = geo(); reply(g ? { ok: true, geo: g } : { ok: false }); return; }
        if (p.op === "pc") { pc().then(reply, () => reply({ ok: false })); return; }
        if (p.op === "user") { userCard(p).then(reply, () => reply({ ok: false })); return; }
        if (p.op === "profileStats") {
            (onProfile() ? Promise.resolve(true) : arrivedProfile()).then((ok) => (ok ? profileStats(p.steamid, p.recentIds) : { ok: false })).then(reply, () => reply({ ok: false }));
            return;
        }
        if (p.op === "playtime") {
            (onStore() ? Promise.resolve(true) : arrived()).then((ok) => {
                const pt = ok ? playtime() : null;
                reply(pt ? { ok: true, pt: pt } : { ok: false });
            }, () => reply({ ok: false }));
            return;
        }
        if (!(appid > 0)) { reply({ ok: false }); return; }
        /* Friends' names and playtime are answered only on the store. */
        const ask = () => p.op === "reviews" ? reviews(appid, p.accs).then((r) => ({ ok: true, reviews: r })) : friends(appid).then((f) => ({ ok: true, friends: f }));
        (onStore() ? Promise.resolve(true) : arrived()).then((ok) => (ok ? ask() : { ok: false })).then(reply, () => reply({ ok: false }));
    }
    function attach() {
        let br = null;
        try { br = O.MainWindowBrowserManager && O.MainWindowBrowserManager.m_browser; } catch (e) { br = null; }
        if (!br || seen.has(br) || typeof br.on !== "function" || typeof br.PostMessage !== "function") return;
        seen.add(br);
        try { br.on("message", (msg, raw) => { if (msg === "sd-sf-req") answer(br, raw); }); } catch (e) {}
    }
    attach();
    setInterval(() => { if (!document.hidden) attach(); }, 2000);
})();
