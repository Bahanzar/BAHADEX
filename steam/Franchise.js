/* Game page: the other games of the series. */
(function () {
    if (window.__sdFranchise) return;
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
        series: "Seri", inLib: (n, all) => all != null ? `${n}/${all} oyun kütüphanende` : `${n} oyun kütüphanende`,
        hours: (h) => `${h} saat oynandı`, page: "Seri sayfası", missing: "Kütüphanende olmayanlar",
        total: "Hepsi birlikte", priced: (n) => `${n} fiyatlı`, saves: (m) => `${m} tasarruf`,
        notPlayed: "Oynanmadı", min: "dk", h: "sa", soon: "Yakında", free: "Ücretsiz",
        here: "Bu oyun", missSwitch: "Eksik oyunlar", hidSwitch: (n) => `Gizli (${n})`, hidTip: "Kütüphanede gizli",
        wish: "İstek listesi", jumpMiss: (n) => `${n} eksik ↓`,
        searchPh: "Oyun ara...", matches: (n) => `${n} eşleşme`, empty: "Eşleşen oyun yok",
        mAll: "Hepsi", mSale: "İndirimde", mWish: "İstek listesi", mSoon: "Yakında",
        sortLbl: "Sırala", sorts: [["name", "A–Z"], ["release", "Çıkış sırası"], ["played", "En çok oynanan"], ["recent", "Son oynanan"]],
        tip: "Bu oyunun ait olduğu seri (Steam'de \"Franchise\")",
        dev: "Geliştirici", devPage: "Geliştirici sayfası",
        more: (n, all) => `Steam bu geliştiricinin ${all} oyununu listeliyor; burada ilk ${n} var. Hepsi Geliştirici sayfasında.`
    } : {
        series: "Franchise", inLib: (n, all) => all != null ? `${n} of ${all} games in your library` : `${n} games in your library`,
        hours: (h) => `${h} hours played`, page: "Franchise page", missing: "Not in your library",
        total: "All together", priced: (n) => `${n} priced`, saves: (m) => `saves ${m}`,
        notPlayed: "Not played", min: "min", h: "h", soon: "Coming soon", free: "Free",
        here: "This game", missSwitch: "Missing games", hidSwitch: (n) => `Hidden (${n})`, hidTip: "Hidden in library",
        wish: "Wishlist", jumpMiss: (n) => `${n} missing ↓`,
        searchPh: "Filter games...", matches: (n) => `${n} ${n === 1 ? "match" : "matches"}`, empty: "No matching games",
        mAll: "All", mSale: "On sale", mWish: "Wishlist", mSoon: "Coming soon",
        sortLbl: "Sort", sorts: [["name", "A–Z"], ["release", "Release order"], ["played", "Most played"], ["recent", "Last played"]],
        tip: "The series this game belongs to (Steam's \"Franchise\")",
        dev: "Developer", devPage: "Developer page",
        more: (n, all) => `Steam lists ${all} games by this developer; the first ${n} are here. All of them on the Developer page.`
    };

    const MISS_KEY = "sd-franchise-missing";
    const missKey = (kind) => (kind === "dev" ? "sd-developer-missing" : MISS_KEY);
    function missingOn(kind) { try { return localStorage.getItem(missKey(kind)) === "1"; } catch (e) { return false; } }
    function setMissing(on, kind) { try { localStorage.setItem(missKey(kind), on ? "1" : "0"); } catch (e) {} }
    const hidKey = (kind) => (kind === "dev" ? "sd-developer-hidden" : "sd-franchise-hidden");
    function hiddenOn(kind) { try { return localStorage.getItem(hidKey(kind)) === "1"; } catch (e) { return false; } }
    function setHidden(on, kind) { try { localStorage.setItem(hidKey(kind), on ? "1" : "0"); } catch (e) {} }

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    const deco = document.createElement("textarea");
    function shown(t) {
        t = String(t || "");
        if (t.indexOf("&") < 0) return t;
        deco.innerHTML = t;
        return deco.value;
    }

    const KEY = "sd-franchise-v1";
    const CS = () => window.sdCache || { ready: Promise.resolve(), getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, removeItem: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };
    const MAX_CACHE_APPS = 150;
    const MAX_CACHE_LISTS = 40;
    let store = null;
    function country() {
        try { return (new URLSearchParams(O.location.search).get("COUNTRY") || "").toUpperCase(); } catch (e) { return ""; }
    }
    function cache() {
        const cc = country();
        if (store && store.cc === cc) return store;
        try {
            const parsed = JSON.parse(CS().getItem(KEY) || "{}");
            store = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
        } catch (e) { store = {}; }
        if (store.cc && store.cc !== cc) { store.app = {}; store.list = {}; }
        store.cc = cc;
        if (!store.app || typeof store.app !== "object" || Array.isArray(store.app)) store.app = {};
        if (!store.list || typeof store.list !== "object" || Array.isArray(store.list)) store.list = {};
        return store;
    }
    function pruneMap(obj, max) {
        const keys = Object.keys(obj);
        if (keys.length <= max) return;
        keys.sort((a, b) => ((obj[a] && obj[a].t) || 0) - ((obj[b] && obj[b].t) || 0))
            .slice(0, keys.length - max)
            .forEach((k) => { delete obj[k]; });
    }
    function save() {
        try {
            const c = cache();
            pruneMap(c.app, MAX_CACHE_APPS);
            pruneMap(c.list, MAX_CACHE_LISTS);
            CS().setItem(KEY, JSON.stringify(c));
        } catch (e) {}
    }
    CS().ready.then(() => {
        if (!store) return;
        const keep = store;
        store = null;
        const c = cache();
        ["app", "list"].forEach((m) => { Object.keys(keep[m] || {}).forEach((k) => { c[m][k] = keep[m][k]; }); });
    });
    const DAY = 864e5;
    function context() {
        const c = { language: TR ? "turkish" : "english" };
        const cc = country();
        if (cc) c.country_code = cc;
        return c;
    }
    async function api(path, input) {
        const opts = { credentials: "omit" };
        if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) opts.signal = AbortSignal.timeout(10000);
        const r = await fetch("https://api.steampowered.com/" + path + "/v1?input_json=" + encodeURIComponent(JSON.stringify(input)), opts);
        if (!r.ok) throw new Error("HTTP " + r.status);
        return ((await r.json()) || {}).response || {};
    }
    const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9À-ɏ]+/g, "");

    const asking = new Map();
    function franchiseOf(id) {
        const c = cache().app[id];
        if (c && Date.now() - c.t < 7 * DAY) return Promise.resolve(c.f);
        if (asking.has(id)) return asking.get(id);
        const p = api("IStoreBrowseService/GetItems", { ids: [{ appid: id }], context: context(), data_request: { include_basic_info: true } })
            .then((r) => {
                const it = (r.store_items || [])[0];
                const f = it && it.basic_info && (it.basic_info.franchises || [])[0];
                const out = f && f.name && f.name.trim() ? { name: f.name.trim(), clan: f.creator_clan_account_id || 0 } : null;
                cache().app[id] = { t: Date.now(), f: out };
                save();
                return out;
            })
            .catch(() => null)
            .finally(() => asking.delete(id));
        asking.set(id, p);
        return p;
    }

    const OVR_KEY = "sd-game-overrides-v1";
    function overrides() { try { return JSON.parse(localStorage.getItem(OVR_KEY) || "{}") || {}; } catch (e) { return {}; } }
    const own = (o) => (o && typeof o.f === "string" ? o.f.trim() : "");
    function effective(id) {
        const mine = own(overrides()[id]);
        if (mine === "-") return Promise.resolve(null);
        if (mine) return Promise.resolve({ name: mine, clan: 0, custom: true });
        return franchiseOf(id);
    }
    function withYours(f, list) {
        const key = norm(f.name);
        const ovr = overrides();
        const items = (list.items || []).filter((x) => {
            const m = own(ovr[x.id]);
            return !m || (m !== "-" && norm(m) === key);
        });
        const have = new Set(items.map((x) => x.id));
        const addOwned = (id) => {
            if (!id || have.has(id) || !inLibrary(id)) return;
            have.add(id);
            items.push({ id, name: "", rel: 0, soon: false, free: false, cents: null, price: "", cover: "" });
        };
        Object.keys(ovr).forEach((k) => {
            const id = +k, m = own(ovr[k]);
            if (!m || m === "-" || norm(m) !== key) return;
            addOwned(id);
        });
        const cApps = cache().app || {};
        Object.keys(cApps).forEach((k) => {
            const id = +k, cf = cApps[k] && cApps[k].f;
            if (!cf || !cf.name || norm(cf.name) !== key) return;
            const m = own(ovr[id]);
            if (m === "-" || (m && norm(m) !== key)) return;
            addOwned(id);
        });
        return { url: list.url || "", name: list.name || "", items };
    }

    function item(i) {
        const b = i.best_purchase_option || {};
        const a = i.assets || {};
        const cap = a.library_capsule_2x || a.library_capsule;
        const rel = i.release || {};
        const cents = b.final_price_in_cents != null ? +b.final_price_in_cents : null;
        const wasCents = b.original_price_in_cents != null ? +b.original_price_in_cents : null;
        let disc = b.discount_pct ? +b.discount_pct : 0;
        if (!disc && cents != null && wasCents && wasCents > cents) disc = Math.round((1 - cents / wasCents) * 100);
        return {
            id: i.appid || i.id,
            name: i.name || "",
            rel: +(rel.original_release_date || rel.steam_release_date || 0),
            soon: !!i.is_coming_soon,
            free: !!i.is_free,
            cents,
            wasCents: wasCents && cents != null && wasCents > cents ? wasCents : null,
            disc: disc > 0 ? disc : 0,
            price: b.formatted_final_price || "",
            was: disc > 0 ? (b.formatted_original_price || "") : "",
            cover: a.asset_url_format && cap ? "https://shared.fastly.steamstatic.com/store_item_assets/" + a.asset_url_format.replace("${FILENAME}", cap) : "",
            cover2: a.asset_url_format && a.header ? "https://shared.fastly.steamstatic.com/store_item_assets/" + a.asset_url_format.replace("${FILENAME}", a.header) : "",
            fr: ((i.basic_info && i.basic_info.franchises) || []).map((f) => ({ name: (f.name || "").trim(), clan: f.creator_clan_account_id || 0 }))
        };
    }
    const WANT = { include_basic_info: true, include_assets: true, include_release: true };

    const FR_MAX = 200;
    const frSearchUrl = (nm) => "https://store.steampowered.com/search/?franchise=" + encodeURIComponent(nm) + "&category1=998";
    const listing = new Map();
    function gamesOf(f) {
        const k = f.clan ? "c" + f.clan : "n" + norm(f.name);
        const c = cache().list[k];
        if (c && c.v && c.v.iv === 3 && Date.now() - c.t < DAY && "name" in c.v) return Promise.resolve(c.v);
        if (listing.has(k)) return listing.get(k);
        const p = (async () => {
            const ctx = context();
            const cc = country();
            const fnFetch = (O && typeof O.fetch === "function") ? O.fetch.bind(O) : fetch;
            const byId = new Map();
            let clan = f.clan, ok = false, nm = "";

            const searchByFranchise = async (term) => {
                const ids = [];
                const parseRows = (html) => {
                    let rows = 0;
                    String(html || "").replace(/<a\s[^>]*search_result_row[^>]*>/g, (tag) => {
                        rows++;
                        const key = /data-ds-itemkey="([A-Za-z]+)_/.exec(tag);
                        const id = /data-ds-appid="(\d+)"/.exec(tag);
                        if (id && (!key || key[1] === "App") && ids.indexOf(+id[1]) < 0) ids.push(+id[1]);
                        return tag;
                    });
                    return rows;
                };
                for (let start = 0; start < FR_MAX; start += 100) {
                    const opts = { credentials: "omit" };
                    if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) opts.signal = AbortSignal.timeout(10000);
                    const r = await fnFetch("https://store.steampowered.com/search/results/?query&start=" + start + "&count=100&infinite=1&category1=998&franchise=" +
                        encodeURIComponent(term) + (cc ? "&cc=" + cc : "") + "&l=english", opts);
                    if (!r.ok) break;
                    const j = await r.json();
                    ok = true;
                    const got = parseRows(j && j.results_html);
                    const total = +(j && j.total_count) || 0;
                    if (!got || start + 100 >= total) break;
                }
                for (let i = 0; i < ids.length && i < FR_MAX; i += 50) {
                    try {
                        const g = await api("IStoreBrowseService/GetItems", { ids: ids.slice(i, i + 50).map((id) => ({ appid: id })), context: ctx, data_request: WANT });
                        (g.store_items || []).forEach((it) => {
                            if (it.success !== 1 && !it.name) return;
                            const x = item(it);
                            const m = x.fr.find((gr) => norm(gr.name) === norm(term) || (clan && gr.clan === clan));
                            if (m) {
                                if (!nm && norm(m.name) === norm(term)) nm = m.name;
                                if (!clan && m.clan) clan = m.clan;
                            }
                            byId.set(x.id, x);
                        });
                    } catch (e) {}
                }
            };

            try { await searchByFranchise(f.name); } catch (e) {}

            if (!byId.size) {
                try {
                    const s = await api("IStoreQueryService/SearchSuggestions", { context: ctx, search_term: f.name, max_results: 50, filters: { type_filters: { include_games: true } }, data_request: WANT });
                    ok = true;
                    (s.store_items || []).forEach((i) => {
                        const x = item(i);
                        const m = x.fr.find((g) => norm(g.name) === norm(f.name) || (clan && g.clan === clan));
                        if (!m) return;
                        if (!nm && norm(m.name) === norm(f.name)) nm = m.name;
                        if (!clan && m.clan) clan = m.clan;
                        byId.set(x.id, x);
                    });
                    if (nm && nm !== f.name) {
                        try { await searchByFranchise(nm); } catch (e) {}
                    }
                } catch (e) {}
            }

            let url = "";
            if (clan) {
                try {
                    const q = await api("IStoreQueryService/Query", {
                        query: { start: 0, count: 200, sort: 0, filters: { type_filters: { include_games: true }, store_page_filter: { sale_filter: { creator_clan_account_id: clan } } } },
                        context: ctx, data_request: WANT
                    });
                    ok = true;
                    (q.store_items || []).forEach((i) => { const x = item(i); byId.set(x.id, x); });
                } catch (e) {}
                try {
                    const cr = await api("IStoreBrowseService/GetItems", { ids: [{ creatorid: clan }], context: ctx, data_request: {} });
                    const path = ((cr.store_items || [])[0] || {}).store_url_path || "";
                    const vanity = path.split("/")[1];
                    url = "https://store.steampowered.com/" + (vanity ? "franchise/" + vanity : "curator/" + clan) + "/";
                } catch (e) { url = "https://store.steampowered.com/curator/" + clan + "/"; }
            } else if (byId.size) {
                url = frSearchUrl(nm || f.name);
            }
            const v = { iv: 3, url, name: nm || f.name, items: Array.from(byId.values()).map((x) => { delete x.fr; return x; }) };
            if (v.items.length || ok) { cache().list[k] = { t: Date.now(), v }; save(); }
            return v;
        })().finally(() => listing.delete(k));
        listing.set(k, p);
        return p;
    }

    const DEV_MAX = 100;
    const devSearch = (nm) => "https://store.steampowered.com/search/?developer=" + encodeURIComponent(nm) + "&category1=998";
    const devListing = new Map();
    function devGames(nm) {
        const k = "d" + norm(nm);
        const c = cache().list[k];
        if (c && c.v && c.v.gv === 3 && Date.now() - c.t < DAY) return Promise.resolve(c.v);
        if (devListing.has(k)) return devListing.get(k);
        const p = (async () => {
            const cc = country();
            const page = async (start) => {
                const opts = { credentials: "omit" };
                if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) opts.signal = AbortSignal.timeout(10000);
                const r = await fetch("https://store.steampowered.com/search/results/?query&start=" + start + "&count=" + DEV_MAX + "&infinite=1&category1=998&developer=" +
                    encodeURIComponent(nm) + (cc ? "&cc=" + cc : "") + "&l=english", opts);
                if (!r.ok) throw new Error("HTTP " + r.status);
                return r.json();
            };
            const apps = (html, into) => {
                let rows = 0;
                String(html || "").replace(/<a\s[^>]*search_result_row[^>]*>/g, (tag) => {
                    rows++;
                    const key = /data-ds-itemkey="([A-Za-z]+)_/.exec(tag);
                    const id = /data-ds-appid="(\d+)"/.exec(tag);
                    if (id && (!key || key[1] === "App") && into.indexOf(+id[1]) < 0) into.push(+id[1]);
                    return tag;
                });
                return rows;
            };
            const j = await page(0);
            const ids = [];
            let seen = apps(j.results_html, ids);
            const all = +j.total_count || 0;
            let games = ids.length, more = [];
            const maxPages = Math.min(10, Math.ceil(all / DEV_MAX));
            for (let n = 1; seen < all && seen > 0 && n < maxPages; n += 3) {
                const batch = [];
                for (let b = 0; b < 3 && n + b < maxPages; b++) batch.push(page((n + b) * DEV_MAX).catch(() => null));
                const pages = await Promise.all(batch);
                let any = false;
                for (let b = 0; b < pages.length; b++) {
                    if (!pages[b]) continue;
                    const got = apps(pages[b].results_html, more);
                    if (got) { seen += got; any = true; }
                }
                if (!any) break;
            }
            games = ids.length + more.filter((id) => ids.indexOf(id) < 0).length + Math.max(0, all - seen);
            const byId = new Map();
            for (let i = 0; i < ids.length && i < DEV_MAX; i += 50) {
                try {
                    const g = await api("IStoreBrowseService/GetItems", { ids: ids.slice(i, i + 50).map((id) => ({ appid: id })), context: context(), data_request: WANT });
                    (g.store_items || []).forEach((it) => { if (it.success === 1 || it.name) { const x = item(it); delete x.fr; byId.set(x.id, x); } });
                } catch (e) {}
            }
            const items = ids.map((id) => byId.get(id)).filter(Boolean);
            const v = { gv: 3, url: devSearch(nm), name: nm, total: Math.max(games - (ids.length - items.length), items.length), items };
            if (items.length) { cache().list[k] = { t: Date.now(), v }; save(); }
            return v;
        })().finally(() => devListing.delete(k));
        devListing.set(k, p);
        return p;
    }

    const WISH_KEY = "sd-fr-wish-v1";
    const WISH_TTL = 15 * 60 * 1000;
    function currentUid() {
        try {
            const u = (O.App && O.App.m_CurrentUser) || (window.App && window.App.m_CurrentUser);
            if (u && u.strSteamID) return String(u.strSteamID);
        } catch (e) {}
        return String(window.__sdMyAccountId || "");
    }
    let wishSet = null, wishAt = 0, wishUid = "", wishBusy = null, onWishUpdate = null;
    function readWishCache() {
        const uid = currentUid();
        if (wishSet && (!uid || wishUid === uid)) return wishSet;
        wishAt = 0;
        wishUid = uid;
        try {
            const c = JSON.parse(localStorage.getItem(WISH_KEY) || "null");
            if (c && typeof c === "object" && Array.isArray(c.ids) && (uid ? c.uid === uid : !c.uid)) {
                wishSet = new Set(c.ids.map(Number));
                wishAt = +c.t || 0;
                return wishSet;
            }
        } catch (e) {}
        wishSet = new Set();
        return wishSet;
    }
    function isWish(id) { return readWishCache().has(+id); }
    function loadWish() {
        readWishCache();
        if (Date.now() - wishAt < WISH_TTL) return Promise.resolve(wishSet);
        if (wishBusy) return wishBusy;
        wishBusy = (async () => {
            const ctxs = O !== window ? [O, window] : [window];
            for (let i = 0; i < ctxs.length; i++) {
                try {
                    const f = ctxs[i].fetch ? ctxs[i].fetch.bind(ctxs[i]) : null;
                    if (!f) continue;
                    const opts = { credentials: "include" };
                    if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) opts.signal = AbortSignal.timeout(10000);
                    const r = await f("https://store.steampowered.com/dynamicstore/userdata/?t=" + Date.now(), opts);
                    if (!r.ok) continue;
                    const j = await r.json();
                    if (j && Array.isArray(j.rgWishlist)) {
                        const ids = j.rgWishlist.map(Number).filter(Boolean);
                        const uid = currentUid();
                        wishSet = new Set(ids);
                        wishAt = Date.now();
                        wishUid = uid;
                        try { localStorage.setItem(WISH_KEY, JSON.stringify({ t: wishAt, uid, ids })); } catch (e) {}
                        if (onWishUpdate) onWishUpdate();
                        return wishSet;
                    }
                } catch (e) {}
            }
            return wishSet;
        })().finally(() => { wishBusy = null; });
        return wishBusy;
    }

    function overview(id) { try { return O.appStore.GetAppOverviewByAppID(id) || null; } catch (e) { return null; } }
    function hiddenSet() {
        const out = new Set();
        try {
            const cs = O.collectionStore;
            const h = cs && cs.GetCollection("hidden");
            if (h && h.apps && typeof h.apps.forEach === "function") h.apps.forEach((v, k) => out.add(Number(typeof k === "number" ? k : (v && v.appid) || v)));
            else if (h && Array.isArray(h.allApps)) h.allApps.forEach((a) => { if (a && a.appid) out.add(+a.appid); });
        } catch (e) {}
        return out;
    }
    function isHidden(id, hset) {
        if (hset && hset.has(+id)) return true;
        try { const cs = O.collectionStore; if (cs && typeof cs.BIsHidden === "function") return !!cs.BIsHidden(+id); } catch (e) {}
        return false;
    }
    function inLibrary(id, hset) {
        const o = overview(id);
        return !!o && (o.visible_in_game_list !== false || (hset ? hset.has(+id) : isHidden(id)));
    }
    function coverUrls(id, o) {
        const out = [];
        const add = (v) => { (Array.isArray(v) ? v : [v]).forEach((u) => { if (u && out.indexOf(u) < 0) out.push(u); }); };
        try { add(O.appStore.GetCustomVerticalCapsuleURLs(o)); } catch (e) {}
        try { add(O.appStore.GetCachedVerticalCapsuleURL(o)); } catch (e) {}
        try { add(O.appStore.GetVerticalCapsuleURLForApp(o)); } catch (e) {}
        try { add(O.appStore.GetPregeneratedVerticalCapsuleForApp(o)); } catch (e) {}
        return out.map((u) => (u[0] === "/" ? "https://steamloopback.host" + u : u));
    }
    function name(id, x) {
        try { if (O.__sdOverride) { const v = O.__sdOverride(id); if (v && v.n) return v.n; } } catch (e) {}
        const o = overview(id);
        return (o && o.display_name) || (x && x.name) || "";
    }
    function playTime(m) {
        if (!m) return T.notPlayed;
        if (m < 60) return m + " " + T.min;
        return (m / 60).toLocaleString(NUM, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " " + T.h;
    }

    function split(list, here) {
        const own = [], miss = [];
        const seen = new Set();
        const hset = hiddenSet();
        list.items.forEach((x) => {
            if (seen.has(x.id)) return;
            seen.add(x.id);
            if (inLibrary(x.id, hset)) {
                const o = overview(x.id);
                own.push({ id: x.id, name: name(x.id, x), min: (o && o.minutes_playtime_forever) || 0, last: (o && o.rt_last_time_played) || 0,
                    rel: (o && (o.rt_original_release_date || o.rt_steam_release_date)) || x.rel || 0, sort: (o && o.sort_as) || x.name,
                    hidden: isHidden(x.id, hset), o, x });
            } else miss.push(x);
        });
        if (here && !seen.has(here) && inLibrary(here, hset)) {
            const o = overview(here);
            own.push({ id: here, name: name(here), min: o.minutes_playtime_forever || 0, last: o.rt_last_time_played || 0,
                rel: o.rt_original_release_date || o.rt_steam_release_date || 0, sort: o.sort_as || o.display_name,
                hidden: isHidden(here, hset), o, x: null });
        }
        miss.sort((a, b) => (a.rel || 9e9) - (b.rel || 9e9));
        return { own, miss };
    }

    const ICON = '<path fill="currentColor" d="M18 3 2.5 10.6 18 18.2l15.5-7.6L18 3Z"/><path fill="currentColor" opacity="0.75" d="M5.6 15.9 2.5 17.4 18 25l15.5-7.6-3.1-1.5L18 22l-12.4-6.1Z"/><path fill="currentColor" opacity="0.5" d="M5.6 22.7 2.5 24.2 18 31.8l15.5-7.6-3.1-1.5L18 28.8 5.6 22.7Z"/>';
    function svg(cls, inner, box) {
        const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        s.setAttribute("viewBox", box || "0 0 36 36");
        s.setAttribute("class", cls);
        s.setAttribute("aria-hidden", "true");
        s.innerHTML = inner;
        return s;
    }

    let panel = null, panelFor = null;
    const live = new Set();
    window.addEventListener("sd-overrides", () => {
        live.forEach((x) => {
            if (!x.btn.isConnected) { live.delete(x); return; }
            if (panelFor === x.btn) close();
            x.load();
        });
    });
    function stat(id, stats) {
        if (!id || !stats || id >= 2147483648) return;
        const btn = el("button", "sd-gpm-stat sd-fr-stat");
        btn.type = "button";
        btn.setAttribute("data-k", "franchise");
        btn.setAttribute("aria-haspopup", "dialog");
        btn.setAttribute("aria-expanded", "false");
        btn.title = T.tip;
        btn.hidden = true;
        const label = el("span", "sd-fr-name");
        const count = el("span", "sd-fr-count");
        btn.append(svg("sd-gpm-ico", ICON), label, count, svg("sd-fr-chev", '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6"/>', "0 0 24 24"));
        stats.append(btn);
        let data = null;
        const counted = () => {
            if (!data) return;
            const s = data.s;
            const hset = hiddenSet();
            s.own.forEach((g) => { g.hidden = isHidden(g.id, hset); });
            const n = hiddenOn() ? s.own.length : s.own.filter((g) => !g.hidden).length;
            count.textContent = missingOn() && s.miss.length ? n + " / " + (n + s.miss.length) : String(n);
        };
        const fill = (f, list) => {
            if (!btn.isConnected && btn.parentNode !== stats) return;
            label.textContent = shown(f.name);
            const s = split(list, id);
            if (!s.own.length) return;
            data = { f, list, s, counted };
            counted();
            btn.hidden = false;
        };
        let run = 0;
        const load = () => {
            const n = ++run;
            data = null;
            btn.hidden = true;
            effective(id).then((f) => {
                if (!f || n !== run) return;
                gamesOf(f).catch(() => ({ url: "", items: [] })).then((list) => {
                    if (n !== run) return;
                    const all = withYours(f, list || { url: "", items: [] });
                    if (f.custom && all.name) f = Object.assign({}, f, { name: all.name });
                    if (all.items.length || f.custom) fill(f, all);
                });
            });
        };
        load();
        live.forEach((x) => { if (!x.btn.isConnected) live.delete(x); });
        live.add({ btn, load });
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (!data) return;
            if (panel && panelFor === btn) { close(); return; }
            open(btn, id, data);
        });
    }

    const SORT_KEY = "sd-franchise-sort";
    const SEARCH_MIN = 20;
    const MISS_WIDE_MIN = 6;
    const SORT_ICO = '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M4 7h16M7 12h10M10 17h4"/>';
    const CHEV_ICO = '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6"/>';
    const CHECK_ICO = '<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5 10 17l9-10"/>';
    const EYE_OFF_ICO = '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M2.8 12C4.9 8 8.2 6 12 6s7.1 2 9.2 6c-2.1 4-5.4 6-9.2 6s-7.1-2-9.2-6zM14.7 12a2.7 2.7 0 1 1-5.4 0 2.7 2.7 0 0 1 5.4 0zM4.6 19.4L19.4 4.6"/>';
    const HEART_ICO = '<path fill="currentColor" d="M12 20.4s-7.4-4.7-9.2-8.7C1.5 8.7 3.4 5.5 6.8 5.5c2 0 3.4 1 5.2 2.9 1.8-1.9 3.2-2.9 5.2-2.9 3.4 0 5.3 3.2 4 6.2-1.8 4-9.2 8.7-9.2 8.7Z"/>';
    const SEARCH_ICO = '<circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="m20 20-3.8-3.8"/>';
    function sortNow() { try { return localStorage.getItem(SORT_KEY) || "name"; } catch (e) { return "name"; } }
    function sortLabel(k) { const f = T.sorts.find((x) => x[0] === k); return f ? f[1] : T.sorts[0][1]; }
    function sorted(own, how) {
        const a = own.slice();
        if (how === "played") a.sort((x, y) => y.min - x.min || x.rel - y.rel);
        else if (how === "recent") a.sort((x, y) => y.last - x.last || x.rel - y.rel);
        else if (how === "name") a.sort((x, y) => String(x.sort).localeCompare(String(y.sort), NUM));
        else a.sort((x, y) => (x.rel || 9e9) - (y.rel || 9e9) || String(x.sort).localeCompare(String(y.sort), NUM));
        return a;
    }
    /* The way Steam writes the sample: its symbol, separators and decimals. */
    const PRICE_NUM = /\d[\d.,\s]*(?:\d|--)|\d/;
    function fmtMoney(cents, sample) {
        const like = PRICE_NUM.test(sample) ? sample : "0.00", n = PRICE_NUM.exec(like)[0], dec = (/([.,])(?:\d\d|--)$/.exec(n) || [])[1] || "";
        const gap = (/^\d{1,3}([.,\s])\d{3}(?!\d)/.exec(n) || [])[1] || (dec === "," ? "." : /^\d{4}/.test(n) ? "" : ",");
        const whole = dec ? Math.floor(cents / 100) : Math.round(cents / 100);
        return like.replace(PRICE_NUM, () => String(whole).replace(/\B(?=(\d{3})+$)/g, gap) + (dec ? dec + String(cents % 100).padStart(2, "0") : ""));
    }
    function go(path) {
        try { O.SteamUIStore.WindowStore.MainWindowInstance.m_history.push(path); } catch (e) {}
    }
    function web(url) {
        const s = String(url || "").trim();
        if (!/^https?:\/\//i.test(s)) return;
        try { O.MainWindowBrowserManager.ShowURL(s); return; } catch (e) {}
        try { SteamClient.URL.ExecuteSteamURL("steam://openurl/" + s); } catch (e) {}
    }
    function img(urls, cls) {
        const i = el("img", cls);
        i.alt = "";
        i.loading = "lazy";
        i.draggable = false;
        let n = 0;
        i.onerror = () => { n++; if (n < urls.length) i.src = urls[n]; else i.remove(); };
        if (urls.length) i.src = urls[0];
        return i;
    }

    function open(btn, here, data, again, st) {
        const sidePos = again && panel ? panel.classList.contains("is-up") : null;
        close();
        const { f, list, s } = data;
        const kind = data.kind || "";
        const hset = hiddenSet();
        s.own.forEach((g) => { g.hidden = isHidden(g.id, hset); });
        const hiddenCount = s.own.filter((g) => g.hidden).length;
        let showHidden = hiddenOn(kind) && hiddenCount > 0;
        const showMiss = missingOn(kind) && s.miss.length > 0;
        let query = (st && st.q) || "";
        let mfilt = (st && st.mfilt) || "all";

        const p = el("section", "sd-fr-panel" + (showMiss ? " has-miss" : "") + (again ? " is-again" : ""));
        p.setAttribute("role", "dialog");
        p.setAttribute("aria-label", shown(f.name));
        p.tabIndex = -1;
        p.addEventListener("contextmenu", (e) => e.preventDefault());

        const head = el("div", "sd-fr-head");
        const headRow = el("div", "sd-fr-headrow");
        const ttl = el("div", "sd-fr-ttl");
        ttl.append(el("span", "sd-fr-kicker", kind === "dev" ? T.dev : T.series), el("h2", "sd-fr-h", shown(f.name)));
        const sub = el("div", "sd-fr-sub");
        ttl.append(sub);

        const tools = el("div", "sd-fr-tools");
        if (s.miss.length) {
            const sw = el("button", "sd-fr-switch" + (showMiss ? " is-on" : ""));
            sw.type = "button";
            sw.setAttribute("role", "switch");
            sw.setAttribute("aria-checked", showMiss ? "true" : "false");
            sw.append(el("span", "sd-fr-track"), el("span", "", T.missSwitch));
            sw.addEventListener("click", () => {
                setMissing(!missingOn(kind), kind);
                if (data.counted) data.counted();
                open(btn, here, data, true, { q: query, mfilt });
            });
            tools.append(sw);
        }
        if (hiddenCount > 0) {
            const hsw = el("button", "sd-fr-switch" + (showHidden ? " is-on" : ""));
            hsw.type = "button";
            hsw.setAttribute("role", "switch");
            hsw.setAttribute("aria-checked", showHidden ? "true" : "false");
            hsw.append(el("span", "sd-fr-track"), el("span", "", T.hidSwitch(hiddenCount)));
            hsw.addEventListener("click", () => {
                showHidden = !showHidden;
                setHidden(showHidden, kind);
                hsw.classList.toggle("is-on", showHidden);
                hsw.setAttribute("aria-checked", showHidden ? "true" : "false");
                if (data.counted) data.counted();
                drawAll();
            });
            tools.append(hsw);
        }
        const sortWrap = el("div", "sd-fr-sortdd");
        const sortBtn = el("button", "sd-fr-sortbtn");
        sortBtn.type = "button";
        sortBtn.setAttribute("aria-haspopup", "menu");
        sortBtn.setAttribute("aria-expanded", "false");
        sortBtn.title = T.sortLbl;
        const sortLbl = el("span", "sd-fr-sortlbl", sortLabel(sortNow()));
        sortBtn.append(svg("sd-fr-sortico", SORT_ICO, "0 0 24 24"), sortLbl, svg("sd-fr-sortchev", CHEV_ICO, "0 0 24 24"));
        const sortMenu = el("div", "sd-fr-sortmenu");
        sortMenu.setAttribute("role", "menu");
        sortMenu.hidden = true;
        const closeSort = () => {
            if (sortMenu.hidden) return;
            sortMenu.hidden = true;
            sortWrap.classList.remove("is-open");
            sortBtn.setAttribute("aria-expanded", "false");
        };
        const toggleSort = () => {
            const openNow = sortMenu.hidden;
            sortMenu.hidden = !openNow;
            sortWrap.classList.toggle("is-open", openNow);
            sortBtn.setAttribute("aria-expanded", openNow ? "true" : "false");
        };
        sortBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleSort(); });
        T.sorts.forEach(([k, txt]) => {
            const b = el("button", "sd-fr-sortopt");
            b.type = "button";
            b.setAttribute("role", "menuitemradio");
            b.setAttribute("data-sort", k);
            b.append(el("span", "", txt), svg("sd-fr-sortchk", CHECK_ICO, "0 0 24 24"));
            b.addEventListener("click", (e) => {
                e.stopPropagation();
                try { localStorage.setItem(SORT_KEY, k); } catch (err) {}
                closeSort();
                drawOwn();
            });
            sortMenu.append(b);
        });
        sortWrap.append(sortBtn, sortMenu);
        tools.append(sortWrap);
        if (list.url) {
            const a = el("button", "sd-fr-page");
            a.type = "button";
            a.append(el("span", "", kind === "dev" ? T.devPage : T.page), svg("sd-fr-out", '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M7 17 17 7M9 7h8v8"/>', "0 0 24 24"));
            a.addEventListener("click", () => { close(); web(list.url); });
            tools.append(a);
        }
        headRow.append(ttl, tools);
        head.append(headRow);

        let searchIn = null, searchCnt = null, searchClr = null;
        if (s.own.length + s.miss.length >= SEARCH_MIN) {
            const sbar = el("div", "sd-fr-search");
            sbar.append(svg("sd-fr-searchico", SEARCH_ICO, "0 0 24 24"));
            searchIn = el("input", "sd-fr-search-in");
            searchIn.type = "text";
            searchIn.placeholder = T.searchPh;
            searchIn.value = query;
            searchIn.setAttribute("aria-label", T.searchPh);
            searchCnt = el("span", "sd-fr-searchcnt");
            searchClr = el("button", "sd-fr-searchclr", "×");
            searchClr.type = "button";
            searchClr.hidden = !query;
            searchClr.addEventListener("click", () => {
                query = "";
                searchIn.value = "";
                searchClr.hidden = true;
                drawAll();
                searchIn.focus();
            });
            searchIn.addEventListener("input", () => {
                query = searchIn.value;
                searchClr.hidden = !query;
                drawAll();
            });
            sbar.append(searchIn, searchCnt, searchClr);
            head.append(sbar);
        }
        p.append(head);

        if (list.total && list.total > list.items.length) p.append(el("p", "sd-fr-more", T.more(list.items.length, list.total)));
        let barFill = null;
        if (showMiss) {
            const bar = el("div", "sd-fr-bar");
            barFill = el("div", "sd-fr-barfill");
            bar.append(barFill);
            p.append(bar);
        }

        const body = el("div", "sd-fr-body");
        const grid = el("div", "sd-fr-grid");
        body.append(grid);
        let missAside = null;
        if (showMiss) {
            missAside = el("aside", "sd-fr-miss");
            missAside.setAttribute("aria-label", T.missing);
            body.append(missAside);
        }
        p.append(body);

        const matchQ = (nm) => {
            const q = query.trim().toLowerCase();
            return !q || String(nm || "").toLowerCase().indexOf(q) >= 0;
        };
        const visibleOwn = () => (showHidden ? s.own : s.own.filter((g) => !g.hidden));

        function paintMeta() {
            const vis = visibleOwn();
            const mins = vis.reduce((t, g) => t + g.min, 0);
            const hrs = (mins / 60).toLocaleString(NUM, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
            sub.textContent = "";
            sub.append(document.createTextNode(T.inLib(vis.length, showMiss ? vis.length + s.miss.length : null) + " · " + T.hours(hrs)));
            if (showMiss && missAside) {
                sub.append(document.createTextNode(" · "));
                const jump = el("button", "sd-fr-jump", T.jumpMiss(s.miss.length));
                jump.type = "button";
                jump.addEventListener("click", () => {
                    const top = missAside.offsetTop - head.offsetHeight - 12;
                    p.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
                });
                sub.append(jump);
            }
            if (barFill) {
                const tot = vis.length + s.miss.length;
                barFill.style.width = tot ? (100 * vis.length / tot).toFixed(1) + "%" : "0%";
            }
            const wideMiss = showMiss && (s.miss.length >= MISS_WIDE_MIN || vis.length >= MISS_WIDE_MIN);
            if (missAside) missAside.classList.toggle("is-wide", wideMiss);
            const minCols = wideMiss ? 7 : 4;
            body.classList.toggle("is-stack", wideMiss);
            const nOwn = vis.length;
            wantCols = Math.max(minCols, nOwn <= 8 ? nOwn : (nOwn <= 24 ? 8 : 10));
            fitCols();
        }
        let wantCols = 8;
        function fitCols() {
            const fit = Math.max(1, Math.floor((innerWidth - 32 - 48 + 12) / 112));
            const c = String(Math.min(wantCols, fit));
            if (grid.style.getPropertyValue("--sd-fr-cols") !== c) grid.style.setProperty("--sd-fr-cols", c);
        }
        p._sdFitCols = fitCols;

        function drawOwn() {
            const how = sortNow();
            sortLbl.textContent = sortLabel(how);
            sortMenu.querySelectorAll(".sd-fr-sortopt").forEach((b) => {
                const on = b.getAttribute("data-sort") === how;
                b.classList.toggle("is-on", on);
                b.setAttribute("aria-checked", on ? "true" : "false");
            });
            grid.textContent = "";
            const listOwn = sorted(visibleOwn(), how).filter((g) => matchQ(g.name));
            if (!listOwn.length) {
                grid.append(el("div", "sd-fr-empty", T.empty));
                return 0;
            }
            listOwn.forEach((g) => {
                const a = el("button", "sd-fr-game" + (g.id === here ? " is-here" : "") + (g.hidden ? " is-hidden" : ""));
                a.type = "button";
                a.title = g.hidden ? g.name + " (" + T.hidTip + ")" : g.name;
                const cov = el("span", "sd-fr-cover");
                cov.append(img(g.o ? coverUrls(g.id, g.o) : [], "sd-fr-img"));
                if (g.id === here) cov.append(el("span", "sd-fr-here", T.here));
                if (g.hidden) {
                    const hb = el("span", "sd-fr-hidbadge");
                    hb.title = T.hidTip;
                    hb.append(svg("sd-fr-hidico", EYE_OFF_ICO, "0 0 24 24"));
                    cov.append(hb);
                }
                const t = el("span", "sd-fr-time" + (g.min ? "" : " is-none"), playTime(g.min));
                if (g.rel > 0) t.append(el("span", "sd-fr-gyear", " · " + new Date(g.rel * 1000).getFullYear()));
                a.append(cov, el("span", "sd-fr-gname", g.name), t);
                a.addEventListener("click", () => { close(); if (g.id !== here) go("/library/app/" + g.id); });
                a.addEventListener("contextmenu", (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    try { if (window.__sdAppMenu) window.__sdAppMenu(g.id, e); } catch (err) {}
                });
                grid.append(a);
            });
            return listOwn.length;
        }

        function drawMiss() {
            if (!missAside) return 0;
            missAside.textContent = "";
            const byQ = s.miss.filter((x) => matchQ(x.name));
            const nSale = byQ.filter((x) => x.disc > 0).length;
            const nWish = byQ.filter((x) => isWish(x.id)).length;
            const nSoon = byQ.filter((x) => x.soon).length;
            if ((mfilt === "sale" && !nSale) || (mfilt === "wish" && !nWish) || (mfilt === "soon" && !nSoon)) mfilt = "all";

            const h = el("div", "sd-fr-misshead");
            const hLeft = el("div", "sd-fr-missttl");
            hLeft.append(el("span", "sd-fr-kicker", T.missing), el("span", "sd-fr-n", String(byQ.length)));
            h.append(hLeft);

            if (s.miss.length >= MISS_WIDE_MIN && (nSale || nWish || nSoon)) {
                const pills = el("div", "sd-fr-mfilts");
                const defs = [
                    ["all", T.mAll, byQ.length],
                    nSale ? ["sale", T.mSale, nSale] : null,
                    nWish ? ["wish", T.mWish, nWish] : null,
                    nSoon ? ["soon", T.mSoon, nSoon] : null
                ].filter(Boolean);
                defs.forEach(([k, lbl, cnt]) => {
                    const b = el("button", "sd-fr-mfilt" + (mfilt === k ? " is-on" : "") + (k === "sale" ? " is-sale" : k === "wish" ? " is-wish" : ""));
                    b.type = "button";
                    b.append(el("span", "", lbl), el("span", "sd-fr-mfcnt", String(cnt)));
                    b.addEventListener("click", () => { mfilt = k; drawMiss(); });
                    pills.append(b);
                });
                h.append(pills);
            }
            missAside.append(h);

            const shown = byQ.filter((x) => {
                if (mfilt === "sale") return x.disc > 0;
                if (mfilt === "wish") return isWish(x.id);
                if (mfilt === "soon") return x.soon;
                return true;
            });

            const mlist = el("div", "sd-fr-mlist");
            if (!shown.length) {
                mlist.append(el("div", "sd-fr-empty", T.empty));
                missAside.append(mlist);
                return 0;
            }
            let cents = 0, wasCents = 0, priced = 0;
            shown.forEach((x) => {
                const wish = isWish(x.id);
                const a = el("button", "sd-fr-mgame" + (wish ? " is-wish" : "") + (x.disc > 0 ? " is-sale" : ""));
                a.type = "button";
                a.title = wish ? x.name + " · " + T.wish : x.name;
                const cov = el("span", "sd-fr-mcover");
                cov.append(img([x.cover, x.cover2].filter(Boolean), "sd-fr-img"));
                if (wish) {
                    const wb = el("span", "sd-fr-wmark");
                    wb.title = T.wish;
                    wb.append(svg("sd-fr-wico", HEART_ICO, "0 0 24 24"));
                    cov.append(wb);
                }
                const txt = el("span", "sd-fr-mtext");
                txt.append(el("span", "sd-fr-mname", x.name));
                const meta = el("span", "sd-fr-mmeta");
                if (x.soon) meta.append(el("span", "sd-fr-soon", T.soon));
                if (x.disc > 0) {
                    meta.append(el("span", "sd-fr-disc", "-" + x.disc + "%"));
                    if (x.was) meta.append(el("span", "sd-fr-was", x.was));
                    if (x.price) meta.append(el("span", "sd-fr-price is-sale", x.price));
                } else {
                    const pr = x.free ? T.free : x.price;
                    if (pr) meta.append(el("span", "sd-fr-price", pr));
                }
                if (x.rel) meta.append(el("span", "sd-fr-year", String(new Date(x.rel * 1000).getFullYear())));
                txt.append(meta);
                a.append(cov, txt);
                a.addEventListener("click", () => { close(); web("https://store.steampowered.com/app/" + x.id + "/"); });
                mlist.append(a);
                if (x.cents) {
                    cents += x.cents;
                    wasCents += (x.wasCents && x.wasCents > x.cents ? x.wasCents : x.cents);
                    priced++;
                }
            });
            missAside.append(mlist);
            if (priced > 1) {
                const cur = shown.reduce((m, x) => (x.cents && x.price.length > m.length ? x.price : m), "");
                const sum = el("div", "sd-fr-sum");
                const left = el("span", "sd-fr-suml", T.total);
                if (priced < shown.length) left.append(el("span", "sd-fr-sumn", " (" + T.priced(priced) + ")"));
                const right = el("span", "sd-fr-sumr");
                const saved = wasCents - cents;
                if (saved > 0) right.append(el("span", "sd-fr-save", T.saves(fmtMoney(saved, cur))));
                right.append(el("b", "", fmtMoney(cents, cur)));
                sum.append(left, right);
                missAside.append(el("div", "sd-fr-line"), sum);
            }
            return shown.length;
        }

        function drawAll() {
            paintMeta();
            const n1 = drawOwn();
            const n2 = drawMiss();
            if (searchCnt) searchCnt.textContent = query.trim() ? T.matches(n1 + n2) : "";
        }
        drawAll();

        p.addEventListener("mousedown", (e) => { if (!sortWrap.contains(e.target)) closeSort(); });
        p.addEventListener("scroll", () => { p.classList.toggle("is-scrolled", p.scrollTop > 4); }, { passive: true });
        p._sdCloseSort = () => { if (!sortMenu.hidden) { closeSort(); sortBtn.focus(); return true; } return false; };
        p._sdClearSearch = () => {
            if (searchIn && document.activeElement === searchIn && query) {
                query = ""; searchIn.value = ""; searchClr.hidden = true; drawAll(); return true;
            }
            return false;
        };
        onWishUpdate = () => { if (panel === p && showMiss) drawMiss(); };
        if (showMiss) loadWish();

        document.body.append(p);
        panel = p;
        panelFor = btn;
        btn.setAttribute("aria-expanded", "true");
        btn.classList.add("is-open");
        place(sidePos);
        requestAnimationFrame(() => p.classList.add("is-on"));
        p.focus({ preventScroll: true });
    }
    function place(side) {
        if (!panel || !panelFor) return;
        const r = panelFor.getBoundingClientRect();
        panel.style.left = "0px";
        const w = Math.min(panel.offsetWidth, innerWidth - 32);
        const left = Math.max(16, Math.min(r.left - 10, innerWidth - w - 16));
        panel.style.left = Math.round(left) + "px";
        const below = innerHeight - r.bottom - 26, above = r.top - 26;
        panel.style.maxHeight = "none";
        const h = panel.scrollHeight;
        if (side === true || (side == null && h > below && above > below)) {
            panel.style.top = "";
            panel.style.bottom = Math.round(innerHeight - r.top + 10) + "px";
            panel.style.maxHeight = Math.max(240, above) + "px";
            panel.classList.add("is-up");
        } else {
            panel.style.bottom = "";
            panel.style.top = Math.round(r.bottom + 10) + "px";
            panel.style.maxHeight = Math.max(240, below) + "px";
            panel.classList.remove("is-up");
        }
    }
    function close() {
        onWishUpdate = null;
        if (!panel) return;
        panel.remove();
        panel = null;
        if (panelFor) { panelFor.setAttribute("aria-expanded", "false"); panelFor.classList.remove("is-open"); }
        panelFor = null;
    }
    document.addEventListener("mousedown", (e) => {
        if (!panel || panel.contains(e.target) || (panelFor && panelFor.contains(e.target))) return;
        if (e.target.closest && e.target.closest(".contextMenu, .ContextMenuMouseOverlay")) return;
        close();
    }, true);
    const steamMenuOpen = () => Array.prototype.some.call(document.querySelectorAll(".contextMenu"), (m) => m.getBoundingClientRect().width > 0);
    document.addEventListener("keydown", (e) => {
        if (!panel || e.key !== "Escape" || steamMenuOpen()) return;
        e.stopPropagation();
        if (panel._sdCloseSort && panel._sdCloseSort()) return;
        if (panel._sdClearSearch && panel._sdClearSearch()) return;
        close();
    }, true);
    window.addEventListener("resize", () => {
        if (panel && panel._sdFitCols) panel._sdFitCols();
        place(panel ? panel.classList.contains("is-up") : null);
    });
    document.addEventListener("scroll", (e) => { if (panel && !panel.contains(e.target)) close(); }, { capture: true, passive: true });
    let histTries = 0;
    (function hookHist() {
        try {
            const h = O.SteamUIStore && O.SteamUIStore.WindowStore && O.SteamUIStore.WindowStore.MainWindowInstance && O.SteamUIStore.WindowStore.MainWindowInstance.m_history;
            if (!h || typeof h.listen !== "function") { if (++histTries < 30) setTimeout(hookHist, 1000); return; }
            const unlisten = h.listen(() => close());
            if (typeof unlisten === "function") window.addEventListener("unload", () => { try { unlisten(); } catch (e) {} });
        } catch (e) {}
    })();

    let devRun = 0;
    function dev(here, btn, nm) {
        if (!btn || !nm) return;
        if (panel && panelFor === btn) { close(); return; }
        const n = ++devRun;
        btn.classList.add("is-loading");
        btn.setAttribute("aria-busy", "true");
        devGames(nm).catch(() => null).then((list) => {
            btn.classList.remove("is-loading");
            btn.removeAttribute("aria-busy");
            if (n !== devRun || !btn.isConnected) return;
            if (!list) { web(devSearch(nm)); return; }
            open(btn, here, { kind: "dev", f: { name: nm }, list, s: split(list, here) });
        });
    }

    window.__sdFranchise = { stat, steamOf: franchiseOf, dev };
})();
