/* Games You Missed: new games that players liked, on an address of its own under Specials. */
(function () {
    "use strict";
    if (window.__sdStoreMissed) return;
    if (!/^\/specials\/?$/i.test(location.pathname || "") || !/[?&]sd=missed(&|$)/.test(location.search || "")) return;
    window.__sdStoreMissed = true;

    const API = "https://api.steampowered.com/";
    const ASSET_BASE = "https://shared.akamai.steamstatic.com/store_item_assets/";
    const LS_BOOK = "sd-mi-book-v1", LS_PREF = "sd-mi-pref-v1", LS_HIDE_VR = "sd-store-hide-vr", LS_HIDE_IAP = "sd-store-hide-iap", LS_HIDE_18 = "sd-sp-free-adult";
    const SS_ROWS = "sd-mi-rows-v7", SS_AT = "sd-mi-at-v1", ROWS_TTL = 10 * 60e3;
    const DAY = 86400, NEW_KEEP = 60, SEEN_KEEP = 7, LATE_KEEP = 28;
    /* Days after the release that count as late, for 100, 500 and 1,000 reviews. */
    const LATE_AFTER = [28, 84, 84];
    const SCORES = [80, 85, 90], REVIEWS = [100, 500, 1000], PER = [24, 48, 96], ADULT = [3, 4];

    const langCookie = (/\bSteam_Language=([^;]+)/i.exec(document.cookie || "") || [])[1] || "";
    const TR = /^tr\b|turkish/i.test(langCookie || document.documentElement.lang || navigator.language || "");
    const LOC = TR ? "tr-TR" : "en-US";
    const fmt = (n) => Number(n || 0).toLocaleString(LOC);
    const ten = (p) => (p / 10).toLocaleString(LOC);
    const IN_TR = ["Ocak'ta", "Şubat'ta", "Mart'ta", "Nisan'da", "Mayıs'ta", "Haziran'da", "Temmuz'da", "Ağustos'ta", "Eylül'de", "Ekim'de", "Kasım'da", "Aralık'ta"];
    const T = TR ? {
        title: "Kaçırdıkların",
        lead: (rev, pct) => "En az " + fmt(rev) + " incelemesi ve en az " + ten(pct) + " puanı olan yeni oyunlar.",
        tabNew: "Yeni Girenler", tabMonth: "Bu Ay", tabYear: "Son 1 Yıl", tabLate: "Geç Keşfedilenler",
        figNew: "son 7 günde giren", figUnseen: "henüz görmediğin", figOut: (m) => IN_TR[m] + " çıkan oyun", figOutYear: "son 1 yılda çıkan oyun", figIn: "ölçütü geçen", figLate: "geç keşfedilen",
        all: "Tümü", gem: "Gizli Cevherler", talk: "Çok İncelenenler", sale: "İndirimdekiler", ea: "Erken Erişim", free: "Ücretsiz",
        gemTip: "%90 ve üstü beğeni, 500'den az inceleme", talkTip: "En az 1.000 inceleme almış oyunlar", saleTip: "Şu an indirimde olanlar", eaTip: "Geliştirmesi süren, erken erişimdeki oyunlar", freeTip: "Ücretsiz oynanan oyunlar",
        hintNew: "Görmediklerin kalır, gördüklerin 7 gün sonra düşer", hintLate: "Çıkışından haftalar sonra, son 4 haftada oyuncusunu buldu", hintGem: "Beğenisi yüksek, incelemesi az olan üstte",
        
        seenAll: "Tümünü gördüm", undo: "Geri al",
        search: "Oyun ya da tür ara…", sortBtn: "Sırala", asc: "Artan", desc: "Azalan",
        sEntered: "En Yeni Giren", sGem: "Önce Gizli Cevherler", sScore: "Steam Puanı", sReviews: "İnceleme Sayısı", sRelease: "Çıkış Tarihi", sPrice: "Fiyat",
        dEntered: "100, 500 ya da 1.000 incelemeye en son ulaşan oyun üstte.", dGem: "Beğeni oranı en yüksek oyun üstte. Oran eşitse az incelenen, yani daha az bilinen öne geçer.", dScore: "Kartlarda gördüğün, 10 üzerinden puana göre. Beğeni oranı aynıysa çok incelenen oyunun puanı daha yüksektir.", dReviews: "En çok incelenen oyun üstte.", dRelease: "En yeni çıkan oyun üstte.", dPrice: "Şu anki fiyata göre, indirim dahil.",
        filter: "Filtre", filterTitle: "FİLTRELER", fScore: "EN AZ PUAN", fReviews: "EN AZ İNCELEME", fHide: "GİZLE", fTags: "ETİKETLER", tagSearchPh: "Etiket ara… (Cozy, Souls-like…)", tagNone: "Eşleşen etiket yok.", left: "oyun kalıyor", reset: "Sıfırla",
        hAdult: "+18", hAdultTip: "Steam'in resmî yetişkin içerik işareti olan oyunlar (varsayılan sessiz)", hEa: "Erken Erişim", hEaTip: "Geliştirmesi süren oyunlar", hVr: "Yalnızca VR", hVrTip: "VR gözlüğü olmadan oynanmayan oyunlar", hIap: "Oyun İçi Satın Alım", hIapTip: "Yapımcısının Steam'de oyun içi satın alma var dediği oyunlar", hWish: "İstek Listesi", hWishTip: "İstek listende zaten olanlar", hOwn: "Sahip Olduklarım", hOwnTip: "Kütüphanende zaten olanlar",
        pScore: (p) => "Puan " + ten(p) + "+", pReviews: (n) => fmt(n) + "+ inceleme", pAdult: "+18 görünüyor", pHidden: (n) => n + " gizli", pQuery: (q) => "Arama: " + q,
        hiddenN: (n) => fmt(n) + " oyunu bu sayfada gizledin", bringBack: "Geri getir",
       
        cGame: "Oyun", cRelease: "Çıkış", cScore: "Puan", cPrice: "Fiyat",
        liked: (p) => "%" + p + " olumlu", reviews: (n) => fmt(n) + " inceleme",
        fresh: "Yeni", owned: "Kütüphanede", late: (n, w, d, s) => fmt(w) + " haftada " + fmt(n) + (s ? " inceleme · " : " incelemeye ulaştı · ") + d, entered: (n, d, s) => fmt(n) + (s ? " inceleme · " : " incelemeye ulaştı · ") + d,
        wish: "☆ İstek", wished: "★ İstekte", wishAdd: "İstek listesine ekle", wishRem: "İstek listesinden çıkar", hide: "Bu sayfada gizle", addCart: "+ Sepet", addLib: "+ Kütüphane", cartOn: "Sepette ✓", onWish: "★ İstek", toCart: "Sepete Ekle", inCart: "Sepette ✓ · Sepeti aç", toLib: "Kütüphaneye Ekle", inLib: "Kütüphanede ✓", adding: "Ekleniyor…", libFail: (n) => "Kütüphaneye eklenemedi: " + n, openPage: "Sayfasını aç", hiddenToast: (n) => "“" + n + "” bu sayfada gizlendi",
        games: (n) => fmt(n) + " oyun", older: "Daha eski aylar",
        shown: (n, a) => fmt(n) + " oyundan " + fmt(a) + " tanesi gösteriliyor", more: "Daha Fazla Göster", view: "Görünüm",
        none: "Bu süzgeçlere uyan oyun yok.", clear: "Süzgeçleri temizle",
        blankMonth: (m) => IN_TR[m] + " henüz ölçütü geçen oyun yok", blankMonthSub: (n) => "Bu ay çıkan oyunlar " + fmt(n) + " incelemeye ulaştıkça burada belirecek.",
        goNew: "Yeni Girenler'e bak", goMonth: (m) => m + " ayına bak",
        blankNew: "Hepsini gördün", blankNewSub: "Listelere yeni oyun girince burada belirecek.",
        look: "Son girenler hazırlanıyor", loading: "Yükleniyor…", scan: (a, b) => "Taranıyor · " + fmt(a) + " / " + fmt(b) + " oyun", scanTip: "Oyunların inceleme geçmişine yalnız ilk açılışta bakılır", lookSub: "Oyunların inceleme geçmişine yalnız ilk açılışta bakılır, yaklaşık 30 saniye sürer. Öteki sekmeler hazır.",
        fail: "Steam'e ulaşılamadı", failSub: "Oyun listesi alınamadı. Biraz sonra yeniden dene.", retry: "Yeniden dene",
    } : {
        title: "Games You Missed",
        lead: (rev, pct) => "New games with at least " + fmt(rev) + " reviews and a score of " + ten(pct) + " or higher.",
        tabNew: "New Additions", tabMonth: "This Month", tabYear: "Past Year", tabLate: "Discovered Late",
        figNew: "added in the last 7 days", figUnseen: "you have not seen yet", figOut: (m) => "released in " + monthName(m), figOutYear: "released in the past year", figIn: "made the list", figLate: "discovered late",
        all: "All", gem: "Hidden Gems", talk: "Most Reviewed", sale: "On Sale", ea: "Early Access", free: "Free",
        gemTip: "90% positive or more, fewer than 500 reviews", talkTip: "Games with at least 1,000 reviews", saleTip: "On sale right now", eaTip: "Still in development, in Early Access", freeTip: "Free to play",
        hintNew: "What you have not seen stays, the rest leaves after 7 days", hintLate: "Found their players weeks after release, in the last 4 weeks", hintGem: "Well liked with few reviews first",
        
        seenAll: "Seen them all", undo: "Undo",
        search: "Search games or genres…", sortBtn: "Sort", asc: "Asc", desc: "Desc",
        sEntered: "Recently Added", sGem: "Hidden Gems First", sScore: "Steam Score", sReviews: "Number of Reviews", sRelease: "Release Date", sPrice: "Price",
        dEntered: "The game that last reached 100, 500 or 1,000 reviews comes first.", dGem: "Highest share of positive reviews first. On a tie, the game with fewer reviews, so the lesser known one, wins.", dScore: "By the score out of 10 that you see on the cards. With the same share of positive reviews, more reviews give a higher score.", dReviews: "The most reviewed game comes first.", dRelease: "The newest game comes first.", dPrice: "By the price right now, discounts included.",
        filter: "Filter", filterTitle: "FILTERS", fScore: "MIN SCORE", fReviews: "MIN REVIEWS", fHide: "EXCLUDE", fTags: "TAGS", tagSearchPh: "Search tags… (Cozy, Souls-like…)", tagNone: "No matching tags.", left: "games left", reset: "Reset",
        hAdult: "18+", hAdultTip: "Games that Steam itself marks as adult content (quiet default)", hEa: "Early Access", hEaTip: "Games still in development", hVr: "VR Only", hVrTip: "Games that need a VR headset", hIap: "In-App Purchases", hIapTip: "Games whose maker says on Steam that they have in-app purchases", hWish: "Wishlist", hWishTip: "Games already on your wishlist", hOwn: "Owned", hOwnTip: "Games already in your library",
        pScore: (p) => "Score " + ten(p) + "+", pReviews: (n) => fmt(n) + "+ reviews", pAdult: "18+ shown", pHidden: (n) => n + " hidden", pQuery: (q) => "Search: " + q,
        hiddenN: (n) => "You hid " + fmt(n) + (n === 1 ? " game" : " games") + " on this page", bringBack: "Bring back",
       
        cGame: "Game", cRelease: "Release", cScore: "Score", cPrice: "Price",
        liked: (p) => p + "% positive", reviews: (n) => fmt(n) + " reviews",
        fresh: "New", owned: "In Library", late: (n, w, d, s) => (s ? "" : "Reached ") + fmt(n) + " reviews after " + fmt(w) + " weeks · " + d, entered: (n, d, s) => (s ? "" : "Reached ") + fmt(n) + " reviews · " + d,
        wish: "☆ Wishlist", wished: "★ Wishlisted", wishAdd: "Add to wishlist", wishRem: "Remove from wishlist", hide: "Hide on this page", addCart: "+ Cart", addLib: "+ Library", cartOn: "In Cart ✓", onWish: "★ Wishlist", toCart: "Add to Cart", inCart: "In Cart ✓ · Open cart", toLib: "Add to Library", inLib: "In Library ✓", adding: "Adding…", libFail: (n) => "Couldn't add to your library: " + n, openPage: "Open page", hiddenToast: (n) => "“" + n + "” is hidden on this page",
        games: (n) => fmt(n) + (n === 1 ? " game" : " games"), older: "Earlier months",
        shown: (n, a) => "Showing " + fmt(a) + " of " + fmt(n) + " games", more: "Show More", view: "View",
        none: "No games match these filters.", clear: "Clear filters",
        blankMonth: (m) => "Nothing from " + monthName(m) + " has made the list yet", blankMonthSub: (n) => "This month's games appear here as they reach " + fmt(n) + " reviews.",
        goNew: "See New Additions", goMonth: (m) => "See " + m,
        blankNew: "You have seen them all", blankNewSub: "New additions to the lists will appear here.",
        look: "Finding recent additions", loading: "Loading…", scan: (a, b) => "Scanning · " + fmt(a) + " / " + fmt(b) + " games", scanTip: "The review history of the games is read on the first visit only", lookSub: "The review history of the games is read on the first visit only, for about 30 seconds. The other tabs are ready.",
        fail: "Could not reach Steam", failSub: "The list of games did not load. Try again in a moment.", retry: "Try again",
    };
    function monthName(m) { return new Date(2026, m, 1).toLocaleDateString(LOC, { month: "long" }); }

    const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const ic = (p, w) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>";
    const X = ic('<path d="M5 5l14 14M19 5L5 19"/>', 2.4);
    const CLOCK = ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>');
    const TILES = ic('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'), ROWS = ic('<path d="M4 6h16M4 12h16M4 18h16"/>');
    const fetchT = (url, o) => fetch(url, Object.assign({ signal: AbortSignal.timeout(20000) }, o || {}));
    const read = (st, k) => { try { return JSON.parse(st.getItem(k) || "null"); } catch (e) { return null; } };
    const write = (st, k, v) => { try { st.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
    const today = () => Math.floor(Date.now() / 1000 / DAY);
    const cookie = (n) => { const m = new RegExp("(?:^|;\\s*)" + n + "=([^;]+)").exec(document.cookie || ""); return m ? decodeURIComponent(m[1]) : ""; };

    /* The account's own data comes with the page */
    const me = { cc: "US", lang: TR ? "turkish" : "english", owned: new Set(), wish: new Set(), ignored: new Set(), noDesc: new Set(), tags: {}, cart: new Set() };
    function readPage() {
        const ssr = window.SSR;
        try {
            const c = JSON.parse(ssr.loaderData[0]).storeBrowseContext || {};
            if (c.country) me.cc = c.country;
            if (c.language) me.lang = c.language;
        } catch (e) {}
        try {
            (JSON.parse(ssr.renderContext.queryData).queries || []).forEach((q) => {
                const k = q.queryKey && q.queryKey[0], d = q.state && q.state.data;
                if (!d) return;
                if (k === "AccountOwnedApps" && d.v) me.owned = new Set(d.v.map(Number));
                else if (k === "AccountWishlistApps" && d.v) me.wish = new Set(d.v.map(Number));
                else if (k === "LocalizedTagNames") me.tags = d;
                else if (k === "shopping_cart" && Array.isArray(d.line_items)) d.line_items.forEach((l) => { if (l.packageid) me.cart.add("s" + l.packageid); if (l.bundleid) me.cart.add("b" + l.bundleid); });
                else if (k === "StorePreferencesQueryKey" && d.content_descriptor_preferences)
                    (d.content_descriptor_preferences.content_descriptors_to_exclude || []).forEach((x) => me.noDesc.add(Number(x.content_descriptorid)));
            });
        } catch (e) {}
    }
    async function readIgnored() {
        try {
            const r = await fetchT("/dynamicstore/userdata/", { credentials: "same-origin" });
            if (!r.ok) return;
            const ids = Object.keys((await r.json()).rgIgnoredApps || {});
            if (ids.length) { me.ignored = new Set(ids.map(Number)); paint(true); }
        } catch (e) {}
    }

    /* base: first day that counts as new. d: day of 100, 500, 1,000 reviews (0 not yet, 1 long ago). seen: 0 dismissed. */
    const book = Object.assign({ base: today() - 7, ready: 0, d: {}, seen: [{}, {}, {}], hidden: [] }, read(localStorage, LS_BOOK) || {});
    const hidden = new Set(book.hidden), late = {};
    let bookTimer = 0;
    function saveBook(now) {
        clearTimeout(bookTimer);
        const go = () => { bookTimer = 0; book.hidden = Array.from(hidden); write(localStorage, LS_BOOK, Object.assign({}, book, { d: Object.assign({}, book.d, late) })); };
        if (now) go(); else bookTimer = setTimeout(go, 1500);
    }

    const P0 = read(localStorage, LS_PREF) || {};
    const flagOn = (k, def) => { try { const v = localStorage.getItem(k); return v == null ? !!def : v === "1"; } catch (e) { return !!def; } };
    const shortRev = (n) => (n >= 1000 ? (n / 1000) + (TR ? " B" : "K") : String(n));
    const S = {
        tab: "", chip: "all", sort: "", dir: "desc", q: "", pop: "", shown: 0, view: P0.view === "list" ? "list" : "grid",
        pct: SCORES.includes(P0.pct) ? P0.pct : 80, rev: REVIEWS.includes(P0.rev) ? P0.rev : 100, per: PER.includes(P0.per) ? P0.per : PER[0],
        tags: [], tagQ: "",
        hide: { adult: flagOn(LS_HIDE_18, P0.adult !== false), ea: P0.ea === true, vr: flagOn(LS_HIDE_VR, false), iap: flagOn(LS_HIDE_IAP, false), wish: P0.wish === true, own: P0.own === true },
        loading: true, failed: false, hold: true, whole: false, part: 0, scan: null,
    };
    function savePref() {
        write(localStorage, LS_PREF, { view: S.view, per: S.per, pct: S.pct, rev: S.rev, adult: S.hide.adult, ea: S.hide.ea, wish: S.hide.wish, own: S.hide.own });
        try { localStorage.setItem(LS_HIDE_VR, S.hide.vr ? "1" : "0"); localStorage.setItem(LS_HIDE_IAP, S.hide.iap ? "1" : "0"); localStorage.setItem(LS_HIDE_18, S.hide.adult ? "1" : "0"); } catch (e) {}
    }

    const now0 = new Date();
    const monthAt = (back) => { const d = new Date(now0.getFullYear(), now0.getMonth() - back, 1); return { m: d.getMonth(), y: d.getFullYear(), t: d.getTime() / 1000 }; };
    const M = [monthAt(-1), monthAt(0), monthAt(1), monthAt(2)];
    const NOW = Math.floor(now0.getTime() / 1000), YEAR = NOW - 365 * DAY;
    const rows = new Map(), out = {}, info = new Map();

    const storeQuery = async (query, data) => {
        const r = await fetchT(API + "IStoreQueryService/Query/v1?input_json=" + encodeURIComponent(JSON.stringify({ query, context: { language: me.lang, country_code: me.cc }, data_request: data || {} })), { credentials: "omit" });
        if (!r.ok) throw new Error("http " + r.status);
        return (await r.json()).response || {};
    };
    /* release_date_type 1 is needed: without it Steam ignores the dates and answers with the whole store */
    const span = (a, b) => ({ released_only: true, type_filters: { include_games: true }, release_date_filter: { release_date_type: 1, start_date: Math.floor(a), end_date: Math.floor(b) } });
    async function loadSpan(a, b) {
        const filters = Object.assign(span(a, b), { review_score_filter: { min_score: 8, allow_unreviewed: false } });
        for (let start = 0; start < 5000;) {
            const j = await storeQuery({ start, count: 1000, sort: 10, filters }, { include_release: true, include_reviews: true, include_platforms: true, include_tag_count: 20 });
            const list = j.store_items || [];
            list.forEach(addRow);
            start += list.length;
            if (!list.length || start >= Number((j.metadata || {}).total_matching_records || 0)) break;
        }
    }
    /* Two genres first, then up to five tags that say something about the game */
    const GENRES = new Set([9, 19, 21, 122, 597, 599, 699, 701, 128, 1625, 1628, 1645, 1662, 1663, 1664, 1666, 1667, 1670, 1676, 1687, 1698, 1716, 1720, 1741, 1752, 1754, 1773, 1774, 3799, 3810, 3813, 3814, 3959, 4106, 4158, 4231, 4328, 4364, 4434, 4474, 4736, 5379, 5395, 5900, 6506, 7178, 9551, 10235, 10695, 11014, 21725, 1100687, 1100688, 1100689, 17305, 220585, 791774, 87918, 12472, 1695, 5613]);
    const DULL = new Set([492, 493, 113, 4182]);
    function tagPick(ids) {
        const l = ids.filter((t) => !DULL.has(t)), g = l.filter((t) => GENRES.has(t)).slice(0, 2);
        return [g.length ? g : l.slice(0, 1), l.filter((t) => !g.includes(t) && (g.length || t !== l[0])).slice(0, 5)];
    }
    function addRow(x) {
        const rv = (x.reviews && x.reviews.summary_filtered) || {}, rel = x.release || {}, o = x.best_purchase_option || {};
        if (!x.appid || !x.name || !(rv.review_count >= 100) || !(rv.percent_positive >= 80) || !rel.steam_release_date) return;
        const allTags = (x.tags || []).map((t) => Number(t.tagid)).filter(Boolean);
        rows.set(x.appid, {
            id: x.appid, n: x.name, u: x.store_url_path || "app/" + x.appid, t: rel.steam_release_date, c: rv.review_count, p: rv.percent_positive,
            ea: x.is_early_access || rel.is_early_access ? 1 : 0, f: x.is_free ? 1 : 0, s: o.formatted_final_price || "", $: Number(o.final_price_in_cents || 0), o: Number(o.discount_pct || 0), k: Number(o.packageid || 0), b: Number(o.bundleid || 0),
            od: o.formatted_original_price || "", ds: x.content_descriptorids || [], vr: x.platforms && x.platforms.vr_support && x.platforms.vr_support.vrhmd_only ? 1 : 0, ia: x.categories && [].concat(x.categories.feature_categoryids || [], x.categories.supported_player_categoryids || []).includes(35) ? 1 : 0, g: tagPick(allTags), at: allTags, pl: (x.categories && x.categories.supported_player_categoryids) || [],
        });
    }
    const countOut = (key, a, b) => storeQuery({ start: 0, count: 1, filters: span(a, b) }).then((j) => { out[key] = Number((j.metadata || {}).total_matching_records || 0); }).catch(() => {});

    async function pool(list, n, fn) {
        let i = 0;
        await Promise.all(Array.from({ length: n }, async () => { while (i < list.length) await fn(list[i++]); }));
    }

    async function load() {
        S.loading = true; S.failed = false; S.hold = true; S.whole = false;
        const kept = read(sessionStorage, SS_ROWS);
        if (kept && Date.now() - kept.at < ROWS_TTL && kept.key === me.cc + me.lang) {
            kept.rows.forEach((r) => rows.set(r.id, r));
            Object.assign(out, kept.out);
            S.loading = false;
            begin();
            settle(true);
            return;
        }
        try {
            await Promise.all([loadSpan(M[1].t, NOW), loadSpan(M[2].t, M[1].t - 1), loadSpan(M[3].t, M[2].t - 1)]);
        } catch (e) {
            S.loading = false; S.failed = true;
            paint();
            return;
        }
        S.loading = false;
        begin();
        const parts = [];
        for (let b = M[3].t - 1; b > YEAR; b -= 45 * DAY) parts.push([Math.max(YEAR, b - 45 * DAY + 1), b]);
        let whole = true;
        await Promise.all([
            pool(parts, 3, (x) => loadSpan(x[0], x[1]).catch(() => { whole = false; })),
            countOut("m0", M[1].t, NOW), countOut("m1", M[2].t, M[1].t - 1), countOut("m2", M[3].t, M[2].t - 1), countOut("year", YEAR, NOW),
        ]);
        if (whole) write(sessionStorage, SS_ROWS, { at: Date.now(), key: me.cc + me.lang, rows: Array.from(rows.values()), out });
        settle(whole);
    }

    /* The score on the cards, 0 to 100: a game needs 80 of it to be on the lists */
    const scoreOf = (p, n) => Math.round(window.sdRating ? window.sdRating.steam(p, n) : p);
    /* The day a game reached each review limit with that score, from Steam's review history. Every game is asked once. */
    function crossDays(h, row) {
        const roll = h.rollups || [], rec = h.recent || [];
        const sum = (l) => l.reduce((a, x) => [a[0] + x.recommendations_up, a[1] + x.recommendations_down], [0, 0]);
        const all = sum(roll), last = sum(rec), start = [Math.max(0, all[0] - last[0]), Math.max(0, all[1] - last[1])];
        const ok = (u, d, need) => u + d >= need && scoreOf((100 * u) / (u + d), u + d) >= 80;
        return REVIEWS.map((need) => {
            if (row.c < need) return 0;
            if (ok(start[0], start[1], need) || !rec.length) return 1;
            let u = start[0], d = start[1];
            for (const x of rec) {
                u += x.recommendations_up; d += x.recommendations_down;
                if (ok(u, d, need)) return Math.floor(x.date / DAY);
            }
            return book.ready ? today() : 1;
        });
    }
    const takeLate = () => { Object.keys(late).forEach((id) => { book.d[id] = late[id]; delete late[id]; }); };
    async function ask(r, to) {
        const res = await fetchT("/appreviewhistogram/" + r.id + "?l=english&review_score_preference=0", { credentials: "omit" });
        if (res.status === 429) return "stop";
        if (!res.ok) return "";
        const j = await res.json();
        if (!j || !j.results) return "";
        const old = book.d[r.id] || [];
        to[r.id] = crossDays(j.results, r).map((v, i) => old[i] || v);
        return "ok";
    }
    /* The likely ones are read before the lists show; the rest joins at the next visit, never under the pointer. */
    async function settle(whole) {
        const first = [], rest = [], need0 = S.rev;
        /* Days noted before the lists went by score are read again, once */
        if (book.by !== "score") { rows.forEach((r) => { if (r.p < 90) delete book.d[r.id]; }); book.by = "score"; book.ready = 0; }
        rows.forEach((r) => {
            if (scoreOf(r.p, r.c) < 80) return;
            const d = book.d[r.id], missing = !d || REVIEWS.some((need, i) => r.c >= need && !d[i]);
            if (!missing) return;
            const age = (NOW - r.t) / DAY, near = Math.min(r.c / 100, r.c >= 500 ? (r.c / 500) * 1.35 : 99, r.c >= 1000 ? (r.c / 1000) * 1.35 : 99);
            if (!book.ready && age > 35 && near > 2) { book.d[r.id] = REVIEWS.map((need) => (r.c >= need ? 1 : 0)); return; }
            if (book.ready || age <= 14 || REVIEWS.some((n) => n >= need0 && r.c >= n && r.c < n * (n > need0 ? 1.2 : age <= 35 ? 2 : 1.3))) first.push([age <= 14 ? 0 : near, r]);
            else rest.push([near, r]);
        });
        [first, rest].forEach((l) => l.sort((x, y) => x[0] - y[0]));
        let done = 0, stop = false, told = Date.now();
        const work = (l, to, tell) => pool(l, 12, async (q) => {
            if (stop) return;
            let a = "";
            try { a = await ask(q[1], to); } catch (e) {}
            if (a === "stop") stop = true;
            if (a !== "ok") return;
            done++;
            if (!S.scan || Date.now() - told < 500) return;
            told = Date.now(); S.scan[0] = done;
            if (tell) { S.part = Math.round((done / l.length) * 100); paint(true); } else paintScan();
        });
        S.whole = true;
        S.scan = first.length + rest.length > 40 ? [0, first.length + rest.length] : null;
        S.part = first.length > 40 ? 1 : 0;
        paint(true);
        await work(first, book.d, first.length > 40);
        S.hold = false; S.part = 0;
        saveBook(true);
        if (S.auto && S.tab === "new" && !pick("new", "all").length) S.tab = "m0";
        paint(true);
        returnTo();
        await work(rest, late, false);
        S.scan = null;
        paintScan();
        if (whole && !stop && done >= (first.length + rest.length) * 0.97) {
            book.ready = 1;
            /* A game that is a year old leaves the book, and so does a mark that no longer matters */
            Object.keys(book.d).forEach((id) => { if (!rows.has(Number(id))) delete book.d[id]; });
            book.seen.forEach((m, i) => Object.keys(m).forEach((id) => { const d = book.d[id]; if (!d || today() - d[i] > NEW_KEEP + 7) delete m[id]; }));
        }
        saveBook(true);
    }

    const limit = (chip) => (chip === "gem" ? 0 : REVIEWS.indexOf(S.rev));
    const dayOf = (r, i) => { const d = book.d[r.id]; return d ? d[i] : 0; };
    const lately = (r, i) => { const d = dayOf(r, i); return d > 1 && d >= book.base && today() - d <= NEW_KEEP; };
    const unseenAt = (r, i) => lately(r, i) && book.seen[i][r.id] === undefined;
    const newAt = (r, i) => { if (!lately(r, i)) return false; const s = book.seen[i][r.id]; return s === undefined || (s > 0 && today() - s < SEEN_KEEP); };
    const lateAt = (r, i) => { const d = dayOf(r, i); return d > 1 && today() - d <= LATE_KEEP && d - Math.floor(r.t / DAY) >= LATE_AFTER[i]; };
    /* The highest limit, from the chosen one up, that puts a game on the list: a lower choice only adds games. */
    const markOf = (r, i, test) => { for (let k = REVIEWS.length - 1; k >= i; k--) if (test(r, k)) return k; return -1; };
    const unseen = (r, i) => markOf(r, i, unseenAt) >= 0, inNew = (r, i) => markOf(r, i, newAt) >= 0, inLate = (r, i) => markOf(r, i, lateAt) >= 0;
    const markNow = (r) => markOf(r, limit(S.chip), S.tab === "late" ? lateAt : newAt);
    const setSeen = (r, v) => REVIEWS.forEach((n, k) => { if (lately(r, k) && (!v || book.seen[k][r.id] === undefined)) book.seen[k][r.id] = v; });
    const IN = {
        new: inNew, late: inLate, year: (r) => r.t >= YEAR,
        m0: (r) => r.t >= M[1].t, m1: (r) => r.t >= M[2].t && r.t < M[1].t, m2: (r) => r.t >= M[3].t && r.t < M[2].t,
    };
    const CHIPS = {
        all: () => true, gem: (r) => r.p >= 90 && r.c < 500, talk: (r) => r.c >= 1000, sale: (r) => r.o > 0, ea: (r) => !!r.ea, free: (r) => !!r.f,
    };
    const fold = (s) => String(s).toLocaleLowerCase(LOC);
    const rowTags = (r) => (Array.isArray(r.at) && r.at.length ? r.at : r.g[0].concat(r.g[1]));
    function passes(r, chip) {
        if (hidden.has(r.id) || me.ignored.has(r.id)) return false;
        if (scoreOf(r.p, r.c) < S.pct || (chip !== "gem" && r.c < S.rev)) return false;
        if (S.hide.adult && r.ds.some((d) => ADULT.includes(d))) return false;
        if (r.ds.some((d) => me.noDesc.has(d))) return false;
        if ((S.hide.ea && r.ea) || (S.hide.vr && r.vr) || (S.hide.iap && r.ia) || (S.hide.wish && me.wish.has(r.id)) || (S.hide.own && me.owned.has(r.id))) return false;
        if (S.tags.length) {
            const rt = rowTags(r);
            if (!S.tags.every((tid) => rt.indexOf(tid) >= 0)) return false;
        }
        return CHIPS[chip](r);
    }
    const pick = (tab, chip) => { const i = limit(chip), l = []; rows.forEach((r) => { if (IN[tab](r, i) && passes(r, chip)) l.push(r); }); return l; };
    const tagName = (t) => {
        const cat = window.sdGameData && window.sdGameData.tagsSync && window.sdGameData.tagsSync();
        return me.tags[String(t)] || (cat && cat.label(t)) || "";
    };
    const genreOf = (r) => r.g[0].map(tagName).filter(Boolean).join(" · ");
    const tagList = (r) => r.g[1].map(tagName).filter(Boolean);
    const chips = (r) => tagList(r).map((t) => "<span>" + esc(t) + "</span>").join("");
    const found = (l) => {
        const rawQ = S.q.trim(), q = fold(rawQ);
        if (!q) return l;
        const tCat = window.sdGameData && window.sdGameData.tagsSync && window.sdGameData.tagsSync();
        return l.filter((r) => fold(r.n).includes(q) || fold(genreOf(r) + " " + tagList(r).join(" ")).includes(q) || (tCat && tCat.matchesQuery(rowTags(r), rawQ)));
    };

    const autoSort = () => (S.tab === "new" || S.tab === "late" ? "entered" : "gem");
    const SORTS = {
        entered: [() => T.sEntered, (r) => dayOf(r, markNow(r)), T.dEntered], gem: [() => T.sGem, (r) => r.p * 1e7 - r.c, T.dGem], score: [() => T.sScore, (r) => (window.sdRating ? window.sdRating.steam(r.p, r.c) : r.p), T.dScore],
        reviews: [() => T.sReviews, (r) => r.c, T.dReviews], release: [() => T.sRelease, (r) => r.t, T.dRelease], price: [() => T.sPrice, (r) => (r.f ? 0 : r.$), T.dPrice],
    };
    function sorted(l) {
        const by = SORTS[S.sort || autoSort()][1], d = S.dir === "asc" ? 1 : -1;
        return l.slice().sort((a, b) => d * (by(a) - by(b)) || b.p - a.p || a.c - b.c);
    }

    /* New Additions stands in sections by release month, so a page of it fills one month before the next */
    const GROUPS = [1, 2, 3].map((k) => [monthName(M[k].m) + " " + M[k].y, IN["m" + (k - 1)]]).concat([[T.older, (r) => r.t < M[3].t]]);
    const ordered = (l) => (S.tab === "new" ? [].concat(...GROUPS.map((g) => l.filter((r) => g[1](r)))) : l);

    const sameYear = new Date().getFullYear();
    const dateOf = (t) => { const d = new Date(t * 1000); return d.toLocaleDateString(LOC, d.getFullYear() === sameYear ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" }); };
    const dateOfDay = (d) => new Date(d * DAY * 1000).toLocaleDateString(LOC, { day: "numeric", month: "short", timeZone: "UTC" });
    const url = (r) => "https://store.steampowered.com/" + r.u.replace(/^\/+/, "");

    let root = null, body = null, toast = null, toastTimer = 0;
    const fresh = new Set();
    function enteredText(r, short) {
        if (S.tab !== "new" && S.tab !== "late") return "";
        const k = markNow(r), d = k < 0 ? 0 : dayOf(r, k);
        if (!(d > 1)) return "";
        return lateAt(r, k) ? T.late(REVIEWS[k], Math.floor((d * DAY - r.t) / (7 * DAY)), dateOfDay(d), short) : T.entered(REVIEWS[k], dateOfDay(d), short);
    }
    const badges = (r) => (r.ea ? '<span class="sd-mi-b is-ea">' + esc(T.ea) + "</span>" : "") + (fresh.has(r.id) ? '<span class="sd-mi-b is-new">' + esc(T.fresh) + "</span>" : "") + (me.owned.has(r.id) ? '<span class="sd-mi-b is-own">' + esc(T.owned) + "</span>" : "");
    const price = (r) =>
        '<span class="sd-mi-price discount_prices"' + (r.o && r.od ? ' title="' + esc(r.od) + '"' : "") + '><span class="sd-mi-now discount_final_price' + (r.f ? " is-free" : "") + '">' + esc(r.f ? T.free : r.s || "—") + "</span></span>";
    const cut = (r) => (r.o ? '<span class="sd-sp-pct">-' + r.o + "%</span>" : "");
    function wishBtn(r, small) {
        if (me.owned.has(r.id)) return "";
        const on = me.wish.has(r.id);
        return '<button type="button" class="sd-mi-btn' + (small ? " is-sq" : "") + (on ? " is-on" : "") + '" data-wish="' + r.id + '" aria-pressed="' + on + '" title="' + esc(on ? T.wishRem : T.wishAdd) + '">' + esc(small ? (on ? "★" : "☆") : on ? T.wished : T.wish) + "</button>";
    }
    const inCart = (r) => (r.k ? me.cart.has("s" + r.k) : !!r.b && me.cart.has("b" + r.b));
    const hideBtn = (r) => '<button type="button" class="sd-mi-btn is-sq" data-hide="' + r.id + '" title="' + esc(T.hide) + '" aria-label="' + esc(r.n + ": " + T.hide) + '">' + X + "</button>";
    const pic = (x) => (x && x.img ? '<img src="' + esc(x.img) + '" alt="" loading="lazy" decoding="async" />' : "");
    /* The same parts and places as on the other store pages; its own are the day it made the list and the tags. */
    const mine = (r) => (me.owned.has(r.id) ? '<span class="sd-sp-badge is-own">' + esc(T.owned) + "</span>" : me.wish.has(r.id) ? '<span class="sd-sp-badge is-wish">' + esc(T.onWish) + "</span>" : "");
    const marks = (r) => (fresh.has(r.id) ? '<span class="sd-sp-badge is-first">' + esc(T.fresh) + "</span>" : "");
    function rating(r) {
        const R = window.sdRating, tip = T.liked(r.p) + " · " + T.reviews(r.c);
        if (!R) return '<div class="sd-sp-rbar-wrap"><div class="sd-sp-rbar"></div></div>';
        const v = R.steam(r.p, r.c);
        return '<div class="sd-sp-rbar-wrap" style="--rb-c:' + R.tint(R.level(v), false) + '" title="' + esc(tip) + '"><div class="sd-sp-rbar"><span class="sd-sp-rbar-f" style="width:' + v.toFixed(1) + '%"></span></div>' +
            '<div class="sd-sp-rbar-sub"><span class="sd-sp-rbar-pct">' + R.mark(v, false) + '</span><span class="sd-sp-rbar-cnt">' + esc(T.reviews(r.c)) + "</span></div></div>";
    }
    /* A free game goes to the library, any other game to the cart */
    function smallGet(r) {
        if (me.owned.has(r.id) || !(r.f || r.k || r.b)) return "";
        const on = !r.f && inCart(r);
        return '<button type="button" class="sd-sp-cart' + (on ? " is-in" : "") + '" data-get="' + r.id + '" title="' + esc(r.f ? T.toLib : on ? T.inCart : T.toCart) + '">' + esc(getText(r, on)) + "</button>";
    }
    const getText = (r, on) => (r.f ? (on ? T.inLib : T.addLib) : on ? T.cartOn : T.addCart);
    const ownCls = (r) => (me.owned.has(r.id) ? " is-own" : me.wish.has(r.id) ? " is-wish" : "");
    function cardHtml(r) {
        const x = info.get(r.id), on = me.wish.has(r.id);
        return '<a class="sd-sp-card sd-mi-card sd-mi-it' + ownCls(r) + '" href="' + esc(url(r)) + '" data-ds-appid="' + r.id + '"><div class="sd-sp-card-in">' +
            '<div class="sd-sp-media sd-mi-media">' + pic(x) + '<div class="sd-sp-badges">' + marks(r) + "</div>" +
            '<button type="button" class="sd-sp-ign-cov" data-hide="' + r.id + '" title="' + esc(T.hide) + '" aria-label="' + esc(r.n + ": " + T.hide) + '">' + X + "</button></div>" +
            '<div class="sd-sp-info"><div class="sd-sp-info-top"><div class="sd-sp-info-txt"><h3 class="sd-sp-name" title="' + esc(r.n) + '">' + esc(r.n) + "</h3>" +
            '<div class="sd-sp-meta-row"><div class="sd-sp-meta">' + esc(genreOf(r) || "\u00a0") + "</div>" + mine(r) + (r.ea ? '<span class="sd-sp-ea-tag">' + esc(T.ea) + "</span>" : "") + '<span class="sd-sp-meta-rel">' + esc(dateOf(r.t)) + "</span></div></div></div>" +
            rating(r) +
            '<div class="sd-sp-foot"><div class="sd-sp-price">' + price(r) + cut(r) + '</div><div class="sd-sp-acts">' + smallGet(r) +
            (me.owned.has(r.id) ? "" : '<button type="button" class="sd-sp-wishbtn' + (on ? " is-on" : "") + '" data-wish="' + r.id + '" aria-pressed="' + on + '" title="' + esc(on ? T.wishRem : T.wishAdd) + '">' + (on ? "★" : "☆") + "</button>") +
            "</div></div></div></div></a>";
    }
    /* The large card also has: who it is played with, tags, description, other scores, play time. */
    const hm = (m) => (m < 60 ? Math.round(m) + (TR ? " dk" : "m") : String(m < 600 ? Math.round(m / 30) / 2 : Math.round(m / 60)).replace(".", TR ? "," : ".") + (TR ? " sa" : "h"));
    function drawer(l, id) {
        const r = rows.get(id), box = l.card.querySelector(".sd-sp-info"), G = window.sdGameData, R = window.sdRating, x = info.get(id);
        if (!r || !box) return;
        const d = document.createElement("div"), tags = chips(r), e = enteredText(r);
        d.className = "sd-sp-drawer";
        d.innerHTML = (G && G.play ? G.play(r.pl) : "") + '<div class="sd-mi-facts"></div>' + (tags ? '<div class="sd-mi-tags">' + tags + "</div>" : "") + '<p class="sd-mi-about">' + esc((x && x.about) || "") + "</p>" + (e ? '<div class="sd-mi-in">' + CLOCK + "<span>" + esc(e) + "</span></div>" : "");
        box.appendChild(d);
        l.box = d;
        if (!G) return;
        const facts = d.querySelector(".sd-mi-facts");
        const pill = (v, k, name) => (v > 0 && R ? '<span class="sd-sp-dpill is-score" style="--sc:' + R.ink(R.level(v)) + '" title="' + name + ": " + R.num(v) + '">' + LOGO[k] + "<span>" + R.num(v) + "</span></span>" : "");
        const show = (m) => {
            if (live !== l || !m) return;
            const h = m.hltb, a = h && h.story ? hm(h.story) : "", b = h && h.extras ? hm(h.extras) : "", c = h && h.complete ? hm(h.complete) : "";
            const t = a && b && a !== b ? a.replace(/\s*(sa|h)$/, "") + "–" + b : a || b || c, s = pill(m.mc, "mc", "Metacritic") + pill(m.oc, "oc", "OpenCritic");
            if (s || t) facts.innerHTML = '<div class="sd-sp-drow-ext"><div class="sd-sp-dscores">' + s + "</div>" + (t ? '<div class="sd-sp-dhltb"><span class="sd-sp-dpill is-hltb" title="HowLongToBeat">' + CLOCK + "<span>" + esc(t) + "</span></span></div>" : "") + "</div>";
        };
        G.get(id, { late: show }).then(show);
    }
    /* The same score out of 10 as on the cards, drawn as in the lists of the other store pages */
    function ringOf(r) {
        const R = window.sdRating;
        if (!R) return "";
        const v = R.steam(r.p, r.c), ring = R.ring(v, false);
        return '<div class="sd-sp-row-rev" title="' + esc(T.liked(r.p) + " · " + T.reviews(r.c)) + '">' + (ring || R.face(R.level(v), false, true)) +
            '<div class="sd-sp-row-rev-txt">' + (ring ? "" : '<span class="sd-sp-row-rev-pct">' + R.num(v) + "</span>") + '<span class="sd-sp-row-rev-cnt">' + esc(T.reviews(r.c)) + "</span></div></div>";
    }
    function rowHtml(r) {
        const x = info.get(r.id), e = enteredText(r, true);
        return '<a class="sd-mi-row sd-mi-it' + ownCls(r) + '" href="' + esc(url(r)) + '" data-ds-appid="' + r.id + '">' +
            '<div class="sd-mi-row-l"><div class="sd-mi-thumb">' + pic(x) + '</div><div class="sd-mi-row-t"><div class="sd-mi-row-n"><h3 class="sd-sp-name" title="' + esc(r.n) + '">' + esc(r.n) + "</h3>" + badges(r) + "</div>" +
            '<div class="sd-mi-tags is-row"><b>' + esc(genreOf(r)) + "</b>" + chips(r) + "</div></div></div>" +
            '<div class="sd-mi-opt sd-mi-when"><span>' + esc(dateOf(r.t)) + "</span>" + (e ? "<b>" + esc(e) + "</b>" : "") + "</div>" +
            '<div class="sd-mi-opt">' + ringOf(r) + "</div>" +
            '<div class="sd-mi-cost is-end">' + cut(r) + price(r) + '</div><div class="sd-mi-acts">' + wishBtn(r, true) + hideBtn(r) + "</div></a>";
    }
    const itemHtml = (r) => (S.view === "list" ? rowHtml(r) : cardHtml(r));
    const wrap = (l) => (S.view === "list"
        ? '<div class="sd-mi-list"><div class="sd-mi-row is-hd" aria-hidden="true"><span>' + esc(T.cGame) + '</span><span class="sd-mi-opt">' + esc(T.cRelease) + '</span><span class="sd-mi-opt">' + esc(T.cScore) + '</span><span class="is-end">' + esc(T.cPrice) + "</span><span></span></div>" + l.map(rowHtml).join("") + "</div>"
        : '<div class="sd-sp-grid">' + l.map(cardHtml).join("") + "</div>");
    const blank = (t, s, acts) => '<div class="sd-mi-blank"><h2>' + esc(t) + "</h2><p>" + esc(s) + "</p><div>" + (acts || []).map((a) => '<button type="button" class="sd-sp-more" data-' + a[0] + '="' + a[1] + '">' + esc(a[2]) + "</button>").join("") + "</div></div>";
    const cols = () => (S.view === "list" ? 4 : Number(getComputedStyle(document.documentElement).getPropertyValue("--sd-store-cols")) || 4);

    const TABS = () => [["new", T.tabNew], ["m0", T.tabMonth], ["m1", monthName(M[2].m)], ["m2", monthName(M[3].m)], ["year", T.tabYear], ["late", T.tabLate]];
    const filtersOn = () => S.pct !== 80 || S.rev !== 100 || S.tags.length > 0 || !S.hide.adult || S.hide.ea || S.hide.vr || S.hide.iap || S.hide.wish || S.hide.own;
    function ensureMiTags() {
        if (window.sdGameData && window.sdGameData.tagsSync && window.sdGameData.tagsSync()) return;
        const loadT = () => window.sdGameData && window.sdGameData.tags && window.sdGameData.tags().then((c) => { if (c && S.pop === "filter") paintTagBox(); });
        if (window.sdGameData) loadT();
        else document.addEventListener("sd-gamedata", loadT, { once: true });
    }
    function paintTagBox() {
        const box = root && $("#sd-mi-tag-box");
        if (!box) return;
        const q = S.tagQ.trim();
        const selRow = S.tags.length
            ? '<div class="sd-sp-fpills sd-sp-tag-sel">' + S.tags.map((tid) => '<button type="button" class="sd-sp-fpill is-on" data-ftag="' + tid + '">' + esc(tagName(tid) || ("#" + tid)) + "<span>×</span></button>").join("") + "</div>"
            : "";
        if (!q) { box.innerHTML = selRow; return; }
        const cat = window.sdGameData && window.sdGameData.tagsSync && window.sdGameData.tagsSync();
        if (!cat) { ensureMiTags(); box.innerHTML = selRow + '<div class="sd-sp-tag-empty">' + esc(T.loading) + "</div>"; return; }
        const hits = cat.search(q, 12);
        box.innerHTML = selRow + (hits.length
            ? '<div class="sd-sp-fpills">' + hits.map((h) => '<button type="button" class="sd-sp-fpill' + (S.tags.indexOf(h.id) >= 0 ? " is-on" : "") + '" data-ftag="' + h.id + '">' + esc(h.name) + (h.viaEn ? '<em class="sd-sp-tag-en">(' + esc(h.en) + ")</em>" : "") + "</button>").join("") + "</div>"
            : '<div class="sd-sp-tag-empty">' + esc(T.tagNone) + "</div>");
    }
    const put = (e, h) => { if (e && e.sdHtml !== h) e.innerHTML = e.sdHtml = h; };
    const $ = (s) => root.querySelector(s);

    /* soft: during the first reading only what changed is drawn, and the list only where it can grow */
    let lastKey = "", undoSeen = null;
    function paint(soft) {
        if (!root) return;
        const i = limit(S.chip), n = {}, wait = (t) => (t === "year" ? !S.whole : S.hold && (t === "new" || t === "late")), busy = wait(S.tab);
        TABS().forEach((t) => { n[t[0]] = pick(t[0], "all").length; });
        const all0 = limit("all"), unseenN = pick("new", "all").filter((r) => unseen(r, all0)).length;
        put($("#sd-mi-tabs"), TABS().map((t) => {
            const v = t[0] === "new" ? unseenN : n[t[0]], ready = !S.loading && !S.failed && !wait(t[0]);
            return '<button type="button" class="sd-sp-tab' + (S.tab === t[0] ? " is-on" : "") + (t[0] === "new" && v ? " is-hot" : "") + '" data-tab="' + t[0] + '" aria-pressed="' + (S.tab === t[0]) + '">' + esc(t[1]) + (ready && (v || t[0] !== "new") ? '<span class="sd-sp-tab-n">' + fmt(v) + "</span>" : "") + "</button>";
        }).join(""));

        $("#sd-mi-lead").textContent = T.lead(S.rev, S.pct);
        paintScan();
        const fig = S.loading || S.failed || busy ? null
            : S.tab === "new" ? [pick("new", "all").filter((r) => today() - dayOf(r, markNow(r)) <= 7).length, T.figNew, unseenN, T.figUnseen]
            : S.tab === "late" ? [out.year, T.figOutYear, n.late, T.figLate]
            : S.tab === "year" ? [out.year, T.figOutYear, n.year, T.figIn]
            : [out[S.tab], T.figOut(M[{ m0: 1, m1: 2, m2: 3 }[S.tab]].m), n[S.tab], T.figIn];
        const figOn = fig && fig[0] !== undefined && (fig[0] || fig[2]);
        put($("#sd-mi-fig"), figOn ? "<div><b>" + fmt(fig[0]) + "</b><span>" + esc(fig[1]) + "</span></div>" + ic('<path d="M4 12h15M13 6l6 6-6 6"/>') + '<div class="is-ac"><b>' + fmt(fig[2]) + "</b><span>" + esc(fig[3]) + "</span></div>" : "");

        put($("#sd-mi-chips"), Object.keys(CHIPS).map((c) => {
            const v = c === "all" || S.loading || S.failed || busy ? 0 : pick(S.tab, c).length;
            return '<button type="button" class="sd-sp-chip' + (S.chip === c ? " is-on" : "") + '" data-chip="' + c + '" aria-pressed="' + (S.chip === c) + '"' + (T[c + "Tip"] ? ' title="' + esc(T[c + "Tip"]) + '"' : "") + ">" + esc(T[c]) + (v ? "<span>" + fmt(v) + "</span>" : "") + "</button>";
        }).join(""));

        const full = S.tab && !S.loading && !S.failed && !busy ? pick(S.tab, S.chip) : [], list = ordered(sorted(found(full)));
        const hint = S.chip !== "all" ? T[S.chip + "Tip"] : S.tab === "new" ? T.hintNew : S.tab === "late" ? T.hintLate : !S.sort || S.sort === "gem" ? T.hintGem : "";
        put($("#sd-mi-hint"), '<span>' + esc(hint) + "</span>" + (S.tab === "new" && list.length ? '<button type="button" class="sd-sp-mbtn" data-act="seenall">' + esc(T.seenAll) + "</button>" : ""));

        const H = S.hide, pills = [];
        if (S.q.trim()) pills.push(["q", T.pQuery(S.q.trim()), false]);
        if (S.pct !== 80) pills.push(["pct", T.pScore(S.pct), false]);
        if (S.rev !== 100) pills.push(["rev", T.pReviews(S.rev), false]);
        S.tags.forEach((tid) => pills.push(["tag:" + tid, tagName(tid) || ("#" + tid), false]));
        [["vr", T.hVr], ["iap", T.hIap], ["ea", T.hEa], ["own", T.hOwn], ["wish", T.hWish]].forEach((h) => { if (H[h[0]]) pills.push([h[0], "− " + h[1], true]); });
        if (!H.adult) pills.push(["adult", T.pAdult, false]);
        const pe = $("#sd-mi-pills");
        put(pe, pills.map((p) => '<button type="button" class="sd-sp-achip' + (p[2] ? " is-excl" : "") + '" data-rm="' + esc(p[0]) + '">' + esc(p[1]) + "<span>×</span></button>").join("") + (pills.length ? '<button type="button" class="sd-sp-pop-reset" data-act="reset">' + esc(T.reset) + "</button>" : ""));
        pe.classList.toggle("has-any", !!pills.length);

        const fn = pills.filter((p) => p[0] !== "q").length, fb = $("#sd-mi-fbtn"), sb = $("#sd-mi-sbtn");
        fb.classList.toggle("is-open", S.pop === "filter"); fb.classList.toggle("has-val", !!fn); fb.setAttribute("aria-expanded", String(S.pop === "filter"));
        put(fb.querySelector(".sd-mi-fn"), fn ? '<span class="sd-sp-mbtn-n">' + fn + "</span>" : "");
        sb.classList.toggle("is-open", S.pop === "sort"); sb.setAttribute("aria-expanded", String(S.pop === "sort"));
        put(sb.querySelector(".sd-mi-sl"), '<b class="sd-mi-dir">' + (S.dir === "asc" ? "↑" : "↓") + "</b><span>" + esc(SORTS[S.sort || autoSort()][0]()) + "</span>");
        const sp = $("#sd-mi-spop"), fp = $("#sd-mi-fpop");
        sp.classList.toggle("is-open", S.pop === "sort"); fp.classList.toggle("is-open", S.pop === "filter");
        if (S.pop === "sort") put(sp, '<div class="sd-sp-pop-head"><span class="sd-sp-pop-title">' + esc(T.sortBtn) + '</span><div class="sd-sp-dir"><button type="button" data-dir="asc"' + (S.dir === "asc" ? ' class="is-on"' : "") + ">↑ " + esc(T.asc) + '</button><button type="button" data-dir="desc"' + (S.dir === "desc" ? ' class="is-on"' : "") + ">↓ " + esc(T.desc) + '</button></div></div><div class="sd-sp-sort-list">' +
            Object.keys(SORTS).filter((k) => k !== "entered" || S.tab === "new" || S.tab === "late").map((k) => '<button type="button" class="sd-sp-sort-item' + ((S.sort || autoSort()) === k ? " is-on" : "") + '" data-sort="' + k + '"><span class="sd-sp-sort-l">' + esc(SORTS[k][0]()) + '</span><span class="sd-sp-sort-chk">✓</span></button>').join("") + '</div><p class="sd-mi-why">' + esc(SORTS[S.sort || autoSort()][2]) + "</p>");
        if (S.pop === "filter") {
            const hp = [["vr", T.hVr, T.hVrTip, false], ["iap", T.hIap, T.hIapTip, false], ["ea", T.hEa, T.hEaTip, false], ["adult", T.hAdult, T.hAdultTip, true], ["own", T.hOwn, T.hOwnTip, false], ["wish", T.hWish, T.hWishTip, false]];
            const hadFocus = document.activeElement && document.activeElement.id === "sd-mi-tag-q";
            put(fp,
                '<div class="sd-sp-pop-head"><span class="sd-sp-pop-title">' + esc(T.filterTitle) + '</span><button type="button" class="sd-sp-pop-reset" data-act="reset">' + esc(T.reset) + "</button></div>" +
                '<div class="sd-sp-qual-row">' +
                  '<div class="sd-sp-qual-col"><div class="sd-sp-pop-sec">' + esc(T.fScore) + '</div><div class="sd-sp-ftabs" style="grid-template-columns:repeat(' + SCORES.length + ',minmax(0,1fr))">' +
                    SCORES.map((v) => '<button type="button" class="sd-sp-ftab' + (S.pct === v ? " is-on" : "") + '" data-pct="' + v + '" aria-pressed="' + (S.pct === v) + '">' + esc(ten(v) + "+") + "</button>").join("") +
                  "</div></div>" +
                  '<div class="sd-sp-qual-col"><div class="sd-sp-pop-sec">' + esc(T.fReviews) + '</div><div class="sd-sp-ftabs" style="grid-template-columns:repeat(' + REVIEWS.length + ',minmax(0,1fr))">' +
                    REVIEWS.map((v) => '<button type="button" class="sd-sp-ftab' + (S.rev === v ? " is-on" : "") + '" data-rev="' + v + '" aria-pressed="' + (S.rev === v) + '">' + esc(shortRev(v)) + "</button>").join("") +
                  "</div></div>" +
                "</div>" +
                '<div class="sd-sp-pop-div"></div>' +
                '<div class="sd-sp-pop-sec">' + esc(T.fHide) + '</div><div class="sd-sp-fpills">' +
                  hp.map((h) => '<button type="button" class="sd-sp-fpill is-excl' + (h[3] ? " is-quiet" : "") + (H[h[0]] ? " is-on" : "") + '" data-hid="' + h[0] + '" aria-pressed="' + H[h[0]] + '" title="' + esc(h[2]) + '">' + esc(h[1]) + "</button>").join("") +
                "</div>" +
                '<div class="sd-sp-pop-div"></div>' +
                '<div class="sd-sp-pop-sec">' + esc(T.fTags) + "</div>" +
                '<input type="search" class="sd-sp-tag-q" id="sd-mi-tag-q" value="' + esc(S.tagQ) + '" placeholder="' + esc(T.tagSearchPh) + '" autocomplete="off" />' +
                '<div id="sd-mi-tag-box"></div>' +
                (hidden.size ? '<div class="sd-mi-fend"><span>' + esc(T.hiddenN(hidden.size)) + '</span><button type="button" class="sd-sp-pop-reset" data-act="unhide">' + esc(T.bringBack) + "</button></div>" : "") +
                '<div class="sd-mi-fend"><span><b>' + fmt(list.length) + "</b> " + esc(T.left) + "</span></div>");
            paintTagBox();
            if (hadFocus) { const ti = $("#sd-mi-tag-q"); if (ti) ti.focus(); }
        }
        const vb = $("#sd-mi-vbtn"), vp = $("#sd-mi-vpop");
        put(vb, S.view === "list" ? ROWS : TILES);
        vb.classList.toggle("is-open", S.pop === "view"); vp.classList.toggle("is-open", S.pop === "view");
        if (S.pop === "view" && window.sdGameData) put(vp, window.sdGameData.viewMenu(S.view, S.per));

        const key = [S.tab, S.chip, S.view, S.sort, S.dir, S.shown, S.loading, S.failed, busy, S.part, list.length].join("|") + "|" + list.slice(0, S.shown).map((r) => r.id).join();
        if (soft && key === lastKey) return;
        lastKey = key;
        paintBody(list, busy, i);
    }

    function paintScan() {
        const c = S.scan, t = !S.failed && (S.loading || !S.whole) ? T.loading : c ? T.scan(c[0], c[1]) : "";
        put($("#sd-mi-scan"), t ? '<span class="sd-mi-pill"' + (c ? ' title="' + esc(T.scanTip) + '"' : "") + "><i></i>" + esc(t) + "</span>" : "");
    }

    function paintBody(list, busy, i) {
        if (S.failed) { put(body, blank(T.fail, T.failSub, [["act", "retry", T.retry]])); return; }
        if (busy && S.part) { put(body, '<div class="sd-mi-blank"><h2>' + esc(T.look) + "</h2><p>" + esc(T.lookSub) + '</p><i class="sd-mi-bar"><i style="transform:scaleX(' + S.part / 100 + ')"></i></i></div>'); return; }
        if (S.loading || busy) { put(body, '<div class="sd-sp-grid">' + '<div class="sd-sp-skel sd-mi-skel"></div>'.repeat(cols() * 2) + "</div>"); return; }
        if (!list.length) {
            const bare = S.chip === "all" && !S.q.trim() && !filtersOn();
            if (S.tab === "new" && S.chip === "all" && !S.q.trim()) put(body, blank(T.blankNew, T.blankNewSub, undoSeen ? [["act", "unseen", T.undo]] : [["tab", "m0", T.tabMonth]]));
            else if (S.tab === "m0" && bare) put(body, blank(T.blankMonth(M[1].m), T.blankMonthSub(S.rev), [["tab", "new", T.goNew], ["tab", "m1", T.goMonth(monthName(M[2].m))]]));
            else put(body, '<div class="sd-sp-empty"><div>' + esc(T.none) + "</div>" + (bare ? "" : '<button type="button" class="sd-sp-more" data-act="reset">' + esc(T.clear) + "</button>") + "</div>");
            return;
        }
        const show = list.slice(0, S.shown);
        show.forEach((r) => { if (unseen(r, i)) fresh.add(r.id); });
        let h = "";
        if (S.tab === "new") {
            h = GROUPS.map((g) => { const a = show.filter((r) => g[1](r)); return a.length ? '<section><div class="sd-mi-sec"><h2>' + esc(g[0]) + "</h2><span>" + esc(T.games(list.filter((r) => g[1](r)).length)) + "</span></div>" + wrap(a) + "</section>" : ""; }).join("");
        } else h = "<section>" + wrap(show) + "</section>";
        h += '<div class="sd-mi-more"><span>' + esc(T.shown(list.length, show.length)) + "</span>" + (show.length < list.length ? '<button type="button" class="sd-sp-more" data-act="more">' + esc(T.more) + "</button>" : "") + "</div>";
        if (body.sdHtml !== h) stopPreview();
        put(body, h);
        watch();
        detail(show);
        const bulk = show.map((r) => ({ id: r.id, rel: r.t }));
        const warm = () => window.sdGameData && window.sdGameData.prefetch && window.sdGameData.prefetch(bulk);
        if (window.sdGameData) warm();
        else document.addEventListener("sd-gamedata", warm, { once: true });
    }

    /* Pictures and descriptions only for the games on the page */
    const asked = new Set();
    async function detail(list) {
        const ids = list.map((r) => r.id).filter((id) => !info.has(id) && !asked.has(id));
        ids.forEach((id) => asked.add(id));
        for (let k = 0; k < ids.length; k += 48) {
            const part = ids.slice(k, k + 48);
            try {
                const r = await fetchT(API + "IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(JSON.stringify({ ids: part.map((appid) => ({ appid })), context: { language: me.lang, country_code: me.cc }, data_request: { include_assets: true, include_basic_info: true } })), { credentials: "omit" });
                if (!r.ok) throw new Error("http " + r.status);
                (((await r.json()).response || {}).store_items || []).forEach((x) => {
                    const a = x.assets || {}, file = a.main_capsule || a.header || a.small_capsule;
                    info.set(x.appid, { img: file && a.asset_url_format ? ASSET_BASE + a.asset_url_format.replace("${FILENAME}", file) : "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/" + x.appid + "/header.jpg", about: (x.basic_info && x.basic_info.short_description) || "" });
                    fill(x.appid);
                });
            } catch (e) { part.forEach((id) => asked.delete(id)); }
        }
    }
    const decode = (s) => { const t = document.createElement("textarea"); t.innerHTML = s; return t.value; };
    function fill(id) {
        const x = info.get(id);
        x.about = decode(x.about);
        body.querySelectorAll('.sd-mi-it[data-ds-appid="' + id + '"]').forEach((e) => {
            const m = e.querySelector(".sd-mi-media, .sd-mi-thumb"), p = e.querySelector(".sd-mi-about");
            if (m && !m.querySelector("img")) m.insertAdjacentHTML("afterbegin", pic(x));
            if (p) p.textContent = x.about;
        });
    }
    function redraw(id) {
        const r = rows.get(id);
        stopPreview();
        body.sdHtml = null; lastKey = "";
        if (r) body.querySelectorAll('.sd-mi-it[data-ds-appid="' + id + '"]').forEach((e) => { e.outerHTML = itemHtml(r); });
        watch();
    }

    const LOGO = {
        mc: '<svg class="sd-sp-dlogo" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#ffcc34"/><g transform="rotate(-14 12 12)"><path d="M5.4 16.3V8.4h2.3v1.2c.5-.9 1.3-1.4 2.3-1.4 1 0 1.8.5 2.2 1.4.6-.9 1.5-1.4 2.6-1.4 1.8 0 3 1.2 3 3.2v4.9h-2.4v-4.4c0-1-.5-1.6-1.4-1.6s-1.5.6-1.5 1.7v4.3h-2.4v-4.4c0-1-.5-1.6-1.4-1.6s-1.5.6-1.5 1.7v4.3H5.4z" fill="#141414"/></g></svg>',
        oc: '<svg class="sd-sp-dlogo" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#181920"/><circle cx="12" cy="12" r="9.4" fill="none" stroke="#fc430a" stroke-width="2.5"/><circle cx="12" cy="12" r="5.9" fill="#fc430a"/><path d="M6.8 6.8L17.2 17.2M17.2 6.8L6.8 17.2" stroke="#181920" stroke-width="2.5"/></svg>',
    };

    /* Pointing at a card enlarges it and plays its short trailer, or its screenshots */
    let live = null, hoverT = 0, warmT = 0;
    const media = new Map();
    function mediaOf(id) {
        if (!media.has(id)) media.set(id, (async () => {
            const r = await fetchT(API + "IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(JSON.stringify({ ids: [{ appid: id }], context: { language: me.lang, country_code: me.cc }, data_request: { include_trailers: true, include_screenshots: true } })), { credentials: "omit" });
            if (!r.ok) throw new Error("http " + r.status);
            const x = (((await r.json()).response || {}).store_items || [])[0] || {}, full = (b, f) => (/^https?:/i.test(f) ? f : b + f.replace(/^\/+/, ""));
            const t = x.trailers || {}, m = [].concat(t.highlights || [], t.other_trailers || []).map((v) => (v.microtrailer || []).find((k) => /mp4/i.test(k.type || k.filename || "")) || (v.microtrailer || [])[0]).find((k) => k && k.filename);
            return { v: m ? full("https://video.akamai.steamstatic.com/store_trailers/", m.filename) : "", s: ((x.screenshots || {}).all_ages_screenshots || []).slice(0, 6).map((k) => full(ASSET_BASE, k.filename.replace(/\.jpg(\?|$)/i, ".600x338.jpg$1"))) };
        })().catch(() => { media.delete(id); return { v: "", s: [] }; }));
        return media.get(id);
    }
    function stopPreview() {
        clearTimeout(hoverT); clearTimeout(warmT);
        if (!live) return;
        const l = live; live = null;
        clearInterval(l.timer);
        if (l.el) { if (l.el.pause) { l.el.pause(); l.el.removeAttribute("src"); l.el.load(); } l.el.remove(); }
        if (l.box) l.box.remove();
        l.card.classList.remove("is-preview", "is-loading-vid");
        l.card.style.height = "";
    }
    function slides(l, shots) {
        const box = l.card.querySelector(".sd-mi-media");
        l.card.classList.remove("is-loading-vid");
        if (!shots.length || !box) return;
        const w = document.createElement("div");
        w.className = "sd-sp-ss";
        w.innerHTML = '<img alt="" /><img alt="" />';
        box.appendChild(w); l.el = w;
        let n = 0;
        const show = () => { const a = w.children[n % 2], b = w.children[(n + 1) % 2]; a.onload = () => { a.classList.add("is-on"); b.classList.remove("is-on"); }; a.src = shots[n % shots.length]; n++; };
        show();
        if (shots.length > 1) l.timer = setInterval(show, 1500);
    }
    async function startPreview(card) {
        if (!body.contains(card)) return;
        stopPreview();
        const l = live = { card, el: null, timer: 0 }, id = Number(card.dataset.dsAppid);
        card.style.height = Math.round(card.getBoundingClientRect().height) + "px";
        card.classList.add("is-preview", "is-loading-vid");
        drawer(l, id);
        if (window.sdGameData && window.sdGameData.lift) window.sdGameData.lift(card);
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) { card.classList.remove("is-loading-vid"); return; }
        const m = await mediaOf(id);
        if (live !== l) return;
        if (!m.v) { slides(l, m.s); return; }
        const v = document.createElement("video");
        v.className = "sd-sp-vid"; v.muted = v.autoplay = v.loop = v.playsInline = true; v.disablePictureInPicture = true;
        v.addEventListener("playing", () => { if (live === l) { card.classList.remove("is-loading-vid"); v.classList.add("is-ready"); } }, { once: true });
        v.addEventListener("error", () => { if (live === l && l.el === v) { v.remove(); l.el = null; slides(l, m.s); } }, { once: true });
        v.src = m.v; l.el = v;
        card.querySelector(".sd-mi-media").appendChild(v);
        v.play().catch(() => {});
    }
    function explain(e) {
        const b = e.target.closest("[data-sort]"), w = root.querySelector(".sd-mi-why");
        if (w && e.target.closest("#sd-mi-spop")) w.textContent = SORTS[b ? b.dataset.sort : S.sort || autoSort()][2];
    }
    function onOver(e) {
        const c = e.target.closest(".sd-mi-card");
        if (!c || (e.relatedTarget && c.contains(e.relatedTarget))) return;
        clearTimeout(hoverT); clearTimeout(warmT);
        warmT = setTimeout(() => mediaOf(Number(c.dataset.dsAppid)), 90);
        hoverT = setTimeout(() => startPreview(c), 300);
    }
    function onOut(e) {
        const c = e.target.closest(".sd-mi-card");
        if (c && !(e.relatedTarget && c.contains(e.relatedTarget))) stopPreview();
    }

    /* Seen: half of the card on the screen for a second */
    let eye = null;
    const dwell = new Map();
    function watch() {
        if (eye) eye.disconnect();
        dwell.forEach((t) => clearTimeout(t)); dwell.clear();
        const i = limit(S.chip);
        const l = Array.from(body.querySelectorAll(".sd-mi-it")).filter((e) => { const r = rows.get(Number(e.dataset.dsAppid)); return r && unseen(r, i); });
        if (!l.length) return;
        eye = new IntersectionObserver((es) => es.forEach((x) => {
            const id = Number(x.target.dataset.dsAppid);
            clearTimeout(dwell.get(id)); dwell.delete(id);
            if (x.isIntersecting) dwell.set(id, setTimeout(() => {
                dwell.delete(id);
                if (document.hidden) return;
                eye.unobserve(x.target);
                setSeen({ id }, today());
                saveBook();
                clearTimeout(watch.t);
                watch.t = setTimeout(() => paint(true), 400);
            }, 1000));
        }), { threshold: 0.5 });
        l.forEach((e) => eye.observe(e));
    }

    async function toggleWish(id) {
        const sid = cookie("sessionid"), r = rows.get(id);
        if (!sid) { location.href = url(r); return; }
        const was = me.wish.has(id), set = (on) => { if (on) me.wish.add(id); else me.wish.delete(id); redraw(id); };
        set(!was);
        try {
            const res = await fetchT(was ? "/api/removefromwishlist" : "/api/addtowishlist", { method: "POST", credentials: "same-origin", body: new URLSearchParams({ sessionid: sid, appid: String(id) }) });
            if (!res.ok) throw new Error("http " + res.status);
        } catch (e) { set(was); }
    }
    /* The same request as Steam's own button on the game's page, only after a click */
    async function toLibrary(r) {
        const sid = cookie("sessionid");
        try {
            const h = await fetchT(url(r), { credentials: "same-origin" });
            const m = h.ok ? /AddFreeLicense\(\s*(\d+)/.exec(await h.text()) : null;
            if (!sid || !m) return null;
            const res = await fetchT("https://store.steampowered.com/freelicense/addfreelicense/" + m[1], { method: "POST", credentials: "same-origin", body: new URLSearchParams({ ajax: "true", sessionid: sid }) });
            if (res.ok) return true;
            const j = await res.json().catch(() => null);
            return !!j && j.purchaseresultdetail === 9;
        } catch (e) { return false; }
    }
    async function getGame(id) {
        const r = rows.get(id), all = () => body.querySelectorAll('[data-get="' + id + '"]');
        if (!r) return;
        if (!r.f && inCart(r)) { location.href = "https://store.steampowered.com/cart/"; return; }
        if ([...all()].some((b) => b.disabled)) return;
        all().forEach((b) => { b.disabled = true; b.textContent = T.adding; });
        const ok = r.f ? await toLibrary(r) : !!window.sdCart && await window.sdCart.add({ id, packageid: r.k, bundleid: r.b });
        if (ok) {
            if (r.f) {
                me.owned.add(id);
                body.querySelectorAll('.sd-mi-it[data-ds-appid="' + id + '"]').forEach((el) => { el.classList.remove("is-wish"); el.classList.add("is-own"); });
            } else me.cart.add(r.k ? "s" + r.k : "b" + r.b);
        }
        all().forEach((b) => { b.disabled = !!ok && !!r.f; b.classList.toggle("is-in", !!ok); b.textContent = getText(r, !!ok); });
        /* No button of Steam on the page, as behind an age check: the page itself opens */
        if (ok === null) { location.href = url(r); return; }
        if (!ok) say(r.f || !window.sdCart ? T.libFail(r.n) : window.sdCart.failed([r.n], 0), "open", id, T.openPage);
        else { body.sdHtml = null; lastKey = ""; }
    }
    function say(text, act, val, label) {
        clearTimeout(toastTimer);
        toast.innerHTML = "<span>" + esc(text) + '</span><button type="button" class="sd-sp-toast-undo" data-' + act + '="' + val + '">' + esc(label || T.undo) + "</button>";
        toast.classList.add("is-open");
        toastTimer = setTimeout(() => toast.classList.remove("is-open"), 6000);
    }
    function go(tab) { stopPreview(); if (!S.hold) takeLate(); S.tab = tab; S.auto = false; S.chip = "all"; S.pop = ""; S.sort = ""; S.dir = "desc"; S.shown = S.per; undoSeen = null; paint(); }

    function onClick(e) {
        const b = e.target.closest("button"), d = b && b.dataset;
        if (!b) { if (S.pop && !e.target.closest(".sd-sp-pop")) { S.pop = ""; paint(); } return; }
        e.preventDefault(); e.stopPropagation();
        if (d.pop) { S.pop = S.pop === d.pop ? "" : d.pop; paint(true); return; }
        const inPop = !!b.closest(".sd-sp-pop");
        if (S.pop && !inPop) S.pop = "";
        if (d.wish) { toggleWish(Number(d.wish)); if (S.hide.wish || S.pop) paint(); return; }
        if (d.get) { getGame(Number(d.get)); return; }
        if (d.open) { location.href = url(rows.get(Number(d.open))); return; }
        if (d.hide) { const id = Number(d.hide), r = rows.get(id); hidden.add(id); saveBook(true); say(T.hiddenToast(r.n), "unhide", id); }
        else if (d.unhide) { hidden.delete(Number(d.unhide)); saveBook(true); toast.classList.remove("is-open"); }
        else if (d.tab) { go(d.tab); return; }
        else if (d.chip) { S.chip = d.chip; if (d.chip === "ea" && S.hide.ea) { S.hide.ea = false; savePref(); } S.shown = S.per; }
        else if (d.sort) { S.sort = d.sort; S.dir = d.sort === "price" ? "asc" : "desc"; S.pop = ""; }
        else if (d.dir) S.dir = d.dir;
        else if (d.pct) { S.pct = Number(d.pct); S.shown = S.per; savePref(); }
        else if (d.rev) { S.rev = Number(d.rev); S.shown = S.per; savePref(); }
        else if (d.hid) { S.hide[d.hid] = !S.hide[d.hid]; if (d.hid === "ea" && S.hide.ea && S.chip === "ea") S.chip = "all"; savePref(); }
        else if (d.ftag) {
            const tid = Number(d.ftag);
            if (tid) {
                const idx = S.tags.indexOf(tid);
                if (idx >= 0) S.tags.splice(idx, 1); else S.tags.push(tid);
                S.tagQ = "";
                S.shown = S.per;
                paint();
                const ti = $("#sd-mi-tag-q"); if (ti) { ti.value = ""; ti.focus(); }
                return;
            }
        }
        else if (d.rm) {
            if (d.rm === "q") { S.q = ""; $("#sd-mi-q").value = ""; $("#sd-mi-swrap").classList.remove("is-open"); }
            else if (d.rm === "pct") S.pct = 80;
            else if (d.rm === "rev") S.rev = 100;
            else if (d.rm.indexOf("tag:") === 0) { const tid = Number(d.rm.slice(4)); S.tags = S.tags.filter((x) => x !== tid); }
            else S.hide[d.rm] = d.rm === "adult";
            savePref();
        }
        else if (d.view) { S.view = d.view; savePref(); }
        else if (d.per) { S.per = S.shown = Number(d.per); savePref(); }
        else if (d.act === "more") S.shown += S.per;
        else if (d.act === "retry") { S.failed = false; load(); }
        else if (d.act === "unhide") { hidden.clear(); saveBook(true); }
        else if (d.act === "reset") { S.pct = 80; S.rev = 100; S.tags = []; S.tagQ = ""; S.hide = { adult: true, ea: false, vr: false, iap: false, wish: false, own: false }; if (!inPop) { S.chip = "all"; S.q = ""; $("#sd-mi-q").value = ""; } savePref(); }
        else if (d.act === "seenall") {
            undoSeen = book.seen.map((m) => Object.assign({}, m));
            pick("new", S.chip).forEach((r) => { setSeen(r, 0); fresh.delete(r.id); });
            saveBook(true);
            say(T.blankNew, "unseen", 1);
        }
        else if (d.act === "unseen" || d.unseen) { if (undoSeen) { book.seen = undoSeen; undoSeen = null; saveBook(true); } toast.classList.remove("is-open"); }
        else if (b.id === "sd-mi-qbtn") { $("#sd-mi-swrap").classList.add("is-open"); $("#sd-mi-q").focus(); return; }
        paint();
    }

    function keepUp() {
        const cl = document.documentElement.classList;
        if (!cl.contains("sd-sp") || cl.contains("sd-sp-classic")) { cl.add("sd-sp"); cl.remove("sd-sp-classic"); }
        if (!cl.contains("sd-mi")) cl.add("sd-mi");
        if (!document.body.contains(root)) document.body.prepend(root);
        if (!document.body.contains(toast)) document.body.appendChild(toast);
        Array.prototype.forEach.call(document.body.children, (c) => {
            if (c === root || c === toast || c.id === "sd-dn-sky" || c.classList.contains("sd-try-tip") || /^(SCRIPT|STYLE|LINK)$/i.test(c.tagName)) return;
            if (c.getAttribute("data-sd-sp-native") !== "1") c.setAttribute("data-sd-sp-native", "1");
        });
    }

    let back = null;
    function returnTo() { if (back && body.querySelector(".sd-mi-it")) { const y = back.y; back = null; window.scrollTo(0, y); } }
    function begin() {
        if (!S.tab) {
            const i = limit("all");
            S.tab = book.ready && Object.keys(book.d).some((id) => unseen({ id: Number(id) }, i) && !hidden.has(Number(id)) && !me.ignored.has(Number(id))) ? "new" : "m0";
            S.auto = S.tab === "new";
            S.shown = S.per;
        }
        paint();
        returnTo();
    }
    function mount() {
        readPage();
        root = document.createElement("div");
        root.id = "sd-sp-root";
        root.innerHTML =
            '<header class="sd-sp-hero sd-mi-hero"><div class="sd-sp-hero-glow"></div><div class="sd-sp-hero-main"><div class="sd-sp-hero-left"><h1>' + esc(T.title) + '</h1><p class="sd-sp-hero-sub" id="sd-mi-lead"></p></div><div class="sd-mi-side"><div id="sd-mi-scan" role="status"></div><div class="sd-mi-fig" id="sd-mi-fig"></div></div></div></header>' +
            '<div class="sd-sp-bar"><div class="sd-sp-bar-top"><nav class="sd-sp-tabs" id="sd-mi-tabs"></nav><div class="sd-sp-controls">' +
            '<div class="sd-sp-search-wrap" id="sd-mi-swrap"><button type="button" class="sd-sp-search-btn" id="sd-mi-qbtn" title="' + esc(T.search) + '" aria-label="' + esc(T.search) + '">' + ic('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>') + '</button><input type="search" class="sd-sp-search" id="sd-mi-q" placeholder="' + esc(T.search) + '" /></div>' +
            '<div class="sd-sp-menu-wrap"><button type="button" class="sd-sp-mbtn" id="sd-mi-sbtn" data-pop="sort"><span class="sd-mi-sl"></span><svg class="sd-sp-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div class="sd-sp-pop" id="sd-mi-spop"></div></div>' +
            '<div class="sd-sp-menu-wrap"><button type="button" class="sd-sp-mbtn" id="sd-mi-fbtn" data-pop="filter">' + ic('<path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/>') + "<span>" + esc(T.filter) + '</span><span class="sd-mi-fn"></span></button><div class="sd-sp-pop sd-mi-fpop" id="sd-mi-fpop"></div></div>' +
            '<div class="sd-sp-menu-wrap"><button type="button" class="sd-sp-mbtn sd-vm-btn" id="sd-mi-vbtn" data-pop="view" title="' + esc(T.view) + '" aria-label="' + esc(T.view) + '"></button><div class="sd-sp-pop sd-vm-pop" id="sd-mi-vpop"></div></div>' + "</div></div>" +
            '<div class="sd-mi-sub"><div class="sd-mi-chips" id="sd-mi-chips"></div><div class="sd-mi-hint" id="sd-mi-hint"></div></div><div class="sd-sp-active-chips" id="sd-mi-pills"></div></div>' +
            '<main class="sd-sp-body" id="sd-mi-body"></main>';
        toast = document.createElement("div");
        toast.id = "sd-sp-toast";
        body = $("#sd-mi-body");
        keepUp();
        try { document.title = T.title; } catch (e) {}

        root.addEventListener("click", onClick);
        root.addEventListener("pointerover", explain);
        root.addEventListener("focusin", explain);
        root.addEventListener("pointerover", onOver);
        root.addEventListener("pointerout", onOut);
        window.addEventListener("scroll", () => { if (live || hoverT) stopPreview(); }, { passive: true });
        document.addEventListener("visibilitychange", () => { if (document.hidden) stopPreview(); });
        ["sd-rating", "sd-rating-face"].forEach((ev) => document.addEventListener(ev, () => { body.sdHtml = null; lastKey = ""; paint(); }));
        toast.addEventListener("click", onClick);
        document.addEventListener("click", (e) => { if (S.pop && !root.contains(e.target)) { S.pop = ""; paint(true); } });
        document.addEventListener("keydown", (e) => { if (e.key === "Escape" && S.pop) { S.pop = ""; paint(true); } });
        root.addEventListener("input", (e) => {
            if (e.target && e.target.id === "sd-mi-tag-q") {
                S.tagQ = e.target.value || "";
                ensureMiTags();
                paintTagBox();
            }
        });
        root.addEventListener("focusin", (e) => {
            if (e.target && (e.target.id === "sd-mi-tag-q" || e.target.id === "sd-mi-q")) ensureMiTags();
        });
        const q = $("#sd-mi-q");
        let qt = 0;
        q.addEventListener("input", () => { ensureMiTags(); clearTimeout(qt); qt = setTimeout(() => { S.q = q.value; S.shown = S.per; paint(); }, 120); });
        q.addEventListener("blur", () => { if (!q.value.trim()) $("#sd-mi-swrap").classList.remove("is-open"); });
        window.addEventListener("pagehide", () => {
            write(sessionStorage, SS_AT, { at: Date.now(), tab: S.tab, chip: S.chip, sort: S.sort, dir: S.dir, shown: S.shown, y: window.scrollY });
            if (bookTimer) saveBook(true);
        });
        new MutationObserver(keepUp).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
        new MutationObserver(keepUp).observe(document.body, { childList: true });

        /* Coming back from a game: the same tab at the same place */
        const nav = performance.getEntriesByType("navigation")[0], at = nav && nav.type === "back_forward" ? read(sessionStorage, SS_AT) : null;
        if (at && at.tab && IN[at.tab] && CHIPS[at.chip] && Date.now() - at.at < 30 * 60e3) { Object.assign(S, { tab: at.tab, chip: at.chip, sort: SORTS[at.sort] ? at.sort : "", dir: at.dir === "asc" ? "asc" : "desc", shown: at.shown }); back = at; }
        paint();
        load();
        readIgnored();
    }

    /* Wait until React has taken the page, or it wipes the theme's changes */
    const taken = () => Object.keys(document).some((k) => k.indexOf("__reactContainer$") === 0);
    let tries = 0;
    (function boot() {
        if (document.body && window.SSR && (taken() || tries >= 20)) { mount(); return; }
        if (tries++ < 50) setTimeout(boot, 100);
        else if (document.body) mount();
    })();
})();
