/* Feed: the data, read from Steam's own services. */
(function () {
    "use strict";
    if (window.__sdFeedData) return;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const DAY = 86400;
    const CLAN_BASE = 103582791429521408n;
    const PAGE = 300;

    let req = null;
    const mods = {};
    function webpack() {
        if (req) return req;
        try { O.webpackChunksteamui.push([[Symbol()], {}, (r) => { req = r; }]); } catch (e) { req = null; }
        return req;
    }
    function src(id) { try { return req.m[id].toString(); } catch (e) { return ""; } }
    function findMod(key, needles, maxLen) {
        if (mods[key] !== undefined) return mods[key];
        if (!webpack()) return null;
        for (const id in req.m) {
            const s = src(id);
            if (maxLen && s.length > maxLen) continue;
            if (needles.every((n) => s.indexOf(n) >= 0)) { try { return (mods[key] = req(id)); } catch (e) {} }
        }
        return (mods[key] = null);
    }
    function svcOf(mod, method) {
        if (mod) {
            for (const k in mod) { const v = mod[k]; if (v && typeof v === "object" && typeof v[method] === "function") return v; }
        }
        try { const vp = window.sdViteProto; if (vp) return vp.findSvc(method); } catch (e) {}
        return null;
    }
    function classOf(mod, name) {
        if (mod) {
            for (const k in mod) {
                const v = mod[k];
                if (typeof v !== "function" || !v.prototype || typeof v.prototype.getClassName !== "function") continue;
                try { if (new v().getClassName() === name) return v; } catch (e) {}
            }
        }
        try { const vp = window.sdViteProto; if (vp) return vp.findClass(name); } catch (e) {}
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
    let SteamID = null;
    function findSteamIDClass() {
        if (SteamID) return SteamID;
        try {
            const fs = O.g_FriendsUIApp && O.g_FriendsUIApp.FriendStore;
            const cands = [
                fs && fs.self && fs.self.m_steamid,
                fs && fs.self && fs.self.persona && fs.self.persona.m_steamid,
                O.App && O.App.m_CMInterface && O.App.m_CMInterface.steamid,
                O.appActivityStore && O.appActivityStore.m_CMInterface && O.appActivityStore.m_CMInterface.steamid,
            ];
            for (let i = 0; i < cands.length; i++) {
                const c = cands[i] && cands[i].constructor;
                if (typeof c === "function" && c.prototype && typeof c.prototype.ConvertTo64BitString === "function" && typeof c.prototype.GetAccountID === "function") {
                    return (SteamID = c);
                }
            }
        } catch (e) {}
        try {
            const api = O.MILLENNIUM_API;
            if (api && typeof api.findAllModules === "function") {
                const list = api.findAllModules(() => true) || [];
                for (let i = 0; i < list.length; i++) {
                    const m = list[i];
                    if (!m || typeof m !== "object") continue;
                    const keys = Object.getOwnPropertyNames(m);
                    for (let j = 0; j < keys.length; j++) {
                        let v; try { v = m[keys[j]]; } catch (e) { continue; }
                        if (typeof v === "function" && v.prototype && typeof v.prototype.ConvertTo64BitString === "function" && typeof v.prototype.GetAccountID === "function") {
                            return (SteamID = v);
                        }
                    }
                }
            }
        } catch (e) {}
        if (webpack()) {
            for (const id in req.m) {
                const t = src(id);
                if (t.length > 15000 || t.indexOf("ConvertTo64BitString") < 0 || t.indexOf("GetAccountID") < 0) continue;
                let m; try { m = req(id); } catch (e) { continue; }
                for (const k in m) {
                    const v = m[k];
                    if (typeof v === "function" && v.prototype && typeof v.prototype.ConvertTo64BitString === "function") { return (SteamID = v); }
                }
            }
        }
        return null;
    }
    function sid(s) {
        const Ctor = findSteamIDClass();
        if (Ctor) {
            try { return new Ctor(String(s)); } catch (e) {}
        }
        try {
            const raw = String(s == null ? "" : s).trim();
            if (!/^\d+$/.test(raw)) return null;
            let b = BigInt(raw);
            if (b === 0n) return null;
            if (b <= 0xffffffffn) b = 76561197960265728n + b;
            const acc = Number(b & 0xffffffffn);
            const inst = Number((b >> 32n) & 0xfffffn);
            const type = Number((b >> 52n) & 0xfn);
            const univ = Number((b >> 56n) & 0xffn);
            const id64 = b.toString();
            return {
                GetAccountID: () => acc,
                GetAccountInstance: () => inst,
                GetAccountType: () => type,
                GetUniverse: () => univ,
                ConvertTo64BitString: () => id64,
                BIsValid: () => acc > 0,
                BIsIndividualAccount: () => type === 1,
                BIsClanAccount: () => type === 7,
            };
        } catch (e) { return null; }
    }
    const withTimeout = (p, ms) => {
        let tid = 0;
        return Promise.race([
            p,
            new Promise((_, rej) => { tid = setTimeout(() => rej(new Error("timeout")), ms); }),
        ]).finally(() => { if (tid) clearTimeout(tid); });
    };
    const fetchWith = async (fn, ctx, url, opts, ms, requireOk) => {
        const o = Object.assign({}, opts || {});
        const AS = (ctx && ctx.AbortSignal) || (typeof AbortSignal !== "undefined" ? AbortSignal : null);
        if (AS && typeof AS.timeout === "function") o.signal = AS.timeout(ms);
        const r = await withTimeout(fn(url, o), ms);
        if (requireOk !== false && !r.ok) { const err = new Error("HTTP " + r.status); err.status = r.status; throw err; }
        return r;
    };

    const KIND = {
        2: "ach", 13: "shot", 14: "shot", 11: "shot", 12: "shot", 10: "review", 3: "buy", 9: "wish", 30: "first",
        1: "social", 4: "social", 7: "social", 16: "status",
        15: "workshop", 17: "workshop", 18: "workshop", 19: "workshop", 20: "workshop", 21: "workshop", 22: "workshop", 23: "workshop",
        1001: "group", 1002: "group", 1003: "group", 1004: "group", 1005: "group", 1006: "group",
        1007: "curator",
    };

    const store = { posts: new Map(), oldest: Infinity, newest: 0, ach: new Map(), full: false, at: 0 };
    let lang = "english";
    try { lang = new URLSearchParams(O.location.search).get("LANGUAGE") || "english"; } catch (e) {}
    const ELANG = /^(turkish|tr)/i.test(lang) ? 21 : 0;

    function newsSvc() {
        const m = findMod("un", ['"UserNews.GetUserNews#1"']);
        return { svc: svcOf(m, "GetUserNews"), Req: classOf(m, "CUserNews_GetUserNews_Request") };
    }
    async function page(start, end) {
        const { svc, Req } = newsSvc();
        const t = transport();
        if (svc && Req && t) {
            const w = wrap(Req);
            const b = w.Body();
            b.set_filterappid(0); b.set_language(lang); b.set_count(PAGE);
            b.set_starttime(start || 0); b.set_endtime(end || 0); b.set_filterflags(0x7fffffff);
            const r = await withTimeout(svc.GetUserNews(t, w), 15000);
            if (r.GetEResult() !== 1) throw new Error("UserNews " + r.GetEResult());
            return r.Body().toObject();
        }
        const vp = window.sdViteProto;
        if (!vp || !t) throw new Error("UserNews not found");
        const bytes = []
            .concat(vp.encUInt(1, PAGE))
            .concat(start ? vp.encUInt(2, start) : [])
            .concat(end ? vp.encUInt(3, end) : [])
            .concat(vp.encStr(4, lang))
            .concat(vp.encUInt(5, 0x7fffffff))
            .concat(vp.encUInt(6, 0));
        const res = await vp.sendRaw("UserNews.GetUserNews#1", bytes, "CUserNews_GetUserNews_Request", { timeout: 15000 });
        if (!res || res.er !== 1) throw new Error("UserNews " + (res ? res.er : 0));
        const news = [], achievement_display_data = [];
        vp.readFields(res.raw, (fn, v, wt) => {
            if (fn === 1 && wt === 2) {
                const ev = { eventtype: 0, eventtime: 0, steamid_actor: "", steamid_target: "", gameid: "", packageid: 0, shortcutid: 0, achievement_names: [], clan_eventid: "", clan_announcementid: "", publishedfileid: "", appids: [] };
                vp.readFields(v, (efn, eVal, ewt) => {
                    if (efn === 1) ev.eventtype = Number(eVal);
                    else if (efn === 2) ev.eventtime = Number(eVal);
                    else if (efn === 3) ev.steamid_actor = String(eVal);
                    else if (efn === 4) ev.steamid_target = String(eVal);
                    else if (efn === 5) ev.gameid = String(eVal);
                    else if (efn === 6) ev.packageid = Number(eVal);
                    else if (efn === 7) ev.shortcutid = Number(eVal);
                    else if (efn === 8 && ewt === 2) ev.achievement_names.push(vp.decStr(eVal));
                    else if (efn === 9) ev.clan_eventid = String(eVal);
                    else if (efn === 10) ev.clan_announcementid = String(eVal);
                    else if (efn === 11) ev.publishedfileid = String(eVal);
                    else if (efn === 13 && ewt === 0) ev.appids.push(Number(eVal));
                    else if (efn === 13 && ewt === 2) {
                        let k = 0;
                        while (k < eVal.length) {
                            let val = 0n, sh = 0n;
                            while (k < eVal.length) { const bb = eVal[k++]; val |= BigInt(bb & 0x7f) << sh; if (!(bb & 0x80)) break; sh += 7n; }
                            ev.appids.push(Number(val));
                        }
                    }
                });
                news.push(ev);
            } else if (fn === 2 && wt === 2) {
                const ad = { appid: 0, achievements: [] };
                vp.readFields(v, (afn, av, awt) => {
                    if (afn === 1) ad.appid = Number(av);
                    else if (afn === 2 && awt === 2) {
                        const a = { name: "", display_name: "", display_description: "", icon: "", unlocked_pct: 0, hidden: false };
                        vp.readFields(av, (ifn, iv, iwt) => {
                            if (ifn === 1 && iwt === 2) a.name = vp.decStr(iv);
                            else if (ifn === 2 && iwt === 2) a.display_name = vp.decStr(iv);
                            else if (ifn === 3 && iwt === 2) a.display_description = vp.decStr(iv);
                            else if (ifn === 4 && iwt === 2) a.icon = vp.decStr(iv);
                            else if (ifn === 5 && iwt === 5) a.unlocked_pct = Number(iv);
                            else if (ifn === 6) a.hidden = !!Number(iv);
                        });
                        if (a.name) ad.achievements.push(a);
                    }
                });
                if (ad.appid) achievement_display_data.push(ad);
            }
        });
        return { news: news, achievement_display_data: achievement_display_data };
    }
    function keep(o) {
        (o.achievement_display_data || []).forEach((a) => {
            const m = store.ach.get(a.appid) || new Map();
            (a.achievements || []).forEach((x) => m.set(x.name, { name: x.display_name || x.name, desc: x.display_description || "", icon: x.icon || "", pct: x.unlocked_pct, hidden: !!x.hidden }));
            store.ach.set(a.appid, m);
        });
        let n = 0;
        (o.news || []).forEach((e) => {
            if (e && e.eventtime) store.newest = Math.max(store.newest, e.eventtime);
            const kind = KIND[e.eventtype];
            if (!kind) return;
            const actor = e.steamid_actor;
            const fileId = e.publishedfileid || (kind === "workshop" ? (e.steamid_target || "") : "");
            const id = [e.eventtype, actor, e.eventtime, e.gameid || "", fileId, e.clan_announcementid || "", e.packageid || "", kind === "social" ? (e.steamid_target || "") : ""].join(":");
            if (store.posts.has(id)) return;
            store.posts.set(id, {
                id: id, t: e.eventtime, type: e.eventtype, kind: kind,
                actor: (kind === "group" && e.clan_announcementid && clanAccount(actor) <= 0 && annClan.get(e.clan_announcementid)) || actor, target: e.steamid_target || "",
                app: Number(e.gameid) || 0, apps: e.appids || [], pkg: e.packageid || 0,
                file: fileId, ann: e.clan_announcementid || "",
                achs: e.achievement_names || [],
            });
            n++;
        });
        return n;
    }
    function midnight(t) { const d = new Date(t * 1000); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 1000; }
    function dayIndex(t) { return Math.max(0, Math.round((midnight(Date.now() / 1000) - midnight(t)) / DAY)); }

    /* How far back a page reached. Steam mixes in years-old group posts, so friends' posts decide. */
    function reach(news) {
        const times = (list) => list.map((e) => e.eventtime).filter(Boolean).sort((a, b) => a - b);
        const social = times(news.filter((e) => e.eventtype < 1000));
        if (social.length) return social[0];
        const all = times(news);
        return all.length ? all[all.length >> 1] : Infinity;
    }
    let loading = null;
    function loadTo(days) {
        const until = midnight(Date.now() / 1000) - days * DAY;
        if (store.full || store.oldest <= until) return Promise.resolve(true);
        if (loading) return loading.then(() => loadTo(days));
        loading = (async () => {
            let guard = 0;
            while (!store.full && store.oldest > until && guard++ < 20) {
                const o = await page(0, store.oldest === Infinity ? 0 : store.oldest - 1);
                const got = (o.news || []).length;
                keep(o);
                store.oldest = Math.min(store.oldest, reach(o.news || []));
                if (got < PAGE) store.full = true;
                if (!got) break;
            }
            store.at = Date.now();
            return true;
        })().finally(() => { loading = null; });
        return loading;
    }
    async function refresh() {
        if (store.newest === 0) return loadTo(0);
        const start = store.newest + 1;
        let from = start, end = 0, guard = 0, added = 0;
        while (guard++ < 10) {
            const o = await page(from, end);
            const news = o.news || [];
            const got = news.length;
            added += keep(o);
            if (got < PAGE) break;
            const times = news.map((e) => e.eventtime);
            if (times[0] >= times[times.length - 1]) {
                end = Math.min(...times) - 1;
                if (end < start) break;
            } else {
                from = Math.max(...times) + 1;
            }
        }
        store.at = Date.now();
        return added;
    }
    function posts(fromDay, toDay) {
        const out = [];
        store.posts.forEach((p) => { const d = dayIndex(p.t); if (d >= fromDay && d <= toDay) out.push(p); });
        return out.sort((a, b) => b.t - a.t);
    }
    function achInfo(app, name) { const m = store.ach.get(Number(app)); return (m && m.get(name)) || { name: name, icon: "", pct: null }; }
    function achIcon(app, icon) { return icon ? "https://shared.fastly.steamstatic.com/community_assets/images/apps/" + app + "/" + icon : ""; }

    function friendStore() { try { return O.g_FriendsUIApp.FriendStore; } catch (e) { return null; } }
    function person(steamid) {
        const fs = friendStore();
        let p = null;
        try { p = fs.GetPlayer(sid(steamid).GetAccountID()); } catch (e) { p = null; }
        const per = p && p.persona;
        const nick = (p && (p.nickname || (per && per.m_strNickname))) || "";
        return {
            name: (per && per.m_strPlayerName) || "", nick: nick,
            avatar: (per && (per.avatar_url_medium || per.avatar_url)) || "",
            ingame: !!(per && per.m_gameid && per.m_gameid !== "0"), game: (per && per.m_strGameExtraInfo) || "",
            fav: isFav(p && (p.accountid || p.m_unAccountID)),
        };
    }
    function personLoad(steamid) {
        let acc = 0;
        try { acc = sid(steamid).GetAccountID(); } catch (e) { acc = 0; }
        if (!acc) return Promise.resolve(person(steamid));
        const cur = person(steamid);
        if (cur.name) return Promise.resolve(cur);
        return once("pl:" + acc, async () => {
            const fs = friendStore();
            if (!fs) return person(steamid);
            let p = null;
            try { p = fs.GetPlayer(acc); } catch (e) { p = null; }
            try { if (p && typeof fs.QueueFriendPersonaStateLoad === "function") fs.QueueFriendPersonaStateLoad(p); } catch (e) {}
            const t0 = Date.now();
            while (Date.now() - t0 < 4000) {
                const now = person(steamid);
                if (now.name) return now;
                await new Promise((r) => setTimeout(r, 120));
            }
            return person(steamid);
        });
    }
    function isFav(acc) {
        if (!acc) return false;
        try {
            const f = friendStore().m_FavoritesStore;
            /* Each entry holds a friend, a group or a chat */
            return Array.from((f && f.favorites) || []).some((x) => x && x.friend && x.friend.accountid === acc);
        } catch (e) { return false; }
    }
    function favorites() {
        try {
            return Array.from(friendStore().m_FavoritesStore.favorites || []).map((x) => x && x.friend && x.friend.persona && x.friend.persona.m_steamid.ConvertTo64BitString()).filter(Boolean).map(String);
        } catch (e) { return []; }
    }
    /* Software (6) and tools (13) of the store are not games */
    async function playing() {
        const fs = friendStore();
        let on = [];
        try { on = Array.from(fs.online_friends || []); } catch (e) { on = []; }
        const list = on.filter((f) => f.persona && f.persona.m_gameid && f.persona.m_gameid !== "0").map((f) => {
            const per = f.persona;
            let name = "";
            try { name = per.GetCurrentGameName() || ""; } catch (e) { name = per.m_strGameExtraInfo || ""; }
            return { id: String(per.m_steamid.ConvertTo64BitString()), app: per.m_unGamePlayedAppID || 0, game: name };
        });
        await games(list.map((x) => x.app));
        return list.filter((x) => { const it = items.get(Number(x.app)); return !(it && (it.type === 6 || it.type === 13)); });
    }
    let curators = null, curatorsAt = 0;
    async function userdata() {
        if (curators && Date.now() - curatorsAt < 6 * 3600e3) return curators;
        try {
            const r = await fetchWith(fetch, window, "https://store.steampowered.com/dynamicstore/userdata/?t=" + Date.now(), { credentials: "include" }, 15000);
            const j = await r.json();
            curators = { list: j.rgCurators || {}, curations: j.rgCurations || {}, wish: new Set(j.rgWishlist || []), owned: new Set(j.rgOwnedApps || []), followed: new Set(j.rgFollowedApps || []) };
            curatorsAt = Date.now();
        } catch (e) { curators = curators || { list: {}, curations: {}, wish: new Set(), owned: new Set(), followed: new Set() }; }
        return curators;
    }
    function clanAccount(steamid) { try { const b = BigInt(steamid); return b > CLAN_BASE && b < CLAN_BASE + (1n << 32n) ? Number(b - CLAN_BASE) : 0; } catch (e) { return 0; } }
    function clan(steamid) {
        const acc = clanAccount(steamid);
        const c = curators && curators.list[acc];
        if (c) return { name: c.name, avatar: c.avatar ? "https://avatars.fastly.steamstatic.com/" + c.avatar + "_medium.jpg" : "", curator: true };
        try {
            const s = O.g_ClanStore;
            const info = s && acc ? s.GetClanInfoByClanAccountID(acc) : null;
            if (info) return { name: info.group_name || "", avatar: info.avatar_medium_url || info.avatar_full_url || "", curator: !!info.is_curator, app: info.appid || 0, members: info.member_count || 0 };
        } catch (e) {}
        return { name: "", avatar: "", curator: false, app: 0, members: 0 };
    }
    function clanLoad(steamid) {
        const acc = clanAccount(steamid);
        return once("cl:" + acc, async () => {
            const s = O.g_ClanStore;
            if (s && acc && !(s.HasLoadedClanAccountID && s.HasLoadedClanAccountID(acc))) {
                try { await withTimeout(s.LoadClanInfoForClanAccountID(acc), 12000); } catch (e) {}
            }
            return clan(steamid);
        });
    }
    function curation(steamid, app) {
        const c = curators && curators.curations[clanAccount(steamid)];
        return c && c[app] !== undefined ? c[app] : null;
    }
    function allSources() {
        const byAcc = new Map();
        const add = (acc, info) => {
            acc = Number(acc || 0);
            if (!acc) return;
            const id = String(CLAN_BASE + BigInt(acc));
            const cur = byAcc.get(acc);
            if (!cur) {
                byAcc.set(acc, { acc, id, name: info.name || "", avatar: info.avatar || "", isCurator: !!info.isCurator, isGroup: !!info.isGroup });
            } else {
                if (!cur.name && info.name) cur.name = info.name;
                if (!cur.avatar && info.avatar) cur.avatar = info.avatar;
                if (info.isCurator) cur.isCurator = true;
                if (info.isGroup) cur.isGroup = true;
            }
        };
        if (curators && curators.list) {
            Object.keys(curators.list).forEach((k) => {
                const c = curators.list[k];
                if (!c) return;
                const acc = Number(c.clanid || k || 0);
                add(acc, {
                    name: c.name || "",
                    avatar: c.avatar ? "https://avatars.fastly.steamstatic.com/" + c.avatar + "_medium.jpg" : "",
                    isCurator: true,
                });
            });
        }
        try {
            const mc = O.g_FriendsUIApp && O.g_FriendsUIApp.FriendStore && O.g_FriendsUIApp.FriendStore.m_ClanStore && O.g_FriendsUIApp.FriendStore.m_ClanStore.m_mapClans;
            if (mc) {
                mc.forEach((v, k) => {
                    if (!v) return;
                    if (typeof v.BIsOGG === "function" && v.BIsOGG()) return;
                    if (v.m_unOGGAppID) return;
                    if (typeof v.BIsMember === "function" && !v.BIsMember()) return;
                    const acc = Number(k || v.clanid || 0);
                    let info = null;
                    try { info = O.g_ClanStore && O.g_ClanStore.GetClanInfoByClanAccountID ? O.g_ClanStore.GetClanInfoByClanAccountID(acc) : null; } catch (e) { info = null; }
                    const nm = (info && info.group_name) || v.m_strClanName || v.name || "";
                    const av = (info && (info.avatar_medium_url || info.avatar_full_url)) || (v.m_strAvatarHash && !/^0+$/.test(v.m_strAvatarHash) ? "https://avatars.fastly.steamstatic.com/" + v.m_strAvatarHash + "_medium.jpg" : "");
                    add(acc, { name: nm, avatar: av, isGroup: true });
                });
            }
        } catch (e) {}
        return Array.from(byAcc.values());
    }
    function setCuratorLocal(acc, info) {
        if (!curators || !curators.list) return;
        acc = String(acc);
        if (info) curators.list[acc] = info;
        else delete curators.list[acc];
    }
    async function clanRecentEvents(steamid) {
        const acc = clanAccount(steamid);
        if (!acc) return [];
        if (!legacyQ.has(acc)) {
            legacyQ.set(acc, (async () => {
                try {
                    const f = O.fetch ? O.fetch.bind(O) : fetch;
                    const r = await fetchWith(f, O.fetch ? O : window, "https://store.steampowered.com/events/ajaxgetadjacentpartnerevents/?clan_accountid=" + acc + "&count_before=0&count_after=20", { credentials: "include" }, 15000);
                    const j = await r.json();
                    return (j && j.success === 1 && Array.isArray(j.events)) ? j.events : [];
                } catch (e) { legacyQ.delete(acc); return []; }
            })());
        }
        const evs = await legacyQ.get(acc);
        return (evs || []).filter((e) => e && e.announcement_body).map((e) => {
            const b = e.announcement_body, body = String(b.body || "");
            const apps = [];
            body.replace(/store\.steampowered\.com\/app\/(\d+)/gi, (m, id) => { if (apps.indexOf(Number(id)) < 0) apps.push(Number(id)); return m; });
            let img = "";
            try {
                const js = typeof e.jsondata === "string" ? JSON.parse(e.jsondata) : e.jsondata;
                const cap = js && js.localized_capsule_image && (js.localized_capsule_image[0] || js.localized_capsule_image.find(Boolean));
                if (cap) img = "https://clan.fastly.steamstatic.com/images/" + acc + "/" + cap;
            } catch (err) {}
            return {
                gid: String(e.gid || ""), ann: String(b.gid || ""), actor: String(steamid),
                title: b.headline || e.event_name || "", body: body, apps: apps, secs: bbSections(body),
                t: Number(b.posttime || e.rtime32_start_time || 0), img: img,
            };
        }).sort((a, b) => b.t - a.t).slice(0, 15);
    }

    const cache = new Map();
    function once(key, fn) {
        if (cache.has(key)) return cache.get(key);
        const p = Promise.resolve().then(fn).then((v) => {
            if (v == null && cache.get(key) === p) cache.delete(key);
            return v;
        }, () => {
            if (cache.get(key) === p) cache.delete(key);
            return null;
        });
        cache.set(key, p);
        return p;
    }
    function status(p) {
        return once("st:" + p.id, async () => {
            const m = findMod("ps", ['"Player.GetPostedStatus#1"']);
            const svc = svcOf(m, "GetPostedStatus"), Req = classOf(m, "CPlayer_GetPostedStatus_Request");
            if (!svc || !Req) return null;
            const w = wrap(Req);
            w.Body().set_steamid(p.actor); w.Body().set_postid(p.target);
            const r = await withTimeout(svc.GetPostedStatus(transport(), w), 12000);
            if (r.GetEResult() !== 1) return null;
            const o = r.Body().toObject();
            return { text: o.status_text || "", app: o.appid || 0 };
        });
    }
    function review(p) {
        return once("rv:" + p.id, async () => {
            const s = O.appReviewStore;
            if (!s || typeof s.FetchRecommendationDetails !== "function") return null;
            const r = await withTimeout(s.FetchRecommendationDetails(p.actor, p.app), 12000);
            if (!r) return null;
            return { text: r.review || "", up: !!r.voted_up, minutes: r.playtime_forever || 0, votes: r.votes_up || 0, comments: r.comment_count || 0, id: r.recommendationid };
        });
    }
    const annQ = new Map();
    const annClan = new Map();
    let annT = 0;
    function announcement(p) {
        if (!p.ann) return Promise.resolve(null);
        const key = "an:" + p.ann;
        if (cache.has(key)) return cache.get(key);
        const pr = new Promise((res) => { annQ.set(p.ann, res); });
        cache.set(key, pr);
        clearTimeout(annT);
        annT = setTimeout(flushAnn, 30);
        return pr;
    }
    function annOf(ev) {
        let body = "", clanId = "", sub = "", img = "";
        try { body = ev.GetDescriptionWithFallback ? ev.GetDescriptionWithFallback(ELANG) : ""; } catch (e) { body = ""; }
        try { sub = ev.GetSubTitleWithLanguageFallback ? ev.GetSubTitleWithLanguageFallback(ELANG) : ""; } catch (e) { sub = ""; }
        try { img = ev.GetImageURL ? (ev.GetImageURL("capsule", ELANG) || ev.GetImageURL("capsule", 0) || ev.GetImageURL("background", ELANG) || ev.GetImageURL("background", 0) || "") : ""; } catch (e) { img = ""; }
        try { clanId = ev.clanSteamID ? ev.clanSteamID.ConvertTo64BitString() : ""; } catch (e) { clanId = ""; }
        return {
            title: ev.GetNameWithFallback ? ev.GetNameWithFallback(ELANG) : "", sub: sub, body: body, img: img, app: ev.appid || 0, gid: ev.GID,
            posted: ev.GetPostTimeAndDateUnixSeconds ? ev.GetPostTimeAndDateUnixSeconds() : 0,
            start: ev.GetStartTimeAndDateUnixSeconds ? ev.GetStartTimeAndDateUnixSeconds() : 0,
            type: ev.type, clan: clanId, event: ev,
        };
    }
    function eventBody(gid) {
        const g = String(gid || "");
        if (!g) return Promise.resolve(null);
        return once("evb:" + g, async () => {
            const s = O.g_PartnerEventStore || O.partnerEventStore;
            if (!s || typeof s.LoadBatchPartnerEventsByEventGIDsOrAnnouncementGIDs !== "function") return null;
            try {
                let list = await withTimeout(s.LoadBatchPartnerEventsByEventGIDsOrAnnouncementGIDs([g], undefined), 10000);
                let ev = Array.isArray(list) ? list.find((x) => x) : null;
                if (!ev) {
                    list = await withTimeout(s.LoadBatchPartnerEventsByEventGIDsOrAnnouncementGIDs(undefined, [g]), 10000);
                    ev = Array.isArray(list) ? list.find((x) => x) : null;
                }
                return ev ? annOf(ev) : null;
            } catch (e) { return null; }
        });
    }
    async function flushAnn() {
        const batch = Array.from(annQ.entries()).slice(0, 30);
        batch.forEach(([k]) => annQ.delete(k));
        if (annQ.size) annT = setTimeout(flushAnn, 30);
        const s = O.g_PartnerEventStore || O.partnerEventStore;
        try {
            const list = await withTimeout(s.LoadBatchPartnerEventsByEventGIDsOrAnnouncementGIDs(undefined, batch.map((b) => b[0])), 15000);
            (Array.isArray(list) ? list : []).forEach((ev) => {
                const r = ev && batch.find((b) => b[0] === String(ev.AnnouncementGID));
                if (r) {
                    const a = annOf(ev);
                    if (a && a.clan) {
                        annClan.set(r[0], a.clan);
                        store.posts.forEach((p) => {
                            if (p.kind === "group" && p.ann === r[0] && clanAccount(p.actor) <= 0) p.actor = a.clan;
                        });
                    }
                    r[1](a);
                }
            });
        } catch (e) {}
        batch.forEach((b) => b[1](null));
    }
    function bbClean(x) {
        return String(x || "").replace(/\[url=[^\]]*\]/gi, "").replace(/\[\/?[a-z0-9*]+(?:=[^\]]*)?\]/gi, "")
            .replace(/https?:\/\/\S+/g, "").replace(/[:\u02d0][a-z0-9_]{2,}[:\u02d0]/gi, " ").replace(/\s+/g, " ").trim();
    }
    function bbSections(body) {
        const secs = [];
        let cur = { head: "", items: [] };
        const push = () => { if (cur.items.length) secs.push(cur); };
        const re = /\[h[1-6]\]([\s\S]*?)\[\/h[1-6]\]|\[\*\]([\s\S]*?)(?=\[\*\]|\[\/list\]|\[\/olist\]|\[h[1-6]\]|$)/gi;
        let m;
        while ((m = re.exec(body))) {
            if (m[1] != null) { push(); cur = { head: bbClean(m[1]), items: [] }; continue; }
            const am = /store\.steampowered\.com\/app\/(\d+)/i.exec(m[2]);
            const nm = bbClean(m[2]);
            if (nm || am) cur.items.push({ name: nm, app: am ? Number(am[1]) : 0 });
        }
        push();
        return secs;
    }
    const legacyQ = new Map();
    function legacyAnn(steamid, ann) {
        const acc = clanAccount(steamid);
        if (!acc || !ann) return Promise.resolve(null);
        if (!legacyQ.has(acc)) {
            legacyQ.set(acc, (async () => {
                try {
                    const f = O.fetch ? O.fetch.bind(O) : fetch;
                    const r = await fetchWith(f, O.fetch ? O : window, "https://store.steampowered.com/events/ajaxgetadjacentpartnerevents/?clan_accountid=" + acc + "&count_before=0&count_after=30", { credentials: "include" }, 15000);
                    const j = await r.json();
                    return (j && j.success === 1 && Array.isArray(j.events)) ? j.events : [];
                } catch (e) { legacyQ.delete(acc); return []; }
            })());
        }
        return legacyQ.get(acc).then((evs) => {
            const e = evs.find((x) => x && x.announcement_body && String(x.announcement_body.gid) === String(ann));
            if (!e) return null;
            const b = e.announcement_body, body = String(b.body || "");
            const apps = [];
            body.replace(/store\.steampowered\.com\/app\/(\d+)/gi, (m, id) => { if (apps.indexOf(Number(id)) < 0) apps.push(Number(id)); return m; });
            return { title: b.headline || e.event_name || "", body: body, apps: apps, secs: bbSections(body), posted: Number(b.posttime) || 0 };
        });
    }
    const shotQ = new Map();
    const shotData = new Map();
    let shotT = 0;
    function shot(fileid) {
        const fid = String(fileid || "");
        if (!fid) return Promise.resolve(null);
        if (cache.has("pf:" + fid)) return cache.get("pf:" + fid);
        const p = new Promise((res) => { shotQ.set(fid, res); });
        cache.set("pf:" + fid, p);
        clearTimeout(shotT);
        shotT = setTimeout(flushShots, 30);
        return p;
    }
    /* Which pictures you liked, and the like itself. Sent only from a click on the button in the picture window */
    const liked = new Map();
    async function votes(ids) {
        const vp = window.sdViteProto, ask = ids.filter((i) => !liked.has(i));
        if (vp && ask.length) try {
            const r = await vp.sendRaw("PublishedFile.GetUserVoteSummary#1", [].concat(...ask.map((i) => vp.encFixed64(1, i))), "CPublishedFile_GetUserVoteSummary_Request", { timeout: 15000 });
            if (r.er === 1) vp.readFields(r.raw, (fn, v, wt) => {
                if (fn !== 1 || wt !== 2) return;
                let id = "", up = false;
                vp.readFields(v, (f2, v2) => { if (f2 === 1) id = String(v2); else if (f2 === 2) up = !!Number(v2); });
                if (id) liked.set(id, up);
            });
        } catch (e) {}
        return new Set(ids.filter((i) => liked.get(i)));
    }
    async function voteUp(id) {
        const vp = window.sdViteProto;
        try {
            const r = await vp.sendRaw("PublishedFile.Vote#1", vp.encUInt(1, BigInt(id)).concat(vp.encBool(2, true)), "CPublishedFile_Vote_Request", { timeout: 15000 });
            if (r.er === 1) liked.set(id, true);
            return r.er === 1;
        } catch (e) { return false; }
    }
    function shotSync(fileid) { return shotData.get(String(fileid || "")) || null; }
    async function flushShots() {
        const batch = Array.from(shotQ.entries()).slice(0, 50);
        batch.forEach(([k]) => shotQ.delete(k));
        if (shotQ.size) shotT = setTimeout(flushShots, 30);
        const done = (k, v) => { if (v) shotData.set(k, v); const r = batch.find((b) => b[0] === k); if (r) r[1](v); };
        try {
            const m = findMod("pf", ['"PublishedFile.GetDetails#1"']);
            const svc = svcOf(m, "GetDetails"), Req = classOf(m, "CPublishedFile_GetDetails_Request");
            let list = [];
            if (svc && Req) {
                const w = wrap(Req);
                w.Body().set_publishedfileids(batch.map((b) => b[0]));
                try { w.Body().set_includevotes(true); } catch (e) {}
                try { w.Body().set_short_description(true); } catch (e) {}
                try { w.Body().set_strip_description_bbcode(true); } catch (e) {}
                const r = await withTimeout(svc.GetDetails(transport(), w), 15000);
                list = r.Body().toObject().publishedfiledetails || [];
            } else if (window.sdViteProto) {
                const vp = window.sdViteProto;
                let bytes = [];
                batch.forEach((b) => { bytes = bytes.concat(vp.encFixed64(1, b[0])); });
                bytes = bytes.concat(vp.encBool(6, true), vp.encBool(8, true), vp.encBool(15, true));
                const res = await vp.sendRaw("PublishedFile.GetDetails#1", bytes, "CPublishedFile_GetDetails_Request", { timeout: 15000 });
                if (res && res.er === 1) {
                    vp.readFields(res.raw, (fn, v, wt) => {
                        if (fn === 1 && wt === 2) list.push(vp.parsePublishedFile(v));
                    });
                }
            }
            list.forEach((f) => {
                const url = (f.file_type === 5 && f.file_url) || f.preview_url || f.file_url || "";
                const blocked = f.result !== 1 || f.visibility === 2 || f.visibility === 3 || (f.file_type === 5 && !url);
                done(String(f.publishedfileid), blocked ? { denied: true } : {
                    url: url, w: f.image_width || 0, h: f.image_height || 0,
                    spoiler: !!f.spoiler_tag, app: f.consumer_appid || 0, appName: f.app_name || "",
                    title: f.title || "", desc: f.short_description || f.file_description || "",
                    fileType: typeof f.file_type === "number" ? f.file_type : -1,
                    creator: f.creator ? String(f.creator) : "",
                    video: f.file_type === 4 || f.file_type === 14,
                    up: (f.vote_data && f.vote_data.votes_up) || 0, cm: f.num_comments_public || 0,
                    fav: f.favorited || 0, subs: f.subscriptions || 0, views: f.views || 0,
                });
            });
        } catch (e) {}
        batch.forEach((b) => b[1](null));
    }
    const THREAD = { status: 15, review: 8 };
    function threadStore() {
        const m = findMod("th", ["FindOrLoadThreadByPublishedFileID"]);
        if (m) {
            for (const k in m) { const v = m[k]; try { if (v && v.ThreadStore && typeof v.ThreadStore.FindOrLoadThread === "function") return v.ThreadStore; } catch (e) {} }
        }
        try { const vp = window.sdViteProto; if (vp) return vp.findCommentStore(); } catch (e) {}
        return null;
    }
    const cmOf = (c) => ({ author: String(c.steamid || c.author || c.authorSteamID || ""), text: c.text || c.content || "", t: c.timestamp || 0 });
    const threadObj = new Map();
    function thread(p, ownerId) {
        const pfOwner = ownerId || ((p.kind === "workshop" || p.kind === "shot") && p.file && shotData.get(String(p.file)) && shotData.get(String(p.file)).creator) || p.actor;
        const key = "th:" + p.id + ((p.kind === "workshop" || p.kind === "shot") && pfOwner && pfOwner !== p.actor ? ":" + pfOwner : "");
        return once(key, async () => {
            const ts = threadStore();
            if (!ts) return null;
            let th = null;
            if ((p.kind === "shot" || p.kind === "workshop") && p.file) th = ts.FindOrLoadThreadByPublishedFileID(sid(pfOwner), p.file);
            else if (THREAD[p.kind]) th = ts.FindOrLoadThread(THREAD[p.kind], sid(p.actor), p.kind === "status" ? p.target : String(p.app), undefined);
            if (!th) return null;
            threadObj.set(p.id, th);
            const t0 = Date.now();
            while (Date.now() - t0 < 8000 && !(th && th.m_threadInfo)) await new Promise((r) => setTimeout(r, 250));
            const i = th && th.m_threadInfo;
            if (!i) return null;
            const comments = (Array.isArray(th.m_rgComments) ? th.m_rgComments : []).slice(-3).map(cmOf);
            return { up: i.upvotes || 0, count: i.total_count || 0, mine: !!i.user_upvoted, canPost: !!i.can_post, comments: comments };
        });
    }
    async function moreComments(p, max, ownerId) {
        if (!(await thread(p, ownerId))) return null;
        const th = threadObj.get(p.id);
        if (!th) return null;
        const total = (th.m_threadInfo && th.m_threadInfo.total_count) || 0;
        const want = Math.min(max, total);
        let guard = 0;
        while (guard++ < 40 && th.m_bUpdating) await new Promise((r) => setTimeout(r, 100));
        if ((th.m_rgComments || []).length < want) {
            try { await withTimeout(th.FetchPastComments(want - th.m_rgComments.length), 10000); } catch (e) {}
        }
        return { count: total, comments: (th.m_rgComments || []).slice(-max).map(cmOf) };
    }

    const CS = () => window.sdCache || { ready: Promise.resolve(), getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, removeItem: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };
    const PKEY = "sd-feed-items-v3";
    try { localStorage.removeItem("sd-feed-items-v1"); localStorage.removeItem("sd-feed-items-v2"); } catch (e) {}
    const items = new Map();
    let itemsAt = 0;
    CS().ready.then(() => { try { const j = JSON.parse(CS().getItem(PKEY) || "null"); if (j && Date.now() - j.at < DAY * 1000) { if (!itemsAt) itemsAt = j.at; Object.keys(j.v).forEach((k) => { const x = j.v[k]; if (x && x.soon && x.dateText === undefined) return; if (!items.has(Number(k))) items.set(Number(k), x); }); } } catch (e) {} });
    let itemsSaveT = 0;
    function saveItems() {
        clearTimeout(itemsSaveT);
        itemsSaveT = setTimeout(() => {
            const now = Date.now();
            if (!itemsAt || now - itemsAt >= DAY * 1000) itemsAt = now;
            const entries = Array.from(items.entries()).filter(([, x]) => !!x);
            const slice = entries.length > 3000 ? entries.slice(-3000) : entries;
            const v = {};
            slice.forEach(([k, x]) => { v[k] = x; });
            CS().setItem(PKEY, JSON.stringify({ at: itemsAt, v: v }));
        }, 1500);
    }
    function country() { try { return (/[?&]COUNTRY=([A-Z]{2})/i.exec(O.location.search) || [])[1] || "US"; } catch (e) { return "US"; } }
    async function games(appids) {
        await CS().ready;
        const want = Array.from(new Set(appids.map(Number).filter((a) => a > 0 && !items.has(a))));
        for (let i = 0; i < want.length; i += 100) {
            const ids = want.slice(i, i + 100);
            const input = { ids: ids.map((a) => ({ appid: a })), context: { language: lang, country_code: country() }, data_request: { include_assets: true, include_release: true } };
            try {
                const r = await fetchWith(fetch, window, "https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=" + encodeURIComponent(JSON.stringify(input)), { credentials: "omit" }, 15000);
                const j = await r.json();
                ((j.response && j.response.store_items) || []).forEach((x) => {
                    if (x.success !== undefined && x.success !== 1) { if (x.id) items.set(Number(x.id), { hidden: true, name: "" }); return; }
                    const b = x.best_purchase_option || null;
                    const a = x.assets || {};
                    const fmt = a.asset_url_format || "";
                    const asset = (f) => (f && fmt ? "https://shared.fastly.steamstatic.com/store_item_assets/" + fmt.replace("${FILENAME}", f) : "");
                    items.set(x.appid, {
                        name: x.name || "", type: x.type || 0,
                        price: b ? (b.formatted_final_price || "") : "", was: b && b.discount_pct ? (b.formatted_original_price || "") : "",
                        cut: b ? (b.discount_pct || 0) : 0, free: !!(x.is_free || (b && b.final_price_in_cents === "0")),
                        soon: !!(x.release && x.release.is_coming_soon), date: (x.release && x.release.steam_release_date) || 0,
                        dateText: (x.release && x.release.coming_soon_display) || "", nobuy: !b && !x.is_free, delisted: !b && !x.is_free && x.unlisted === true,
                        header: asset(a.header), capsule: asset(a.small_capsule), hero: asset(a.library_hero),
                    });
                });
                ids.forEach((a) => { if (!items.has(a)) items.set(a, null); });
            } catch (e) {}
        }
        saveItems();
        const out = {};
        appids.forEach((a) => { out[a] = items.get(Number(a)) || null; });
        return out;
    }
    /* A game's wide pictures, best first. */
    async function wideArt(appid) {
        const a = Number(appid);
        await CS().ready;
        const old = items.get(a);
        if (old && old.hero === undefined) items.delete(a);
        const it = (await games([a]))[a] || old;
        if (old && !items.get(a)) items.set(a, old);
        return [it && it.hero, it && it.header].filter(Boolean);
    }
    const KKEY = "sd-feed-pkgs-v1";
    const packs = new Map();
    let packsAt = 0;
    CS().ready.then(() => { try { const j = JSON.parse(CS().getItem(KKEY) || "null"); if (j && Date.now() - j.at < DAY * 1000) { if (!packsAt) packsAt = j.at; Object.keys(j.v).forEach((k) => { if (!packs.has(Number(k))) packs.set(Number(k), j.v[k]); }); } } catch (e) {} });
    let packsSaveT = 0;
    function savePacks() {
        clearTimeout(packsSaveT);
        packsSaveT = setTimeout(() => {
            const now = Date.now();
            if (!packsAt || now - packsAt >= DAY * 1000) packsAt = now;
            const entries = Array.from(packs.entries()).filter(([, x]) => !!x);
            const slice = entries.length > 1000 ? entries.slice(-1000) : entries;
            const v = {};
            slice.forEach(([k, x]) => { v[k] = x; });
            CS().setItem(KKEY, JSON.stringify({ at: packsAt, v: v }));
        }, 1500);
    }
    async function packages(ids) {
        await CS().ready;
        const want = Array.from(new Set(ids.map(Number).filter((a) => a > 0 && !packs.has(a))));
        for (let i = 0; i < want.length; i += 100) {
            const part_ = want.slice(i, i + 100);
            const input = { ids: part_.map((a) => ({ packageid: a })), context: { language: lang, country_code: country() }, data_request: { include_assets: true, include_included_items: true } };
            try {
                const r = await fetchWith(fetch, window, "https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=" + encodeURIComponent(JSON.stringify(input)), { credentials: "omit" }, 15000);
                const j = await r.json();
                ((j.response && j.response.store_items) || []).forEach((x) => {
                    const id = Number(x.packageid || x.id || 0);
                    if (!id) return;
                    if (x.success !== undefined && x.success !== 1) { packs.set(id, { hidden: true, name: "" }); return; }
                    const b = x.best_purchase_option || null;
                    const a = x.assets || {};
                    const fmt = a.asset_url_format || "";
                    const asset = (f) => (f && fmt ? "https://shared.fastly.steamstatic.com/store_item_assets/" + fmt.replace("${FILENAME}", f) : "");
                    packs.set(id, {
                        name: x.name || "", apps: (x.included_appids || []).map(Number),
                        price: b ? (b.formatted_final_price || "") : "", was: b && b.discount_pct ? (b.formatted_original_price || "") : "",
                        cut: b ? (b.discount_pct || 0) : 0, header: asset(a.header) || asset(a.small_capsule),
                    });
                });
                part_.forEach((a) => { if (!packs.has(a)) packs.set(a, { hidden: true, name: "" }); });
            } catch (e) {}
        }
        savePacks();
    }
    function pack(id) { return packs.get(Number(id)) || null; }
    const bundlesMap = new Map();
    async function bundles(ids) {
        const want = Array.from(new Set((ids || []).map(Number).filter((a) => a > 0 && !bundlesMap.has(a))));
        for (let i = 0; i < want.length; i += 50) {
            const part_ = want.slice(i, i + 50);
            const input = { ids: part_.map((a) => ({ bundleid: a })), context: { language: lang, country_code: country() }, data_request: { include_assets: true, include_included_items: true } };
            try {
                const r = await fetchWith(fetch, window, "https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=" + encodeURIComponent(JSON.stringify(input)), { credentials: "omit" }, 12000);
                const j = await r.json();
                ((j.response && j.response.store_items) || []).forEach((x) => {
                    const id = Number(x.id || (x.best_purchase_option && x.best_purchase_option.bundleid) || 0);
                    if (!id) return;
                    if (x.success !== undefined && x.success !== 1) { bundlesMap.set(id, { hidden: true, name: "" }); return; }
                    const b = x.best_purchase_option || null;
                    const a = x.assets || {};
                    const fmt = a.asset_url_format || "";
                    const asset = (f) => (f && fmt ? "https://shared.fastly.steamstatic.com/store_item_assets/" + fmt.replace("${FILENAME}", f) : "");
                    const cut = b ? (b.combined_discount_pct || b.discount_pct || 0) : 0;
                    const was = b && cut ? (b.formatted_price_before_bundle_discount || b.formatted_original_price || "") : "";
                    bundlesMap.set(id, {
                        id: id, name: x.name || "", apps: (x.included_appids || []).map(Number),
                        price: b ? (b.formatted_final_price || "") : "", was: was, cut: cut,
                        header: asset(a.header) || asset(a.main_capsule) || asset(a.package_header) || asset(a.small_capsule),
                    });
                });
                part_.forEach((a) => { if (!bundlesMap.has(a)) bundlesMap.set(a, { hidden: true, name: "" }); });
            } catch (e) {}
        }
    }
    function bundle(id) { return bundlesMap.get(Number(id)) || null; }
    function game(appid) {
        const a = Number(appid);
        let ov = null;
        try { ov = O.appStore.GetAppOverviewByAppID(a); } catch (e) { ov = null; }
        const it = items.get(a) || null;
        const ud = curators;
        return {
            appid: a, name: (ov && ov.display_name) || (it && it.name) || "",
            owned: !!ov || !!(ud && ud.owned.has(a)), installed: !!(ov && ov.installed),
            wish: !!(ud && ud.wish.has(a)), followed: !!(ud && ud.followed.has(a)),
            header: (it && it.header) || "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/" + a + "/header.jpg",
            price: it ? it.price : "", was: it ? it.was : "", cut: it ? it.cut : 0, free: it ? it.free : false,
            soon: it ? !!it.soon : false, date: it ? it.date || 0 : 0, nobuy: it ? !!it.nobuy : false, delisted: it ? !!it.delisted : false,
            dateText: it ? (it.dateText || "") : "",
            hidden: it ? !!it.hidden : false,
        };
    }

    const tagMap = new Map();
    async function resolveTags(ids) {
        const miss = Array.from(new Set(ids.map(Number).filter((x) => x > 0 && !tagMap.has(x))));
        if (miss.length) {
            try {
                const qs = "language=" + encodeURIComponent(lang) + "&" + miss.map((id, i) => "tagids[" + i + "]=" + id).join("&");
                const r = await fetchWith(fetch, window, "https://api.steampowered.com/IStoreService/GetLocalizedNameForTags/v1/?" + qs, { credentials: "omit" }, 8000);
                const j = await r.json();
                ((j.response && j.response.tags) || []).forEach((t) => {
                    if (t && t.tagid) tagMap.set(Number(t.tagid), t.name || t.english_name || "");
                });
            } catch (e) {}
        }
        return ids.map((id) => tagMap.get(Number(id)) || "").filter(Boolean);
    }
    function parseDetail(x, tags) {
        const b = x.best_purchase_option || null;
        const as = x.assets || {};
        const fmt = as.asset_url_format || "";
        const asset = (f) => (f && fmt ? "https://shared.fastly.steamstatic.com/store_item_assets/" + fmt.replace("${FILENAME}", f) : "");
        const bi = x.basic_info || {};
        const rv = (x.reviews && (x.reviews.summary_filtered || x.reviews.summary_language_specific)) || null;
        const ss = x.screenshots || {};
        const rawShots = (ss.all_ages_screenshots && ss.all_ages_screenshots.length ? ss.all_ages_screenshots : ss.mature_content_screenshots) || [];
        const shots = rawShots.slice(0, 4).map((s) => {
            const fn = s && s.filename ? String(s.filename) : "";
            return fn ? "https://shared.fastly.steamstatic.com/store_item_assets/" + fn.replace(/\.jpg(\?|$)/i, ".600x338.jpg$1") : "";
        }).filter(Boolean);
        return {
            appid: Number(x.appid), name: x.name || "", header: asset(as.header),
            desc: bi.short_description || "",
            devs: (bi.developers || []).map((d) => d && d.name).filter(Boolean),
            soon: !!(x.release && x.release.is_coming_soon),
            date: (x.release && x.release.steam_release_date) || 0,
            dateText: (x.release && x.release.coming_soon_display) || "",
            price: b ? (b.formatted_final_price || "") : "",
            was: b && b.discount_pct ? (b.formatted_original_price || "") : "",
            cut: b ? (b.discount_pct || 0) : 0,
            free: !!(x.is_free || (b && b.final_price_in_cents === "0")),
            nobuy: !b && !x.is_free, delisted: !b && !x.is_free && x.unlisted === true,
            review: rv && rv.review_count ? { label: rv.review_score_label || "", pct: rv.percent_positive || 0, count: rv.review_count || 0, score: rv.review_score || 0 } : null,
            shots: shots, tags: tags,
        };
    }
    const detailData = new Map();
    function prefetchDetails(appids) {
        const want = Array.from(new Set((appids || []).map(Number).filter((a) => a > 0 && !cache.has("gd:" + a)))).slice(0, 24);
        if (!want.length) return Promise.resolve();
        const batchP = (async () => {
            const input = {
                ids: want.map((a) => ({ appid: a })),
                context: { language: lang, country_code: country() },
                data_request: {
                    include_assets: true, include_release: true, include_basic_info: true,
                    include_reviews: true, include_screenshots: true, include_tag_count: 5,
                },
            };
            const r = await fetchWith(fetch, window, "https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=" + encodeURIComponent(JSON.stringify(input)), { credentials: "omit" }, 10000);
            const j = await r.json();
            const list = (j.response && j.response.store_items) || [];
            const allTagIds = [];
            list.forEach((x) => {
                if (x && (x.success === undefined || x.success === 1) && Array.isArray(x.tags)) {
                    x.tags.slice(0, 5).forEach((t) => { if (t && t.tagid) allTagIds.push(Number(t.tagid)); });
                }
            });
            if (allTagIds.length) await resolveTags(allTagIds);
            const out = new Map();
            list.forEach((x) => {
                if (!x || (x.success !== undefined && x.success !== 1) || !x.appid) return;
                const tags = (x.tags || []).slice(0, 5).map((t) => tagMap.get(Number(t.tagid)) || "").filter(Boolean);
                const d = parseDetail(x, tags);
                detailData.set(d.appid, d);
                out.set(d.appid, d);
            });
            return out;
        })().catch(() => {
            want.forEach((a) => cache.delete("gd:" + a));
            return new Map();
        });
        want.forEach((a) => {
            cache.set("gd:" + a, batchP.then((m) => (m && m.get(a)) || null));
        });
        return batchP;
    }
    function gameDetail(appid) {
        const a = Number(appid);
        if (!a) return Promise.resolve(null);
        if (!cache.has("gd:" + a)) prefetchDetails([a]);
        return cache.get("gd:" + a);
    }
    function gameDetailSync(appid) { return detailData.get(Number(appid)) || null; }

    const userDetailData = new Map();
    function findProtoClass(clsName) {
        const key = "cls:" + clsName;
        if (mods[key] !== undefined) return mods[key];
        try {
            const vp = window.sdViteProto;
            if (vp) { const c = vp.findClass(clsName); if (c) return (mods[key] = c); }
        } catch (e) {}
        if (!webpack()) return null;
        for (const id in req.m) {
            const s = src(id);
            if (s.indexOf(clsName) < 0) continue;
            let m; try { m = req(id); } catch (e) { continue; }
            const c = classOf(m, clsName);
            if (c) return (mods[key] = c);
        }
        return (mods[key] = null);
    }
    function myMinutes(appid) {
        try { const o = O.appStore.GetAppOverviewByAppID(Number(appid)); return Number((o && o.minutes_playtime_forever) || 0); } catch (e) { return 0; }
    }
    function isMyOwnedApp(appid) {
        const a = Number(appid);
        if (!a) return false;
        try { if (O.appStore && O.appStore.GetAppOverviewByAppID(a)) return true; } catch (e) {}
        return !!(curators && curators.owned && curators.owned.has(a));
    }
    const UD_MS = 300000;
    const freshUser = (acc) => { const v = userDetailData.get(acc); return v && Date.now() - v.at < UD_MS ? v : null; };
    function userDetail(steamid) {
        let acc = 0;
        try { acc = sid(steamid).GetAccountID(); } catch (e) { acc = 0; }
        if (!acc) return Promise.resolve(null);
        if (userDetailData.has(acc) && !freshUser(acc)) { cache.delete("ud:" + acc); userDetailData.delete(acc); }
        return once("ud:" + acc, async () => {
            const f = O.fetch ? O.fetch.bind(O) : fetch;
            const miniP = fetchWith(f, O.fetch ? O : window, "https://steamcommunity.com/miniprofile/" + acc + "/json", { credentials: "include" }, 6500)
                .then((r) => r.json())
                .catch(() => null);

            const statsP = (async () => {
                const m = findMod("ps", ['"Player.GetPostedStatus#1"']);
                const pSvc = svcOf(m, "GetOwnedGames");
                const t = transport();
                const ReqOwned = findProtoClass("CPlayer_GetOwnedGames_Request");
                if (!pSvc || !t || !ReqOwned) return null;
                try {
                    const w1 = wrap(ReqOwned);
                    if (!w1) return null;
                    w1.Body().set_steamid(String(steamid));
                    w1.Body().set_include_appinfo(true);
                    w1.Body().set_include_played_free_games(true);
                    const r1 = await withTimeout(pSvc.GetOwnedGames(t, w1), 8000);
                    if (r1.GetEResult() !== 1) return { privateGames: true };
                    const o1 = r1.Body().toObject();
                    const list = Array.isArray(o1.games) ? o1.games : [];
                    const gamesCount = Number(o1.game_count || list.length || 0);
                    if (!gamesCount && !list.length) return { privateGames: true };
                    let totalMin = 0, sharedCount = 0;
                    const played = [];
                    const recent2w = [];
                    const both = [];
                    const byApp = new Map();
                    list.forEach((g) => {
                        const mins = Number(g.playtime_forever || 0);
                        const m2w = Number(g.playtime_2weeks || 0);
                        totalMin += mins;
                        if (isMyOwnedApp(g.appid)) sharedCount++;
                        if (mins > 0) {
                            played.push(g);
                            byApp.set(Number(g.appid), { name: g.name || "", mins: mins, ach: null });
                            const mine = myMinutes(g.appid);
                            if (mine > 0) both.push([Math.min(mine, mins), Number(g.appid)]);
                        }
                        if (m2w > 0) recent2w.push(g);
                    });
                    played.sort((a, b) => (b.playtime_forever || 0) - (a.playtime_forever || 0));
                    recent2w.sort((a, b) => (b.playtime_2weeks || 0) - (a.playtime_2weeks || 0));
                    const brief = (g) => ({
                        appid: Number(g.appid),
                        name: g.name || "",
                        icon: achIcon(g.appid, g.img_icon_url && g.img_icon_url + ".jpg"),
                        hrs: Math.round((g.playtime_forever || 0) / 60),
                        hrs2w: (g.playtime_2weeks || 0) / 60,
                    });
                    const recent = recent2w.map(brief), top = played.slice(0, 3).map(brief);
                    const min2w = recent2w.reduce((s, g) => s + Number(g.playtime_2weeks || 0), 0);

                    let avgPct = null, achTotal = 0, perfect = 0;
                    const ReqAch = findProtoClass("CPlayer_GetAchievementsProgress_Request");
                    if (played.length && ReqAch && typeof pSvc.GetAchievementsProgress === "function") {
                        try {
                            const w2 = wrap(ReqAch);
                            if (w2) {
                                w2.Body().set_steamid(String(steamid));
                                w2.Body().set_language(lang);
                                /* The recent ones first: recentStats asks Steam only about games with an achievement */
                                w2.Body().set_appids(Array.from(new Set(recent2w.concat(played).map((g) => Number(g.appid)))).slice(0, 600));
                                w2.Body().set_include_unvetted_apps(false);
                                const r2 = await withTimeout(pSvc.GetAchievementsProgress(t, w2), 8000);
                                if (r2.GetEResult() === 1) {
                                    const arr = (r2.Body().toObject().achievement_progress || []);
                                    arr.forEach((a) => { const g = byApp.get(Number(a.appid)); if (g && a.total > 0) g.ach = [Number(a.unlocked || 0), Number(a.total)]; });
                                    const earned = arr.filter((a) => (a.unlocked || 0) > 0 && (a.total || 0) > 0);
                                    const vetted = earned.filter((a) => a.vetted !== false);
                                    const pool = vetted.length ? vetted : earned;
                                    if (pool.length) {
                                        avgPct = Math.floor(pool.reduce((s, a) => s + (a.percentage || 0), 0) / pool.length);
                                    }
                                    achTotal = earned.reduce((s, a) => s + (a.unlocked || 0), 0);
                                    perfect = earned.filter((a) => a.all_unlocked || (a.total > 0 && a.unlocked >= a.total)).length;
                                }
                            }
                        } catch (e) {}
                    }
                    return {
                        privateGames: false,
                        gamesCount: gamesCount,
                        totalHrs: Math.round(totalMin / 60),
                        sharedCount: sharedCount,
                        avgPct: avgPct,
                        achTotal: achTotal,
                        perfect: perfect,
                        recent: recent,
                        hrs2w: min2w / 60,
                        top: top,
                        byApp: byApp,
                        both: both.sort((a, b) => b[0] - a[0]).slice(0, 3).map((x) => x[1]),
                    };
                } catch (e) { return null; }
            })();

            let commUntil = 0;
            const sinceP = (async () => {
                const m = findMod("pl", ['"Player.GetPlayerLinkDetails#1"']);
                const svc = svcOf(m, "GetPlayerLinkDetails");
                const t = transport();
                if (!svc || !t) return 0;
                try {
                    const r = await withTimeout(svc.GetPlayerLinkDetails(t, { steamids: [String(steamid)] }), 6500);
                    if (r.GetEResult() !== 1) return 0;
                    const a = (r.Body().accounts() || [])[0];
                    const o = a ? a.toObject() : null;
                    commUntil = Number(o && o.public_data && o.public_data.ban_expires_time) || 0;
                    return Number(o && o.private_data && o.private_data.time_created) || 0;
                } catch (e) { return 0; }
            })();
            const [mini, stats, since] = await Promise.all([miniP, statsP, sinceP]);
            const fs = friendStore();
            let fp = null;
            try { fp = fs ? fs.GetPlayer(acc) : null; } catch (e) { fp = null; }
            const per = fp && fp.persona;
            const local = person(steamid);
            const inGameObj = (mini && mini.in_game && mini.in_game.name)
                ? { name: mini.in_game.name, logo: mini.in_game.logo || "" }
                : (local.ingame && local.game ? { name: local.game, logo: "" } : null);
            const online = !!(per && Number(per.m_ePersonaState || 0) > 0);
            const res = {
                at: Date.now(),
                steamid: String(steamid),
                commBan: commUntil > Date.now() / 1000 || !!(per && per.m_bCommunityBanned),
                byApp: (stats && stats.byApp) || new Map(),
                both: (stats && stats.both) || [],
                acc: acc,
                name: (mini && mini.persona_name) || local.name || "",
                nick: local.nick || "",
                avatar: (mini && mini.avatar_url) || local.avatar || "",
                frame: (mini && mini.avatar_frame) || "",
                level: (mini && mini.level != null) ? Number(mini.level) : null,
                since: since || 0,
                badge: (mini && mini.favorite_badge && mini.favorite_badge.name) ? mini.favorite_badge : null,
                inGame: inGameObj,
                online: online,
                isFriend: !!(fp && fp.is_friend),
                fav: !!local.fav,
                privateGames: stats ? !!stats.privateGames : true,
                gamesCount: stats ? (stats.gamesCount || 0) : 0,
                totalHrs: stats ? (stats.totalHrs || 0) : 0,
                sharedCount: stats ? (stats.sharedCount || 0) : 0,
                avgPct: stats ? stats.avgPct : null,
                achTotal: stats ? (stats.achTotal || 0) : 0,
                perfect: stats ? (stats.perfect || 0) : 0,
                recent: (stats && stats.recent || []).sort((a, b) => (inGameObj ? (b.name === inGameObj.name) - (a.name === inGameObj.name) : 0)).slice(0, 6),
                top: (stats && stats.top) || [],
                two: ((stats && stats.recent) || []).slice().sort((a, b) => b.hrs2w - a.hrs2w),
                hrs2w: (stats && stats.hrs2w) || 0,
            };
            userDetailData.set(acc, res);
            return res;
        });
    }
    function userDetailSync(steamid) {
        let acc = 0;
        try { acc = sid(steamid).GetAccountID(); } catch (e) { acc = 0; }
        return acc ? freshUser(acc) : null;
    }

    /* Achievements of the last two weeks, one by one. Steam gives the time of each one, but only game by game. */
    const RS_DAYS = 14, RS_GAMES = 40;
    const recentData = new Map();
    const freshRecent = (id) => { const v = recentData.get(id); return v && Date.now() - v.at < UD_MS ? v : null; };
    async function pool(list, n, fn) {
        const q = list.slice();
        await Promise.all(Array.from({ length: Math.min(n, q.length) }, async () => { while (q.length) await fn(q.shift()); }));
    }
    function gameAchs(appid) {
        return once("ga:" + appid, async () => {
            const u = "https://api.steampowered.com/IPlayerService/GetGameAchievements/v1/?input_json=" + encodeURIComponent(JSON.stringify({ appid: Number(appid), language: lang }));
            const r = await fetchWith(fetch, window, u, { credentials: "omit" }, 10000);
            const j = await r.json(), out = new Map();
            ((j && j.response && j.response.achievements) || []).forEach((a) => out.set(a.internal_name, { name: a.localized_name || "", desc: a.localized_desc || "", icon: a.icon || "", pct: parseFloat(a.player_percent_unlocked), hidden: !!a.hidden }));
            return out;
        });
    }
    /* Whoever was asked for last goes first; the others wait */
    let rsNow = "";
    function recentStats(steamid) {
        const id = String(steamid);
        if (recentData.has(id) && !freshRecent(id)) { cache.delete("rs:" + id); recentData.delete(id); }
        rsNow = id;
        const run = once("rs:" + id, async () => {
            const d = await userDetail(id), A = (O.SteamClient || window.SteamClient || {}).Apps;
            if (!d || !d.two.length || !A || typeof A.GetFriendAchievementsForApp !== "function") return null;
            const res = { at: 0, ach: 0, done: 0, part: d.two.length > RS_GAMES, byApp: {}, items: [] }, got = [];
            /* Steam takes about 0.3 s a game, one at a time: leave out the games without one */
            const told = () => { const l = []; store.posts.forEach((p) => { if (p.kind === "ach" && p.actor === id) l.push(p); }); return l; };
            const list = d.two.slice(0, RS_GAMES).map((g) => g.appid), failed = new Set();
            const none = (app) => { const k = d.byApp.get(app); return !!(k && k.ach && !k.ach[0]) && !told().some((p) => p.app === app); };
            let answered = 0;
            const read = async (app) => {
                while (rsNow && rsNow !== id) await new Promise((res) => setTimeout(res, 150));
                let r = null;
                try { r = await withTimeout(A.GetFriendAchievementsForApp(String(app), id), 12000); } catch (e) { r = null; }
                if (!r || r.result !== 1) { failed.add(app); return; }
                add(app, (r.data && r.data.rgAchievements) || []);
            };
            const add = (app, all) => {
                answered++;
                const mine = all.filter((a) => a.bAchieved && a.rtUnlocked > 0 && dayIndex(a.rtUnlocked) < RS_DAYS);
                if (!mine.length) return;
                res.ach += mine.length;
                res.byApp[app] = mine.length;
                if (all.every((a) => a.bAchieved)) res.done++;
                got.push([app, mine.map((a) => [a.strID, a.rtUnlocked])]);
                gameAchs(app);
            };
            await pool(list.filter((app) => !none(app) || !++answered), 4, read);
            /* The Feed also names games Steam leaves out of that list, such as shared ones */
            await loadTo(6).catch(() => false);
            await pool(Array.from(new Set(told().map((p) => p.app))).filter((a) => a && !d.two.some((g) => g.appid === a)).slice(0, RS_GAMES), 4, read);
            await pool(Array.from(failed), 4, async (app) => {
                /* "Failed" is also the answer for a game without achievements: then what the Feed knows counts. */
                const m = await gameAchs(app), fed = [];
                told().forEach((p) => { if (p.app === app) (p.achs.length ? p.achs : [""]).forEach((n) => fed.push({ strID: n, bAchieved: true, rtUnlocked: p.t })); });
                if (fed.length || !m || m.size) res.part = true;
                if (fed.length) add(app, fed.concat({ bAchieved: false })); else if (m && !m.size) answered++;
            });
            if (!answered) return null;
            await pool(got, 4, async (x) => {
                const m = await gameAchs(x[0]);
                x[1].forEach((n) => {
                    const a = (m && m.get(n[0])) || {};
                    res.items.push({ app: x[0], t: n[1], name: a.name || n[0], desc: a.desc || "", icon: a.icon || "", pct: a.pct >= 0 ? a.pct : null, hidden: !!a.hidden });
                });
            });
            res.at = Date.now();
            recentData.set(id, res);
            return res;
        });
        run.then(() => { if (rsNow === id) rsNow = ""; });
        return run;
    }
    function recentStatsSync(steamid) { return freshRecent(String(steamid)); }

    /* Read through a hidden page: steamcommunity.com does not answer the Steam window */
    let pxBv = null, pxReady = null, pxIdle = 0, pxSeq = 0, pxHold = 0;
    const pxWait = new Map(), pxData = new Map();
    function pxClose() {
        clearTimeout(pxIdle);
        const bv = pxBv;
        pxBv = null; pxReady = null;
        pxWait.forEach((done) => done(null));
        pxWait.clear();
        if (bv) { try { (O.SteamClient || window.SteamClient).BrowserView.Destroy(bv); } catch (e) {} }
    }
    function pxOpen() {
        clearTimeout(pxIdle);
        pxIdle = setTimeout(pxClose, 120000);
        if (pxReady) return pxReady;
        const SC = O.SteamClient || window.SteamClient, BR = window.SteamClient && window.SteamClient.Browser;
        if (!SC || !SC.BrowserView || !BR || typeof BR.GetBrowserID !== "function") return Promise.resolve(false);
        try {
            pxBv = SC.BrowserView.Create({
                parentPopupBrowserID: BR.GetBrowserID(), strUserAgentIdentifier: "Valve Steam Client",
                strInitialURL: "https://steamcommunity.com/dev/apiterms#sd-profile-bridge", strName: "sd-profile-bridge",
            });
            pxBv.SetVisible(false);
            try { pxBv.SetBounds(0, 0, 1, 1); } catch (e) {}
        } catch (e) { pxBv = null; return Promise.resolve(false); }
        const bv = pxBv;
        pxReady = new Promise((res) => {
            const wt = setTimeout(() => res(false), 10000);
            const fin = (ok) => { clearTimeout(wt); res(ok); };
            bv.on("message", (msg, raw) => {
                if (msg === "sd-profile-ready") { fin(true); return; }
                if (msg !== "sd-profile-res") return;
                let p = null;
                try { p = JSON.parse(raw); } catch (e) { return; }
                const done = p && pxWait.get(p.reqId);
                if (done) { pxWait.delete(p.reqId); done(p); }
            });
            bv.on("load-error", (err, url, isMain) => { if (isMain !== false && err !== -3) fin(false); });
        }).then((ok) => { if (!ok && pxBv === bv) pxClose(); return ok; });
        return pxReady;
    }
    function userExtra(steamid) {
        const s = String(steamid);
        if (!/^\d{17}$/.test(s) || Date.now() < pxHold) return Promise.resolve(pxData.get(s) || null);
        return once("px:" + s, async () => {
            if (!(await pxOpen()) || !pxBv) return null;
            const p = await new Promise((res) => {
                const id = "px" + (++pxSeq), t = setTimeout(() => { pxWait.delete(id); res(null); }, 9000);
                pxWait.set(id, (v) => { clearTimeout(t); res(v); });
                try { pxBv.PostMessage("sd-profile", JSON.stringify({ reqId: id, sid: s })); } catch (e) { clearTimeout(t); pxWait.delete(id); res(null); }
            });
            if (p && p.busy) pxHold = Date.now() + 120000;
            if (!p || !p.ok) return null;
            pxData.set(s, p);
            return p;
        });
    }
    function userExtraSync(steamid) { return pxData.get(String(steamid)) || null; }

    const CGS_KEY = "sd-cg-stats-v4";
    const cgStats = new Map();
    try {
        const j = JSON.parse(localStorage.getItem(CGS_KEY) || "null");
        if (j && j.v && typeof j.v === "object") {
            const now = Date.now();
            Object.keys(j.v).forEach((k) => {
                const it = j.v[k];
                if (it && it.at && now - it.at < (it.partial ? 6 * 3600 * 1000 : DAY * 1000)) cgStats.set(Number(k), it);
            });
        }
    } catch (e) {}
    let cgStatsSaveT = 0;
    function saveCgStats() {
        clearTimeout(cgStatsSaveT);
        cgStatsSaveT = setTimeout(() => {
            const v = {};
            cgStats.forEach((val, k) => { if (val) v[k] = val; });
            try { localStorage.setItem(CGS_KEY, JSON.stringify({ v: v })); } catch (e) {}
        }, 1200);
    }
    function computeActivityStats(annTs, recTs, extraTs) {
        const now = Math.floor(Date.now() / 1000);
        const valid = (arr) => (arr || []).map(Number).filter((t) => t > 0 && t <= now + 86400);
        const aList = Array.from(new Set(valid(annTs)));
        const rList = valid(recTs);
        const base = aList.concat(rList);
        let lastT = base.reduce((m, t) => Math.max(m, t), 0);
        valid(extraTs).forEach((et) => {
            if (et > lastT) lastT = et;
            if (!base.some((t) => Math.abs(t - et) < DAY)) base.push(et);
        });
        base.sort((a, b) => b - a);
        const BINS = 12, SPAN = 180 * DAY, STEP = SPAN / BINS;
        const bins = new Array(BINS).fill(0);
        let in180 = 0, oldestIn180 = 0;
        base.forEach((t) => {
            const age = now - t;
            if (age >= 0 && age < SPAN) {
                const idx = Math.min(BINS - 1, Math.max(0, BINS - 1 - Math.floor(age / STEP)));
                bins[idx]++;
                in180++;
                oldestIn180 = t;
            }
        });
        let perMo = 0;
        if (in180 > 0) {
            const annIn180 = aList.filter((t) => now - t >= 0 && now - t < SPAN).length;
            const recIn180 = rList.filter((t) => now - t >= 0 && now - t < SPAN).length;
            const trueCap = (aList.length >= 28 && annIn180 >= 28) || (rList.length >= 38 && recIn180 >= 38);
            const spanDays = trueCap && oldestIn180 ? Math.max(7, (now - oldestIn180) / DAY) : 180;
            perMo = Math.round((in180 / (spanDays / 30)) * 10) / 10;
        }
        return { lastT, perMo, in180, bins, at: Date.now() };
    }
    function clanStat(acc) { return cgStats.get(Number(acc)) || null; }
    let cgBackoffUntil = 0;
    let cgStatRun = null, cgStatTick = null, cgStatDone = 0, cgStatTotal = 0, cgStatTodo = null, cgStatSeen = null, cgStatFetchRecs = null;
    function loadClanStats(entries, extraTimesByAcc, onTick, fetchRecs) {
        if (typeof onTick === "function") cgStatTick = onTick;
        if (typeof fetchRecs === "function") cgStatFetchRecs = fetchRecs;
        if (cgStatRun && cgStatTodo && cgStatSeen) {
            (entries || []).forEach((item) => {
                const acc = typeof item === "object" && item ? Number(item.acc) : Number(item);
                const isCurator = typeof item === "object" && item ? !!item.isCurator : false;
                if (acc > 0 && !cgStatSeen.has(acc) && !cgStats.has(acc)) {
                    cgStatSeen.add(acc);
                    cgStatTodo.push({ acc, isCurator });
                    cgStatTotal++;
                }
            });
            if (cgStatTick) { try { cgStatTick(cgStatDone, cgStatTotal); } catch (err) {} }
            return cgStatRun;
        }
        const seen = new Set();
        const todo = [];
        (entries || []).forEach((item) => {
            const acc = typeof item === "object" && item ? Number(item.acc) : Number(item);
            const isCurator = typeof item === "object" && item ? !!item.isCurator : false;
            if (acc > 0 && !seen.has(acc) && !cgStats.has(acc)) {
                seen.add(acc);
                todo.push({ acc, isCurator });
            }
        });
        if (!todo.length) return Promise.resolve({ done: 0, total: 0 });
        cgStatTodo = todo;
        cgStatSeen = seen;
        cgStatDone = 0;
        cgStatTotal = todo.length;
        const f = O.fetch ? O.fetch.bind(O) : fetch;
        let idx = 0;
        const worker = async () => {
            while (idx < todo.length) {
                if (Date.now() < cgBackoffUntil) break;
                const cur = todo[idx++];
                if (idx > 1) await new Promise((r) => setTimeout(r, 150));
                const acc = cur.acc;
                const extra = (extraTimesByAcc && extraTimesByAcc.get(acc)) || [];
                let annTs = [], recTs = [], isCreator = false, recOk = !cur.isCurator;
                let limited = false, annOk = false;
                const annP = fetchWith(f, O.fetch ? O : window, "https://store.steampowered.com/events/ajaxgetadjacentpartnerevents/?clan_accountid=" + acc + "&count_before=0&count_after=30", { credentials: "include" }, 10000, false)
                    .then((r) => {
                        if (r.status === 429) { limited = true; cgBackoffUntil = Date.now() + 600000; return null; }
                        if (!r.ok) return null;
                        return r.json();
                    })
                    .then((j) => {
                        if (!j || j.success !== 1 || !Array.isArray(j.events)) return [];
                        annOk = true;
                        const evs = j.events;
                        if (!legacyQ.has(acc) && evs.length) legacyQ.set(acc, Promise.resolve(evs));
                        return evs.map((e) => Number((e && e.announcement_body && e.announcement_body.posttime) || (e && e.rtime32_start_time) || 0)).filter(Boolean);
                    }).catch(() => []);
                const fr = cgStatFetchRecs;
                const recP = (cur.isCurator && typeof fr === "function")
                    ? Promise.resolve(fr(acc)).catch(() => null)
                    : Promise.resolve(null);
                try {
                    const pair = await Promise.all([annP, recP]);
                    annTs = pair[0];
                    if (pair[1] && pair[1].ok) {
                        recOk = true;
                        recTs = Array.isArray(pair[1].ts) ? pair[1].ts : [];
                        isCreator = !!pair[1].isCreator;
                    }
                } catch (e) {}
                if (limited || !annOk) { cgStatSeen && cgStatSeen.delete(acc); continue; }
                const stObj = computeActivityStats(annTs, recTs, extra);
                if (isCreator) stObj.isCreator = true;
                if (!recOk) stObj.partial = true;
                cgStats.set(acc, stObj);
                cgStatDone++;
                saveCgStats();
                if (cgStatTick) { try { cgStatTick(cgStatDone, cgStatTotal); } catch (err) {} }
            }
        };
        const workers = [];
        for (let i = 0; i < Math.min(2, todo.length); i++) workers.push(worker());
        cgStatRun = Promise.all(workers).finally(() => {
            cgStatRun = null; cgStatTodo = null; cgStatSeen = null;
            saveCgStats();
        });
        return cgStatRun;
    }

    const FX_KEY = "sd-fx-rates-v1";
    const FX_TTL = 4 * 3600 * 1000;
    const FX_CODES = ["TRY","USD","EUR","GBP","ARS","AED","AUD","BRL","CAD","CHF","CLP","CNY","COP","CRC","HKD","IDR","ILS","INR","JPY","KRW","KWD","KZT","MXN","MYR","NOK","NZD","PEN","PHP","PLN","QAR","RUB","SAR","SGD","THB","TWD","UAH","UYU","VND","ZAR"];
    let fxRatesVal = null, fxRatesAt = 0, fxRatesP = null;
    try {
        const s = JSON.parse(localStorage.getItem(FX_KEY) || "null");
        if (s && s.rates && typeof s.rates.TRY === "number") {
            fxRatesVal = s.rates;
            fxRatesAt = Number(s.at) || 0;
        }
    } catch (e) {}
    function fxRatesSync() { return fxRatesVal; }
    function fxRates(now) {
        if (now !== true && fxRatesVal && Date.now() - fxRatesAt < FX_TTL) return Promise.resolve(fxRatesVal);
        if (fxRatesP) return fxRatesP;
        fxRatesP = (async () => {
            const sources = [
                ["fawaz", "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json", (j) => {
                    if (!j || !j.usd) return null;
                    const out = { USD: 1 };
                    FX_CODES.forEach((k) => { const v = Number(j.usd[k.toLowerCase()]); if (v > 0) out[k] = v; });
                    return out;
                }],
                ["frankfurter", "https://api.frankfurter.dev/v1/latest?base=USD", (j) => (j && j.rates ? Object.assign({ USD: 1 }, j.rates) : null)],
            ];
            for (let i = 0; i < sources.length; i++) {
                const [name, url, pick] = sources[i];
                try {
                    const r = await fetchWith(fetch, window, url, { credentials: "omit" }, 8000);
                    const j = await r.json();
                    const raw = pick(j);
                    if (!raw || typeof raw.TRY !== "number" || !(raw.TRY > 1)) continue;
                    const compact = { USD: 1 };
                    FX_CODES.forEach((k) => { const v = Number(raw[k]); if (isFinite(v) && v > 0) compact[k] = v; });
                    fxRatesVal = compact;
                    fxRatesAt = Date.now();
                    try { localStorage.setItem(FX_KEY, JSON.stringify({ rates: compact, at: fxRatesAt, src: name })); } catch (e) {}
                    return compact;
                } catch (e) {}
            }
            return fxRatesVal;
        })().finally(() => { fxRatesP = null; });
        return fxRatesP;
    }
    (window.sdJobsWith = window.sdJobsWith || []).push((J) => J.source("fx", { when: () => ({ at: fxRatesAt }), all: async () => { const was = fxRatesAt; await fxRates(true); return fxRatesAt > was; } }));
    function tryRateSync() { return fxRatesVal ? (fxRatesVal.TRY || 0) : 0; }
    function tryRate() { return fxRates().then((m) => (m && m.TRY) || 0); }

    window.__sdFeedData = {
        loadTo: loadTo, refresh: refresh, posts: posts, dayIndex: dayIndex, midnight: midnight,
        achInfo: achInfo, achIcon: achIcon, person: person, personLoad: personLoad, favorites: favorites, clan: clan, clanLoad: clanLoad, curation: curation, userdata: userdata,
        allSources: allSources, setCuratorLocal: setCuratorLocal, clanRecentEvents: clanRecentEvents, clanStat: clanStat, loadClanStats: loadClanStats,
        status: status, review: review, announcement: announcement, eventBody: eventBody, legacyAnn: legacyAnn, shot: shot, shotSync: shotSync, votes: votes, voteUp: voteUp, thread: thread, moreComments: moreComments,
        games: games, wideArt: wideArt, game: game, gameDetail: gameDetail, gameDetailSync: gameDetailSync, prefetchDetails: prefetchDetails,
        userDetail: userDetail, userDetailSync: userDetailSync, userExtra: userExtra, userExtraSync: userExtraSync, recentStats: recentStats, recentStatsSync: recentStatsSync,
        packages: packages, pack: pack, bundles: bundles, bundle: bundle, playing: playing, isFav: isFav,
        fxRates: fxRates, fxRatesSync: fxRatesSync, tryRate: tryRate, tryRateSync: tryRateSync,
        state: () => ({ posts: store.posts.size, oldest: store.oldest, newest: store.newest, full: store.full, at: store.at }),
    };
})();
