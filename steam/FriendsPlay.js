/* The numbers behind "Friends Playing". Asked of Steam at most once a day, kept on this PC. */
(function () {
    "use strict";
    if (window.__sdFriendsPlay) return;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const lang = (function () {
        try {
            const q = new URLSearchParams(O.location.search).get("LANGUAGE");
            if (q) return q;
            const l = O.LocalizationManager && O.LocalizationManager.m_rgLocalesToUse;
            if (Array.isArray(l) && l[0]) return l[0];
        } catch (e) {}
        return document.documentElement.lang || navigator.language || "";
    })();
    const TR = /^(turkish|tr)/i.test(lang);
    const NUM = TR ? "tr-TR" : "en-US";
    const KEY = "sd-friends-play", DAY = 864e5, MOST = 600, AT_ONCE = 3;
    const BASE = 76561197960265728n;
    const CS = () => window.sdCache || { ready: Promise.resolve(), getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const me = () => { try { return Number(O.g_FriendsUIApp.m_CMInterface.steamid.GetAccountID()) || 0; } catch (e) { return 0; } };

    /* Game: [friends who ever played, minutes, friends of the last two weeks, minutes] */
    let games = new Map(), at = 0, ready = false, busy = false, triedAt = 0, gen = 0;

    function restore() {
        if (ready) return;
        try {
            const j = JSON.parse(CS().getItem(KEY) || "null");
            if (!j || j.v !== 1 || j.me !== me() || !j.g) return;
            games = new Map(Object.keys(j.g).map((k) => [Number(k), j.g[k]]));
            at = Number(j.at) || 0;
            tell();
        } catch (e) {}
    }
    function tell() {
        ready = true;
        gen++;
        document.dispatchEvent(new CustomEvent("sd-friends-play"));
    }

    function withTimeout(p, ms) {
        let t = 0;
        return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error("timeout")), ms); })]).finally(() => clearTimeout(t));
    }
    function asker() {
        const P = window.sdViteProto;
        const svc = P && P.findSvc("GetOwnedGames"), Req = P && P.findClass("CPlayer_GetOwnedGames_Request"), W = P && P.getWrapper();
        const tr = O.g_FriendsUIApp.m_CMInterface.GetServiceTransport();
        if (!svc || !Req || !W || !tr) return null;
        return async (acc) => {
            const q = W.Init(Req);
            q.Body().set_steamid(String(BASE + BigInt(acc)));
            q.Body().set_include_played_free_games(true);
            q.Body().set_include_appinfo(false);
            const r = await withTimeout(svc.GetOwnedGames(tr, q), 9000);
            /* Anything but a plain yes is a friend who does not share it. */
            return r.GetEResult() === 1 ? r.Body().toObject().games || [] : [];
        };
    }
    function friends() {
        return O.friendStore.allFriends.map((f) => ({ acc: f.persona.GetAccountID(), seen: f.persona.is_online ? Infinity : Number(f.persona.m_rtLastSeenOnline) || 0 }))
            .sort((a, b) => b.seen - a.seen).slice(0, MOST).map((x) => x.acc);
    }
    const report = (state, a, b) => { if (window.sdJobs) window.sdJobs.set("friends", state, a, b); };
    async function read(now) {
        if (busy || (!now && Date.now() - triedAt < 600000)) return;
        busy = true;
        triedAt = Date.now();
        try {
            await CS().ready;
            restore();
            if (!now && ready && Date.now() - at < DAY) return;
            const ask = asker(), list = friends(), next = new Map();
            if (!ask) throw new Error("no service");
            let i = 0, lost = 0, inRow = 0;
            const work = async () => {
                while (i < list.length && inRow < 6) {
                    const acc = list[i++];
                    while (document.hidden) await wait(1000);
                    report("run", i, list.length);
                    try {
                        (await ask(acc)).forEach((g) => {
                            const all = Number(g.playtime_forever) || 0, new2 = Number(g.playtime_2weeks) || 0;
                            if (!all || !O.appStore.GetAppOverviewByAppID(g.appid)) return;
                            let s = next.get(g.appid);
                            if (!s) next.set(g.appid, (s = [0, 0, 0, 0]));
                            s[0]++; s[1] += all;
                            if (new2) { s[2]++; s[3] += new2; }
                        });
                        inRow = 0;
                    } catch (e) { lost++; inRow++; }
                }
            };
            await Promise.all(Array.from({ length: AT_ONCE }, work));
            if (inRow >= 6 || lost > list.length / 10) throw new Error("too many unanswered");
            games = next;
            at = Date.now();
            const g = {};
            next.forEach((v, k) => { g[k] = v; });
            CS().setItem(KEY, JSON.stringify({ v: 1, at: at, me: me(), g: g }));
            report("ok");
            tell();
        } catch (e) { report("bad", { at: at }); } finally {
            busy = false;
            /* Nothing came: the order of Steam stays, without a word about loading. */
            if (!ready) { gen++; document.dispatchEvent(new CustomEvent("sd-friends-play")); }
        }
    }

    (window.sdJobsWith = window.sdJobsWith || []).push((J) => {
        J.retry("friends", () => read(true));
        J.source("friends", { when: () => ({ at: at }), all: async () => {
            while (busy) await wait(500);
            await read(true);
        } });
    });

    /* Friends in a game right now, from Steam's own list. */
    let nowMap = new Map(), nowKey = "", nowAt = 0;
    function playing() {
        if (Date.now() - nowAt < 250) return nowMap;
        nowAt = Date.now();
        const m = new Map();
        try {
            const G = O.g_FriendsUIApp.FriendStore.FriendGroupStore;
            G.games_with_friends_playing.forEach((id) => { const n = G.GetCountFriendsInGame(id); if (n > 0) m.set(Number(id), n); });
        } catch (e) {}
        const key = [...m].map((x) => x.join(":")).sort().join();
        if (key !== nowKey) { nowKey = key; nowMap = m; }
        return nowMap;
    }

    const NONE = [0, 0, 0, 0];
    const of = (id) => games.get(id) || NONE;
    const hours = (m) => (m < 60 ? Math.max(1, Math.round(m)) + (TR ? " dk" : " min") : Math.round(m / 60).toLocaleString(NUM) + (TR ? " sa" : " h"));
    const people = (n) => n.toLocaleString(NUM) + (TR ? " arkadaş" : n === 1 ? " friend" : " friends");

    window.__sdFriendsPlay = {
        want() { if (!ready || Date.now() - at >= DAY) read(); },
        ready: () => ready,
        busy: () => busy,
        ver() { playing(); return gen + "|" + nowKey; },
        group(id) {
            if (playing().get(id)) return "now";
            const s = of(id);
            return s[2] ? "recent" : s[0] ? "before" : "none";
        },
        /* The order inside a group: more friends first, then more time. */
        rank(a, b, group) {
            const x = of(a), y = of(b);
            if (group === "now") { const d = (nowMap.get(b) || 0) - (nowMap.get(a) || 0); if (d) return d; }
            if (group === "before") return y[0] - x[0] || y[1] - x[1];
            return y[2] - x[2] || y[3] - x[3];
        },
        tag(id) {
            const n = playing().get(id) || 0, s = of(id);
            if (n) return { now: true, text: (TR ? n + " oynuyor" : n + " now") + (s[2] ? " · " + people(s[2]) : "") };
            if (s[2]) return { now: false, text: people(s[2]) + " · " + hours(s[3]) };
            return s[0] ? { now: false, text: people(s[0]) } : null;
        },
        hours: hours
    };
    CS().ready.then(restore);
})();
