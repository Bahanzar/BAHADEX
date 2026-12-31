/* Library home: what you did in the last two weeks. Setting "Last 2 Weeks": One Line, Band or Detailed. */
(function () {
    "use strict";
    if (window.__sdTwoWeeks) return;
    window.__sdTwoWeeks = true;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const root = document.documentElement;
    const HOME = "._3Sb2o_mQ30IDRh0C72QUUu", ROUTE = /^\/library\/home\/?$/;
    const KEY = "sd-lw-v2", DAY = 86400, DAYS = 14, SPAN = DAYS * DAY, FRESH = 5 * 60000, SHORTCUT = 2147483648;
    const TR = /^tr/i.test(root.lang || navigator.language || ""), LANG = TR ? "tr-TR" : "en-US";
    const many = (one, more) => (n) => (n === 1 ? one : more);
    const T = TR
        ? { title: "Son 2 hafta", played: "En çok oynananlar", byDay: "Günlere göre başarımlar", rare: "En nadirleri", toRare: "En nadirleri göster", h: " sa", m: " dk", today: "Bugün",
            inGames: (n) => n + " oyunda", ach: () => "başarım", rareN: (n) => n + " nadir", shot: () => "ekran görüntüsü", fresh: () => "yeni oyun", disk: "diskte", more: (n) => n + " oyun daha",
            shared: (n) => n + " tanesi herkese açık", rest: (n) => "ve " + n + " tane daha", busy: "Başarımlar yükleniyor…", none: "Bu iki haftada açılan başarım yok." }
        : { title: "Last 2 weeks", played: "Most played", byDay: "Achievements by day", rare: "Rarest", toRare: "Show rarest", h: "h", m: "m", today: "Today",
            inGames: (n) => "in " + n + (n === 1 ? " game" : " games"), ach: many("achievement", "achievements"), rareN: (n) => n + " rare", shot: many("screenshot", "screenshots"), fresh: many("new game", "new games"),
            disk: "on disk", more: (n) => n + (n === 1 ? " more game" : " more games"),
            shared: (n) => n + " shared with everyone", rest: (n) => "and " + n + " more", busy: "Loading achievements…", none: "No achievements in these two weeks." };

    const num = (n) => Number(n).toLocaleString(LANG);
    function span(min) {
        if (min < 60) return num(Math.max(1, Math.round(min))) + T.m;
        const h = min / 60;
        return num(h < 10 ? Math.round(h * 10) / 10 : Math.round(h)) + T.h;
    }
    function size(b) {
        const g = b / 1073741824;
        return g >= 1000 ? num(Math.round(g / 102.4) / 10) + " TB" : num(Math.round(g)) + " GB";
    }
    const midnight = (t) => { const d = new Date(t * 1000); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 1000; };
    /* Counted back from today: 0 is today, 13 the first day of the two weeks. */
    const dayIndex = (t) => Math.max(0, Math.round((midnight(Date.now() / 1000) - midnight(t)) / DAY));
    const dayAgo = (k) => { const at = new Date(); at.setDate(at.getDate() - k); return at; };
    const dayText = (at, week) => at.toLocaleDateString(LANG, week ? { day: "numeric", month: "short", weekday: "short" } : { day: "numeric", month: "short" });
    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    const ICON = {
        clock: "M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M12 7v5l3.2 2",
        ach: "M7.5 4.5h9v5a4.5 4.5 0 0 1-9 0zM7.5 6.5h-3a1.5 1.5 0 0 0 0 3c0 1.8 1.2 3 3 3M16.5 6.5h3a1.5 1.5 0 0 1 0 3c0 1.8-1.2 3-3 3M12 14v5M8.5 19.5h7",
        shot: "M5 7h2.7l1.8-3h5l1.8 3H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM8.5 13.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0",
        fresh: "M8 4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4zM12 8.5v7M8.5 12h7",
        disk: "M7 3.5h10a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3zM8.4 10a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0-7.2 0M8 17h4",
    };
    function svg(k) {
        const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
        s.setAttribute("viewBox", "0 0 24 24");
        s.setAttribute("aria-hidden", "true");
        p.setAttribute("d", ICON[k]);
        s.append(p);
        return s;
    }

    const path = () => { try { return O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname; } catch (e) { return ""; } };
    const mode = () => (window.sdCssVar ? window.sdCssVar("--sd-two-weeks") : getComputedStyle(root).getPropertyValue("--sd-two-weeks")).trim();
    const go = (to) => { try { O.SteamUIStore.Navigate(to); } catch (e) {} };
    const url = (u) => { try { O.SteamClient.URL.ExecuteSteamURL(u); } catch (e) {} };
    const within = (p, ms) => Promise.race([p, new Promise((ok, no) => setTimeout(() => no(new Error("timeout")), ms))]);
    const app = (id) => { try { return O.appStore.GetAppOverviewByAppID(id) || null; } catch (e) { return null; } };
    const nameOf = (a) => String(a.display_name || "").trim();
    const mins = (a) => Number(a.minutes_playtime_last_two_weeks) || 0;

    /* Hidden games are left out of everything on the card. */
    function hidden() {
        try { const h = O.collectionStore.GetCollection("hidden"); if (h && h.apps && typeof h.apps.has === "function") return h.apps; } catch (e) {}
        return new Set();
    }
    function library() {
        const cs = O.collectionStore, out = { games: [], fresh: [], recent: [] };
        let all = [];
        try { all = (cs.__sdOrigGetCollection || cs.GetCollection).call(cs, "type-games").allApps || []; } catch (e) {}
        const away = hidden(), from = Date.now() / 1000 - SPAN;
        all.forEach((a) => {
            if (away.has(a.appid)) return;
            if (mins(a) > 0) out.games.push(a);
            if (mins(a) > 0 || a.rt_last_time_played > from) out.recent.push(a);
            if (a.rt_purchased_time > from) out.fresh.push(a);
        });
        out.games.sort((x, y) => mins(y) - mins(x));
        out.fresh.sort((x, y) => y.rt_purchased_time - x.rt_purchased_time);
        return out;
    }

    /* What takes longer to read: ach [appid, name, picture, % of players, time, description], per { appid: n }, numbers. */
    let data = null, busy = null;
    try {
        const j = JSON.parse(localStorage.getItem(KEY) || "null");
        if (j && Array.isArray(j.ach)) data = j;
        localStorage.removeItem("sd-lw-v1");
    } catch (e) {}
    async function rates(id) {
        const r = await fetch("https://api.steampowered.com/IPlayerService/GetGameAchievements/v1/?input_json=" + encodeURIComponent(JSON.stringify({ appid: id, language: "english" })), { credentials: "omit", signal: AbortSignal.timeout(10000) });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const j = await r.json(), out = {};
        ((j && j.response && j.response.achievements) || []).forEach((a) => { out[a.internal_name] = parseFloat(a.player_percent_unlocked) || 0; });
        return out;
    }
    async function achievements(list) {
        const ach = [], per = {}, old = data ? data.ach : [], mine = (t) => t > 0 && dayIndex(t) < DAYS, queue = list.filter((a) => a.appid < SHORTCUT);
        const one = async (a) => {
            let got = [];
            try {
                const r = await within(O.__sdMyAch(String(a.appid)), 8000);
                got = ((r && r.data && r.data.rgAchievements) || []).filter((x) => x.bAchieved && mine(x.rtUnlocked));
            } catch (e) {
                /* Steam did not answer for this game: what was known stays. */
                old.filter((x) => x[0] === a.appid && mine(x[4])).forEach((x) => { ach.push(x); per[a.appid] = (per[a.appid] || 0) + 1; });
                return;
            }
            if (!got.length) return;
            per[a.appid] = got.length;
            let p = {};
            try { p = await rates(a.appid); } catch (e) {}
            got.forEach((x) => {
                const was = old.find((y) => y[0] === a.appid && y[1] === x.strName);
                ach.push([a.appid, x.strName, x.strImage, p[x.strID] || (was ? was[3] : 0), x.rtUnlocked, x.strDescription || ""]);
            });
        };
        await Promise.all([0, 1, 2].map(async () => { while (queue.length) await one(queue.shift()); }));
        ach.sort((x, y) => (x[3] || 101) - (y[3] || 101) || y[4] - x[4]);
        return { ach, per };
    }
    async function screenshots() {
        const from = Date.now() / 1000 - SPAN, away = hidden();
        const all = await within(O.SteamClient.Screenshots.GetAllAppsLocalScreenshots(), 15000);
        const list = (all || []).filter((x) => x.nCreated > from && !away.has(Number(x.nAppID)));
        const PUBLIC = 8;
        return { shotN: list.length, shared: list.filter((x) => x.bUploaded && Number(x.ePrivacy) === PUBLIC).length };
    }
    async function disk() {
        const f = await within(O.SteamClient.InstallFolder.GetInstallFolders(), 8000);
        return { used: (f || []).reduce((s, d) => s + (Number(d.nUsedSize) || 0), 0) };
    }
    function refresh(force) {
        if (busy || (!force && data && Date.now() - data.at < FRESH && Date.now() >= data.at)) return;
        if (typeof O.__sdMyAch !== "function") { setTimeout(() => refresh(force), 1500); return; }
        busy = (async () => {
            const parts = await Promise.allSettled([achievements(library().recent), screenshots(), disk()]);
            const next = Object.assign({ ach: [], per: {}, shotN: 0, shared: 0, used: 0 }, data || {});
            parts.forEach((p) => { if (p.status === "fulfilled") Object.assign(next, p.value); });
            next.at = Date.now();
            data = next;
            try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
        })().catch(() => {}).then(() => { busy = null; draw(); });
    }

    const CDN = "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/";
    const local = (u) => (/^\//.test(u) ? "https://steamloopback.host" + u : u);
    const ask = (fn, a) => { try { return O.appStore[fn](a); } catch (e) { return null; } };
    /* The address of a new game's picture is only in the details Steam loads when asked. */
    async function hero(id) {
        const D = O.appDetailsStore, at = () => { try { return D.GetAppDetails(id).libraryAssets.strHeroURL || ""; } catch (e) { return ""; } };
        if (!at()) try { await within(D.RequestAppDetails(id), 3000); } catch (e) {}
        return local(at());
    }
    const wide = (a) => [].concat(ask("GetCustomHeroImageURLs", a) || [], () => hero(a.appid),
        a.library_hero_filename ? "https://steamloopback.host/assets/" + a.appid + "/" + a.library_hero_filename : [],
        "https://steamloopback.host/assets/" + a.appid + "/library_hero.jpg", CDN + a.appid + "/library_hero.jpg", CDN + a.appid + "/header.jpg").map((u) => (typeof u === "string" ? local(u) : u));
    const icon = (a) => [].concat(ask("GetIconURLForApp", a) || [], ask("GetCustomVerticalCapsuleURLs", a) || [], ask("GetCachedVerticalCapsuleURL", a) || []).filter((u) => typeof u === "string" && u).map(local);
    function picture(urls, cls) {
        const i = el("img", cls), left = urls.slice();
        i.alt = "";
        i.decoding = "async";
        i.draggable = false;
        const next = () => {
            const u = left.shift();
            if (typeof u === "function") u().then((x) => { if (x) i.src = x; else next(); });
            else if (u) i.src = u;
            else i.hidden = true;
        };
        i.addEventListener("error", next);
        next();
        return i;
    }
    function button(cls, act, a) {
        const b = el("button", cls);
        b.type = "button";
        b.addEventListener("click", (e) => { e.stopPropagation(); act(); });
        if (a) b.addEventListener("contextmenu", (e) => {
            if (window.__sdAppMenu && window.__sdAppMenu(a.appid, e)) { e.preventDefault(); e.stopPropagation(); }
        });
        return b;
    }
    const page = (a) => () => go("/library/app/" + a.appid);
    function figure(k, value, words, act, tip) {
        const f = act ? button("sd-lw-fig", act) : el("span", "sd-lw-fig");
        f.append(svg(k), el("b", "", value), el("span", "", words));
        if (tip) f.title = tip;
        return f;
    }
    const lines = (list, n, text) => list.slice(0, n).map(text).concat(list.length > n ? T.rest(num(list.length - n)) : []).join("\n");
    function figures(lib) {
        const f = el("div", "sd-lw-figs"), total = lib.games.reduce((s, a) => s + mins(a), 0), d = data;
        f.append(figure("clock", total ? span(total) : "0" + T.h, T.inGames(lib.games.length), null, lines(lib.games, 12, (a) => nameOf(a) + ": " + span(mins(a)))));
        if (d) {
            f.append(figure("ach", num(d.ach.length), T.ach(d.ach.length), () => { try { window.__sdAchPage.open(); } catch (e) {} }));
            f.append(figure("shot", num(d.shotN), T.shot(d.shotN), () => url("steam://open/screenshots"), d.shared ? T.shared(num(d.shared)) : ""));
        }
        if (lib.fresh.length) f.append(figure("fresh", num(lib.fresh.length), T.fresh(lib.fresh.length), null, lines(lib.fresh, 12, nameOf)));
        if (d && d.used) f.append(figure("disk", size(d.used), T.disk, () => url("steam://settings/storage")));
        return f;
    }
    /* The most played games, the others as one part. */
    function shares(lib, n) {
        const some = lib.games.length > n + 1 ? lib.games.slice(0, n) : lib.games.slice(0, n + 1), rest = lib.games.slice(some.length);
        const out = some.map((a, i) => ({ a, min: mins(a), tone: "is-" + Math.min(i + 1, 6) }));
        if (rest.length) out.push({ n: rest.length, min: rest.reduce((s, a) => s + mins(a), 0), tone: "is-rest", tip: lines(rest, 12, (a) => nameOf(a) + ": " + span(mins(a))) });
        return out;
    }
    function bar(list) {
        const b = el("div", "sd-lw-bar");
        b.setAttribute("aria-hidden", "true");
        list.forEach((x) => { const i = el("i", x.tone); i.style.flexGrow = String(x.min); b.append(i); });
        return b;
    }
    function row(x, cls, more) {
        const b = x.a ? button(cls, page(x.a), x.a) : el("span", cls);
        b.append(el("i", "sd-lw-dot " + x.tone));
        if (more && x.a) b.append(picture(icon(x.a)));
        b.append(el("span", "sd-lw-name", x.a ? nameOf(x.a) : T.more(num(x.n))));
        const n = more && x.a && data ? data.per[x.a.appid] : 0;
        if (n) {
            const q = el("span", "sd-lw-q");
            q.append(svg("ach"), num(n));
            q.title = num(n) + " " + T.ach(n);
            b.append(q);
        }
        b.append(el("span", "sd-lw-q", span(x.min)));
        if (x.tip) b.title = x.tip;
        return b;
    }
    /* The curve of the achievements page: it never dips below a day of zero. */
    function curve(pts) {
        const n = pts.length, d = [], m = [];
        for (let i = 0; i < n - 1; i++) d[i] = (pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]);
        for (let i = 0; i < n; i++) m[i] = i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
        let out = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
        for (let i = 0; i < n - 1; i++) {
            const a = pts[i], b = pts[i + 1], x = (b[0] - a[0]) / 3;
            out += "C" + [a[0] + x, a[1] + m[i] * x, b[0] - x, b[1] - m[i + 1] * x, b[0], b[1]].map((v) => v.toFixed(1)).join(" ");
        }
        return out;
    }
    /* Achievements day by day. pick(k): the day clicked, counted back from today; on(k) marks it. */
    function chart(items, pick) {
        const n = DAYS, list = Array(n).fill(0), rares = Array(n).fill(0);
        items.forEach((x) => { const i = n - 1 - dayIndex(x[4]); if (i < 0) return; list[i]++; if (x[3] && x[3] < 10) rares[i]++; });
        const W = 600, H = 100, PAD = 8, top = Math.max(4, Math.ceil(Math.max(...list) / 2) * 2);
        const pts = list.map((v, i) => [PAD + (W - 2 * PAD) * i / (n - 1), H - H * v / top]), left = (i) => (100 * pts[i][0] / W).toFixed(2) + "%";
        const box = el("div", "sd-lw-chart"), ys = el("div", "sd-lw-ys"), xs = el("div", "sd-lw-xs"), plot = el("div", "sd-lw-plot"), guide = el("i", "sd-lw-guide"), tip = el("div", "sd-lw-tip"), d = curve(pts);
        [top, top / 2, 0].forEach((v) => ys.append(el("span", "", num(v))));
        plot.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sd-lw-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0"/><stop offset="1"/></linearGradient></defs>' +
            [0, H / 2, H].map((y) => '<path class="is-grid" d="M0 ' + y + "H" + W + '"/>').join("") +
            (items.length ? '<path class="is-fill" d="' + d + "L" + (W - PAD) + " " + H + "L" + PAD + " " + H + 'Z"/><path class="is-line" d="' + d + '"/>' : "") + "</svg>";
        plot.append(guide, tip);
        const say = (i) => [num(list[i]) + " " + T.ach(list[i]), rares[i] ? T.rareN(num(rares[i])) : ""].filter(Boolean).join(" · ");
        const dots = list.map((v, i) => {
            if (!v) return null;
            const o = button("sd-lw-day" + (rares[i] ? " is-rare" : ""), () => pick(n - 1 - i));
            o.setAttribute("aria-label", dayText(dayAgo(n - 1 - i), true) + ": " + say(i));
            o.style.left = left(i);
            o.style.top = (100 * pts[i][1] / H).toFixed(2) + "%";
            plot.append(o);
            return o;
        });
        [0, 3, 6, 10, 13].forEach((i) => { const t = el("span", "", i === n - 1 ? T.today : dayText(dayAgo(n - 1 - i))); t.style.left = left(i); xs.append(t); });
        if (!data) plot.append(el("span", "sd-lw-busy", T.busy));
        box.append(ys, plot, xs);
        const near = (e) => {
            const r = plot.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W;
            let best = -1;
            dots.forEach((o, i) => { if (o && (best < 0 || Math.abs(pts[i][0] - x) < Math.abs(pts[best][0] - x))) best = i; });
            return best;
        };
        let hot = -1;
        const point = (i) => {
            if (i === hot) return;
            hot = i;
            dots.forEach((o, j) => { if (o) o.classList.toggle("is-hot", j === i); });
            tip.classList.toggle("is-on", i >= 0);
            if (i < 0) return;
            tip.replaceChildren(el("b", "", dayText(dayAgo(n - 1 - i), true)), el("span", "", say(i)));
            const w = plot.clientWidth, half = tip.offsetWidth / 2;
            tip.style.left = Math.max(half, Math.min(w - half, w * pts[i][0] / W)) + "px";
        };
        plot.addEventListener("pointermove", (e) => point(near(e)));
        plot.addEventListener("pointerleave", () => point(-1));
        plot.addEventListener("click", (e) => { const i = near(e); if (i >= 0) pick(n - 1 - i); });
        const on = (k) => {
            dots.forEach((o, i) => { if (o) { o.classList.toggle("is-sel", n - 1 - i === k); o.setAttribute("aria-pressed", String(n - 1 - i === k)); } });
            guide.classList.toggle("is-on", k >= 0);
            if (k >= 0) guide.style.left = left(n - 1 - k);
        };
        return { box, on, has: (k) => !!dots[n - 1 - k] };
    }
    const band = (p) => (p < 10 ? 0 : p < 25 ? 1 : p < 50 ? 2 : 3);
    /* Beside the chart: the rarest ones, or those of the day that was clicked. */
    function achList(items, k, back) {
        const byDay = k >= 0, head = el("h3", "sd-lw-head"), list = el("div", "sd-lw-list");
        const show = byDay ? items.filter((x) => dayIndex(x[4]) === k).sort((a, b) => b[4] - a[4]) : items;
        head.append(el("span", "", byDay ? dayText(dayAgo(k), true) : T.rare));
        if (show.length) head.append(el("small", "", num(show.length)));
        if (byDay) {
            const b = button("sd-lw-back", back);
            b.textContent = T.toRare;
            head.append(b);
        }
        show.slice(0, 100).forEach((x) => {
            const a = app(x[0]), at = new Date(x[4] * 1000), r = button("sd-lw-row is-ach", () => go("/library/app/" + x[0] + "/achievements/my/individual"), a), t = el("span", "sd-lw-two"), e = el("span", "sd-lw-two is-end");
            t.append(el("span", "sd-lw-name", x[1]), el("small", "", a ? nameOf(a) : ""));
            const p = el("b", x[3] ? "is-b" + band(x[3]) : "", x[3] ? (TR ? "%" : "") + x[3].toLocaleString(LANG, { maximumFractionDigits: x[3] < 10 ? 1 : 0 }) + (TR ? "" : "%") : "");
            e.append(p, el("small", "", byDay ? at.toLocaleTimeString(LANG, { hour: "numeric", minute: "2-digit" }) : dayText(at)));
            if (x[5]) r.title = x[1] + "\n" + x[5];
            r.append(picture([x[2]]), t, e);
            list.append(r);
        });
        if (data && !items.length) list.append(el("p", "sd-lw-none", T.none));
        return [head, list];
    }
    let day = -1;
    function build(kind, lib) {
        const b = el("section", "sd-lw is-" + kind), head = el("div", "sd-lw-top");
        /* Hidden by itself and shown by the stylesheet, so nothing is ever seen without its look. */
        b.style.display = "none";
        b.setAttribute("aria-label", T.title);
        head.append(el("b", "sd-lw-title", T.title), figures(lib));
        if (kind === "line") {
            const list = el("div", "sd-lw-icons");
            lib.games.slice(0, 4).forEach((a) => {
                const o = button("sd-lw-icon", page(a), a);
                o.setAttribute("aria-label", nameOf(a) + ", " + span(mins(a)));
                o.title = nameOf(a) + "\n" + span(mins(a));
                o.append(picture(icon(a)));
                list.append(o);
            });
            head.append(list);
        }
        if (kind === "full" && lib.games.length) {
            const art = el("span", "sd-ht-art is-veiled");
            art.append(picture(wide(lib.games[0])));
            b.append(art);
        }
        b.append(head);
        if (kind === "band" && lib.games.length) {
            const s = shares(lib, 4), keys = el("div", "sd-lw-keys");
            keys.append(...s.map((x) => row(x, "sd-lw-key")));
            b.append(bar(s), keys);
        }
        if (kind === "full") {
            const s = shares(lib, 5), cols = el("div", "sd-lw-cols"), games = el("div", "sd-lw-col"), mid = el("div", "sd-lw-col is-chart"), side = el("div", "sd-lw-col is-side"), inner = el("div", "sd-lw-in");
            games.append(el("h3", "", T.played), bar(s), ...s.map((x) => row(x, "sd-lw-row", true)));
            const items = data ? data.ach : [], c = chart(items, (k) => show(k === day ? -1 : k));
            const show = (k) => { day = k; c.on(k); inner.replaceChildren(...achList(items, k, () => show(-1))); };
            mid.append(el("h3", "", T.byDay), c.box);
            side.append(inner);
            show(day >= 0 && c.has(day) ? day : -1);
            cols.append(games, mid, side);
            b.append(cols);
        }
        return b;
    }

    let box = null, made = "";
    const H = () => window.__sdHomeTop;
    function drop() { if (box) { box.remove(); box = null; made = ""; day = -1; H().place(); } }
    /* Above Steam's own home; steam/HomeTop.js knows the order. */
    function draw() {
        if (!H()) return;
        const kind = mode(), home = ROUTE.test(path()) && kind ? document.querySelector(HOME) : null;
        if (!home || !home.parentElement) { drop(); return; }
        refresh(false);
        const lib = library();
        if (!lib.games.length && !(data && (data.shotN || data.ach.length))) { drop(); return; }
        const sig = JSON.stringify([kind, dayText(new Date()), lib.games.map((a) => [a.appid, mins(a), a.display_name, a.rt_custom_image_mtime]), lib.fresh.map((a) => a.appid), data && [data.ach, data.per, data.shotN, data.shared, size(data.used)]]);
        if (sig !== made || !box) {
            const n = build(kind, lib);
            if (box) box.replaceWith(n);
            box = n;
            made = sig;
        }
        if (box.parentElement !== home.parentElement) home.before(box);
        H().place();
    }
    let raf = 0;
    const soon = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
    const later = (ms) => setTimeout(() => { if (!document.hidden) draw(); }, ms);
    /* The home is drawn again on every visit; its first frame already has the card. */
    new MutationObserver((list) => {
        if ((box && box.isConnected) || !ROUTE.test(path())) return;
        for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1 && (n.matches(HOME) || (n.firstElementChild && n.querySelector(HOME)))) { draw(); return; }
    }).observe(document.body, { subtree: true, childList: true });
    try { O.SteamUIStore.WindowStore.MainWindowInstance.m_history.listen(() => { soon(); later(300); }); } catch (e) {}
    try { O.SteamClient.GameSessions.RegisterForAppLifetimeNotifications((e) => { if (e && e.bRunning === false && mode()) setTimeout(() => refresh(true), 5000); }); } catch (e) {}
    document.addEventListener("sd-setting", (e) => {
        if (!e.detail || e.detail.name !== "Last 2 Weeks") return;
        draw();
        document.querySelectorAll('link[href*="/config/TwoWeeks"]').forEach((l) => l.addEventListener("load", draw, { once: true }));
    });
    let at = 0;
    setInterval(() => {
        if (document.hidden || !H() || !ROUTE.test(path())) return;
        const kind = mode();
        if (!kind ? box : !box || !box.isConnected || !box.classList.contains("is-" + kind) || !H().right() || Date.now() - at > 60000) { at = Date.now(); draw(); }
    }, 2000);
    (function begin(n) {
        draw();
        if (!box && n < 40) setTimeout(() => begin(n + 1), 250);
    })(0);
})();
