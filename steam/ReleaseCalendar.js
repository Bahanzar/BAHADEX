/* Personal Calendar: the games on your wishlist by release day. */
(function () {
    "use strict";
    if (window.__sdCal) return;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const root = document.documentElement;
    const lang = (function () {
        try {
            const q = new URLSearchParams(O.location.search).get("LANGUAGE");
            if (q) return q;
            const l = O.LocalizationManager && O.LocalizationManager.m_rgLocalesToUse;
            if (Array.isArray(l) && l[0]) return l[0];
        } catch (e) {}
        return root.lang || navigator.language || "";
    })();
    const TR = /^(turkish|tr)/i.test(lang);
    const NUM = TR ? "tr-TR" : "en-US";
    const T = TR ? {
        title1: "YAKLAŞAN", title2: "OYUNLAR", releases: (n) => n + " çıkış", today: "Bu ay", todayTag: "Bugün", jumpToday: "Bugüne git", schedule: "Liste", scheduleTip: "Ayın çıkışları, liste halinde",
        prev: "Önceki ay", next: "Sonraki ay", close: "Kapat", refresh: "Yenile", pickMonth: "Ay ve yıl seç",
        dlc: "DLC", ea: "Erken Erişim", more: (n) => "+" + n, nodate: "Günü belli değil", undated: (n) => n + " günü belirsiz",
        monthOnly: "Bu ay içinde", quarter: (q, y) => q + ". çeyrek " + y,
        steamCal: "Steam'in kendi takvimi", loading: "İstek listen okunuyor…",
        error: "İstek listesi okunamadı (Steam'e giriş gerekli).", empty: "Bu ay istek listende çıkan oyun yok.",
        emptyFilt: "Bu filtreye uyan çıkış yok.", showAll: "Tümünü göster",
        filters: { all: "Tümü", game: "Oyunlar", dlc: "DLC", ea: "Erken Erişim", full: "Tam sürüm", pre: "Ön sipariş", sale: "İndirimde" },
        days: ["PZT", "SAL", "ÇAR", "PER", "CUM", "CMT", "PAZ"], wishlist: "İstek listen, ön siparişlerin ve erken erişim oyunların", pre: "Ön sipariş",
        full: "1.0 planlandı", fullTip: "Erken erişimden çıkıyor. Geliştiricinin planladığı tarih, değişebilir.",
        free: "Ücretsiz",
    } : {
        title1: "UPCOMING", title2: "GAMES", releases: (n) => n + (n === 1 ? " release" : " releases"), today: "This month", todayTag: "Today", jumpToday: "Jump to today", schedule: "Schedule", scheduleTip: "The month's releases as a list",
        prev: "Previous month", next: "Next month", close: "Close", refresh: "Refresh", pickMonth: "Pick month & year",
        dlc: "DLC", ea: "Early Access", more: (n) => "+" + n, nodate: "No day yet", undated: (n) => n + " undated",
        monthOnly: "This month", quarter: (q, y) => "Q" + q + " " + y,
        steamCal: "Steam's own calendar", loading: "Reading your wishlist…",
        error: "Couldn't read your wishlist (Steam sign-in needed).", empty: "Nothing on your wishlist comes out this month.",
        emptyFilt: "No releases match this filter.", showAll: "Show all",
        filters: { all: "All", game: "Games", dlc: "DLC", ea: "Early Access", full: "Full release", pre: "Pre-ordered", sale: "On sale" },
        days: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"], wishlist: "Your wishlist, pre-orders and Early Access games", pre: "Pre-ordered",
        full: "1.0 planned", fullTip: "Leaves Early Access. The day the developer plans, it can change.",
        free: "Free",
    };
    const KEY = "sd-cal-v5", TTL = 6 * 3600 * 1000;
    const CDN = "https://shared.fastly.steamstatic.com/store_item_assets/";

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    let tmh = null;
    const tmHide = () => (tmh === null ? (tmh = getComputedStyle(root).getPropertyValue("--sd-tm").trim() === "hide") : tmh);
    const clean = (s) => (tmHide() ? String(s).replace(/[™®©]/g, "").replace(/[ \t]{2,}/g, " ").trim() : String(s));
    function countryCode() {
        try {
            const cc = new URLSearchParams(O.location.search).get("COUNTRY") || new URLSearchParams(location.search).get("COUNTRY");
            if (cc && /^[A-Z]{2}$/i.test(cc)) return cc.toUpperCase();
        } catch (e) {}
        return "US";
    }
    function currentUid() {
        try {
            const u = (O.App && O.App.m_CurrentUser) || (window.App && window.App.m_CurrentUser);
            if (u && u.strSteamID) return String(u.strSteamID);
        } catch (e) {}
        return String(window.__sdMyAccountId || "");
    }

    try { ["sd-cal-v1", "sd-cal-v2", "sd-cal-v3", "sd-cal-v4"].forEach((k) => localStorage.removeItem(k)); } catch (e) {}
    let games = null;
    let at = 0, loading = null, failed = false;
    const CS = () => window.sdCache || { ready: Promise.resolve(), getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, removeItem: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };
    function readCache() {
        if (games) return;
        try {
            const s = JSON.parse(CS().getItem(KEY) || "null");
            const uid = currentUid(), cc = countryCode();
            if (s && Array.isArray(s.g) && (!s.uid || !uid || s.uid === uid) && (!s.cc || s.cc === cc)) {
                games = s.g;
                /* Written before the plans to leave Early Access were read. */
                at = s.plans ? s.t || 0 : 0;
            }
        } catch (e) {}
    }
    readCache();
    CS().ready.then(readCache);

    function asset(a, k) {
        if (!a || !a[k] || !a.asset_url_format) return "";
        return CDN + a.asset_url_format.replace("${FILENAME}", a[k]);
    }
    function shot(g, big) {
        return g.ss ? CDN + g.ss + (big ? ".1920x1080.jpg" : ".600x338.jpg") : "";
    }
    function artUrls(g, shape) {
        const list = [
            asset(g.a, "hero"),
            shot(g, false),
            shape === "tall" ? asset(g.a, "cap") : asset(g.a, "header"),
            shape === "tall" ? asset(g.a, "header") : asset(g.a, "cap"),
        ];
        return Array.from(new Set(list.filter(Boolean)));
    }
    function art(g, shape) { return artUrls(g, shape)[0] || ""; }
    function priceOf(x) {
        if (x.is_free) return { free: true };
        const b = x.best_purchase_option;
        if (!b || !b.formatted_final_price) return null;
        const pct = b.hide_discount_pct_for_compliance || b.should_suppress_discount_pct ? 0 : (Number(b.discount_pct) || 0);
        return {
            f: b.formatted_final_price,
            o: pct && b.formatted_original_price && b.formatted_original_price !== b.formatted_final_price ? b.formatted_original_price : "",
            d: pct,
        };
    }
    function priceEl(g, withOld) {
        const p = g && g.p;
        if (!p) return null;
        const e = el("span", "sd-cal-price");
        if (p.free) { e.append(el("b", "", T.free)); return e; }
        if (p.d) e.append(el("i", "is-off", "-" + p.d + "%"));
        if (withOld && p.o) e.append(el("s", "", p.o));
        e.append(el("b", "", p.f));
        return e;
    }
    const PRE_KEY = "sd-cal-pre";
    function prePast() {
        try {
            const raw = JSON.parse(localStorage.getItem(PRE_KEY) || "null");
            if (Array.isArray(raw)) return raw;
            const uid = currentUid();
            if (raw && Array.isArray(raw.ids) && (!raw.uid || !uid || raw.uid === uid)) return raw.ids;
        } catch (e) {}
        return [];
    }
    async function load() {
        if (loading) return loading;
        loading = (async () => {
            const f = O.fetch ? O.fetch.bind(O) : fetch;
            const r0 = await f("https://store.steampowered.com/dynamicstore/userdata/?t=" + Date.now(), { credentials: "include", signal: AbortSignal.timeout(15000) });
            if (!r0.ok) throw new Error("HTTP " + r0.status);
            const u = await r0.json();
            if (!u || !Array.isArray(u.rgWishlist)) throw new Error("not signed in");
            const wish = u.rgWishlist;
            const pre = new Set(prePast());
            const nowSec = Date.now() / 1000;
            try {
                O.appStore.m_mapApps.forEach((ov, id) => {
                    try {
                        if (!ov) return;
                        const rel = ov.rt_steam_release_date || ov.rt_original_release_date || 0;
                        if (pre.has(Number(id)) && rel > 0 && nowSec - rel > 60 * 86400 && (!ov.BIsUnreleased || !ov.BIsUnreleased())) {
                            pre.delete(Number(id));
                            return;
                        }
                        if (ov.BIsOwned && ov.BIsOwned() && ov.BIsUnreleased && ov.BIsUnreleased() &&
                            (ov.app_type === 1 || ov.app_type === 32) && rel) pre.add(Number(id));
                    } catch (e) {}
                });
            } catch (e) {}
            const uid = currentUid(), cc = countryCode();
            try { localStorage.setItem(PRE_KEY, JSON.stringify({ uid, ids: [...pre] })); } catch (e) {}
            const own = new Set(window.sdEarly && window.sdEarly.plans ? window.sdEarly.plans() : []);
            const known = new Set(wish.concat([...pre])), ids = [...new Set([...known, ...own])];
            if (!ids.length) {
                games = [];
                at = Date.now();
                failed = false;
                CS().setItem(KEY, JSON.stringify({ t: at, uid, cc, plans: 1, g: [] }));
                return;
            }
            const out = [];
            for (let i = 0; i < ids.length; i += 200) {
                const inp = {
                    ids: ids.slice(i, i + 200).map((a) => ({ appid: a })),
                    context: { language: TR ? "turkish" : "english", country_code: cc },
                    data_request: { include_release: true, include_assets: true, include_screenshots: true, include_all_purchase_options: true },
                };
                const r = await fetch("https://api.steampowered.com/IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(JSON.stringify(inp)), { credentials: "omit", signal: (typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined) });
                if (!r.ok) throw new Error("HTTP " + r.status);
                const j = await r.json();
                ((j && j.response && j.response.store_items) || []).forEach((x) => {
                    if (!x || !x.appid || !x.name) return;
                    const rl = x.release || {};
                    const relT = rl.steam_release_date || rl.original_release_date || 0;
                    if (pre.has(x.appid) && !rl.is_coming_soon && relT > 0 && nowSec - relT > 60 * 86400) {
                        pre.delete(x.appid);
                        if (wish.indexOf(x.appid) < 0) return;
                    }
                    const one = rl.is_early_access ? Number(rl.release_from_early_access_date) || 0 : 0;
                    const a = x.assets || {};
                    const sc = x.screenshots && (x.screenshots.all_ages_screenshots || [])[0];
                    out.push({
                        id: x.appid, n: x.name,
                        t: relT,
                        d: rl.coming_soon_display || (rl.is_coming_soon ? "text_comingsoon" : "released"),
                        ea: !!rl.is_early_access, dlc: x.type === 4,
                        a: { asset_url_format: a.asset_url_format, header: a.header_2x || a.header, cap: a.library_capsule_2x || a.library_capsule, hero: a.library_hero },
                        ss: sc && sc.filename ? sc.filename.replace(/\?.*$/, "").replace(/\.jpg$/i, "") : "",
                        pre: pre.has(x.appid),
                        own: !known.has(x.appid) || own.has(x.appid), only: !known.has(x.appid),
                        one: one ? [one, Number(rl.release_from_early_access_style) || 1] : null,
                        p: priceOf(x),
                    });
                });
            }
            try { localStorage.setItem(PRE_KEY, JSON.stringify({ uid, ids: [...pre] })); } catch (e) {}
            games = out;
            at = Date.now();
            failed = false;
            CS().setItem(KEY, JSON.stringify({ t: at, uid, cc, plans: 1, g: out }));
        })().catch(() => { failed = true; }).finally(() => { loading = null; });
        return loading;
    }

    /* Leaving Early Access. Left out: only the year is known, the time has passed, or the game is hidden. */
    const HOW = { 1: "", 2: "date_month", 3: "date_quarter" };
    function hidden(id) { try { return O.collectionStore.BIsHidden(id); } catch (e) { return false; } }
    function passed(one) {
        const d = new Date(one[0] * 1000), now = new Date();
        if (one[1] === 1) return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) <= now;
        const m = one[1] === 3 ? Math.floor(d.getUTCMonth() / 3) * 3 + 3 : d.getUTCMonth() + 1;
        return new Date(d.getUTCFullYear(), m, 1) <= now;
    }
    function events() {
        const out = [];
        (games || []).forEach((g) => {
            if (!g.only) out.push(g);
            if (!g.one || !(g.one[1] in HOW) || passed(g.one) || (g.own && hidden(g.id))) return;
            out.push(Object.assign({}, g, { t: g.one[0], d: HOW[g.one[1]], full: true, ea: false, p: g.own ? null : g.p }));
        });
        return out;
    }
    const FILT_IDS = ["all", "game", "dlc", "ea", "full", "pre", "sale"];
    let filt = "all";
    function matchFilt(g, f) {
        if (f === "all") return true;
        if (f === "game") return !g.dlc;
        if (f === "dlc") return !!g.dlc;
        if (f === "ea") return !!g.ea;
        if (f === "full") return !!g.full;
        if (f === "pre") return !!g.pre;
        if (f === "sale") return !!(g.p && g.p.d > 0);
        return true;
    }
    function monthData(y, m, activeFilt) {
        const byDay = new Map(), loose = [], counts = { all: 0, game: 0, dlc: 0, ea: 0, full: 0, pre: 0, sale: 0 };
        const q = Math.floor(m / 3);
        const f = activeFilt == null ? filt : activeFilt;
        const count = (g) => {
            counts.all++;
            if (!g.dlc) counts.game++; else counts.dlc++;
            if (g.ea) counts.ea++;
            if (g.full) counts.full++;
            if (g.pre) counts.pre++;
            if (g.p && g.p.d > 0) counts.sale++;
        };
        events().forEach((g) => {
            if (!g.t || g.d === "text_tba" || g.d === "text_comingsoon" || g.d === "date_year") return;
            const dt = new Date(g.t * 1000);
            if (g.d === "date_month") {
                if (dt.getUTCFullYear() === y && dt.getUTCMonth() === m) { count(g); if (matchFilt(g, f)) loose.push(g); }
                return;
            }
            if (g.d === "date_quarter") {
                if (dt.getUTCFullYear() === y && Math.floor(dt.getUTCMonth() / 3) === q) { count(g); if (matchFilt(g, f)) loose.push(g); }
                return;
            }
            if (dt.getFullYear() !== y || dt.getMonth() !== m) return;
            count(g);
            if (!matchFilt(g, f)) return;
            const k = dt.getDate();
            if (!byDay.has(k)) byDay.set(k, []);
            byDay.get(k).push(g);
        });
        byDay.forEach((l) => l.sort((a, b) => (a.dlc - b.dlc) || a.n.localeCompare(b.n)));
        return { byDay, loose, counts };
    }
    function monthCountsOfYear(y) {
        const out = new Array(12).fill(0);
        events().forEach((g) => {
            if (!g.t || g.d === "text_tba" || g.d === "text_comingsoon" || g.d === "date_year") return;
            const dt = new Date(g.t * 1000);
            if (g.d === "date_month") { if (dt.getUTCFullYear() === y) out[dt.getUTCMonth()]++; return; }
            if (g.d === "date_quarter") {
                if (dt.getUTCFullYear() === y) { const q0 = Math.floor(dt.getUTCMonth() / 3) * 3; for (let i = 0; i < 3; i++) out[q0 + i]++; }
                return;
            }
            if (dt.getFullYear() === y) out[dt.getMonth()]++;
        });
        return out;
    }

    let page = null, body = null, unlisten = null, popup = null, picker = null, pickerOff = null;
    let cur = (() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; })();

    function place() {
        if (!page) return;
        const vx = document.getElementById("sd-vx");
        let left = 0, right = 0, top = 0;
        if (vx && vx.getBoundingClientRect().width > 0) {
            const r = vx.getBoundingClientRect();
            if (r.left < innerWidth / 2) left = r.right; else right = innerWidth - r.left;
        }
        ["._39oUCO1OuizVPwcnnv88no", "._3Z7VQ1IMk4E3HsHvrkLNgo", "._1_yS5UP7el0aN4vntx3dx"].forEach((s) => {
            document.querySelectorAll(s).forEach((e) => {
                const r = e.getBoundingClientRect();
                if (r.width > innerWidth / 3 && r.height > 0 && r.height < 200 && r.top < 10) top = Math.max(top, r.bottom);
            });
        });
        Object.assign(page.style, { left: left + "px", right: right + "px", top: top + "px" });
    }
    let pageOpener = null, moreOpener = null, pickerOpener = null;
    function restoreFocusEl(el) {
        try { if (el && el.isConnected && typeof el.focus === "function") el.focus(); } catch (e) {}
    }
    function onKey(e) {
        if (!page) return;
        const tag = (e.target && e.target.tagName) || "";
        if (/INPUT|TEXTAREA/.test(tag)) return;
        if (e.key === "Escape") { e.stopPropagation(); if (picker) closePicker(true); else if (popup) closeMore(true); else if (listOpen) toggleList(false); else close(true); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
        else if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    }
    function close(restore) {
        if (!page) return;
        const prev = pageOpener;
        pageOpener = null;
        closeMore();
        closePicker();
        const leaving = page;
        page = body = null;
        if (window.__sdMotion && typeof window.__sdMotion.leave === "function") window.__sdMotion.leave(leaving);
        else leaving.remove();
        panel = null;
        listOpen = false;
        root.classList.remove("sd-cal-open");
        if (unlisten) { try { unlisten(); } catch (e) {} unlisten = null; }
        window.removeEventListener("resize", place);
        document.removeEventListener("keydown", onKey, true);
        if (restore) restoreFocusEl(prev);
    }
    function history() {
        try { return O.SteamUIStore.WindowStore.MainWindowInstance.m_history; } catch (e) { return null; }
    }
    function open() {
        if (!page) pageOpener = document.activeElement || null;
        const h = history();
        const path = (h && h.location && h.location.pathname) || "";
        if (h && !/^\/library(\/|$)/.test(path)) {
            if (page) close();
            try { h.push("/library/home"); } catch (e) {}
            setTimeout(openHere, 250);
            return;
        }
        openHere();
    }
    function openHere() {
        try { if (window.__sdFeed && typeof window.__sdFeed.close === "function") window.__sdFeed.close(); } catch (e) {}
        try { if (window.__sdAchPage && typeof window.__sdAchPage.close === "function") window.__sdAchPage.close(); } catch (e) {}
        try { if (window.__sdYearRev && typeof window.__sdYearRev.close === "function") window.__sdYearRev.close(); } catch (e) {}
        if (page) { place(); return; }
        const d = new Date();
        cur = { y: d.getFullYear(), m: d.getMonth() };
        page = el("div", "sd-cal");
        page.setAttribute("role", "dialog");
        body = el("div", "sd-cal-scroll");
        page.append(body);
        document.body.appendChild(page);
        root.classList.add("sd-cal-open");
        place();
        window.addEventListener("resize", place);
        document.addEventListener("keydown", onKey, true);
        try {
            for (const w of O.SteamUIStore.WindowStore.SteamUIWindows) {
                if (w.BrowserWindow === window && w.m_history) { unlisten = w.m_history.listen(() => close()); break; }
            }
        } catch (e) { unlisten = null; }
        render();
        if (!games || Date.now() - at > TTL) load().then(() => { if (page) render(); });
    }
    function go(n) {
        const d = new Date(cur.y, cur.m + n, 1);
        cur = { y: d.getFullYear(), m: d.getMonth() };
        render();
        if (body) body.scrollTop = 0;
    }
    function openStore(id) {
        const g = (games || []).find((x) => x.id === id);
        if (g && (g.pre || g.own)) {
            close();
            try { O.SteamUIStore.WindowStore.MainWindowInstance.m_history.push("/library/app/" + id); return; } catch (e) {}
        }
        close();
        try { (O.SteamClient || window.SteamClient).URL.ExecuteSteamURL("steam://openurl/https://store.steampowered.com/app/" + id + "/"); } catch (e) {}
    }

    function tile(g, shape) {
        const t = el("button", "sd-cal-tile");
        t.type = "button";
        const srcs = artUrls(g, shape);
        if (srcs.length) {
            const img = el("img");
            img.alt = "";
            img.loading = "lazy";
            img.decoding = "async";
            const next = () => { const u = srcs.shift(); if (u) img.src = u; else img.remove(); };
            img.addEventListener("error", next);
            next();
            t.append(img);
        }
        const info = el("span", "sd-cal-info");
        info.append(el("span", "sd-cal-name", clean(g.n)));
        const tags = [];
        if (g.pre) tags.push(["is-pre", T.pre]);
        if (g.dlc) tags.push(["is-dlc", T.dlc]);
        if (g.ea) tags.push(["is-ea", T.ea]);
        if (g.full) { tags.push(["is-full", T.full]); t.title = T.fullTip; }
        if (tags.length) {
            const tg = el("span", "sd-cal-tags");
            tags.forEach(([c, s]) => tg.append(el("i", c, s)));
            info.append(tg);
        }
        t.append(info);
        const pr = priceEl(g, false);
        if (pr) t.append(pr);
        t.addEventListener("click", () => openStore(g.id));
        return t;
    }

    let moreOff = null;
    function closeMore(restore) {
        const prev = moreOpener;
        moreOpener = null;
        if (moreOff) { document.removeEventListener("pointerdown", moreOff, true); moreOff = null; }
        if (popup) { popup.remove(); popup = null; }
        if (restore) restoreFocusEl(prev);
    }
    function showMore(anchor, list, date) {
        closeMore();
        moreOpener = document.activeElement || anchor || null;
        popup = el("div", "sd-cal-more");
        const h = el("div", "sd-cal-more-head");
        h.append(el("b", "", date.toLocaleDateString(NUM, { day: "numeric", month: "long", weekday: "long" })), el("span", "", T.releases(list.length)));
        const ul = el("div", "sd-cal-more-list");
        list.forEach((g) => {
            const r = el("button", "sd-cal-more-row");
            r.type = "button";
            const src = asset(g.a, "header");
            if (src) { const i = el("img"); i.alt = ""; i.loading = "lazy"; i.src = src; r.append(i); }
            const tx = el("span", "", clean(g.n));
            r.append(tx);
            if (g.dlc) r.append(el("i", "is-dlc", T.dlc));
            if (g.full) r.append(el("i", "is-full", T.full));
            const pr = priceEl(g, false);
            if (pr) r.append(pr);
            r.addEventListener("click", () => openStore(g.id));
            ul.append(r);
        });
        popup.append(h, ul);
        page.append(popup);
        const a = anchor.getBoundingClientRect(), p = page.getBoundingClientRect();
        const w = 340;
        let left = a.right - p.left + 8;
        if (left + w > p.width - 12) left = Math.max(12, a.left - p.left - w - 8);
        popup.style.left = left + "px";
        popup.style.top = Math.max(12, Math.min(a.top - p.top, p.height - 420)) + "px";
        setTimeout(() => {
            if (!popup) return;
            moreOff = function (e) {
                if (!popup || !popup.contains(e.target)) closeMore();
            };
            document.addEventListener("pointerdown", moreOff, true);
        }, 0);
    }

    function closePicker(restore) {
        const prev = pickerOpener;
        pickerOpener = null;
        if (pickerOff) { document.removeEventListener("pointerdown", pickerOff, true); pickerOff = null; }
        if (picker) { picker.remove(); picker = null; }
        if (restore) restoreFocusEl(prev);
    }
    function openPicker(anchor) {
        if (picker) { closePicker(); return; }
        closeMore();
        pickerOpener = document.activeElement || anchor || null;
        let py = cur.y;
        picker = el("div", "sd-cal-mpick");
        const draw = () => {
            picker.textContent = "";
            const h = el("div", "sd-cal-mpick-head");
            const prev = el("button", "sd-cal-mpick-ybtn", "‹"); prev.type = "button"; prev.addEventListener("click", () => { py--; draw(); });
            const next = el("button", "sd-cal-mpick-ybtn", "›"); next.type = "button"; next.addEventListener("click", () => { py++; draw(); });
            h.append(prev, el("b", "", String(py)), next);
            const counts = monthCountsOfYear(py);
            const g = el("div", "sd-cal-mpick-grid");
            const now = new Date();
            for (let m = 0; m < 12; m++) {
                const isCur = py === cur.y && m === cur.m;
                const isNow = py === now.getFullYear() && m === now.getMonth();
                const b = el("button", "sd-cal-mpick-m" + (isCur ? " is-on" : "") + (isNow ? " is-now" : "") + (counts[m] ? "" : " is-zero"));
                b.type = "button";
                b.append(el("span", "", new Date(py, m, 1).toLocaleDateString(NUM, { month: "short" })));
                if (counts[m]) b.append(el("small", "", String(counts[m])));
                b.addEventListener("click", () => { cur = { y: py, m }; closePicker(); render(); if (body) body.scrollTop = 0; });
                g.append(b);
            }
            picker.append(h, g);
        };
        draw();
        page.append(picker);
        const a = anchor.getBoundingClientRect(), p = page.getBoundingClientRect();
        const left = Math.max(12, Math.min(a.left - p.left, p.width - 280));
        picker.style.left = left + "px";
        picker.style.top = (a.bottom - p.top + 8) + "px";
        setTimeout(() => {
            if (!picker) return;
            pickerOff = function (e) {
                if (!picker || (!picker.contains(e.target) && !anchor.contains(e.target))) closePicker();
            };
            document.addEventListener("pointerdown", pickerOff, true);
        }, 0);
    }
    function focusDay(d) {
        if (!page) return;
        const cell = page.querySelector('.sd-cal-day[data-day="' + d + '"]');
        if (!cell) return;
        cell.scrollIntoView({ behavior: "smooth", block: "center" });
        cell.classList.add("is-hl");
        setTimeout(() => cell.classList.remove("is-hl"), 1200);
    }

    function render() {
        if (!body) return;
        tmh = null;
        closeMore();
        closePicker();
        body.textContent = "";
        const { y, m } = cur;
        const first = new Date(y, m, 1);
        const { byDay, loose, counts } = monthData(y, m);
        let total = 0;
        byDay.forEach((l) => { total += l.length; });
        total += loose.length;
        const now = new Date();
        const today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const todayKey = now.getFullYear() === y && now.getMonth() === m ? now.getDate() : -1;

        const all = [];
        [...byDay.keys()].sort((a, b) => a - b).forEach((k) => byDay.get(k).forEach((g) => all.push(g)));
        const withArt = (l) => l.filter((g) => asset(g.a, "hero") || g.ss);
        const pool = withArt(all.filter((g) => !g.dlc)).length ? withArt(all.filter((g) => !g.dlc)) : withArt(all.concat(loose));
        const picks = O.__sdCalBg || (O.__sdCalBg = {});
        const mk = y + "-" + m;
        let lead = pool.find((g) => g.id === picks[mk]);
        if (!lead && pool.length) { lead = pool[Math.floor(Math.random() * pool.length)]; picks[mk] = lead.id; }

        const head = el("header", "sd-cal-head");
        if (lead && (asset(lead.a, "hero") || shot(lead, true))) {
            const bg = el("div", "sd-cal-bg");
            bg.style.backgroundImage = 'url("' + (asset(lead.a, "hero") || shot(lead, true)) + '")';
            body.append(bg);
        }
        const tt = el("div", "sd-cal-titles");
        const h1 = el("h1");
        h1.append(el("b", "", T.title1), document.createTextNode(" " + T.title2));
        const sub = el("div", "sd-cal-sub");
        const mbtn = el("button", "sd-cal-mpick-btn");
        mbtn.type = "button";
        mbtn.title = T.pickMonth;
        mbtn.append(el("span", "", first.toLocaleDateString(NUM, { month: "long", year: "numeric" })), el("i", "sd-cal-chev"));
        mbtn.addEventListener("click", () => openPicker(mbtn));
        sub.append(mbtn, el("span", "sd-cal-sep", "·"), el("span", "sd-cal-cnt", T.releases(total)));
        if (loose.length) {
            const ubtn = el("button", "sd-cal-undated", T.undated(loose.length));
            ubtn.type = "button";
            ubtn.addEventListener("click", () => {
                const sec = body && body.querySelector(".sd-cal-loose");
                if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
            });
            sub.append(el("span", "sd-cal-sep", "·"), ubtn);
        }
        tt.append(h1, sub);
        const nav = el("div", "sd-cal-nav");
        const btn = (cls, label, tip, fn) => { const b = el("button", cls, label); b.type = "button"; b.title = tip; b.addEventListener("click", fn); return b; };
        const sch = btn("sd-cal-sched-btn" + (listOpen ? " is-on" : ""), "", T.scheduleTip, () => toggleList());
        sch.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M2 3h2v2H2zM6 3.25h8v1.5H6zM2 7h2v2H2zM6 7.25h8v1.5H6zM2 11h2v2H2zM6 11.25h8v1.5H6z"/></svg>';
        sch.append(document.createTextNode(T.schedule));
        sch.setAttribute("aria-pressed", listOpen ? "true" : "false");
        nav.append(
            sch,
            btn("sd-cal-arrow", "‹", T.prev, () => go(-1)),
            btn("sd-cal-today", todayKey > 0 ? T.jumpToday : T.today, todayKey > 0 ? T.jumpToday : T.today, () => {
                if (todayKey > 0) { focusDay(todayKey); return; }
                const d = new Date(); cur = { y: d.getFullYear(), m: d.getMonth() }; render();
            }),
            btn("sd-cal-arrow", "›", T.next, () => go(1)),
            btn("sd-cal-close", "✕", T.close, close),
        );
        head.append(tt, nav);
        body.append(head);

        if (!games) {
            body.append(el("p", "sd-cal-msg", failed ? T.error : T.loading));
            return;
        }

        if (counts.all > 0 || filt !== "all") {
            const fbar = el("div", "sd-cal-filters");
            fbar.setAttribute("role", "group");
            FILT_IDS.forEach((id) => {
                const n = counts[id] || 0;
                if (id !== "all" && id !== filt && !n) return;
                const on = id === filt;
                const fb = el("button", "sd-cal-fbtn" + (on ? " is-on" : ""));
                fb.type = "button";
                fb.setAttribute("aria-pressed", on ? "true" : "false");
                fb.append(el("span", "", T.filters[id]), el("small", "", String(n)));
                fb.addEventListener("click", () => { if (filt !== id) { filt = id; render(); } });
                fbar.append(fb);
            });
            body.append(fbar);
        }

        const lead0 = (first.getDay() + 6) % 7;
        const days = new Date(y, m + 1, 0).getDate();
        const weeks = Math.ceil((lead0 + days) / 7);
        const colMax = [0, 0, 0, 0, 0, 0, 0];
        const rowMax = new Array(weeks).fill(0);
        for (let d = 1; d <= days; d++) {
            const i = lead0 + d - 1, c = i % 7, r = Math.floor(i / 7);
            const n = (byDay.get(d) || []).length;
            colMax[c] = Math.max(colMax[c], n);
            rowMax[r] = Math.max(rowMax[r], n);
        }
        /* Empty weekdays shrink only where enough others have games to fill the page */
        const airy = colMax.filter(Boolean).length < 4, fr = airy ? [1, 1.6, 2.4] : [0, 1, 2];
        const grid = el("div", "sd-cal-grid");
        grid.style.gridTemplateColumns = colMax.map((n) => (n || airy ? "minmax(0, " + fr[Math.min(n, 2)] + "fr)" : "44px")).join(" ");
        grid.style.gridTemplateRows = "auto " + rowMax.map((n) => (n === 0 ? (airy ? "104px" : "64px") : n <= 2 ? "190px" : "300px")).join(" ");
        T.days.forEach((dn, c) => {
            const h = el("div", "sd-cal-dow" + (colMax[c] || airy ? "" : " is-narrow"), dn);
            grid.append(h);
        });
        for (let i = 0; i < weeks * 7; i++) {
            const date = new Date(y, m, i - lead0 + 1);
            const inMonth = date.getMonth() === m;
            const d = date.getDate(), c = i % 7, r = Math.floor(i / 7);
            const list = inMonth ? byDay.get(d) || [] : [];
            const isToday = inMonth && d === todayKey;
            const isPast = inMonth && date.getTime() < today0;
            const cell = el("div", "sd-cal-day" + (inMonth ? "" : " is-out") + (list.length ? " has-games" : "") + (isToday ? " is-today" : "") + (isPast ? " is-past" : ""));
            if (inMonth) cell.dataset.day = String(d);
            if (list.length) {
                const wide = colMax[c] >= 2, tall = rowMax[r] >= 3;
                const n = list.length;
                const box = el("div", "sd-cal-tiles n" + Math.min(n, 4) + (wide ? " is-wide" : "") + (tall ? " is-tall" : ""));
                const shown = n > 4 ? list.slice(0, 3) : list;
                const shape = n === 1 && !wide && tall ? "tall" : "wide";
                shown.forEach((g) => box.append(tile(g, shape)));
                if (n > 4) {
                    const more = el("button", "sd-cal-tile sd-cal-plus");
                    more.type = "button";
                    const g4 = list[3];
                    const src = art(g4, "wide");
                    if (src) { const im = el("img"); im.alt = ""; im.loading = "lazy"; im.src = src; more.append(im); }
                    more.append(el("span", "sd-cal-plus-n", T.more(n - 3)));
                    more.addEventListener("click", (e) => { e.stopPropagation(); showMore(more, list.slice(3), date); });
                    box.append(more);
                }
                cell.append(box);
                cell.append(el("span", "sd-cal-num", String(d)));
            } else {
                cell.append(el("span", "sd-cal-num", String(d)));
            }
            if (isToday) cell.append(el("span", "sd-cal-today-tag", T.todayTag));
            grid.append(cell);
        }
        body.append(grid);
        if (!total) {
            const msg = el("div", "sd-cal-msg");
            msg.append(el("span", "", filt !== "all" ? T.emptyFilt : T.empty));
            if (filt !== "all") {
                const rst = el("button", "sd-cal-freset", T.showAll);
                rst.type = "button";
                rst.addEventListener("click", () => { filt = "all"; render(); });
                msg.append(rst);
            }
            body.append(msg);
        }

        if (loose.length) {
            const sec = el("section", "sd-cal-loose");
            const lh = el("h2", "", T.nodate);
            sec.append(lh);
            const row = el("div", "sd-cal-loose-row");
            loose.sort((a, b) => a.n.localeCompare(b.n)).forEach((g) => {
                const t = tile(g, "wide");
                const dt = new Date(g.t * 1000);
                t.append(el("span", "sd-cal-when", g.d === "date_month" ? T.monthOnly : T.quarter(Math.floor(dt.getUTCMonth() / 3) + 1, dt.getUTCFullYear())));
                row.append(t);
            });
            sec.append(row);
            body.append(sec);
        }

        const foot = el("footer", "sd-cal-foot");
        const info = el("span", "sd-cal-src", T.wishlist + (at ? " · " + new Date(at).toLocaleString(NUM, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : ""));
        const ref = btn("sd-cal-link", T.refresh, T.refresh, () => { load().then(() => { if (page) render(); }); render(); });
        const sc = btn("sd-cal-link", T.steamCal + " ↗", T.steamCal, () => {
            close();
            try { (O.SteamClient || window.SteamClient).URL.ExecuteSteamURL("steam://openurl/https://store.steampowered.com/personalcalendar"); } catch (e) {}
        });
        foot.append(info, ref, sc);
        body.append(foot);
        if (listOpen) fillList();
    }

    let listOpen = false, panel = null;
    function toggleList(on) {
        listOpen = on == null ? !listOpen : !!on;
        if (!page) return;
        const fresh = !panel;
        if (!panel) {
            panel = el("aside", "sd-cal-list");
            panel.setAttribute("aria-label", T.schedule);
            page.append(panel);
        }
        if (listOpen) fillList();
        page.classList.toggle("is-list-open", listOpen);
        if (!listOpen) panel.classList.remove("is-open");
        else if (!fresh) panel.classList.add("is-open");
        else {
            let done = false;
            const show = () => { if (done) return; done = true; if (panel && listOpen) panel.classList.add("is-open"); };
            requestAnimationFrame(show);
            setTimeout(show, 50);
        }
        const b = page.querySelector(".sd-cal-sched-btn");
        if (b) { b.classList.toggle("is-on", listOpen); b.setAttribute("aria-pressed", listOpen ? "true" : "false"); }
    }
    function fillList() {
        if (!panel) return;
        const { y, m } = cur;
        const { byDay, loose } = monthData(y, m);
        const now = new Date();
        const today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        panel.textContent = "";
        const head = el("div", "sd-cal-list-head");
        const ttl = el("div", "sd-cal-list-title");
        const mnav = el("div", "sd-cal-list-mnav");
        const pbtn = el("button", "sd-cal-list-arr", "‹"); pbtn.type = "button"; pbtn.title = T.prev; pbtn.addEventListener("click", () => go(-1));
        const nbtn = el("button", "sd-cal-list-arr", "›"); nbtn.type = "button"; nbtn.title = T.next; nbtn.addEventListener("click", () => go(1));
        mnav.append(pbtn, el("span", "", new Date(y, m, 1).toLocaleDateString(NUM, { month: "long", year: "numeric" })), nbtn);
        ttl.append(el("b", "", T.schedule), mnav);
        const x = el("button", "sd-cal-list-x", "✕");
        x.type = "button";
        x.title = T.close;
        x.addEventListener("click", () => toggleList(false));
        head.append(ttl, x);
        const sc = el("div", "sd-cal-list-body");
        const name = (g) => {
            const b = el("button", "sd-cal-list-game");
            b.type = "button";
            const r1 = el("div", "sd-cal-list-r1");
            r1.append(el("span", "sd-cal-list-name", clean(g.n)));
            const p = g && g.p;
            if (p) {
                const fin = el("span", "sd-cal-list-fin", p.free ? T.free : p.f);
                r1.append(fin);
            }
            b.append(r1);
            const hasTags = g.pre || g.dlc || g.ea || g.full;
            const hasDisc = !!(p && p.d);
            if (hasTags || hasDisc) {
                const r2 = el("div", "sd-cal-list-r2");
                const tgs = el("span", "sd-cal-list-tgs");
                if (g.pre) tgs.append(el("i", "is-pre", T.pre));
                if (g.dlc) tgs.append(el("i", "is-dlc", T.dlc));
                if (g.ea) tgs.append(el("i", "is-ea", T.ea));
                if (g.full) { tgs.append(el("i", "is-full", T.full)); b.title = T.fullTip; }
                r2.append(tgs);
                if (hasDisc) {
                    const dc = el("span", "sd-cal-price");
                    dc.append(el("i", "is-off", "-" + p.d + "%"));
                    if (p.o) dc.append(el("s", "", p.o));
                    r2.append(dc);
                }
                b.append(r2);
            }
            b.addEventListener("click", () => openStore(g.id));
            return b;
        };
        const hlDay = (d, on) => {
            if (!page) return;
            const cell = page.querySelector('.sd-cal-day[data-day="' + d + '"]');
            if (cell) cell.classList.toggle("is-hl", on);
        };
        const days = [...byDay.keys()].sort((a, b) => a - b);
        days.forEach((d) => {
            const date = new Date(y, m, d);
            const t = date.getTime();
            const grp = el("section", "sd-cal-list-day" + (t === today0 ? " is-today" : t < today0 ? " is-past" : ""));
            const dh = el("button", "sd-cal-list-date");
            dh.type = "button";
            dh.append(el("b", "", String(d)), el("span", "", date.toLocaleDateString(NUM, { weekday: "long" })));
            if (t === today0) dh.append(el("i", "sd-cal-list-tod", T.todayTag));
            dh.addEventListener("click", () => focusDay(d));
            grp.addEventListener("mouseenter", () => hlDay(d, true));
            grp.addEventListener("mouseleave", () => hlDay(d, false));
            grp.append(dh);
            byDay.get(d).forEach((g) => grp.append(name(g)));
            sc.append(grp);
        });
        if (loose.length) {
            const grp = el("section", "sd-cal-list-day is-loose");
            const dh = el("button", "sd-cal-list-date");
            dh.type = "button";
            dh.append(el("span", "", T.nodate));
            dh.addEventListener("click", () => { const s = body && body.querySelector(".sd-cal-loose"); if (s) s.scrollIntoView({ behavior: "smooth", block: "start" }); });
            grp.append(dh);
            loose.slice().sort((a, b) => a.n.localeCompare(b.n)).forEach((g) => grp.append(name(g)));
            sc.append(grp);
        }
        if (!days.length && !loose.length) sc.append(el("p", "sd-cal-list-empty", games ? (filt !== "all" ? T.emptyFilt : T.empty) : (failed ? T.error : T.loading)));
        panel.append(head, sc);
    }

    window.__sdReleaseCal = window.__sdCal = { open, close };
    (window.sdJobsWith = window.sdJobsWith || []).push((J) => J.source("cal", { when: () => ({ at: at }), all: async () => { await load(); if (page) render(); return !failed; } }));
    setTimeout(() => { if ((!games || Date.now() - at > TTL) && at > 0) load(); }, 90000);
})();
