/* Big Picture: art, facts, scores and trailer of the game you are on; Steam's covers, buttons and tabs stay. */
(function () {
    "use strict";
    if (window.__sdBigPicture) return;
    window.__sdBigPicture = true;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const root = document.documentElement;
    const LANG = (/[?&]LANGUAGE=(\w+)/.exec((O.location && O.location.search) || "") || [])[1] || "english";
    const TR = /^tur/i.test(LANG), NUM = TR ? "tr-TR" : "en-US";
    const T = TR
        ? { h: (n) => n + " sa", m: (n) => n + " dk", progress: "İlerleme", played: "Oynama süresi", ach: "Başarım", last: "Son oynama", never: "Hiç", today: "Bugün", yesterday: "Dün", released: "Çıkış", out: "Çıkacak", open: "Büyüt", close: "Kapat", on: "Sesi aç", off: "Sesi kapat", steam: "Steam puanı" }
        : { h: (n) => n + "h", m: (n) => n + "m", progress: "Progress", played: "Play time", ach: "Achievements", last: "Last played", never: "Never", today: "Today", yesterday: "Yesterday", released: "Released", out: "Comes out", open: "Enlarge", close: "Close", on: "Unmute", off: "Mute", steam: "Steam score" };

    /* Steam's parts this stands beside. */
    const HOME = ".l3JGrIrMK00-", HERO = ".Ii-H-52Dzjw-";
    const PAGE = ".aqfOaplliDM-", BAR = ".XzQVNZx-stM-", VIEWS = "._85W1mzCisHc-";
    const LOOP = "https://steamloopback.host", CDN = "https://shared.fastly.steamstatic.com/store_item_assets/", VIDEO = "https://video.fastly.steamstatic.com/store_trailers/";
    const OK = 1, CANCEL = 2, SOUND = 4, LEFT = 11, RIGHT = 12, ROW = 2;
    const REST = 2000, SHOTS = 6;

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    const $ = (s, r) => (r || document).querySelector(s);
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const within = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), wait(ms).then(() => null)]);
    const isSteam = (id) => id > 0 && id < 2147483648;
    const overview = (id) => { try { return O.appStore.GetAppOverviewByAppID(id) || null; } catch (e) { return null; } };
    const instance = () => { try { return O.SteamUIStore.WindowStore.GamepadUIMainWindowInstance || null; } catch (e) { return null; } };
    const path = () => { try { return instance().m_history.location.pathname; } catch (e) { return ""; } };
    const pageId = () => Number((/^\/library\/app\/(\d+)\/?$/.exec(path()) || [])[1]) || 0;

    /* Left out here so that Steam's own look stays: the font and the scores. */
    let faces = Promise.resolve();
    (function parts() {
        const files = { Outfit: "Outfit", Inter: "Inter", "IBM Plex Sans": "IBMPlexSans" };
        let name = "Outfit";
        try { const c = O.PLUGIN_LIST.core; name = c.conditionals[c.activeTheme.native].Font || name; } catch (e) {}
        const own = $('link[href*="/bigpicture/BigPicture.css"]');
        if (!own) return;
        const base = own.href.split("bigpicture/")[0];
        if (files[name]) {
            const l = el("link");
            l.rel = "stylesheet";
            l.href = base + "config/font/" + files[name] + ".css";
            document.head.append(l);
        }
        faces = new Promise((ok) => {
            const s = el("script");
            s.src = base + "webkit/RatingFaces.js";
            s.onload = s.onerror = ok;
            document.head.append(s);
        });
    })();

    /* Steam's menu and the quick access menu are pages of their own without the theme: they get its files here. */
    function viewOf(node) {
        const k = Object.keys(node).find((x) => x.indexOf("__reactFiber") === 0);
        let f = k ? node[k] : null;
        for (let n = 0; f && n < 10; n++, f = f.return) {
            for (let h = f.memoizedState, j = 0; h && j < 30; h = h.next, j++) {
                const m = h.memoizedState;
                for (const c of [m, m && m.current, Array.isArray(m) && m[0]]) if (c && typeof c.GetRenderElement === "function") return c;
            }
        }
        return null;
    }
    function menus(n) {
        const own = $('link[href*="/bigpicture/BigPicture.css"]'), base = own ? own.href.split("bigpicture/")[0] : "";
        let found = 0;
        if (base) document.querySelectorAll(VIEWS).forEach((node) => {
            const v = viewOf(node), e = v && v.GetRenderElement(), doc = e && e.ownerDocument;
            if (!doc || !doc.head || !/^(MainMenu|QuickAccess)/.test(doc.title)) return;
            found++;
            if (doc.documentElement.hasAttribute("data-sd-menu")) return;
            doc.documentElement.setAttribute("data-sd-menu", "");
            const links = [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.href).filter((h) => h.indexOf(base) === 0 && /^(themes|config\/accent|config\/font)\/[^/]+\.css/.test(h.slice(base.length)));
            if (!links.some((h) => h.indexOf(base + "themes/") === 0)) links.unshift(base + "themes/Dark.css");
            links.concat(base + "overlay/PadMenu.css").forEach((h) => {
                const l = doc.createElement("link");
                l.rel = "stylesheet";
                l.href = h;
                doc.head.append(l);
            });
        });
        if (found < 2 && n < 20) setTimeout(menus, 500, n + 1);
    }
    menus(0);

    /* Steam's Game Slideshow, a page of its own: a large clock, the date and the game's name. */
    const SLIDES = ".b5vsE-jHDq0- > .xHfPnCn4bHY-", LOGO = ".SfjkjarlDZ0- img";
    function saver(node, n) {
        const own = $('link[href*="/bigpicture/BigPicture.css"]'), v = own && viewOf(node), e = v && v.GetRenderElement(), doc = e && e.ownerDocument;
        const slides = doc && doc.head && $(SLIDES, doc);
        if (!slides) { if (own && n < 40 && node.isConnected) setTimeout(saver, 250, node, n + 1); return; }
        if (doc.documentElement.hasAttribute("data-sd-saver")) return;
        const win = doc.defaultView, base = own.href.split("bigpicture/")[0];
        const box = el("div", "sd-ss is-away"), clock = el("div", "sd-ss-clock"), time = el("div", "sd-ss-time"), day = el("div", "sd-ss-date"), name = el("div", "sd-ss-name");
        clock.append(time, day);
        box.append(clock, name);
        (function tick() {
            const now = new Date();
            let full = TR;
            try { full = O.settingsStore.friendSettings.b24HourClock; } catch (x) {}
            time.textContent = now.toLocaleTimeString(NUM, full ? { hour: "2-digit", minute: "2-digit", hourCycle: "h23" } : { hour: "numeric", minute: "2-digit" });
            day.textContent = now.toLocaleDateString(NUM, { weekday: "long", day: "numeric", month: "long" });
            win.setTimeout(tick, 60050 - now.getTime() % 60000);
        })();
        let turn = 0;
        function slide(panel) {
            const right = turn % 2 === 1, step = turn % 6, first = !turn++;
            panel.dataset.sdClock = right ? "right" : "left";
            box.classList.add("is-away");
            win.setTimeout(() => {
                if (!panel.isConnected) return;
                const img = $("img", panel), logo = $(LOGO, panel), ov = overview(Number((/\/(?:screenshots|libraryhero|assets|customimages)\/(\d+)/.exec((img && img.src) || "") || [])[1]) || 0);
                const called = (ov && ov.display_name) || (img && img.alt) || "";
                name.textContent = logo && !(logo.complete && !logo.naturalWidth) ? "" : called;
                if (logo) logo.addEventListener("error", () => { if (panel.isConnected) name.textContent = called; }, { once: true });
                box.classList.toggle("is-right", right);
                box.classList.toggle("has-logo", !!logo);
                box.style.setProperty("--sd-step", step);
                box.classList.remove("is-away");
            }, first ? 300 : 900);
        }
        const css = [...document.querySelectorAll('link[href*="/config/font/"]')].map((l) => l.href).concat(base + "bigpicture/Screensaver.css").map((h) => new Promise((ok) => {
            const l = doc.createElement("link");
            l.rel = "stylesheet";
            l.href = h;
            l.onload = () => ok(true);
            l.onerror = () => ok(false);
            doc.head.append(l);
        }));
        doc.documentElement.setAttribute("data-sd-saver", "");
        Promise.all(css).then((ok) => {
            if (!ok[ok.length - 1]) return;
            doc.body.append(box);
            if (slides.firstElementChild) slide(slides.firstElementChild);
            new win.MutationObserver((list) => { for (const m of list) for (const p of m.addedNodes) if (p.nodeType === 1) slide(p); }).observe(slides, { childList: true });
        });
    }

    const local = (u) => (/^\//.test(u) ? LOOP + u : u);
    const custom = (fn, ov) => { try { return (O.appStore[fn](ov) || []).map(local); } catch (e) { return []; } };
    /* The address of a new game's picture is only in the details Steam loads when asked. */
    const hero = (id) => async () => {
        const D = O.appDetailsStore, url = () => { try { return D.GetAppDetails(id).libraryAssets.strHeroURL || ""; } catch (e) { return ""; } };
        if (!url()) try { await Promise.race([D.RequestAppDetails(id), new Promise((ok) => setTimeout(ok, 3000))]); } catch (e) {}
        return local(url());
    };
    const arts = (ov) => custom("GetCustomHeroImageURLs", ov).concat(hero(ov.appid),
        isSteam(ov.appid) ? [LOOP + "/assets/" + ov.appid + "/library_hero.jpg", CDN + "steam/apps/" + ov.appid + "/library_hero.jpg"] : []);
    const logos = (ov) => custom("GetCustomLogoImageURLs", ov).concat(
        isSteam(ov.appid) ? [LOOP + "/assets/" + ov.appid + "/logo.png", CDN + "steam/apps/" + ov.appid + "/logo.png"] : []);
    async function picture(list, cls) {
        for (const u of list.filter((x, i) => x && list.indexOf(x) === i)) {
            const i = el("img", cls), src = typeof u === "function" ? await u() : u;
            if (!src) continue;
            i.alt = "";
            i.src = src;
            try { await i.decode(); return i; } catch (e) {}
        }
        return null;
    }

    /* One question to the Store for a game: description, developer, reviews, screenshots and trailers. */
    const asked = new Map();
    function store(id) {
        if (!isSteam(id)) return Promise.resolve(null);
        if (!asked.has(id)) {
            const q = { ids: [{ appid: id }], context: { language: LANG, country_code: "US" },
                data_request: { include_basic_info: true, include_reviews: true, include_screenshots: true, include_trailers: true } };
            const p = fetch("https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=" + encodeURIComponent(JSON.stringify(q)), { credentials: "omit", signal: AbortSignal.timeout(10000) })
                .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
                .then((j) => (j.response && j.response.store_items && j.response.store_items[0]) || null);
            asked.set(id, p);
            p.catch(() => asked.delete(id));
            if (asked.size > 60) asked.delete(asked.keys().next().value);
        }
        return asked.get(id).catch(() => null);
    }
    const timesOf = new Map();
    function times(ov) {
        const id = ov.appid;
        if (!timesOf.has(id)) {
            let ask = Promise.resolve(null);
            try {
                const M = O.Millennium || window.Millennium;
                if (M && typeof M.callServerMethod === "function") ask = within(M.callServerMethod("hltb-for-millennium", "GetHltbData", { app_id: id, fallback_name: String(ov.display_name || ""), force_refresh: false }), 12000);
            } catch (e) {}
            timesOf.set(id, ask.then((r) => {
                const j = typeof r === "string" ? JSON.parse(r) : r, d = j && j.success && j.data;
                return d ? [d.comp_main, d.comp_plus, d.comp_100].map(Number).filter((n) => n > 0).sort((a, b) => a - b) : [];
            }).catch(() => []));
        }
        return timesOf.get(id);
    }
    async function achievements(id) {
        if (!isSteam(id)) return null;
        try {
            const a = O.appAchievementProgressCache.m_achievementProgress.mapCache.get(id);
            if (a && a.total > 0) return [a.unlocked, a.total];
        } catch (e) {}
        try {
            const r = await within(O.SteamClient.Apps.GetMyAchievementsForApp(String(id)), 4000);
            const l = r && r.data && r.data.rgAchievements;
            return Array.isArray(l) && l.length ? [l.filter((x) => x.bAchieved).length, l.length] : null;
        } catch (e) { return null; }
    }
    /* Metacritic and OpenCritic come from IsThereAnyDeal, only with the user's own key. */
    const critics = new Map();
    function criticsOf(id) {
        let key = "";
        try { key = (localStorage.getItem("sd-itad-key") || "").trim(); } catch (e) {}
        if (!key || !isSteam(id)) return Promise.resolve(null);
        if (!critics.has(id)) {
            const get = (u) => fetch("https://api.isthereanydeal.com/games/" + u + "&key=" + encodeURIComponent(key), { credentials: "omit", signal: AbortSignal.timeout(8000) })
                .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
            const p = get("lookup/v1?appid=" + id).then((l) => (l && l.found && l.game ? get("info/v2?id=" + encodeURIComponent(l.game.id)) : null)).then((g) => {
                const of = (re) => { const x = ((g && g.reviews) || []).find((v) => re.test(String(v.source || ""))); return x && x.score > 0 ? Math.min(100, Math.round(x.score)) : 0; };
                return { mc: of(/^metascore$/i), oc: of(/^opencritic$/i) };
            });
            critics.set(id, p);
            p.catch(() => critics.delete(id));
        }
        return critics.get(id).catch(() => null);
    }
    /* The same score as everywhere in the theme: the share of good reviews, weighed by their number. */
    function steamScore(ov, item) {
        const r = item && item.reviews && item.reviews.summary_filtered, p = Number(ov.review_percentage_without_bombs) || Number(ov.review_percentage_with_bombs) || (r && r.percent_positive) || 0;
        const n = (r && r.review_count) || 0;
        return p > 0 && n > 0 && window.sdRating ? Math.round(window.sdRating.steam(p, n)) : 0;
    }

    function hours(h) {
        if (h > 0 && h < 1) return T.m(Math.max(1, Math.round(h * 60)));
        return T.h(h >= 100 ? Math.round(h).toLocaleString(NUM) : h.toLocaleString(NUM, { maximumFractionDigits: 1 }));
    }
    const dayOf = (d) => Math.round(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5);
    const date = (t, year) => new Date(t * 1000).toLocaleDateString(NUM, { day: "numeric", month: "short", year: year ? "numeric" : undefined });
    function lastPlayed(ov) {
        const t = Number(ov.rt_last_time_played) || 0;
        if (t < 864e3) return T.never;
        const d = new Date(t * 1000), now = new Date(), ago = dayOf(now) - dayOf(d);
        return ago <= 0 ? T.today : ago === 1 ? T.yesterday : date(t, d.getFullYear() !== now.getFullYear());
    }
    function minutes(ov) {
        let m = Number(ov.minutes_playtime_forever) || 0;
        try { if (!isSteam(ov.appid) && O.__sdPlay) m = Math.max(m, O.__sdPlay.total(ov.appid)); } catch (e) {}
        return m;
    }
    function fact(name, value, of, part) {
        const f = el("div", "sd-bp-fact"), b = el("b", "", value);
        if (of) b.append(el("i", "", " / " + of));
        f.append(el("span", "", name), b);
        if (part != null) {
            const t = el("span", "sd-bp-track"), i = el("span", "sd-bp-fill");
            i.style.width = (Math.min(1, Math.max(0, part)) * 100).toFixed(1) + "%";
            t.append(i);
            f.append(t);
        }
        return f;
    }
    async function facts(ov, full) {
        const you = minutes(ov) / 60, box = el("div", "sd-bp-facts");
        const [t, a] = await Promise.all([within(times(ov), 2500), achievements(ov.appid)]);
        const next = t && t.length ? t.find((v) => v > you) || t[t.length - 1] : 0;
        if (next) box.append(fact(T.progress, you > 0 ? hours(you) : T.h(0), hours(next), you / next));
        else if (you > 0) box.append(fact(T.played, hours(you)));
        if (a) box.append(fact(T.ach, a[0].toLocaleString(NUM), a[1].toLocaleString(NUM), a[0] / a[1]));
        box.append(fact(T.last, lastPlayed(ov)));
        const out = Number(ov.rt_original_release_date) || Number(ov.rt_steam_release_date) || 0;
        if (full && out > 31536000) box.append(fact(out * 1000 > Date.now() ? T.out : T.released, date(out, true)));
        return box;
    }
    async function title(ov) {
        return (await picture(logos(ov), "sd-bp-logo")) || el("div", "sd-bp-name", ov.display_name || "");
    }

    /* Setting "Big Picture Trailer": off, muted (no value) or with sound. */
    const sound = () => getComputedStyle(root).getPropertyValue("--sd-bp-video").trim();
    let chosen = null, film = null;
    const loud = () => (chosen === null ? sound() === "sound" : chosen);
    /* A game runs, or Steam's screensaver is on: then there is no film. */
    const playing = () => { try { return O.SteamUIStore.RunningApps.length > 0 || !!document.querySelector("#ScreensaverPopup, #ScreensaverBrowser"); } catch (e) { return false; } };
    const fullTree = () => {
        try { return instance().m_FocusNavContext.m_rgGamepadNavigationTrees.find((t) => t.Window === window && !t.Parent && t.id === "GamepadUI_Full_Root") || null; } catch (e) { return null; }
    };

    async function manifest(url) {
        const r = await fetch(url, { credentials: "omit", signal: AbortSignal.timeout(10000) });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const x = new DOMParser().parseFromString(await r.text(), "text/xml"), base = url.replace(/[^/]*$/, "");
        const len = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:([\d.]+)S)?$/.exec(x.documentElement.getAttribute("mediaPresentationDuration") || "") || [];
        const total = (Number(len[1]) || 0) * 3600 + (Number(len[2]) || 0) * 60 + (Number(len[3]) || 0);
        const tracks = [...x.querySelectorAll("Representation")].map((n) => {
            const s = n.querySelector("SegmentTemplate") || n.parentNode.querySelector("SegmentTemplate"), id = n.getAttribute("id");
            const at = (a) => n.getAttribute(a) || n.parentNode.getAttribute(a) || "";
            if (!s || !s.getAttribute("initialization")) return null;
            const step = Number(s.getAttribute("duration")) / (Number(s.getAttribute("timescale")) || 1), first = Number(s.getAttribute("startNumber") || 1);
            const file = (t, k) => base + t.replace("$RepresentationID$", id).replace(/\$Number(?:%0(\d+)d)?\$/, (m, w) => String(k).padStart(Number(w) || 1, "0"));
            return { type: at("mimeType") + '; codecs="' + at("codecs") + '"', video: /^video/.test(at("mimeType")), height: Number(at("height")) || 0,
                count: Math.ceil(total / step), init: file(s.getAttribute("initialization"), 0), part: (k) => file(s.getAttribute("media"), first + k) };
        }).filter((t) => t && t.count > 0 && MediaSource.isTypeSupported(t.type));
        const need = innerHeight * devicePixelRatio * 0.7, v = tracks.filter((t) => t.video).sort((a, b) => a.height - b.height);
        return { total: total, video: v.find((t) => t.height >= need) || v[v.length - 1], audio: tracks.find((t) => !t.video) };
    }
    /* Only the next few seconds are kept ready, so a trailer nobody watches costs little. */
    function feed(ms, video, track, stop) {
        const buf = ms.addSourceBuffer(track.type);
        let k = -1, busy = false, tries = 0;
        const ahead = () => { const b = buf.buffered; return b.length ? b.end(b.length - 1) - video.currentTime : 0; };
        const more = async () => {
            if (busy || stop.aborted || k >= track.count || (k >= 0 && ahead() > 12)) return;
            busy = true;
            try {
                const r = await fetch(k < 0 ? track.init : track.part(k), { credentials: "omit", signal: stop });
                if (!r.ok) throw new Error("HTTP " + r.status);
                const data = await r.arrayBuffer();
                if (stop.aborted) return;
                await new Promise((ok, bad) => {
                    buf.addEventListener("updateend", ok, { once: true });
                    buf.addEventListener("error", bad, { once: true });
                    buf.appendBuffer(data);
                });
                k++;
                tries = 0;
            } catch (e) {
                if (stop.aborted) return;
                if (++tries > 3) k = track.count;
            }
            busy = false;
            if (!stop.aborted) { feedEnd(); more(); }
        };
        const feedEnd = () => { me.done = k >= track.count; if (me.done && me.end) me.end(); };
        const me = { more: more, done: false, end: null };
        return me;
    }
    /* host: where the film lies. After a rest on the game, its first trailer fades in, plays once and leaves again. */
    function Film(host, id, rest) {
        const stop = new AbortController(), gone = () => stop.signal.aborted;
        let video = null, un = null, ramp = 0, clock = 0, seen = true;
        const hint = () => {
            if (un) un();
            const t = fullTree();
            un = t ? t.RegisterGlobalButtonHandler(SOUND, () => { chosen = !loud(); volume(); hint(); }, loud() ? T.off : T.on) : null;
        };
        function volume() {
            clearInterval(ramp);
            if (!video) return;
            if (loud() && video.muted) { video.volume = 0; video.muted = false; }
            const v = video, to = loud() ? 0.6 : 0;
            ramp = setInterval(() => {
                const next = v.volume + Math.sign(to - v.volume) * 0.05;
                v.volume = Math.max(0, Math.min(1, Math.abs(to - next) < 0.05 ? to : next));
                if (v.volume === to) { clearInterval(ramp); if (!to) v.muted = true; }
            }, 40);
        }
        /* It rests while something else has the screen: a menu, another program, the lower part of the page. */
        const sync = () => {
            if (!video || gone()) return;
            if (playing()) { end(); return; }
            const run = seen && !document.hidden && document.hasFocus();
            if (run && video.paused && !video.ended) video.play().catch(() => {});
            else if (!run && !video.paused) video.pause();
        };
        const eye = new IntersectionObserver((l) => { seen = l[l.length - 1].intersectionRatio > 0.35; sync(); }, { threshold: [0, 0.35, 0.7] });
        function end() {
            if (gone()) return;
            stop.abort();
            eye.disconnect();
            clearInterval(ramp);
            if (un) un();
            clearInterval(clock);
            if (!video) return;
            const v = video;
            v.classList.remove("is-on");
            v.muted = true;
            setTimeout(() => { v.pause(); const u = v.src; v.removeAttribute("src"); v.load(); URL.revokeObjectURL(u); v.remove(); }, 700);
        }
        (async () => {
            /* Passing by a cover asks nothing. */
            await wait(rest / 2);
            if (gone() || sound() === "off") return;
            const item = store(id);
            await wait(rest / 2);
            const t = (((await item) || {}).trailers || {}).highlights, ways = ((t && t[0]) || {}).adaptive_trailers || [];
            const file = (ways.find((w) => w.encoding === "dash_h264") || ways.find((w) => w.encoding === "dash_av1") || {}).cdn_path;
            if (!file || gone() || playing()) return;
            const m = await manifest(VIDEO + file);
            if (!m.video || gone() || !host.isConnected) return;
            const ms = new MediaSource(), v = el("video", "sd-bp-film");
            v.muted = true;
            v.volume = 0;
            v.disablePictureInPicture = true;
            v.src = URL.createObjectURL(ms);
            await new Promise((ok) => ms.addEventListener("sourceopen", ok, { once: true, signal: stop.signal }));
            if (gone()) return;
            ms.duration = m.total;
            const parts = [m.video, m.audio].filter(Boolean).map((x) => feed(ms, v, x, stop.signal));
            parts.forEach((p) => { p.end = () => { if (parts.every((x) => x.done) && ms.readyState === "open" && ![...ms.sourceBuffers].some((b) => b.updating)) ms.endOfStream(); }; p.more(); });
            v.addEventListener("timeupdate", () => parts.forEach((p) => p.more()));
            v.addEventListener("ended", end);
            v.addEventListener("error", end);
            v.addEventListener("playing", () => { v.classList.add("is-on"); hint(); if (loud()) volume(); }, { once: true });
            video = v;
            host.append(v);
            eye.observe(host);
            /* Steam's menus take the focus without an event, so it is looked at while a film is there. */
            clock = setInterval(sync, 500);
            sync();
        })().catch(end);
        return { id: id, host: host, end: end };
    }
    function roll(host, id, rest) {
        if (film && film.id === id && film.host === host) return;
        if (film) film.end();
        film = host && isSteam(id) ? Film(host, id, rest) : null;
    }

    function appOf(node) {
        const k = node && Object.keys(node).find((x) => x.startsWith("__reactFiber"));
        let f = k ? node[k] : null;
        for (let i = 0; f && i < 24; i++, f = f.return) {
            const p = f.memoizedProps;
            if (p && p.app && p.app.appid) return Number(p.app.appid);
            if (p && p.overview && p.overview.appid) return Number(p.overview.appid);
        }
        return 0;
    }
    let homeFor = 0, homeTimer = 0;
    function home(host) {
        const at = document.activeElement, cover = at && at.closest(HOME + " [role=listitem]");
        const id = cover ? appOf(at) : 0;
        let box = $(":scope > .sd-bp-home", host), sky = $(":scope > .sd-bp-sky", host);
        if (!sky) { sky = el("div", "sd-bp-sky"); host.prepend(sky); }
        if (!box) { box = el("div", "sd-bp-home"); host.append(box); homeFor = 0; }
        /* On the tabs the film waits out of sight for the way back. */
        if (!id) return;
        if (id === homeFor) { if (!film) roll(sky, id, REST); return; }
        homeFor = id;
        roll(sky, id, REST);
        const ov = overview(id);
        clearTimeout(homeTimer);
        homeTimer = setTimeout(async () => {
            if (!ov || homeFor !== id) return;
            const [t, f] = await Promise.all([title(ov), facts(ov, false)]);
            if (homeFor !== id || !box.isConnected) return;
            const next = el("div", "sd-bp-game");
            next.append(t, f);
            [...box.children].forEach((c) => { c.classList.add("is-off"); setTimeout(() => c.remove(), 220); });
            box.append(next);
        }, 140);
    }

    const nodeOf = (node) => {
        const t = fullTree();
        const list = t ? [t.Root] : [];
        while (list.length) {
            const n = list.pop();
            if (n.Element === node) return n;
            list.push(...n.m_rgChildren);
        }
        return null;
    };
    /* A screenshot in full size: left and right turn the pages, B or a click closes it. */
    function viewer(urls, k, back, done) {
        const box = el("div", "sd-bp-view"), img = el("img");
        const show = () => { img.src = urls[k]; };
        const close = () => { removeEventListener("vgp_onbuttondown", keys, true); removeEventListener("vgp_onbuttonup", eat, true); box.remove(); done(); if (back.isConnected) back.focus({ preventScroll: true }); };
        const eat = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };
        const keys = (e) => {
            const b = e.detail && e.detail.button;
            if (b > RIGHT) return;
            eat(e);
            if (b === CANCEL || b === OK) close();
            else if (b === LEFT || b === RIGHT) { k = (k + (b === RIGHT ? 1 : urls.length - 1)) % urls.length; show(); }
        };
        img.alt = "";
        show();
        box.append(img);
        box.addEventListener("click", close);
        addEventListener("vgp_onbuttondown", keys, true);
        addEventListener("vgp_onbuttonup", eat, true);
        ($(".BasicUI") || document.body).append(box);
    }
    /* The first screen is one piece: back from the tabs, all of it comes into view. */
    function toTop(node) {
        for (let e = node.parentElement; e; e = e.parentElement) {
            if (e.scrollTop > 0 && /auto|scroll/.test(getComputedStyle(e).overflowY)) { e.scrollTo({ top: 0, behavior: "smooth" }); return; }
        }
    }
    /* The screenshots join Steam's own way of moving with a controller, between the Play bar and the tabs. */
    function shots(info, item) {
        const list = ((item && item.screenshots && item.screenshots.all_ages_screenshots) || []).slice(0, SHOTS).map((s) => CDN + s.filename);
        if (list.length < 3) return;
        const size = (u, s) => u.replace(/(\.\d+x\d+)?\.jpg/, "." + s + ".jpg");
        const row = el("div", "sd-bp-shots"), full = list.map((u) => size(u, "1920x1080"));
        const cells = list.map((u, k) => {
            const b = el("div", "sd-bp-shot"), i = el("img");
            i.alt = "";
            i.decoding = "async";
            i.src = size(u, "600x338");
            b.tabIndex = 0;
            b.append(i);
            const act = (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (b.sdName) b.sdName(T.close);
                viewer(full, k, b, () => { if (b.sdName) b.sdName(T.open); });
            };
            b.addEventListener("click", act);
            b.addEventListener("vgp_onok", act);
            b.addEventListener("focus", () => toTop(b));
            row.append(b);
            return b;
        });
        info.append(row);
        try {
            const up = nodeOf(info.parentElement), t = up && up.Tree;
            if (!t) return;
            const line = t.CreateNode(up, null);
            line.SetProperties({ layout: ROW, scrollIntoViewWhenChildFocused: false });
            const drop = [t.RegisterNavigationItem(line, row)];
            cells.forEach((b) => {
                const n = t.CreateNode(line, null);
                b.sdName = (word) => n.SetProperties({ focusable: true, actionDescriptionMap: { [OK]: word } });
                b.sdName(T.open);
                drop.push(t.RegisterNavigationItem(n, b));
            });
            info.sdDrop = () => drop.reverse().forEach((f) => { try { f(); } catch (e) {} });
        } catch (e) {}
    }
    const CLOUD_FINE = [0, 1, 2, 3];
    function cloud(page, id) {
        let s = 0;
        try { s = O.appDetailsStore.GetAppDetails(id).eCloudStatus; } catch (e) {}
        page.classList.toggle("sd-bp-cloud", !CLOUD_FINE.includes(s));
    }
    let lastInfo = null;
    async function game(page, bar, id) {
        const ov = overview(id);
        if (!ov) return;
        page.dataset.sdBp = String(id);
        page.querySelectorAll(".sd-bp-art, .sd-bp-top, .sd-bp-info").forEach((n) => n.remove());
        if (lastInfo && lastInfo.sdDrop) lastInfo.sdDrop();
        const art = el("div", "sd-bp-art"), top = el("div", "sd-bp-top"), info = lastInfo = el("div", "sd-bp-info"), sub = el("div", "sd-bp-sub");
        const still = () => page.isConnected && page.dataset.sdBp === String(id) && info.isConnected;
        page.prepend(art);
        page.append(top);
        bar.after(info);
        cloud(page, id);
        roll(art, id, REST);
        picture(arts(ov), "sd-bp-pic").then((i) => { if (i && still()) art.prepend(i); });
        const words = el("p", "sd-bp-words"), scores = el("div", "sd-bp-facts sd-bp-scores"), slot = el("div", "sd-bp-slot");
        info.append(slot, words, scores);
        title(ov).then((t) => { if (still()) top.append(t, sub); });
        facts(ov, true).then((f) => { if (still()) slot.append(f); });
        const item = await store(id);
        await faces;
        if (!still()) return;
        const basic = (item && item.basic_info) || {}, by = (basic.developers || []).map((d) => d.name).filter(Boolean).slice(0, 2).join(", ");
        sub.textContent = by;
        let text = basic.short_description || "";
        if (!text) { try { text = O.appDetailsStore.GetDescriptions(id).strSnippet || ""; } catch (e) {} }
        words.textContent = text;
        shots(info, item);
        const s = steamScore(ov, item), mc = Number(ov.metacritic_score) || 0;
        const paint = (c) => {
            const m = mc || (c && c.mc) || 0, o = (c && c.oc) || 0;
            scores.replaceChildren(...[s && fact(m || o ? "Steam" : T.steam, String(s)), m && fact("Metacritic", String(Math.round(m))), o && fact("OpenCritic", String(o))].filter(Boolean));
        };
        paint(null);
        const c = await criticsOf(id);
        if (c && still()) paint(c);
    }

    let queued = 0;
    function look() {
        queued = 0;
        const id = pageId();
        if (id) {
            const pages = document.querySelectorAll(PAGE), page = pages[pages.length - 1], bar = page && $(BAR, page);
            if (bar && page.dataset.sdBp !== String(id)) game(page, bar, id);
            homeFor = 0;
            return;
        }
        const host = $(HOME);
        if (host && $(HERO, host)) home(host);
        else if (film) roll(null, 0, 0);
    }
    const soon = () => { if (!queued) queued = setTimeout(look, 60); };
    /* New parts of a page come in one piece each: only those are looked at. */
    new MutationObserver((list) => {
        for (const m of list) for (const n of m.addedNodes) if (n.id === "ScreensaverPopup") saver(n, 0);
        if (queued) return;
        for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1 && !/\bsd-bp/.test(n.className) && (n.matches(PAGE + "," + HOME + "," + BAR) || n.querySelector(PAGE + "," + HOME + "," + BAR))) { soon(); return; }
    }).observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener("focusin", (e) => { if (e.target.closest && e.target.closest(HOME) || film) soon(); });
    let off = null;
    (function follow(n) {
        const i = instance();
        if (i && i.m_history && i.m_history.listen) {
            /* Menus and tabs write in the history too: the film stays until the page is another one. */
            let was = path();
            off = i.m_history.listen(() => {
                const now = path();
                if (now !== was) { was = now; if (film) film.end(); film = null; }
                soon();
            });
        } else if (n < 60) setTimeout(follow, 500, n + 1);
    })(0);
    addEventListener("unload", () => { if (off) off(); if (film) film.end(); if (lastInfo && lastInfo.sdDrop) lastInfo.sdDrop(); });
    soon();
})();
