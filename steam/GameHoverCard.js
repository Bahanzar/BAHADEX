/* Game card shown on a hovered cover. */
(function () {
    "use strict";
    if (window.__sdGameHoverCard) return;
    window.__sdGameHoverCard = true;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const root = document.documentElement;
    const langRaw = (function () {
        try {
            const q = new URLSearchParams(O.location.search).get("LANGUAGE");
            if (q) return q;
            const l = O.LocalizationManager && O.LocalizationManager.m_rgLocalesToUse;
            if (Array.isArray(l) && l[0]) return l[0];
        } catch (e) {}
        return root.lang || navigator.language || "";
    })();
    const TR = /^(turkish|tr)/i.test(langRaw);
    const NUM = TR ? "tr-TR" : "en-US";
    const T = TR
        ? { h: (n) => n + " sa", m: (n) => n + " dk", friends: "Arkadaşlar", lately: "Son 2 hafta", ever: "Toplam", playing: "Oynuyor", more: (n) => "ve " + n + " kişi daha", never: "Hiç oynanmadı", for: (x) => x + " oynandı", not: "Hiç", notPlayed: "Oynanmadı", played: "Oynadın", disk: "Diskte", ach: "Başarım", soon: "Yakında", steam: "Steam puanı", progress: "İlerleme" }
        : { h: (n) => n + "h", m: (n) => n + "m", friends: "Friends", lately: "Last 2 weeks", ever: "All time", playing: "Playing", more: (n) => "and " + n + " more", never: "Not played", for: (x) => x + " played", not: "Not yet", notPlayed: "Played", played: "Played", disk: "On disk", ach: "Achievements", soon: "Coming soon", steam: "Steam score", progress: "Progress" };
    const COVER = ".WYgDg9NyCcMIVuMyZ_NBC";
    const SKIP = "._3J3TT6n8aRkFb-N931OMLl, ._6vZ6meNc3IOx5f_OdA1Ey, ._3VOR2AeYATx3qSE0I-Pm-5, .sd-gpm-cover";
    const DELAY = 1000;
    /* The card asks for what is not known yet a little earlier, so that most of it is there when the card opens. */
    const EARLY = 450;
    const LANG = (/[?&]LANGUAGE=(\w+)/.exec((O.location && O.location.search) || location.search) || [])[1] || (TR ? "turkish" : "english");
    const G_KEY = "sd-ghc-genres-v1", G_TTL = 30 * 864e5, G_MAX = 500;
    const CDN = "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/";

    function sdVar(name) {
        try { return String(typeof window.sdCssVar === "function" ? window.sdCssVar(name) : getComputedStyle(root).getPropertyValue(name)).trim(); } catch (e) { return ""; }
    }
    /* Setting "Game Card": off, compact, standard (no value) or detailed. */
    const size = () => sdVar("--sd-ghc") || "standard";
    const on = () => size() !== "off";
    const tmHide = () => sdVar("--sd-tm") === "hide";
    const clean = (s) => (tmHide() ? String(s).replace(/[™®©]/g, "").replace(/[ \t]{2,}/g, " ").trim() : String(s));
    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }

    function appOf(cover) {
        const k = Object.keys(cover).find((x) => x.startsWith("__reactFiber"));
        let f = k ? cover[k] : null;
        for (let i = 0; f && i < 14; i++, f = f.return) {
            const p = f.memoizedProps;
            if (!p || typeof p !== "object") continue;
            if (p.app && p.app.appid) return Number(p.app.appid);
            if (p.overview && p.overview.appid) return Number(p.overview.appid);
            if (typeof p.appid === "number" && p.appid > 0) return p.appid;
        }
        return 0;
    }
    function sortOf(cover) {
        const k = Object.keys(cover).find((x) => x.startsWith("__reactFiber"));
        for (let f = k ? cover[k] : null, i = 0; f && i < 12; i++, f = f.return) { const p = f.memoizedProps; if (p && p.app && p.sortByType != null) return Number(p.sortByType); }
        return 0;
    }
    function overview(id) { try { return O.appStore.GetAppOverviewByAppID(id); } catch (e) { return null; } }

    function custom(fn, ov) {
        try { const a = O.appStore[fn](ov); return (a || []).map((u) => (/^\//.test(u) ? "https://steamloopback.host" + u : u)); } catch (e) { return []; }
    }
    /* The address of a new game's picture is only in the details Steam loads when asked. */
    const hero = (id) => async () => {
        const D = O.appDetailsStore, url = () => { try { return D.GetAppDetails(id).libraryAssets.strHeroURL || ""; } catch (e) { return ""; } };
        if (!url()) try { await Promise.race([D.RequestAppDetails(id), new Promise((ok) => setTimeout(ok, 3000))]); } catch (e) {}
        return url().replace(/^\//, "https://steamloopback.host/");
    };
    function arts(ov) {
        const id = ov.appid;
        return custom("GetCustomHeroImageURLs", ov).concat(
            [hero(id), "https://steamloopback.host/assets/" + id + "/library_hero.jpg", CDN + id + "/library_hero.jpg"]);
    }
    function imgOf(list, cls, none) {
        const urls = list.filter((u, i) => u && list.indexOf(u) === i);
        const i = el("img", cls);
        i.alt = "";
        i.decoding = "async";
        const next = () => {
            const u = urls.shift();
            if (typeof u === "function") u().then((x) => { if (x) i.src = x; else next(); });
            else if (u) i.src = u;
            else { i.remove(); if (none) none(); }
        };
        i.addEventListener("error", next);
        next();
        return i;
    }

    let genres = { lang: LANG };
    const CS = () => window.sdCache || { ready: Promise.resolve(), getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, removeItem: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };
    function readGenres() {
        let g = {};
        try {
            const parsed = JSON.parse(CS().getItem(G_KEY) || "{}");
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) g = parsed;
        } catch (e) { g = {}; }
        if (g.lang !== LANG) return;
        const now = Date.now();
        Object.keys(g).forEach((k) => {
            if (k !== "lang" && g[k] && now - g[k].t < G_TTL && !genres[k]) genres[k] = g[k];
        });
    }
    readGenres();
    CS().ready.then(readGenres);
    function saveGenres() {
        const keys = Object.keys(genres).filter((k) => k !== "lang");
        if (keys.length > G_MAX) {
            keys.sort((a, b) => (genres[a].t || 0) - (genres[b].t || 0));
            for (let i = 0; i < keys.length - G_MAX; i++) delete genres[keys[i]];
        }
        try { CS().setItem(G_KEY, JSON.stringify(genres)); } catch (e) {}
    }
    /* Early Access is a genre in the store; the card has its own mark for it. */
    const EARLY_GENRE = "70", EARLY_NAME = /^(early access|erken erişim)$/i;
    const asking = {};
    function genresOf(id) {
        const g = genres[id];
        if (g && Date.now() - g.t < G_TTL) return Promise.resolve(g.g);
        if (asking[id]) return asking[id];
        const f = O.fetch ? O.fetch.bind(O) : fetch;
        const sig = typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined;
        asking[id] = f("https://store.steampowered.com/api/appdetails?appids=" + id + "&filters=genres&l=" + LANG, { signal: sig })
            .then((r) => (r.ok ? r.json() : null))
            .then((j) => {
                const d = j && j[id];
                if (!d) return [];
                const list = d.success && d.data && d.data.genres ? d.data.genres.filter((x) => String(x.id) !== EARLY_GENRE).map((x) => x.description).filter(Boolean) : [];
                genres[id] = { t: Date.now(), g: list };
                saveGenres();
                return list;
            }, () => [])
            .finally(() => { delete asking[id]; });
        return asking[id];
    }

    function hours(h) {
        if (h > 0 && h < 1) return T.m(String(Math.max(1, Math.round(h * 60))));
        return T.h(h >= 100 ? Math.round(h).toLocaleString(NUM) : h.toLocaleString(NUM, { maximumFractionDigits: 1 }));
    }
    const played = (ov) => (Number(ov.minutes_playtime_forever) || 0) / 60;
    function diskText(ov) {
        let v = Number(ov.size_on_disk) || 0, i = 0;
        if (!(v > 0)) return "";
        const u = ["B", "KB", "MB", "GB", "TB"];
        while (v >= 1000 && i < u.length - 1) { v /= 1024; i++; }
        return v.toLocaleString(NUM, { maximumFractionDigits: i > 2 && v < 100 ? 1 : 0 }) + " " + u[i];
    }
    function achText(id) {
        try {
            const a = O.appAchievementProgressCache.m_achievementProgress.mapCache.get(id);
            return a && a.total > 0 ? a.unlocked + " / " + a.total : "";
        } catch (e) { return ""; }
    }
    /* The same score as on the game page. */
    function steamScore(ov) {
        const r = window.sdSteamScore && window.sdSteamScore.of(ov);
        return r && r.v > 0 ? String(Math.round(r.v)) : "";
    }
    function yearOf(ov) {
        const t = Number(ov.rt_original_release_date) || Number(ov.rt_steam_release_date) || 0;
        if (t > 31536000) {
            const y = new Date(t * 1000).getFullYear();
            return t * 1000 > Date.now() ? y + " · " + T.soon : String(y);
        }
        return "";
    }

    let card = null, cardFor = 0, timer = 0, early = 0, hovered = null;
    function hide() {
        if (early) { clearTimeout(early); early = 0; }
        const shown = !!(card && card.classList.contains("is-on"));
        if (!timer && !cardFor && !shown) return;
        if (timer) { clearTimeout(timer); timer = 0; }
        cardFor = 0;
        if (shown) card.classList.remove("is-on");
    }
    /* A number with its name under it. Without a number: a gray bar in its place while it is on its way. */
    function fact(value, name) {
        const f = el("div", "sd-ghc-fact" + (value ? "" : " is-wait"));
        f.append(el("b", "", value || ""), el("span", "", name));
        return f;
    }
    function row(list) {
        const box = el("div", "sd-ghc-facts");
        box.style.setProperty("--sd-n", String(list.length));
        box.append(...list);
        return box;
    }
    /* The time played beside the next time to reach: the story, the extras, then everything. */
    function soFar(vals, you) {
        const all = vals.filter((v) => v > 0).sort((a, b) => a - b), next = all.find((v) => v > you) || all[all.length - 1];
        return next ? hours(you) + " / " + hours(next) : "";
    }
    function paintTimes(box, d, ov) {
        const vals = d ? [d.comp_main, d.comp_plus, d.comp_100].map((v) => (v > 0 ? Number(v) : 0)) : [0, 0, 0];
        const bar = d ? window.sdReviews.bar(vals, played(ov)) : el("div", "sd-progress-bar");
        if (!d) bar.append(el("i", "sd-progress-seg"));
        const mark = bar.querySelector(".sd-progress-mark");
        if (mark) mark.remove();
        const head = el("div", "sd-ghc-head", T.progress);
        head.append(el("span", "", d ? soFar(vals, played(ov)) : ""));
        box.replaceChildren(head, bar);
    }
    /* An answer can change the open card: what stays slides to its new place. */
    function glide(change) {
        const c = card, was = new Map([c, ...c.querySelectorAll(".sd-ghc-fact")].map((n) => [n, n.getBoundingClientRect()])), before = was.get(c);
        change();
        place();
        const after = c.getBoundingClientRect();
        if (before.height === after.height || root.dataset.sdMotion === "off" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        was.forEach((a, n) => {
            if (!n.isConnected) return;
            const b = n.getBoundingClientRect(), own = n === c;
            const x = own ? 0 : a.left - before.left - (b.left - after.left), y = own ? before.top - after.top : a.top - before.top - (b.top - after.top);
            if (x || y) n.animate([{ transform: "translate(" + x + "px, " + y + "px)" }, { transform: "none" }], { duration: 200, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
        });
    }
    function build(ov, byFriends) {
        const id = ov.appid, how = byFriends && size() === "compact" ? "standard" : size(), full = how === "detailed", steam = id > 0 && id < 2147483648, R = window.sdReviews;
        const now = (f) => (x) => { if (cardFor === id && card === c) glide(() => f(x)); };
        const c = el("div", "sd-ghc is-" + how);
        const score = steam ? steamScore(ov) : "", time = hours(played(ov)), y = yearOf(ov);
        const name = el("div", "sd-ghc-name", clean(ov.display_name || ""));
        if (how === "compact") {
            const l = el("div", "sd-ghc-side"), sub = el("div", "sd-ghc-year", y ? y + " · " : "");
            sub.append(el("b", "", played(ov) > 0 ? T.for(time) : T.never));
            l.append(name, sub);
            c.append(l);
            if (score) c.append(fact(score, T.steam));
            return c;
        }
        const top = el("div", "sd-ghc-top"), body = el("div", "sd-ghc-body");
        top.append(imgOf(arts(ov), "sd-ghc-art", () => top.classList.add("no-art")));
        const line = el("div", "sd-ghc-year"), sub = el("span", "", y), early = steam && !!window.sdEarly && window.sdEarly.is(id);
        line.append(sub);
        if (early) { line.classList.add("has-early"); line.append(window.sdEarly.pill()); }
        body.append(name);
        if (y || steam) body.append(line);
        c.append(top, body);
        if (steam) {
            genresOf(id).then(now((list) => {
                const g = (list || []).filter((x) => !EARLY_NAME.test(x)).slice(0, early ? 2 : 3).join(", ");
                if (g) sub.textContent = y ? y + " · " + g : g;
                else if (!y && !early) line.remove();
            }));
        }
        const known = full && R && steam ? R.critics(id) : null, ask = full && R && steam && !known && R.canAskCritics();
        const mc = R && steam ? R.metacritic(id) || (known && known.mc) || 0 : 0;
        const disk = diskText(ov), ach = full && steam ? achText(id) : "";
        const third = known && known.oc > 0 ? fact(String(known.oc), "OpenCritic") : ask ? fact("", "OpenCritic") : null;
        const steamFact = score && fact(score, "Steam");
        let scores = [steamFact, mc && fact(String(mc), "Metacritic"), third].filter(Boolean), times = null;
        const spent = played(ov) > 0 ? fact(time, T.played) : fact(T.not, T.notPlayed), own = [ach && fact(ach, T.ach), disk && fact(disk, T.disk)].filter(Boolean);
        /* What is not known takes no room: up to three facts share one row, more get a row for the scores and one for you. */
        function arrange() {
            body.querySelectorAll(":scope > .sd-ghc-facts, :scope > .sd-ghc-hltb").forEach((n) => n.remove());
            const mine = times ? own : [spent, ...own], one = scores.length + mine.length <= 3;
            [spent, ...own].forEach((f) => f.classList.toggle("is-first", one && scores.length > 0 && f === mine[0]));
            /* Beside other scores "Steam" says enough; alone it does not. */
            if (steamFact) steamFact.lastChild.textContent = scores.length > 1 ? "Steam" : T.steam;
            const rows = one ? [scores.concat(mine)] : [scores, mine];
            if (rows[0].length) body.append(row(rows[0]));
            if (times) body.append(times);
            if (rows[1] && rows[1].length) body.append(row(rows[1]));
        }
        if (R) {
            const have = R.times(id);
            if (R.hasTimes(have) || (!have && R.canAskTimes())) {
                times = el("div", "sd-ghc-hltb");
                paintTimes(times, have, ov);
                if (!have) R.askTimes(id).then(now((d) => { if (R.hasTimes(d)) paintTimes(times, d, ov); else { times = null; arrange(); } }));
            }
        }
        if (ask) {
            R.askCritics(id).then(now((d) => {
                scores = scores.filter((f) => f !== third);
                if (d && d.mc > 0 && !mc) scores.push(fact(String(d.mc), "Metacritic"));
                if (d && d.oc > 0) scores.push(fact(String(d.oc), "OpenCritic"));
                arrange();
            }));
        }
        arrange();
        if (steam && byFriends && window.__sdFriendsOf) window.__sdFriendsOf(id).then(now((v) => { const b = friendsBox(v); if (b) c.append(b); }), () => {});
        return c;
    }
    /* In the "Friends Playing" order: who plays it, those of the last two weeks first. */
    const BY_FRIENDS = 10, FEW = 6;
    function friendsBox(v) {
        const all = new Map(), add = (list, now) => (list || []).forEach((x) => { const o = all.get(x[0]) || { acc: x[0], now: false, m2: 0, m: 0 }; o.now = o.now || now; o.m2 = Math.max(o.m2, x[1]); o.m = Math.max(o.m, x[2]); all.set(x[0], o); });
        add(v.inGame, true); add(v.recent, false); add(v.ever, false);
        let list = [...all.values()].filter((x) => x.now || x.m2 > 0);
        const lately = list.length > 0;
        if (!lately) list = [...all.values()].filter((x) => x.m > 0);
        if (!list.length) return null;
        list.sort((a, b) => (lately ? b.now - a.now || b.m2 - a.m2 : 0) || b.m - a.m);
        const box = el("div", "sd-ghc-friends"), head = el("div", "sd-ghc-head", T.friends);
        head.append(el("span", "", lately ? T.lately : T.ever));
        box.append(head);
        list.slice(0, FEW).forEach((x) => {
            const p = (v.people && v.people[x.acc]) || {}, r = el("div", "sd-ghc-friend" + (x.now ? " is-now" : "")), t = lately ? x.m2 : x.m;
            if (p.av) { const i = el("img"); i.alt = ""; i.src = p.av; r.append(i); } else r.append(el("i"));
            r.append(el("span", "sd-ghc-fname", p.n || "?"), el("b", "", t > 0 ? hours(t / 60) : x.now ? T.playing : ""));
            box.append(r);
        });
        if (list.length > FEW) box.append(el("div", "sd-ghc-more", T.more(list.length - FEW)));
        return box;
    }
    /* Before the card opens: the answers that take a moment. */
    function warm(cover) {
        const how = size();
        if ((how !== "detailed" && how !== "standard") || cover !== hovered) return;
        const id = appOf(cover), R = window.sdReviews;
        if (id && window.__sdFriendsOf && sortOf(cover) === BY_FRIENDS) window.__sdFriendsOf(id).catch(() => {});
        if (!id || !R) return;
        if (!R.times(id)) R.askTimes(id);
        if (id > 0 && id < 2147483648) {
            genresOf(id);
            if (how === "detailed" && !R.critics(id)) R.askCritics(id);
        }
    }
    let anchor = null;
    function place() {
        if (!card || !anchor || !anchor.isConnected) return;
        const r = anchor.getBoundingClientRect();
        const w = card.offsetWidth, h = card.offsetHeight, gap = 14;
        const vx = document.getElementById("sd-vx");
        let minX = 8, maxX = innerWidth - 8;
        if (vx) {
            const b = vx.getBoundingClientRect();
            if (b.width > 0) { if (b.left < innerWidth / 2) minX = b.right + 8; else maxX = b.left - 8; }
        }
        let x = r.right + gap;
        if (x + w > maxX) x = r.left - gap - w;
        if (x < minX) x = Math.max(minX, Math.min(maxX - w, r.right + gap));
        let y = r.top + (r.height - h) / 2;
        let minY = 8;
        const scroll = anchor.closest(".ContainerScroll");
        const bar = scroll && scroll.querySelector("._2rqTSCLSSEycEiuCS_OkpX[data-sd-tb]");
        if (bar) { const b = bar.getBoundingClientRect(); if (b.bottom > minY) minY = b.bottom + 8; }
        y = Math.max(minY, Math.min(innerHeight - 8 - h, y));
        card.style.left = Math.round(x) + "px";
        card.style.top = Math.round(y) + "px";
        card.classList.toggle("is-left", x < r.left);
    }
    function show(cover) {
        if (!on() || !cover.isConnected || cover !== hovered) return;
        const id = appOf(cover);
        if (!id) return;
        try { if (O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname === "/library/app/" + id) return; } catch (e) {}
        const ov = overview(id);
        if (!ov) return;
        if (card) card.remove();
        cardFor = id;
        anchor = cover;
        card = build(ov, sortOf(cover) === BY_FRIENDS);
        document.body.append(card);
        place();
        requestAnimationFrame(() => { if (card && cardFor === id) { place(); card.classList.add("is-on"); } });
    }

    document.addEventListener("mouseover", (e) => {
        let c = e.target && e.target.closest ? e.target.closest(COVER) : null;
        if (c && (c.matches(SKIP) || c.closest(SKIP))) c = null;
        if (c === hovered) return;
        hovered = c;
        hide();
        if (!c || !on()) return;
        timer = setTimeout(() => show(c), DELAY);
        early = setTimeout(() => warm(c), EARLY);
    }, true);
    root.addEventListener("mouseleave", () => { hovered = null; hide(); });
    ["pointerdown", "contextmenu", "dragstart", "wheel", "keydown"].forEach((t) => document.addEventListener(t, hide, true));
    document.addEventListener("scroll", hide, { capture: true, passive: true });
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", () => { if (document.hidden) hide(); });
    document.addEventListener("transitionend", (e) => { if (cardFor && anchor && e.target === anchor) place(); }, true);
})();
