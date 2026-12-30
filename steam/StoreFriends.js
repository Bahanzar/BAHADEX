/* Answers the store and community pages: friends of a game, the card on a person, the ITAD key. */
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

    /* Answered only on store.steampowered.com, so no other site gets the key */
    const ITAD_LS = "sd-itad-key";
    const ITAD_OK = /^[\w-]{8,128}$/;
    const onStore = () => {
        try {
            const m = O.MainWindowBrowserManager, at = (u) => /^https:\/\/store\.steampowered\.com\//.test(String(u || ""));
            return at(m.m_URL) && at(m.m_URLRequested || m.m_URL);
        } catch (e) { return false; }
    };
    const itadGet = () => { try { return (localStorage.getItem(ITAD_LS) || "").trim(); } catch (e) { return ""; } };
    function itadPut(k) {
        try { if (k) localStorage.setItem(ITAD_LS, k); else localStorage.removeItem(ITAD_LS); } catch (e) {}
    }
    async function arrived() {
        for (let i = 0; i < 16; i++) {
            let busy = true;
            try { busy = !!O.MainWindowBrowserManager.m_bLoading; } catch (e) { return false; }
            if (!busy) break;
            await new Promise((r) => setTimeout(r, 500));
        }
        return onStore();
    }
    async function itad(p) {
        if (!(await arrived())) return { ok: false };
        if (typeof p.set === "string") {
            if (p.set && !ITAD_OK.test(p.set)) return { ok: false };
            itadPut(p.set);
        } else if (!itadGet() && typeof p.first === "string" && ITAD_OK.test(p.first)) {
            itadPut(p.first);
        }
        return { ok: true, key: itadGet() };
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

    const seen = new WeakSet();
    function answer(br, raw) {
        let p = null;
        try { p = JSON.parse(raw); } catch (e) { return; }
        if (!p || !p.reqId) return;
        const appid = Number(p.appid);
        const reply = (v) => { try { br.PostMessage("sd-sf-res", JSON.stringify(Object.assign({ reqId: p.reqId }, v))); } catch (e) {} };
        if (p.op === "geo") { const g = geo(); reply(g ? { ok: true, geo: g } : { ok: false }); return; }
        if (p.op === "itad") { itad(p).then(reply, () => reply({ ok: false })); return; }
        if (p.op === "pc") { pc().then(reply, () => reply({ ok: false })); return; }
        if (p.op === "user") { userCard(p).then(reply, () => reply({ ok: false })); return; }
        if (!(appid > 0)) { reply({ ok: false }); return; }
        /* Friends' names and playtime are answered only on the store, like the key. */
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
