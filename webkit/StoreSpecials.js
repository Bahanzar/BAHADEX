/* Specials, from Steam's own data for the page. */
(function () {
    "use strict";
    if (window.__sdStoreSpecials) return;
    if (!/^\/specials\/?$/i.test(location.pathname || "")) return;
    /* This address belongs to StoreMissed.js */
    if (/[?&]sd=missed(&|$)/.test(location.search || "")) return;
    window.__sdStoreSpecials = true;

    const fetchT = (url, opts) => {
        const o = Object.assign({}, opts || {});
        if (!o.signal && typeof AbortSignal !== "undefined" && AbortSignal.timeout) o.signal = AbortSignal.timeout(o.method === "POST" ? 20000 : 12000);
        return fetch(url, o);
    };

    const ASSET_BASE = "https://shared.akamai.steamstatic.com/store_item_assets/";
    const TRAILER_BASE = "https://video.akamai.steamstatic.com/store_trailers/";
    const CLAN_IMG_BASE = "https://clan.akamai.steamstatic.com/images/";
    const LS_VIEW = "sd-sp-view";
    const LS_PER = "sd-sp-per";
    const LS_CLASSIC = "sd-sp-classic";
    const LS_HIDE_VR = "sd-store-hide-vr";
    const HMETA_TTL = 24 * 3600e3;
    const PSTOPS_SS_PREFIX = "sd-store-pstops-v1:";
    const PSTOPS_TTL = 6 * 3600e3;
    const TOP100_SS_KEY = "sd-store-top100-v1";
    const TOP100_TTL = 15 * 60e3;

    const langCookie = (/\bSteam_Language=([^;]+)/i.exec(document.cookie || "") || [])[1] || "";
    const TR = /^tr\b|turkish/i.test(langCookie || document.documentElement.lang || navigator.language || "");
    const T = TR ? {
        title: "İndirimler & Fırsatlar",
        sub: "Tekrarlı karuseller olmadan istek listen, ilk kez indirime girenler ve yüksek oranlı fırsatlar tek bir sade görünümde.",
        steamClassic: "Steam Klasik",
        backBahadex: "BAHADEX Görünümü",
        statWish: "İstek Listem", statWishGo: "İndirimde →",
        statFirst: "İlk İndirim", statFirstGo: "Yeni fırsat →",
        statDeep: "%75+ Fırsat", statDeepGo: "Dip fiyat →",
        until: (d, days) => d + " tarihine kadar" + (days > 0 ? " · " + days + " gün kaldı" : ""),
        tabOverview: "Özet",
        tabWishlist: "★ İstek Listem",
        tabFresh: "İlk İndirim & Son Şans",
        tabDeep: "%75+ Fırsatlar",
        tabEvents: "Etkinlikler",
        tabBrowse: "Tüm İndirimler",
        searchPh: "İndirimlerde ara…",
        sortTitle: "SIRALA",
        sortAsc: "Artan",
        sortDesc: "Azalan",
        sortFeatured: "Önerilen",
        sortDiscount: "İndirim Oranı",
        sortPrice: "Fiyat",
        sortRating: "Steam Puanı",
        sortEnding: "Bitiş Zamanı",
        filterBtn: "Filtre",
        filterTitle: "FİLTRELER",
        filterReset: "Sıfırla",
        fSecDeal: "FIRSAT TÜRÜ",
        fSecExcl: "GİZLE",
        fSecPrice: "FİYAT",
        fSecDisc: "EN AZ İNDİRİM",
        fSecCat: "KATEGORİ",
        fSecLang: "DİL",
        langOther: "Diğer…",
        fHideWish: "İstek Listesini Gizle",
        fHideVr: "Yalnızca VR Gizle",
        fHideEa: "Erken Erişim Gizle",
        chipEa: "Erken Erişim",
        fSP: "Tek Oyunculu",
        fMP: "Çok Oyunculu",
        fCoop: "Eşli (Co-op)",
        fAch: "Başarımlar",
        fCloud: "Steam Cloud",
        fWorkshop: "Atölye",
        fCards: "Kartlar",
        catGenre: "Tür",
        catTheme: "Tema",
        catFeature: "Özellik",
        catYours: "Etiketlerin",
        fSubPrefix: "Alt türler",
        fAny: "Tümü",
        loadingWish: "Tüm istek listen sıralanıyor…",
        featLabels: {
            "xbox controller": "Kumanda Desteği",
            "full controller": "Tam Kumanda",
            "ps4 controller": "PS4 Kumandası",
            "ps5 controller": "PS5 Kumandası",
            "steam deck verified": "Steam Deck Onaylı",
            "vr": "VR",
            "mac": "macOS",
            "software": "Yazılım",
            "remote play together": "Remote Play Together",
        },
        view: "Görünüm",
        chipAll: "Tümü",
        chipWish: "İstek Listem",
        chipTop: "Çok Satan",
        chipHot: "Sıcak Fırsat",
        chipRated: "Çok Beğenilen",
        chipFresh: "Yeni İndirim",
        chipFirst: "İlk İndirim",
        chipEnding: "Son Şans",
        chipU5: "≤ $5",
        chipU10: "≤ $10",
        chipU15: "≤ $15",
        chipU30: "≤ $30",
        chipD50: "%50+",
        chipD75: "%75+",
        chipD90: "%90+",
        secPicks: "Senin İçin Öne Çıkanlar",
        secPicksSub: "Tekrarsız vitrin",
        secWish: "İstek Listenden İndirimdekiler",
        seeAll: (n) => "Tümünü Gör (" + n + ") →",
        secShelf: "Hızlı Kategori Rafı",
        shelfHot: "Sıcak Fırsatlar",
        shelfTop: "Çok Satanlar",
        shelfRated: "Çok Beğenilenler",
        shelfDeep90: "%90+ Fırsatlar",
        shelfFirst: "İlk İndirimler",
        shelfEnding: "Son Şans",
        shelfTag: (n) => "Etiketin: " + n,
        secEvents: "Öne Çıkan İndirim Etkinlikleri",
        eventKicker: "Önerilen Etkinlik",
        eventItems: (n) => n + "+ oyun",
        eventGo: "Etkinliğe Git ↗",
        badgeWish: "★ İstek",
        badgeFirst: "İlk İndirim",
        badgeEnding: "Son Şans",
        badgeHot: "Sıcak Fırsat",
        badgeTop: "Çok Satan",
        badgeFresh: "Yeni İndirim",
        badgeRated: "Çok Beğenilen",
        badgeDeep90: "%90+ İndirim",
        badgeUpd: "Yeni Güncelleme",
        badgeOwned: "Kütüphanede",
        endingInH: (h) => h + " sa kaldı",
        endingInD: (d) => d + " gün kaldı",
        revTip: (lbl, n, pct) => (lbl ? lbl + " · " : "") + "%" + pct + " olumlu" + (n ? " · " + Number(n).toLocaleString("tr-TR") + " inceleme" : ""),
        revCnt: (n) => (n >= 1000 ? (n >= 10000 ? Math.round(n / 1000) : (Math.round(n / 100) / 10).toString().replace(".", ",")) + " B" : Number(n).toLocaleString("tr-TR")) + " inceleme",
        hltbMain: "Ana", hltbExt: "+Ekstra", hltbComp: "%100",
        mcTip: (v) => "Metacritic Eleştirmen: " + v,
        ocTip: (v, n) => "OpenCritic: " + v + (n ? " · " + n + " eleştirmen" : ""),
        colGame: "OYUN", colRel: "ÇIKIŞ", colSteam: "İNCELEME", colCrit: "ELEŞTİRMEN", colHltb: "SÜRE", colPrice: "FİYAT",
        gamesCount: (n) => Number(n).toLocaleString("tr-TR") + " oyun",
        loadMore: "Daha Fazla Göster",
        loading: "Yükleniyor…",
        clearFilters: "Filtreleri temizle",
        empty: "Seçili filtrelere uyan indirim bulunamadı.",
        wishAdd: "İstek listesine ekle",
        wishRem: "İstek listesinden çıkar",
        ignoreGame: "Yoksay",
        ignoredToast: (n) => "Yoksayıldı: " + n,
        undo: "Geri Al",
        addCart: "+ Sepet",
        inCart: "Sepette ✓",
        adding: "…",
        browseTopSellers: "Çok Satanlar",
        browseTopRated: "En Yüksek Puanlı",
        browseNewest: "Yeni İndirimler",
        browsePriceAsc: "En Düşük Fiyat",
        seasons: { winter: "Steam Kış İndirimi", summer: "Steam Yaz İndirimi", autumn: "Steam Sonbahar İndirimi", spring: "Steam İlkbahar İndirimi" },
        top100Badge: (r) => "#" + r + " Top 100",
        top100Tip: (r, ccu, pk) => "Steam Top 100 · #" + r + " Anlık · " + ccu + " oyuncu (24s zirve: " + pk + ")",
        ccuPillTip: (r, ccu, pk) => "Steam'de şu an #" + r + " · " + ccu + " aktif · 24s zirve: " + pk,
    } : {
        title: "Discounts & Deals",
        sub: "Your wishlist, first-time discounts, and deep cuts in one clean, deduplicated view.",
        steamClassic: "Steam Classic",
        backBahadex: "BAHADEX View",
        statWish: "Wishlist", statWishGo: "On sale →",
        statFirst: "First-Time", statFirstGo: "New deals →",
        statDeep: "75%+ Off", statDeepGo: "Deep cuts →",
        until: (d, days) => "Through " + d + (days > 0 ? " · " + days + "d left" : ""),
        tabOverview: "Overview",
        tabWishlist: "★ Wishlist",
        tabFresh: "First-Time & Ending",
        tabDeep: "75%+ Off",
        tabEvents: "Events",
        tabBrowse: "Browse All",
        searchPh: "Search deals…",
        sortTitle: "SORT",
        sortAsc: "Ascending",
        sortDesc: "Descending",
        sortFeatured: "Recommended",
        sortDiscount: "Discount %",
        sortPrice: "Price",
        sortRating: "Steam Score",
        sortEnding: "Ending Soon",
        filterBtn: "Filter",
        filterTitle: "FILTERS",
        filterReset: "Reset",
        fSecDeal: "DEAL TYPE",
        fSecExcl: "EXCLUDE",
        fSecPrice: "PRICE",
        fSecDisc: "MIN DISCOUNT",
        fSecCat: "CATEGORY",
        fSecLang: "LANGUAGE",
        langOther: "Other…",
        fHideWish: "Hide Wishlist",
        fHideVr: "Hide VR Only",
        fHideEa: "Hide Early Access",
        chipEa: "Early Access",
        fSP: "Singleplayer",
        fMP: "Multiplayer",
        fCoop: "Co-op",
        fAch: "Achievements",
        fCloud: "Steam Cloud",
        fWorkshop: "Workshop",
        fCards: "Trading Cards",
        catGenre: "Genre",
        catTheme: "Theme",
        catFeature: "Feature",
        catYours: "Your Tags",
        fSubPrefix: "Sub-categories",
        fAny: "Any",
        loadingWish: "Loading full wishlist for sorting…",
        featLabels: {
            "xbox controller": "Controller Support",
            "full controller": "Full Controller",
            "ps4 controller": "PS4 Controller",
            "ps5 controller": "PS5 Controller",
            "steam deck verified": "Steam Deck Verified",
            "vr": "VR",
            "mac": "macOS",
            "software": "Software",
            "remote play together": "Remote Play Together",
        },
        view: "View",
        chipAll: "All",
        chipWish: "Wishlist",
        chipTop: "Top Seller",
        chipHot: "Hot Deal",
        chipRated: "Highly Rated",
        chipFresh: "Fresh Deal",
        chipFirst: "First-Time",
        chipEnding: "Last Chance",
        chipU5: "≤ $5",
        chipU10: "≤ $10",
        chipU15: "≤ $15",
        chipU30: "≤ $30",
        chipD50: "50%+",
        chipD75: "75%+",
        chipD90: "90%+",
        secPicks: "Top Picks for You",
        secPicksSub: "Deduplicated showcase",
        secWish: "On Your Wishlist",
        seeAll: (n) => "View All (" + n + ") →",
        secShelf: "Quick Category Shelf",
        shelfHot: "Hot Deals",
        shelfTop: "Top Sellers",
        shelfRated: "Highly Rated",
        shelfDeep90: "90%+ Off",
        shelfFirst: "First-Time",
        shelfEnding: "Last Chance",
        shelfTag: (n) => "Your Tag: " + n,
        secEvents: "Featured Sale Events",
        eventKicker: "Featured Event",
        eventItems: (n) => n + "+ items",
        eventGo: "Explore Event ↗",
        badgeWish: "★ Wishlist",
        badgeFirst: "First-Time",
        badgeEnding: "Last Chance",
        badgeHot: "Hot Deal",
        badgeTop: "Top Seller",
        badgeFresh: "Fresh Deal",
        badgeRated: "Highly Rated",
        badgeDeep90: "90%+ Off",
        badgeUpd: "Major Update",
        badgeOwned: "In Library",
        endingInH: (h) => h + "h left",
        endingInD: (d) => d + "d left",
        revTip: (lbl, n, pct) => (lbl ? lbl + " · " : "") + pct + "% positive" + (n ? " · " + Number(n).toLocaleString("en-US") + " reviews" : ""),
        revCnt: (n) => (n >= 1000 ? (n >= 10000 ? Math.round(n / 1000) : (Math.round(n / 100) / 10)) + "K" : Number(n).toLocaleString("en-US")) + " reviews",
        hltbMain: "Main", hltbExt: "+Extras", hltbComp: "100%",
        mcTip: (v) => "Metacritic Critic: " + v,
        ocTip: (v, n) => "OpenCritic: " + v + (n ? " · " + n + " critic reviews" : ""),
        colGame: "GAME", colRel: "RELEASE", colSteam: "REVIEWS", colCrit: "CRITICS", colHltb: "LENGTH", colPrice: "PRICE",
        gamesCount: (n) => Number(n).toLocaleString("en-US") + " games",
        loadMore: "Load More",
        loading: "Loading…",
        clearFilters: "Clear filters",
        empty: "No deals match the current filters.",
        wishAdd: "Add to wishlist",
        wishRem: "Remove from wishlist",
        ignoreGame: "Ignore",
        ignoredToast: (n) => "Ignored: " + n,
        undo: "Undo",
        addCart: "+ Cart",
        inCart: "In Cart ✓",
        adding: "…",
        browseTopSellers: "Top Sellers",
        browseTopRated: "Top Rated",
        browseNewest: "New & Trending",
        browsePriceAsc: "Lowest Price",
        seasons: { winter: "Steam Winter Sale", summer: "Steam Summer Sale", autumn: "Steam Autumn Sale", spring: "Steam Spring Sale" },
        top100Badge: (r) => "#" + r + " Top 100",
        top100Tip: (r, ccu, pk) => "Steam Top 100 · #" + r + " Most Played · " + ccu + " playing (24h peak: " + pk + ")",
        ccuPillTip: (r, ccu, pk) => "Live on Steam #" + r + " · " + ccu + " playing · 24h peak: " + pk,
    };

    const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const SP_ICO = {
        clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
        ignore: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>',
        mc: '<svg class="sd-sp-dlogo" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#ffcc34"/><g transform="rotate(-14 12 12)"><path d="M5.4 16.3V8.4h2.3v1.2c.5-.9 1.3-1.4 2.3-1.4 1 0 1.8.5 2.2 1.4.6-.9 1.5-1.4 2.6-1.4 1.8 0 3 1.2 3 3.2v4.9h-2.4v-4.4c0-1-.5-1.6-1.4-1.6s-1.5.6-1.5 1.7v4.3h-2.4v-4.4c0-1-.5-1.6-1.4-1.6s-1.5.6-1.5 1.7v4.3H5.4z" fill="#141414"/></g></svg>',
        oc: '<svg class="sd-sp-dlogo" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#181920"/><circle cx="12" cy="12" r="9.4" fill="none" stroke="#fc430a" stroke-width="2.5"/><circle cx="12" cy="12" r="5.9" fill="#fc430a"/><path d="M6.8 6.8L17.2 17.2M17.2 6.8L6.8 17.2" stroke="#181920" stroke-width="2.5"/></svg>',
    };
    function fmtCardRel(ts) {
        if (!ts || ts <= 0) return { txt: "", tip: "" };
        try {
            const d = new Date(ts * 1000);
            if (isNaN(d.getTime())) return { txt: "", tip: "" };
            const full = d.toLocaleDateString(TR ? "tr-TR" : "en-US", { year: "numeric", month: "short", day: "numeric" });
            const yr = d.getFullYear();
            const curYr = new Date().getFullYear();
            if (yr && yr < curYr) return { txt: String(yr), tip: full };
            return { txt: full, tip: full };
        } catch (e) { return { txt: "", tip: "" }; }
    }
    const getCookie = (name) => {
        const m = new RegExp("(?:^|;\\s*)" + name + "=([^;]+)").exec(document.cookie || "");
        return m ? decodeURIComponent(m[1]) : "";
    };

    const data = {
        country: "US",
        language: TR ? "turkish" : "english",
        accountId: 0,
        owned: new Set(),
        ignored: new Set(),
        wishlist: new Set(),
        inCartApps: new Set(),
        inCartPkgs: new Set(),
        inCartBundles: new Set(),
        wishlistOnSale: [],
        topPicks: [],
        reasons: { first: [], ending: [], fresh: [], rated: [], topSeller: [], hot: [], deep90: [], regionalTop: [], updated: [] },
        reasonSets: {
            first: new Set(), ending: new Set(), fresh: new Set(), rated: new Set(),
            topSeller: new Set(), hot: new Set(), deep90: new Set(), regionalTop: new Set(), updated: new Set(),
        },
        bannerReason: new Map(),
        personalTags: [],
        taxonomy: { genre: [], theme: [], feature: [], yours: [] },
        genreIds: new Set([9, 19, 21, 122, 597, 599, 699, 701, 492, 1625, 1628, 1645, 1662, 1663, 1664, 1666, 1667, 1670, 1676, 1687, 1698, 1716, 1720, 1741, 1752, 1754, 1773, 1774, 3799, 3810, 3813, 3814, 3959, 4106, 4158, 4231, 4328, 4364, 4434, 4474, 4736, 5379, 5395, 5900, 6506, 7178, 9551, 10235, 10695, 11014, 21725, 1100687, 1100688, 1100689, 17305, 220585, 791774, 87918, 12472, 1695, 5613]),
        wishlistAllLoaded: false,
        wishlistAllPromise: null,
        tagLists: new Map(),
        tagNames: {},
        items: new Map(),
        events: [],
        bannerSrc: "",
        seasonLabel: "",
        saleEndTs: 0,
        excludedDescriptors: [],
        browse: { key: "", ids: [], start: 0, total: 0, loading: false, sort: 10 },
        hydrating: new Set(),
        top100Map: new Map(),
    };

    function getSavedHideVr() {
        try { return localStorage.getItem(LS_HIDE_VR) === "1"; } catch (e) { return false; }
    }
    function setSavedHideVr(on) {
        try { localStorage.setItem(LS_HIDE_VR, on ? "1" : "0"); } catch (e) {}
    }

    const LANG_QUICK = [
        { id: 21, label: "Türkçe" },
        { id: 0,  label: "English" },
    ];
    const LANG_MORE = [
        { id: 1,  label: "Deutsch" },
        { id: 2,  label: "Français" },
        { id: 5,  label: "Español" },
        { id: 3,  label: "Italiano" },
        { id: 8,  label: "Русский" },
        { id: 22, label: "Português (BR)" },
        { id: 12, label: "Polski" },
        { id: 10, label: "日本語" },
        { id: 4,  label: "한국어" },
        { id: 6,  label: "简体中文" },
        { id: 25, label: "العربية" },
        { id: 26, label: "Українська" },
    ];
    const LANG_BY_ID = new Map(LANG_QUICK.concat(LANG_MORE).map((l) => [l.id, l.label]));

    const state = {
        tab: "overview",
        shelf: "hot",
        sort: "featured",
        sortDir: "desc",
        query: "",
        fHideWish: false,
        fHideVr: getSavedHideVr(),
        fHideEa: false,
        fDeal: "",
        fMaxPrice: 0,
        fMinDisc: 0,
        fCatTab: "genre",
        fCat: null,
        fSub: null,
        fLang: -1,
        openPop: "",
        view: (function () { try { return localStorage.getItem(LS_VIEW) === "list" ? "list" : "grid"; } catch (e) { return "grid"; } })(),
        classic: (function () { try { return localStorage.getItem(LS_CLASSIC) === "1"; } catch (e) { return false; } })(),
        per: 24,
        shown: 24,
        loadingMore: false,
    };

    try {
        const n = Number(localStorage.getItem(LS_PER));
        if ([24, 48, 96].includes(n)) state.per = state.shown = n;
    } catch (e) {}

    const ICON_TILES = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
    const ICON_ROWS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
    const DISC_STOPS = [0, 25, 50, 75, 85, 90];
    let priceStops = [
        { cents: 500, label: "$5" },
        { cents: 1000, label: "$10" },
        { cents: 2000, label: "$20" },
        { cents: 3000, label: "$30" },
        { cents: 5000, label: "$50" },
        { cents: 0, label: T.fAny },
    ];
    let priceStopsLoaded = false;

    function cleanStopLabel(fmt) {
        return String(fmt || "").replace(/[.,]00(?=\D*$)/, "").trim();
    }

    function normalizeRawPriceStops(raw) {
        const arr = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.price_stops) ? raw.price_stops : []);
        const seen = new Set();
        const out = [];
        for (let i = 0; i < arr.length; i++) {
            const s = arr[i];
            if (!s) continue;
            const cents = Number(s.amount_in_cents != null ? s.amount_in_cents : s.cents);
            const label = cleanStopLabel(s.formatted_amount != null ? s.formatted_amount : s.label);
            if (!cents || cents <= 0 || !label || seen.has(cents)) continue;
            seen.add(cents);
            out.push({ cents: cents, label: label });
        }
        out.sort((a, b) => a.cents - b.cents);
        return out;
    }

    function pickStopSubset(list, want) {
        const n = list.length;
        if (n <= want) return list.slice();
        const rawIdxs = [0, 1, Math.round((n - 1) * 0.28), Math.round((n - 1) * 0.46), Math.round((n - 1) * 0.82)];
        const picked = [];
        const used = new Set();
        for (let i = 0; i < rawIdxs.length; i++) {
            let idx = Math.max(0, Math.min(n - 1, rawIdxs[i]));
            while (used.has(idx) && idx < n - 1) idx++;
            if (!used.has(idx)) { used.add(idx); picked.push(list[idx]); }
        }
        return picked;
    }

    function priceLabelFor(cents) {
        const hit = priceStops.find((s) => s.cents === cents);
        return hit ? hit.label : ("$" + (cents / 100));
    }

    function priceIdxOf(cents) {
        if (!cents) return priceStops.length - 1;
        const idx = priceStops.findIndex((s) => s.cents === cents);
        return idx >= 0 ? idx : priceStops.length - 1;
    }

    function discIdxOf(pct) {
        const idx = DISC_STOPS.indexOf(Number(pct || 0));
        return idx >= 0 ? idx : 0;
    }

    function stopLeftExpr(i, maxIdx) {
        if (i <= 0) return "7.5px";
        if (i >= maxIdx) return "calc(100% - 7.5px)";
        return "calc(7.5px + (100% - 15px) * " + (i / maxIdx).toFixed(4) + ")";
    }

    function tickLeftExpr(i, maxIdx) {
        if (i <= 0) return "0";
        if (i >= maxIdx) return "100%";
        return "calc(7.5px + (100% - 15px) * " + (i / maxIdx).toFixed(4) + ")";
    }

    function sliderDisplayInfo(kind) {
        if (kind === "price") {
            const idx = priceIdxOf(state.fMaxPrice);
            const maxI = priceStops.length - 1;
            const isOn = idx < maxI;
            const lbl = isOn ? ("≤ " + priceStops[idx].label) : T.fAny;
            return { idx: idx, maxI: maxI, isOn: isOn, lbl: lbl };
        }
        const idx = discIdxOf(state.fMinDisc);
        const maxI = DISC_STOPS.length - 1;
        const isOn = idx > 0;
        const lbl = isOn ? (TR ? ("%" + DISC_STOPS[idx] + "+") : ("≥ " + DISC_STOPS[idx] + "%")) : T.fAny;
        return { idx: idx, maxI: maxI, isOn: isOn, lbl: lbl };
    }

    function renderSliderHtml(kind) {
        const info = sliderDisplayInfo(kind);
        const stops = kind === "price" ? priceStops : DISC_STOPS;
        const pct = info.maxI > 0 ? Math.round((info.idx / info.maxI) * 100) : 0;
        let dots = "", ticks = "";
        for (let i = 0; i <= info.maxI; i++) {
            const filled = kind === "price" ? (i <= info.idx) : (i <= info.idx && info.idx > 0);
            dots += '<span class="sd-sp-sl-dot' + (filled ? " is-fill" : "") + '" style="left:' + stopLeftExpr(i, info.maxI) + '"></span>';
            const cls = "sd-sp-sl-tick" + (i === 0 ? " is-first" : "") + (i === info.maxI ? " is-last" : "") + (i === info.idx ? " is-cur" : "");
            const tickLbl = kind === "price" ? stops[i].label : (stops[i] + "%");
            ticks += '<button type="button" class="' + cls + '" data-sltick="' + kind + '" data-idx="' + i + '" style="left:' + tickLeftExpr(i, info.maxI) + '">' + esc(tickLbl) + "</button>";
        }
        return (
            '<div class="sd-sp-sl-box" data-slbox="' + kind + '">' +
              '<div class="sd-sp-sl-head">' +
                '<div class="sd-sp-pop-sec">' + esc(kind === "price" ? T.fSecPrice : T.fSecDisc) + "</div>" +
                '<span class="sd-sp-sl-val' + (info.isOn ? " is-on" : "") + '">' + esc(info.lbl) + "</span>" +
              "</div>" +
              '<div class="sd-sp-sl-trackwrap">' +
                '<div class="sd-sp-sl-rail" style="--sl-pct:' + pct + '%"></div>' +
                '<div class="sd-sp-sl-dots">' + dots + "</div>" +
                '<input type="range" class="sd-sp-range" data-sl="' + kind + '" min="0" max="' + info.maxI + '" step="1" value="' + info.idx + '" />' +
              "</div>" +
              '<div class="sd-sp-sl-ticks">' + ticks + "</div>" +
            "</div>"
        );
    }

    function updateSliderInPlace(kind) {
        if (!rootEl) return;
        const box = rootEl.querySelector('[data-slbox="' + kind + '"]');
        if (!box) return;
        const info = sliderDisplayInfo(kind);
        const pct = info.maxI > 0 ? Math.round((info.idx / info.maxI) * 100) : 0;
        const rail = box.querySelector(".sd-sp-sl-rail");
        if (rail) rail.style.setProperty("--sl-pct", pct + "%");
        const valEl = box.querySelector(".sd-sp-sl-val");
        if (valEl) { valEl.textContent = info.lbl; valEl.classList.toggle("is-on", info.isOn); }
        const inp = box.querySelector(".sd-sp-range");
        if (inp && Number(inp.value) !== info.idx) inp.value = String(info.idx);
        box.querySelectorAll(".sd-sp-sl-dot").forEach((d, i) => {
            d.classList.toggle("is-fill", kind === "price" ? (i <= info.idx) : (i <= info.idx && info.idx > 0));
        });
        box.querySelectorAll(".sd-sp-sl-tick").forEach((t, i) => t.classList.toggle("is-cur", i === info.idx));
    }

    function applyRegionalPriceStops(raw, saveCache) {
        const norm = normalizeRawPriceStops(raw);
        if (!norm.length) return false;
        const chosen = pickStopSubset(norm, 5);
        if (!chosen.length) return false;
        priceStops = chosen.concat([{ cents: 0, label: T.fAny }]);
        priceStopsLoaded = true;
        if (saveCache && data.country) {
            try {
                sessionStorage.setItem(PSTOPS_SS_PREFIX + data.country.toUpperCase(), JSON.stringify({ at: Date.now(), stops: norm }));
            } catch (e) {}
        }
        if (rootEl) {
            const box = rootEl.querySelector("#sd-sp-sl-price-host");
            if (box) box.innerHTML = renderSliderHtml("price");
            syncControlUI();
        }
        return true;
    }

    function trySessionPriceStops() {
        if (priceStopsLoaded) return true;
        const cc = (data.country || "US").toUpperCase();
        try {
            const raw = JSON.parse(sessionStorage.getItem(PSTOPS_SS_PREFIX + cc) || "null");
            if (raw && Array.isArray(raw.stops) && raw.stops.length && (Date.now() - (raw.at || 0)) < PSTOPS_TTL) {
                return applyRegionalPriceStops(raw.stops, false);
            }
        } catch (e) {}
        return false;
    }

    async function loadRegionalPriceStops() {
        if (trySessionPriceStops()) return;
        const cc = (data.country || "US").toUpperCase();
        try {
            const inp = JSON.stringify({ country_code: cc });
            const r = await fetchT("https://api.steampowered.com/IStoreBrowseService/GetPriceStops/v1?input_json=" + encodeURIComponent(inp));
            if (!r.ok) return;
            const j = await r.json();
            const stops = j && j.response && j.response.price_stops;
            if (Array.isArray(stops) && stops.length) applyRegionalPriceStops(stops, true);
        } catch (e) {}
    }

    function assetUrl(assets) {
        if (!assets || !assets.asset_url_format) return "";
        const file = assets.main_capsule || assets.header || assets.main_capsule_2x || assets.header_2x || assets.small_capsule;
        if (!file) return "";
        return ASSET_BASE + assets.asset_url_format.replace("${FILENAME}", file);
    }

    function trailerUrl(trailers) {
        if (!trailers) return "";
        const list = (Array.isArray(trailers.highlights) && trailers.highlights.length ? trailers.highlights : null)
            || (Array.isArray(trailers.other_trailers) ? trailers.other_trailers : []);
        for (let i = 0; i < list.length; i++) {
            const mt = list[i] && list[i].microtrailer;
            if (!Array.isArray(mt) || !mt.length) continue;
            const pick = mt.find((m) => m && /mp4/i.test(m.type || m.filename || "")) || mt.find((m) => m && m.filename);
            if (pick && pick.filename) {
                return /^https?:\/\//i.test(pick.filename) ? pick.filename : (TRAILER_BASE + pick.filename.replace(/^\/+/, ""));
            }
        }
        return "";
    }

    function screenshotUrls(ss) {
        if (!ss) return [];
        const all = (Array.isArray(ss.all_ages_screenshots) ? ss.all_ages_screenshots : [])
            .concat(Array.isArray(ss.mature_content_screenshots) ? ss.mature_content_screenshots : []);
        const out = [];
        for (let i = 0; i < all.length && out.length < 6; i++) {
            const fn = all[i] && all[i].filename;
            if (!fn) continue;
            const thumb = fn.replace(/\.jpg(\?|$)/i, ".600x338.jpg$1");
            out.push(/^https?:\/\//i.test(thumb) ? thumb : (ASSET_BASE + thumb.replace(/^\/+/, "")));
        }
        return out;
    }

    function normalizeApiItem(raw) {
        if (!raw) return null;
        const id = Number(raw.appid || raw.id);
        if (!id || !raw.name) return null;
        const opt = raw.best_purchase_option || {};
        const pct = Number(opt.discount_pct || 0);
        const finalCents = Number(opt.final_price_in_cents || 0);
        const origCents = Number(opt.original_price_in_cents || finalCents || 0);
        const disc0 = Array.isArray(opt.active_discounts) && opt.active_discounts[0] ? opt.active_discounts[0] : null;
        const endTs = disc0 ? Number(disc0.discount_end_date || 0) : 0;
        const rev = raw.reviews ? (raw.reviews.summary_filtered || raw.reviews.summary_unfiltered || null) : null;
        const tagIds = Array.isArray(raw.tagids) ? raw.tagids : (Array.isArray(raw.tags) ? raw.tags.map((t) => t.tagid) : []);
        const prev = data.items.get(id);
        const plat = raw.platforms || null;
        const cats = raw.categories || null;
        const catIds = [];
        if (cats) {
            ["supported_player_categoryids", "feature_categoryids", "controller_categoryids"].forEach((k) => {
                if (Array.isArray(cats[k])) cats[k].forEach((c) => { const n = Number(c); if (n && catIds.indexOf(n) < 0) catIds.push(n); });
            });
        }
        const isVrOnly = plat && plat.vr_support
            ? Boolean(plat.vr_support.vrhmd_only)
            : (catIds.indexOf(54) >= 0 || Boolean(prev && prev.isVrOnly));
        const hasEaField = raw.is_early_access !== undefined || Boolean(raw.release);
        const isEarlyAccess = hasEaField
            ? Boolean(raw.is_early_access || (raw.release && raw.release.is_early_access))
            : Boolean(prev && prev.isEarlyAccess);
        let langIds = prev && prev.langIds ? prev.langIds : null;
        if (Array.isArray(raw.supported_languages) && raw.supported_languages.length) {
            langIds = [];
            for (let i = 0; i < raw.supported_languages.length; i++) {
                const l = raw.supported_languages[i];
                if (l && l.elanguage != null && (l.supported || l.subtitles || l.full_audio)) langIds.push(Number(l.elanguage));
            }
        }
        const tUrl = trailerUrl(raw.trailers);
        const hasTr = raw.trailers != null;
        const ssUrls = screenshotUrls(raw.screenshots);
        const hasSs = raw.screenshots != null;
        const item = {
            id: id,
            name: raw.name,
            url: raw.store_url_path ? ("https://store.steampowered.com/" + raw.store_url_path.replace(/^\/+/, "")) : ("https://store.steampowered.com/app/" + id + "/"),
            img: assetUrl(raw.assets) || (prev && prev.img) || ("https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/" + id + "/header.jpg"),
            pct: pct,
            finalCents: finalCents,
            origCents: origCents,
            packageid: Number(opt.packageid || (prev && prev.packageid) || 0),
            bundleid: Number(opt.bundleid || (prev && prev.bundleid) || 0),
            isFree: !!raw.is_free || !!(prev && prev.isFree),
            isComingSoon: !!(raw.release && raw.release.is_coming_soon) || !!(prev && prev.isComingSoon),
            isEarlyAccess: isEarlyAccess,
            isVrOnly: isVrOnly,
            catIds: catIds.length ? catIds : ((prev && prev.catIds) || []),
            langIds: langIds,
            langsChecked: Boolean(Array.isArray(raw.supported_languages) || (prev && prev.langsChecked)),
            finalStr: opt.formatted_final_price || (prev && prev.finalStr) || "",
            origStr: opt.formatted_original_price || (prev && prev.origStr) || "",
            endTs: endTs || (prev && prev.endTs) || 0,
            tagIds: tagIds.length ? tagIds : ((prev && prev.tagIds) || []),
            revPct: rev && rev.review_count >= 5 ? Number(rev.percent_positive || 0) : ((prev && prev.revPct) || 0),
            revCount: rev ? Number(rev.review_count || 0) : ((prev && prev.revCount) || 0),
            revLabel: (rev && rev.review_score_label) || (prev && prev.revLabel) || "",
            releaseTs: (raw.release && raw.release.steam_release_date) || (prev && prev.releaseTs) || 0,
            hasReviews: !!rev || !!(prev && prev.hasReviews),
            reviewsChecked: Boolean(raw.reviews != null || (prev && prev.reviewsChecked)),
            mac: plat ? !!plat.mac : !!(prev && prev.mac),
            deckVerified: plat ? Number(plat.steam_deck_compat_category || 0) === 3 : !!(prev && prev.deckVerified),
            vr: plat ? !!(plat.vr_support && (plat.vr_support.vrhmd || plat.vr_support.vrhmd_only)) : !!(prev && prev.vr),
            isSoftware: raw.type != null ? Number(raw.type) === 6 : !!(prev && prev.isSoftware),
            trailer: tUrl || (prev && prev.trailer) || "",
            trailerChecked: hasTr || !!(prev && prev.trailerChecked),
            screenshots: ssUrls.length ? ssUrls : ((prev && prev.screenshots) || []),
            ssChecked: hasSs || !!(prev && prev.ssChecked),
        };
        data.items.set(id, item);
        return item;
    }

    function parseSSR() {
        const ssr = window.SSR;
        if (!ssr || !ssr.renderContext || !ssr.renderContext.queryData) return false;
        let qd = null;
        try { qd = JSON.parse(ssr.renderContext.queryData); } catch (e) { return false; }
        const queries = Array.isArray(qd.queries) ? qd.queries : [];

        try {
            if (Array.isArray(ssr.loaderData) && ssr.loaderData[0]) {
                const l0 = JSON.parse(ssr.loaderData[0]);
                if (l0.storeBrowseContext) {
                    if (l0.storeBrowseContext.country) data.country = l0.storeBrowseContext.country;
                    if (l0.storeBrowseContext.language) data.language = l0.storeBrowseContext.language;
                }
            }
        } catch (e) {}

        const crossEvents = new Map();
        let rawTabSections = null;
        try {
            if (Array.isArray(ssr.loaderData) && ssr.loaderData[1]) {
                const l1 = JSON.parse(ssr.loaderData[1]);
                const ev = l1 && l1.body && l1.body.strEventModelJSON ? JSON.parse(l1.body.strEventModelJSON) : null;
                const secs = (ev && ev.jsondata && ev.jsondata.sale_sections) || [];
                secs.forEach((s) => {
                    if (s.section_type === "tabs" && Array.isArray(s.tabs)) rawTabSections = s.tabs;
                    if (s.default_label === "#Sale_Specials_Label_TopPicksForYou" && Array.isArray(s.capsules)) {
                        s.capsules.forEach((c) => { if (c && c.id && data.topPicks.indexOf(c.id) < 0) data.topPicks.push(Number(c.id)); });
                    }
                    if (s.section_type === "crosspromotesalepage" && Array.isArray(s.sale_page_cross_promo_sales)) {
                        s.sale_page_cross_promo_sales.forEach((cp) => {
                            if (!cp || !cp.event_gid || crossEvents.has(cp.event_gid)) return;
                            crossEvents.set(cp.event_gid, {
                                gid: cp.event_gid,
                                clan: Number(cp.clan_account_id || 0),
                                total: Number(cp.total_items || 0),
                                appids: (cp.capsules || []).map((c) => Number(c.id)).filter(Boolean),
                            });
                        });
                    }
                });
            }
        } catch (e) {}

        const rawItems = new Map();
        const partnerEvents = new Map();

        queries.forEach((q) => {
            const k = q && q.queryKey;
            const d = q && q.state && q.state.data;
            if (!Array.isArray(k) || d == null) return;
            const head = k[0];
            if (head === "AccountOwnedApps" && d.v) {
                d.v.forEach((id) => data.owned.add(Number(id)));
            } else if (head === "AccountWishlistApps" && d.v) {
                d.v.forEach((id) => data.wishlist.add(Number(id)));
            } else if (head === "AccountWishlistAppsOnSale" && Array.isArray(d)) {
                data.wishlistOnSale = d.map(Number).filter(Boolean);
            } else if (head === "StorePreferencesQueryKey" && d.content_descriptor_preferences) {
                const list = d.content_descriptor_preferences.content_descriptors_to_exclude || [];
                data.excludedDescriptors = list.map((x) => Number(x.content_descriptorid)).filter(Boolean);
            } else if (head === "LocalizedTagNames" && typeof d === "object") {
                data.tagNames = d;
            } else if (head === "RecommendedTag" && Array.isArray(d)) {
                data.personalTags = d.slice(0, 10).map((t) => ({ tagid: Number(t.tagid), name: String(t.name || "") })).filter((t) => t.name);
            } else if (head === "SaleTech" && k[1] === "PersonalizedCarousels" && Array.isArray(d)) {
                d.forEach((sec) => {
                    if (!sec || !sec.strTagName || !Array.isArray(sec.rgCapsules)) return;
                    data.tagLists.set(sec.strTagName, sec.rgCapsules.map((c) => Number(c.id)).filter(Boolean));
                });
            } else if (head === "RecommendedDiscounts") {
                const mapReason = { 2: "first", 4: "ending", 5: "fresh", 6: "rated", 7: "topSeller", 8: "hot", 9: "deep90", 10: "regionalTop" };
                (d.rgReasonLists || []).forEach((rl) => {
                    const slot = mapReason[rl.eReason];
                    if (!slot || !Array.isArray(rl.rgAppIDs)) return;
                    const ids = rl.rgAppIDs.map(Number).filter(Boolean);
                    data.reasons[slot] = ids;
                    if (data.reasonSets[slot]) ids.forEach((id) => data.reasonSets[slot].add(id));
                });
                const picks = [];
                (d.rgFull || []).concat(d.rgMini || [], d.rgExtra || []).forEach((x) => {
                    const id = Number(x && (x.appid || x.id || x));
                    if (!id) return;
                    if (picks.indexOf(id) < 0) picks.push(id);
                    if (x && typeof x === "object") {
                        const bSlot = mapReason[x.eBanner];
                        if (bSlot && !data.bannerReason.has(id)) data.bannerReason.set(id, bSlot);
                        if (Array.isArray(x.rgReasons)) {
                            x.rgReasons.forEach((rc) => {
                                const rs = mapReason[rc];
                                if (rs && data.reasonSets[rs]) data.reasonSets[rs].add(id);
                            });
                        }
                    }
                });
                if (Array.isArray(d.rgUpdateRoundApps)) {
                    d.rgUpdateRoundApps.forEach((u) => {
                        const id = Number(u && u.appid);
                        if (id) {
                            data.reasons.updated.push(id);
                            data.reasonSets.updated.add(id);
                        }
                    });
                }
                if (!data.topPicks.length) data.topPicks = picks;
            } else if (head === "shopping_cart" && Array.isArray(d.line_items)) {
                d.line_items.forEach((li) => {
                    if (li && li.packageid) data.inCartPkgs.add(Number(li.packageid));
                    if (li && li.bundleid) data.inCartBundles.add(Number(li.bundleid));
                    if (li && li.appid) data.inCartApps.add(Number(li.appid));
                });
            } else if (head === "StoreBrowsePriceStops" && typeof k[1] === "string" && k[1].length === 2) {
                data.country = k[1].toUpperCase();
                applyRegionalPriceStops(d, true);
            } else if (head === "PartnerEventSummary" && d.clan_event_gid) {
                partnerEvents.set(String(d.clan_event_gid), d);
            } else if (head === "StoreItem" && typeof k[1] === "string" && k[1].indexOf("app_") === 0) {
                const id = Number(k[1].slice(4));
                if (!id) return;
                let entry = rawItems.get(id);
                if (!entry) { entry = { id: id }; rawItems.set(id, entry); }
                const sub = k[2];
                if (sub === "default_info") entry.info = d;
                else if (sub === "include_assets") entry.assets = d;
                else if (sub === "top_tags") entry.tags = d;
                else if (sub === "include_release") entry.release = d;
                else if (sub === "include_reviews") entry.reviews = d;
                else if (sub === "include_platforms") entry.platforms = d;
                else if (sub === "include_trailers") entry.trailers = d;
                else if (sub === "apply_user_filters" && d.on_wishlist) data.wishlist.add(id);
            }
        });

        if (Array.isArray(rawTabSections)) {
            const nodeLabel = (n) => {
                if (n.nTagID) return data.tagNames[String(n.nTagID)] || "";
                if (n.strFeature) return T.featLabels[n.strFeature] || n.strFeature;
                if (n.strAppType) return T.featLabels[n.strAppType] || n.strAppType;
                return "";
            };
            const mapNode = (n) => {
                if (!n || n.eContentDescriptor) return null;
                const lbl = nodeLabel(n);
                if (!lbl) return null;
                const key = n.nTagID ? ("t:" + n.nTagID) : (n.strFeature ? ("f:" + n.strFeature) : ("a:" + n.strAppType));
                const kids = Array.isArray(n.rgChildren) ? n.rgChildren.map(mapNode).filter(Boolean) : [];
                return { key: key, label: lbl, tagid: Number(n.nTagID || 0), feat: n.strFeature || "", appType: n.strAppType || "", children: kids };
            };
            rawTabSections.forEach((tb) => {
                const nodes = (tb && tb.tab_tag_filter && Array.isArray(tb.tab_tag_filter.rgNodes)) ? tb.tab_tag_filter.rgNodes.map(mapNode).filter(Boolean) : [];
                if (!nodes.length) return;
                if (tb.unique_id === 100) {
                    data.taxonomy.genre = nodes;
                    nodes.forEach((g) => {
                        if (g.tagid) data.genreIds.add(g.tagid);
                        (g.children || []).forEach((c) => { if (c.tagid) data.genreIds.add(c.tagid); });
                    });
                }
                else if (tb.unique_id === 101) data.taxonomy.theme = nodes;
                else if (tb.unique_id === 102) data.taxonomy.feature = nodes;
                else if (tb.unique_id === 1000000000) data.taxonomy.yours = nodes;
            });
        }
        if (!data.taxonomy.yours.length && data.personalTags.length) {
            data.taxonomy.yours = data.personalTags.map((t) => ({ key: "t:" + t.tagid, label: t.name, tagid: t.tagid, feat: "", appType: "", children: [] }));
        }
        const extraFeats = [
            { key: "c:22", label: T.fAch,      catId: 22, tagid: 0,    feat: "", appType: "", children: [] },
            { key: "c:23", label: T.fCloud,    catId: 23, tagid: 0,    feat: "", appType: "", children: [] },
            { key: "c:2",  label: T.fSP,       catId: 2,  tagid: 4182, feat: "", appType: "", children: [] },
            { key: "c:1",  label: T.fMP,       catId: 1,  tagid: 3859, feat: "", appType: "", children: [] },
            { key: "c:9",  label: T.fCoop,     catId: 9,  tagid: 1685, feat: "", appType: "", children: [] },
            { key: "c:30", label: T.fWorkshop, catId: 30, tagid: 0,    feat: "", appType: "", children: [] },
            { key: "c:29", label: T.fCards,    catId: 29, tagid: 0,    feat: "", appType: "", children: [] },
        ];
        const existFeatKeys = new Set(data.taxonomy.feature.map((n) => n.key));
        extraFeats.forEach((ef) => { if (!existFeatKeys.has(ef.key)) data.taxonomy.feature.push(ef); });

        const endCounts = new Map();
        rawItems.forEach((e) => {
            if (!e.info) return;
            const merged = Object.assign({}, e.info, {
                assets: e.assets || null,
                tags: Array.isArray(e.tags) ? e.tags : [],
                release: e.release || null,
                reviews: e.reviews || null,
                platforms: e.platforms || null,
                trailers: e.trailers || null,
            });
            const it = normalizeApiItem(merged);
            if (it && it.endTs > Date.now() / 1000) {
                const bucket = Math.round(it.endTs / 3600) * 3600;
                endCounts.set(bucket, (endCounts.get(bucket) || 0) + 1);
            }
        });

        let bestEnd = 0, bestEndCount = 0;
        endCounts.forEach((cnt, ts) => { if (cnt > bestEndCount) { bestEndCount = cnt; bestEnd = ts; } });
        if (bestEndCount >= 6) data.saleEndTs = bestEnd;

        crossEvents.forEach((cp, gid) => {
            const pe = partnerEvents.get(gid);
            if (!pe && !cp.total) return;
            const title = (pe && pe.event_name) || "";
            if (!title) return;
            const bgImg = pe && pe.capsule_image && pe.capsule_image.image && pe.clan_accountid
                ? (CLAN_IMG_BASE + pe.clan_accountid + "/" + pe.capsule_image.image) : "";
            const url = pe && pe.store_path
                ? ("https://store.steampowered.com/" + pe.store_path.replace(/^\/+/, ""))
                : ("https://store.steampowered.com/news/group/" + cp.clan + "/view/" + gid);
            data.events.push({
                gid: gid,
                clan: cp.clan,
                title: title,
                summary: (pe && pe.summary) || "",
                url: url,
                bg: bgImg,
                total: cp.total || cp.appids.length,
                appids: cp.appids,
            });
        });

        const bannerImg = Array.from(document.querySelectorAll("img")).find((im) =>
            /specials_header|sale_header|promo\//i.test(im.src || "") && (im.naturalWidth > 500 || im.getBoundingClientRect().width > 500)
        );
        if (bannerImg && bannerImg.src) {
            data.bannerSrc = bannerImg.src;
            const sm = /\/promo\/(winter|summer|autumn|spring)(\d{4})/i.exec(bannerImg.src);
            if (sm) {
                const key = sm[1].toLowerCase();
                data.seasonLabel = (T.seasons[key] || ("Steam " + sm[1] + " Sale")) + " " + sm[2];
            }
        }
        try {
            const gds = window.GDynamicStore;
            if (gds && gds.s_rgIgnoredApps) {
                Object.keys(gds.s_rgIgnoredApps).forEach((k) => { const n = Number(k); if (n) data.ignored.add(n); });
            }
        } catch (e) {}
        return data.items.size > 0;
    }

    async function hydrateIds(ids, needReviews, needLangs) {
        const todo = [];
        for (let i = 0; i < ids.length; i++) {
            const id = Number(ids[i]);
            if (!id || data.hydrating.has(id)) continue;
            const cur = data.items.get(id);
            if (cur && (!needReviews || cur.reviewsChecked || cur.hasReviews) && (!needLangs || cur.langsChecked)) continue;
            todo.push(id);
            if (todo.length >= 75) break;
        }
        if (!todo.length) return 0;
        todo.forEach((id) => data.hydrating.add(id));
        try {
            const inp = JSON.stringify({
                ids: todo.map((id) => ({ appid: id })),
                context: { language: data.language, country_code: data.country },
                data_request: { include_assets: true, include_reviews: true, include_release: true, include_platforms: true, include_supported_languages: true, include_trailers: true, include_tag_count: 12 },
            });
            const r = await fetchT("https://api.steampowered.com/IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(inp));
            if (!r.ok) return 0;
            const j = await r.json();
            const list = (j && j.response && j.response.store_items) || [];
            let added = 0;
            list.forEach((raw) => {
                if (raw && raw.reviews == null) raw.reviews = {};
                if (normalizeApiItem(raw)) added++;
            });
            return added;
        } catch (e) {
            return 0;
        } finally {
            todo.forEach((id) => data.hydrating.delete(id));
        }
    }

    const reviewFetchTried = new Set();
    function ensureVisibleReviews(items) {
        if (!items || !items.length) return;
        const need = [];
        for (let i = 0; i < items.length && need.length < 75; i++) {
            const it = items[i];
            if (!it || it.reviewsChecked || it.hasReviews || reviewFetchTried.has(it.id)) continue;
            need.push(it.id);
        }
        if (!need.length) return;
        need.forEach((id) => reviewFetchTried.add(id));
        hydrateIds(need, true).then((n) => { if (n > 0) renderBody(); });
    }

    function hydrateAllWishlist() {
        if (data.wishlistAllLoaded) return Promise.resolve();
        if (data.wishlistAllPromise) return data.wishlistAllPromise;
        const missing = data.wishlistOnSale.filter((id) => {
            const cur = data.items.get(Number(id));
            return !cur || (!cur.reviewsChecked && !cur.hasReviews);
        });
        if (!missing.length) {
            data.wishlistAllLoaded = true;
            return Promise.resolve();
        }
        const chunks = [];
        for (let i = 0; i < missing.length; i += 75) chunks.push(missing.slice(i, i + 75));
        data.wishlistAllPromise = (async () => {
            let idx = 0;
            const worker = async () => {
                while (idx < chunks.length) {
                    const batch = chunks[idx++];
                    await hydrateIds(batch, true);
                }
            };
            await Promise.all([worker(), worker(), worker(), worker()]);
            data.wishlistAllLoaded = true;
            data.wishlistAllPromise = null;
        })();
        return data.wishlistAllPromise;
    }

    function catQueryParts() {
        const tagIds = [], catIds = [];
        let needDeck = false;
        const addNode = (n) => {
            if (!n) return;
            if (n.catId) { catIds.push(n.catId); return; }
            if (n.feat === "steam deck verified") { needDeck = true; return; }
            if (n.tagid) { tagIds.push(n.tagid); return; }
            if (n.feat === "vr") tagIds.push(21978);
            else if (n.feat === "xbox controller" || n.feat === "full controller" || n.feat === "ps4 controller" || n.feat === "ps5 controller") catIds.push(28);
            else if (n.feat === "remote play together") catIds.push(44);
        };
        addNode(state.fCat);
        addNode(state.fSub);
        return { tagIds, catIds, needDeck };
    }

    async function fetchBrowsePage(reset) {
        const sortMap = { featured: 10, rating: 20, price: 10, discount: 10, ending: 10 };
        const apiSort = sortMap[state.sort] || 10;
        const isSoft = (state.fCat && state.fCat.appType === "software") || (state.fSub && state.fSub.appType === "software");
        const filters = {
            released_only: true,
            type_filters: isSoft ? { include_software: true } : { include_games: true },
            price_filters: { only_discounts: true, exclude_free_items: true },
        };
        if (data.excludedDescriptors.length) filters.content_descriptors_excluded = data.excludedDescriptors;
        if (state.fMinDisc) filters.price_filters.min_discount_percent = state.fMinDisc;
        if (state.fMaxPrice) filters.price_filters.max_price_in_cents = state.fMaxPrice;
        const cq = catQueryParts();
        if (state.fDeal === "ea") cq.tagIds.push(493);
        if (cq.tagIds.length) filters.tagids_must_match = cq.tagIds.map((id) => ({ tagids: [id] }));
        if (cq.catIds.length) filters.categoryids_must_match = cq.catIds.map((id) => ({ categoryids: [id] }));
        if (cq.needDeck) filters.compatibility_filter = { device: 1, categories: [3] };
        const key = JSON.stringify({ apiSort, filters, q: state.query, hw: state.fHideWish, hv: state.fHideVr, hea: state.fHideEa, lang: state.fLang });
        if (reset || data.browse.key !== key) {
            data.browse = { key: key, ids: [], start: 0, total: 0, loading: false, sort: apiSort };
        }
        if (data.browse.loading) return;
        data.browse.loading = true;
        renderBody();
        try {
            const batchSz = (state.fLang >= 0 || state.fHideWish || state.fHideEa || state.fDeal === "ea") ? 80 : 48;
            const pullOnce = async () => {
                const qObj = { start: data.browse.start, count: batchSz, sort: apiSort, filters: filters };
                if (state.query) qObj.search_term = state.query;
                const req = JSON.stringify({
                    query: qObj,
                    context: { language: data.language, country_code: data.country },
                    data_request: { include_assets: true, include_reviews: true, include_release: true, include_platforms: true, include_supported_languages: true, include_trailers: true, include_tag_count: 12 },
                });
                const r = await fetchT("https://api.steampowered.com/IStoreQueryService/Query/v1?input_json=" + encodeURIComponent(req));
                if (!r.ok) return 0;
                const j = await r.json();
                const list = (j && j.response && j.response.store_items) || [];
                data.browse.total = Number((j && j.response && j.response.metadata && j.response.metadata.total_matching_records) || 0);
                data.browse.start += list.length;
                list.forEach((raw) => {
                    const it = normalizeApiItem(raw);
                    if (it && it.pct > 0 && data.browse.ids.indexOf(it.id) < 0) data.browse.ids.push(it.id);
                });
                return list.length;
            };
            const got = await pullOnce();
            let pulls = 0;
            while (got > 0 && pulls < 4 && data.browse.start < data.browse.total) {
                const vis = applyFiltersAndSort(itemsFromIds(data.browse.ids)).length;
                if (vis >= state.shown || data.browse.ids.length >= 300) break;
                const more = await pullOnce();
                if (more <= 0) break;
                pulls++;
            }
        } catch (e) {} finally {
            data.browse.loading = false;
            renderBody();
        }
    }

    async function toggleWishlist(appid, btn) {
        const sid = getCookie("sessionid");
        if (!sid) { window.location.href = "https://store.steampowered.com/app/" + appid + "/"; return; }
        const wasOn = data.wishlist.has(appid);
        if (wasOn) data.wishlist.delete(appid); else data.wishlist.add(appid);
        if (btn) {
            btn.classList.toggle("is-on", !wasOn);
            btn.textContent = !wasOn ? "★" : "☆";
            btn.title = !wasOn ? T.wishRem : T.wishAdd;
        }
        updateHeaderStats();
        try {
            const url = wasOn ? "/api/removefromwishlist" : "/api/addtowishlist";
            const body = new URLSearchParams({ sessionid: sid, appid: String(appid) });
            const r = await fetchT(url, { method: "POST", body: body, credentials: "same-origin" });
            if (!r.ok) throw new Error("http " + r.status);
        } catch (e) {
            if (wasOn) data.wishlist.add(appid); else data.wishlist.delete(appid);
            renderBody();
            updateHeaderStats();
        }
    }

    let toastEl = null, toastTimer = 0;
    function showIgnoreToast(appid, name) {
        if (!toastEl) return;
        clearTimeout(toastTimer);
        toastEl.innerHTML = '<span>' + esc(T.ignoredToast(name)) + '</span><button type="button" class="sd-sp-toast-undo" data-undo-ign="' + appid + '">' + esc(T.undo) + "</button>";
        toastEl.classList.add("is-open");
        toastTimer = setTimeout(() => { if (toastEl) toastEl.classList.remove("is-open"); }, 6000);
    }

    async function setIgnoredApp(appid, remove) {
        const sid = getCookie("sessionid");
        const it = data.items.get(appid);
        if (!sid) { if (it) window.location.href = it.url; return false; }
        const wasIgn = data.ignored.has(appid);
        if (remove) data.ignored.delete(appid);
        else data.ignored.add(appid);
        try {
            const gds = window.GDynamicStore;
            if (gds && gds.s_rgIgnoredApps) {
                if (remove) delete gds.s_rgIgnoredApps[appid];
                else gds.s_rgIgnoredApps[appid] = 0;
            }
        } catch (e) {}
        stopHoverPreview();
        renderBody();
        updateHeaderStats();
        if (!remove && it) showIgnoreToast(appid, it.name);
        else if (remove && toastEl) toastEl.classList.remove("is-open");
        try {
            const body = new URLSearchParams({ sessionid: sid, appid: String(appid), remove: remove ? "1" : "0" });
            const r = await fetchT("https://store.steampowered.com/recommended/ignorerecommendation/", {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
                body: body.toString(),
            });
            if (!r.ok) throw new Error("http " + r.status);
            try { if (window.GDynamicStore && typeof window.GDynamicStore.InvalidateCache === "function") window.GDynamicStore.InvalidateCache(); } catch (e) {}
            return true;
        } catch (e) {
            if (wasIgn) data.ignored.add(appid); else data.ignored.delete(appid);
            try {
                const gds = window.GDynamicStore;
                if (gds && gds.s_rgIgnoredApps) {
                    if (wasIgn) gds.s_rgIgnoredApps[appid] = 0;
                    else delete gds.s_rgIgnoredApps[appid];
                }
            } catch (e2) {}
            renderBody();
            updateHeaderStats();
            return false;
        }
    }

    function tagLabel(tid) { return data.tagNames[String(tid)] || ""; }

    function itemsFromIds(ids) {
        const out = [], seen = new Set();
        for (let i = 0; i < ids.length; i++) {
            const id = Number(ids[i]);
            if (!id || seen.has(id)) continue;
            seen.add(id);
            const it = data.items.get(id);
            if (!it || it.pct <= 0) continue;
            if (data.owned.has(id) || data.ignored.has(id)) continue;
            out.push(it);
        }
        return out;
    }

    function allDiscountedItems() {
        const out = [];
        data.items.forEach((it) => {
            if (!it || it.pct <= 0) return;
            if (data.owned.has(it.id) || data.ignored.has(it.id)) return;
            out.push(it);
        });
        return out;
    }

    function activeFilterCount() {
        let n = 0;
        if (state.fHideWish && state.tab !== "wishlist") n++;
        if (state.fHideVr) n++;
        if (state.fHideEa) n++;
        if (state.fDeal) n++;
        if (state.fMaxPrice) n++;
        if (state.fMinDisc) n++;
        if (state.fCat) n++;
        if (state.fLang >= 0) n++;
        return n;
    }

    function hasExplicitViewFilter() {
        return Boolean(
            (state.fHideWish && state.tab !== "wishlist") ||
            state.fHideEa ||
            state.fDeal ||
            state.fMaxPrice ||
            state.fMinDisc ||
            state.fCat ||
            state.fLang >= 0 ||
            state.query ||
            state.sort !== "featured"
        );
    }

    function matchesTaxNode(it, n) {
        if (!n) return true;
        if (n.catId) {
            if (it.catIds && it.catIds.indexOf(n.catId) >= 0) return true;
            if (n.tagid && it.tagIds.indexOf(n.tagid) >= 0) return true;
            return false;
        }
        if (n.tagid) return it.tagIds.indexOf(n.tagid) >= 0;
        if (n.appType === "software") return it.isSoftware;
        if (n.feat === "mac") return it.mac;
        if (n.feat === "steam deck verified") return it.deckVerified;
        if (n.feat === "vr") return it.vr || it.tagIds.indexOf(21978) >= 0;
        if (n.feat === "xbox controller" || n.feat === "full controller" || n.feat === "ps4 controller" || n.feat === "ps5 controller") return (it.catIds && it.catIds.indexOf(28) >= 0) || it.tagIds.indexOf(7481) >= 0;
        if (n.feat === "remote play together") return (it.catIds && it.catIds.indexOf(44) >= 0) || it.tagIds.indexOf(7368) >= 0;
        return true;
    }

    function applyFiltersAndSort(list) {
        let arr = list;
        if (state.query) {
            const q = state.query.toLowerCase();
            arr = arr.filter((it) => {
                if (it.name.toLowerCase().indexOf(q) >= 0) return true;
                return it.tagIds.some((tid) => tagLabel(tid).toLowerCase().indexOf(q) >= 0);
            });
        }
        if (state.fHideWish && state.tab !== "wishlist") arr = arr.filter((it) => !data.wishlist.has(it.id));
        if (state.fHideVr) arr = arr.filter((it) => !it.isVrOnly);
        if (state.fHideEa) arr = arr.filter((it) => !it.isEarlyAccess);
        if (state.fLang >= 0) arr = arr.filter((it) => it.langIds && it.langIds.indexOf(state.fLang) >= 0);
        if (state.fDeal === "topSeller") arr = arr.filter((it) => data.reasonSets.topSeller.has(it.id) || data.reasonSets.regionalTop.has(it.id));
        else if (state.fDeal === "hot") arr = arr.filter((it) => data.reasonSets.hot.has(it.id));
        else if (state.fDeal === "rated") arr = arr.filter((it) => data.reasonSets.rated.has(it.id));
        else if (state.fDeal === "fresh") arr = arr.filter((it) => data.reasonSets.fresh.has(it.id));
        else if (state.fDeal === "first") arr = arr.filter((it) => data.reasonSets.first.has(it.id));
        else if (state.fDeal === "ending") arr = arr.filter((it) => data.reasonSets.ending.has(it.id) || (it.endTs > 0 && it.endTs - Date.now() / 1000 < 172800));
        else if (state.fDeal === "updated") arr = arr.filter((it) => data.reasonSets.updated.has(it.id));
        else if (state.fDeal === "ea") arr = arr.filter((it) => it.isEarlyAccess);
        if (state.fMaxPrice) arr = arr.filter((it) => it.finalCents > 0 && it.finalCents <= state.fMaxPrice);
        if (state.fMinDisc) arr = arr.filter((it) => it.pct >= state.fMinDisc);
        if (state.fCat) arr = arr.filter((it) => matchesTaxNode(it, state.fCat));
        if (state.fSub) arr = arr.filter((it) => matchesTaxNode(it, state.fSub));

        arr = arr.slice();
        const dir = state.sortDir === "asc" ? 1 : -1;
        if (state.sort === "discount") arr.sort((a, b) => dir * (a.pct - b.pct) || a.finalCents - b.finalCents);
        else if (state.sort === "price") arr.sort((a, b) => dir * (a.finalCents - b.finalCents) || b.pct - a.pct);
        else if (state.sort === "rating") arr.sort((a, b) => {
            const ra = sortScore(a);
            const rb = sortScore(b);
            if (!ra && rb) return 1;
            if (!rb && ra) return -1;
            return dir * (ra - rb) || dir * (a.revCount - b.revCount);
        });
        else if (state.sort === "ending") arr.sort((a, b) => dir * ((a.endTs || 9e12) - (b.endTs || 9e12)));
        return arr;
    }

    function endBadgeText(it) {
        if (!it.endTs) return "";
        const left = it.endTs - Date.now() / 1000;
        if (left <= 0 || left > 172800) return "";
        const hrs = Math.max(1, Math.round(left / 3600));
        return hrs < 24 ? T.endingInH(hrs) : T.endingInD(Math.ceil(hrs / 24));
    }

    function dealBadgeFor(it) {
        const mapBadge = (slot) => {
            if (slot === "first") return { cls: "is-first", txt: T.badgeFirst };
            if (slot === "ending") return { cls: "is-ending", txt: endBadgeText(it) || T.badgeEnding };
            if (slot === "hot") return { cls: "is-hot", txt: T.badgeHot };
            if (slot === "topSeller" || slot === "regionalTop") return { cls: "is-top", txt: T.badgeTop };
            if (slot === "fresh") return { cls: "is-fresh", txt: T.badgeFresh };
            if (slot === "rated") return { cls: "is-rated", txt: T.badgeRated };
            if (slot === "deep90") return { cls: "is-deep90", txt: T.badgeDeep90 };
            if (slot === "updated") return { cls: "is-upd", txt: T.badgeUpd };
            return null;
        };
        const primary = data.bannerReason.get(it.id);
        if (primary) return mapBadge(primary);
        if (data.reasonSets.first.has(it.id)) return mapBadge("first");
        if (data.reasonSets.ending.has(it.id) || endBadgeText(it)) return mapBadge("ending");
        if (data.reasonSets.hot.has(it.id)) return mapBadge("hot");
        if (data.reasonSets.topSeller.has(it.id) || data.reasonSets.regionalTop.has(it.id)) return mapBadge("topSeller");
        if (data.reasonSets.fresh.has(it.id)) return mapBadge("fresh");
        if (data.reasonSets.rated.has(it.id)) return mapBadge("rated");
        if (data.reasonSets.deep90.has(it.id)) return mapBadge("deep90");
        if (data.reasonSets.updated.has(it.id)) return mapBadge("updated");
        return null;
    }

    function fmtSpCcu(n) {
        const v = Number(n || 0);
        if (v >= 1000000) {
            const s = (Math.round(v / 10000) / 100).toFixed(v >= 10000000 ? 1 : 2).replace(/\.?0+$/, "");
            return TR ? (s.replace(".", ",") + " Mn") : (s + "M");
        }
        if (v >= 1000) {
            const s = v >= 100000 ? String(Math.round(v / 1000)) : String(Math.round(v / 100) / 10);
            return TR ? (s.replace(".", ",") + " B") : (s + "K");
        }
        return String(v);
    }

    function applySpTop100(list, saveCache) {
        if (!Array.isArray(list) || !list.length) return false;
        data.top100Map.clear();
        const slim = [];
        for (let i = 0; i < list.length; i++) {
            const x = list[i];
            if (!x) continue;
            const id = Number(x.appid || x.id);
            const rk = Number(x.rank || x.r || (i + 1));
            const ccu = Number(x.concurrent_in_game != null ? x.concurrent_in_game : x.ccu) || 0;
            const pk = Number(x.peak_in_game != null ? x.peak_in_game : x.pk) || ccu;
            if (!id) continue;
            data.top100Map.set(id, { rank: rk, ccu: ccu, peak: pk });
            if (saveCache) slim.push({ r: rk, id: id, ccu: ccu, pk: pk });
        }
        if (saveCache && slim.length) {
            try { sessionStorage.setItem(TOP100_SS_KEY, JSON.stringify({ at: Date.now(), list: slim })); } catch (e) {}
        }
        return data.top100Map.size > 0;
    }

    function trySessionTop100() {
        if (data.top100Map.size) return true;
        try {
            const raw = JSON.parse(sessionStorage.getItem(TOP100_SS_KEY) || "null");
            if (raw && Array.isArray(raw.list) && raw.list.length && (Date.now() - (raw.at || 0)) < TOP100_TTL) {
                return applySpTop100(raw.list, false);
            }
        } catch (e) {}
        return false;
    }

    async function loadTop100Map() {
        if (trySessionTop100()) return;
        try {
            const inp = JSON.stringify({ context: { language: data.language, country_code: data.country } });
            const r = await fetchT("https://api.steampowered.com/ISteamChartsService/GetGamesByConcurrentPlayers/v1?input_json=" + encodeURIComponent(inp));
            if (!r.ok) return;
            const j = await r.json();
            const ranks = j && j.response && j.response.ranks;
            if (Array.isArray(ranks) && ranks.length && applySpTop100(ranks, true) && bodyEl) renderBody();
        } catch (e) {}
    }

    const mineMarkup = (it) => (data.owned.has(it.id) ? '<span class="sd-sp-badge is-own">' + esc(T.badgeOwned) + "</span>"
        : data.wishlist.has(it.id) ? '<span class="sd-sp-badge is-wish">' + esc(T.badgeWish) + "</span>" : "");
    function badgesMarkup(it, most = 2) {
        const b = [];
        const deal = dealBadgeFor(it);
        if (deal) b.push('<span class="sd-sp-badge ' + deal.cls + '">' + esc(deal.txt) + "</span>");
        const t100 = data.top100Map.get(it.id);
        if (t100 && b.length < most) {
            const loc = TR ? "tr-TR" : "en-US";
            b.push(
                '<span class="sd-sp-badge is-top100" title="' + esc(T.top100Tip(t100.rank, Number(t100.ccu).toLocaleString(loc), Number(t100.peak).toLocaleString(loc))) + '">' +
                '<i class="sd-sp-live-dot"></i>' + esc(T.top100Badge(t100.rank)) + "</span>"
            );
        }
        return b.slice(0, most).join("");
    }

    const NON_GENRE_IDS = new Set([4182, 3859, 1685, 3843, 3841, 7368, 7481, 1742, 4166, 1756, 4085, 6426, 4191, 3871, 4305, 4726, 12095, 6650, 5611, 9130, 1684, 3942, 4172, 1654, 4345, 4667]);
    function genresFor(it, maxN) {
        const picked = [];
        for (let i = 0; i < it.tagIds.length && picked.length < maxN; i++) {
            const tid = Number(it.tagIds[i]);
            if (!data.genreIds.has(tid)) continue;
            const lbl = tagLabel(tid);
            if (lbl && picked.indexOf(lbl) < 0) picked.push(lbl);
        }
        if (!picked.length) {
            for (let i = 0; i < it.tagIds.length && picked.length < maxN; i++) {
                const tid = Number(it.tagIds[i]);
                if (NON_GENRE_IDS.has(tid)) continue;
                const lbl = tagLabel(tid);
                if (lbl && picked.indexOf(lbl) < 0) picked.push(lbl);
            }
        }
        return picked.join(" · ");
    }

    function steamScore(it) {
        const R = window.sdRating, pct = it ? Number(it.revPct) : 0, n = it ? Number(it.revCount) : 0;
        if (!R || !(pct > 0) || !(n > 0)) return null;
        const v = R.steam(pct, n), off = R.few(n), l = R.level(v);
        return { v, off, txt: R.num(v), mark: R.mark(v, off), ring: R.ring(v, off), face: R.face(l, off, true), tint: R.tint(l, off), tip: T.revTip(it.revLabel, n, Math.round(pct)) };
    }
    const sortScore = (it) => { const s = steamScore(it); return s && !s.off ? s.v : 0; };
    const outOf10 = (v) => (window.sdRating ? window.sdRating.num(v) : String(v));
    const scoreInk = (v) => (window.sdRating ? ' style="--sc:' + window.sdRating.ink(window.sdRating.level(v)) + '"' : "");

    function priceMarkup(it) {
        const tip = (it.origStr && it.origCents > it.finalCents)
            ? (' title="' + esc((TR ? "Normal: " : "Regular: ") + it.origStr) + '"') : "";
        return (
            '<div class="sd-sp-price discount_prices"' + tip + ">" +
              '<span class="sd-sp-final discount_final_price">' + esc(it.finalStr) + "</span>" +
              (it.pct > 0 ? '<span class="sd-sp-pct">-' + it.pct + "%</span>" : "") +
            "</div>"
        );
    }

    function reviewBarMarkup(it) {
        const s = steamScore(it);
        if (!s) return '<div class="sd-sp-rbar-wrap"><div class="sd-sp-rbar"></div></div>';
        return (
            '<div class="sd-sp-rbar-wrap' + (s.off ? " is-off" : "") + '" style="--rb-c:' + s.tint + '" title="' + esc(s.tip) + '">' +
              '<div class="sd-sp-rbar"><span class="sd-sp-rbar-f" style="width:' + s.v.toFixed(1) + '%"></span></div>' +
              '<div class="sd-sp-rbar-sub"><span class="sd-sp-rbar-pct">' + s.mark + '</span><span class="sd-sp-rbar-cnt">' + esc(T.revCnt(it.revCount)) + '</span></div>' +
            '</div>'
        );
    }

    function isInCart(it) {
        if (!it) return false;
        return data.inCartApps.has(it.id) ||
            (it.packageid > 0 && data.inCartPkgs.has(it.packageid)) ||
            (it.bundleid > 0 && data.inCartBundles.has(it.bundleid));
    }

    function cartBtnMarkup(it) {
        if (!it || data.owned.has(it.id) || it.isFree || it.isComingSoon) return "";
        const inC = isInCart(it);
        return '<button type="button" class="sd-sp-cart' + (inC ? " is-in" : "") + '" data-cart="' + it.id + '">' + esc(inC ? T.inCart : T.addCart) + "</button>";
    }

    async function handleAddToCart(appid, btn) {
        let it = data.items.get(appid);
        if (!it) return;
        if (isInCart(it)) { window.location.href = "https://store.steampowered.com/cart/"; return; }
        const sid = getCookie("sessionid");
        if (!sid) { window.location.href = it.url; return; }
        if (btn) { btn.disabled = true; btn.textContent = T.adding; }
        try {
            if (!it.packageid && !it.bundleid) {
                await hydrateIds([appid], true);
                it = data.items.get(appid) || it;
            }
            if (!it.packageid && !it.bundleid) {
                if (btn) { btn.disabled = false; btn.textContent = T.addCart; }
                window.location.href = it.url;
                return;
            }
            if (window.sdCart && await window.sdCart.add(it)) {
                if (it.packageid) data.inCartPkgs.add(it.packageid);
                if (it.bundleid) data.inCartBundles.add(it.bundleid);
                data.inCartApps.add(appid);
                rootEl.querySelectorAll('[data-cart="' + appid + '"]').forEach((b) => {
                    b.disabled = false;
                    b.classList.add("is-in");
                    b.textContent = T.inCart;
                });
                return;
            }
        } catch (e) {}
        if (btn) { btn.disabled = false; btn.textContent = T.addCart; }
        if (!window.sdCart || !toastEl) { window.location.href = it.url; return; }
        clearTimeout(toastTimer);
        toastEl.innerHTML = '<span>' + esc(window.sdCart.failed([it.name], 0)) + '</span><button type="button" class="sd-sp-toast-undo" data-open="' + esc(it.url) + '">' + esc(window.sdCart.open) + "</button>";
        toastEl.classList.add("is-open");
        toastTimer = setTimeout(() => { if (toastEl) toastEl.classList.remove("is-open"); }, 9000);
    }

    function cardGridMarkup(it) {
        const onW = data.wishlist.has(it.id);
        const owned = data.owned.has(it.id);
        const genres = genresFor(it, 2);
        const rel = fmtCardRel(it.releaseTs);
        return (
            '<a class="sd-sp-card" href="' + esc(it.url) + '" data-ds-appid="' + it.id + '">' +
              '<div class="sd-sp-card-in">' +
                '<div class="sd-sp-media">' +
                  '<img src="' + esc(it.img) + '" alt="" loading="lazy" />' +
                  '<div class="sd-sp-badges">' + badgesMarkup(it) + "</div>" +
                  (!owned ? '<button type="button" class="sd-sp-ign-cov" data-ignore="' + it.id + '" title="' + esc(T.ignoreGame) + '">' + SP_ICO.ignore + "</button>" : "") +
                "</div>" +
                '<div class="sd-sp-info">' +
                  '<div class="sd-sp-info-top">' +
                    '<div class="sd-sp-info-txt">' +
                      '<h3 class="sd-sp-name" title="' + esc(it.name) + '">' + esc(it.name) + "</h3>" +
                      '<div class="sd-sp-meta-row">' +
                        '<div class="sd-sp-meta">' + esc(genres || "\u00a0") + "</div>" +
                        mineMarkup(it) +
                        (it.isEarlyAccess ? '<span class="sd-sp-ea-tag">' + esc(T.chipEa) + "</span>" : "") +
                        (rel.txt ? '<span class="sd-sp-meta-rel" title="' + esc(rel.tip) + '">' + esc(rel.txt) + "</span>" : "") +
                      "</div>" +
                    "</div>" +
                  "</div>" +
                  reviewBarMarkup(it) +
                  '<div class="sd-sp-foot">' +
                    priceMarkup(it) +
                    '<div class="sd-sp-acts">' +
                      cartBtnMarkup(it) +
                      '<button type="button" class="sd-sp-wishbtn' + (onW ? " is-on" : "") + '" data-wish="' + it.id + '" title="' + esc(onW ? T.wishRem : T.wishAdd) + '">' + (onW ? "★" : "☆") + "</button>" +
                    "</div>" +
                  "</div>" +
                "</div>" +
              "</div>" +
            "</a>"
        );
    }

    function fmtShortRevCnt(n) {
        if (!n) return "";
        if (n >= 1000000) {
            const s = (Math.round(n / 100000) / 10).toFixed(n >= 10000000 ? 0 : 1).replace(/\.0$/, "");
            return TR ? (s.replace(".", ",") + " Mn") : (s + "M");
        }
        if (n >= 1000) {
            const s = n >= 10000 ? String(Math.round(n / 1000)) : String(Math.round(n / 100) / 10);
            return TR ? (s.replace(".", ",") + " B") : (s + "K");
        }
        return Number(n).toLocaleString(TR ? "tr-TR" : "en-US");
    }

    function rowReviewBarMarkup(it) {
        const s = steamScore(it);
        if (!s) return '<div class="sd-sp-row-rev is-empty"><span class="sd-sp-dash">—</span></div>';
        return (
            '<div class="sd-sp-row-rev' + (s.off ? " is-off" : "") + '" title="' + esc(s.tip) + '">' + (s.ring || s.face) +
              '<div class="sd-sp-row-rev-txt">' + (s.ring ? "" : '<span class="sd-sp-row-rev-pct">' + s.txt + "</span>") + '<span class="sd-sp-row-rev-cnt">' + esc(fmtShortRevCnt(it.revCount)) + '</span></div>' +
            '</div>'
        );
    }

    function rowCritMarkup(meta) {
        const mc = (meta && meta.mc > 0)
            ? '<span class="sd-sp-dpill is-mc is-score"' + scoreInk(meta.mc) + ' title="' + esc(T.mcTip(outOf10(meta.mc))) + '">' + SP_ICO.mc + '<span>' + outOf10(meta.mc) + '</span></span>'
            : '<span class="sd-sp-dash">—</span>';
        const oc = (meta && meta.oc > 0)
            ? '<span class="sd-sp-dpill is-oc is-score"' + scoreInk(meta.oc) + ' title="' + esc(T.ocTip(outOf10(meta.oc), meta.ocCnt)) + '">' + SP_ICO.oc + '<span>' + outOf10(meta.oc) + '</span></span>'
            : '<span class="sd-sp-dash">—</span>';
        return '<span class="sd-sp-crit-slot">' + mc + '</span><span class="sd-sp-crit-slot">' + oc + '</span>';
    }

    function rowHltbMarkup(meta) {
        if (!meta || !meta.hltb) return '<span class="sd-sp-dash">—</span>';
        const h = meta.hltb;
        const sStr = fmtHltbMin(h.story);
        const eStr = fmtHltbMin(h.extras);
        const cStr = fmtHltbMin(h.complete);
        const mainTxt = (sStr && eStr && sStr !== eStr)
            ? (sStr.replace(/\s*(sa|h)$/, "") + "–" + eStr)
            : (sStr || eStr || cStr);
        if (!mainTxt) return '<span class="sd-sp-dash">—</span>';
        const tipBits = [];
        if (sStr) tipBits.push(T.hltbMain + ": " + sStr);
        if (eStr) tipBits.push(T.hltbExt + ": " + eStr);
        if (cStr) tipBits.push(T.hltbComp + ": " + cStr);
        return '<span class="sd-sp-dpill is-hltb" title="HowLongToBeat · ' + esc(tipBits.join(" · ")) + '">' + SP_ICO.clock + '<span>' + esc(mainTxt) + '</span></span>';
    }

    function listHeaderMarkup() {
        return (
            '<div class="sd-sp-list-hd" aria-hidden="true">' +
              '<span>' + esc(T.colGame) + '</span>' +
              '<span class="sd-sp-c-rel">' + esc(T.colRel) + '</span>' +
              '<span class="sd-sp-c-rev-h">' + esc(T.colSteam) + '</span>' +
              '<span class="sd-sp-c-crit-h">' + esc(T.colCrit) + '</span>' +
              '<span class="sd-sp-c-hltb-h">' + esc(T.colHltb) + '</span>' +
              '<span class="sd-sp-c-price-h">' + esc(T.colPrice) + '</span>' +
            '</div>'
        );
    }

    function cardListMarkup(it) {
        const owned = data.owned.has(it.id);
        const onW = data.wishlist.has(it.id);
        const thumbCls = "sd-sp-row-img" + (owned ? " is-own" : (onW ? " is-wish" : ""));
        const genres = genresFor(it, 3);
        const rel = fmtCardRel(it.releaseTs);
        const cachedMeta = hoverMetaMap.get(it.id);
        const tip = (it.origStr && it.origCents > it.finalCents)
            ? (' title="' + esc((TR ? "Normal: " : "Regular: ") + it.origStr) + '"') : "";
        return (
            '<a class="sd-sp-row" href="' + esc(it.url) + '" data-ds-appid="' + it.id + '">' +
              '<div class="sd-sp-row-left">' +
                '<div class="' + thumbCls + '"><img src="' + esc(it.img) + '" alt="" loading="lazy" /></div>' +
                '<div class="sd-sp-row-txt">' +
                  '<div class="sd-sp-row-top">' +
                    '<h3 class="sd-sp-name" title="' + esc(it.name) + '">' + esc(it.name) + "</h3>" +
                    mineMarkup(it) + badgesMarkup(it, mineMarkup(it) ? 1 : 2) +
                  "</div>" +
                  '<div class="sd-sp-meta">' + esc(genres || "\u00a0") + "</div>" +
                "</div>" +
              "</div>" +
              '<div class="sd-sp-c-rel" title="' + esc(rel.tip) + '">' +
                '<span class="sd-sp-rel-dt">' + (rel.txt ? esc(rel.txt) : '<span class="sd-sp-dash">—</span>') + '</span>' +
                (it.isEarlyAccess ? '<span class="sd-sp-rel-ea"><i class="sd-sp-ea-dot"></i>' + esc(T.chipEa) + '</span>' : '') +
              "</div>" +
              rowReviewBarMarkup(it) +
              '<div class="sd-sp-c-crit">' + rowCritMarkup(cachedMeta) + "</div>" +
              '<div class="sd-sp-c-hltb">' + rowHltbMarkup(cachedMeta) + "</div>" +
              '<div class="sd-sp-c-price">' +
                '<div class="sd-sp-rprice discount_prices"' + tip + '>' +
                  '<span class="sd-sp-rp-low">' + (lowTags.get(it.id) || "") + "</span>" +
                  '<span class="sd-sp-rp-pct">' + (it.pct > 0 ? '<span class="sd-sp-pct">-' + it.pct + '%</span>' : '') + '</span>' +
                  '<span class="sd-sp-rp-val sd-sp-final discount_final_price">' + esc(it.finalStr) + '</span>' +
                '</div>' +
                '<div class="sd-sp-rhover">' +
                  '<span class="sd-sp-rh-val discount_prices"><span class="sd-sp-final discount_final_price">' + esc(it.finalStr) + '</span></span>' +
                  '<div class="sd-sp-acts">' +
                    cartBtnMarkup(it) +
                    '<button type="button" class="sd-sp-wishbtn' + (onW ? " is-on" : "") + '" data-wish="' + it.id + '" title="' + esc(onW ? T.wishRem : T.wishAdd) + '">' + (onW ? "★" : "☆") + "</button>" +
                    (!owned ? '<button type="button" class="sd-sp-ignbtn" data-ignore="' + it.id + '" title="' + esc(T.ignoreGame) + '">' + SP_ICO.ignore + "</button>" : "") +
                  '</div>' +
                '</div>' +
              "</div>" +
            "</a>"
        );
    }

    function renderListMarkup(list) {
        if (!list.length) {
            return (
                '<div class="sd-sp-empty">' +
                  "<div>" + esc(T.empty) + "</div>" +
                  '<button type="button" class="sd-sp-more" data-action="clear">' + esc(T.clearFilters) + "</button>" +
                "</div>"
            );
        }
        if (state.view === "list") return '<div class="sd-sp-list">' + listHeaderMarkup() + list.map(cardListMarkup).join("") + "</div>";
        return '<div class="sd-sp-grid">' + list.map(cardGridMarkup).join("") + "</div>";
    }

    function eventsMarkup() {
        if (!data.events.length) return "";
        return (
            '<div class="sd-sp-events">' +
            data.events.map((ev) => {
                const thumbs = ev.appids.slice(0, 4).map((id) => {
                    const it = data.items.get(id);
                    const src = (it && it.img) || ("https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/" + id + "/header.jpg");
                    return '<img src="' + esc(src) + '" alt="" loading="lazy" />';
                }).join("");
                return (
                    '<a class="sd-sp-ev" href="' + esc(ev.url) + '">' +
                      '<div class="sd-sp-ev-head">' +
                        (ev.bg ? '<div class="sd-sp-ev-bg" style="background-image:url(\'' + esc(ev.bg) + '\')"></div>' : "") +
                        '<div class="sd-sp-ev-hinfo">' +
                          '<div class="sd-sp-ev-kicker">' + esc(T.eventKicker) + "</div>" +
                          '<h3 class="sd-sp-ev-title">' + esc(ev.title) + "</h3>" +
                        "</div>" +
                        (ev.total ? '<span class="sd-sp-ev-count">' + esc(T.eventItems(ev.total)) + "</span>" : "") +
                      "</div>" +
                      '<div class="sd-sp-ev-foot">' +
                        '<div class="sd-sp-ev-thumbs">' + thumbs + "</div>" +
                        '<span class="sd-sp-ev-go">' + esc(T.eventGo) + "</span>" +
                      "</div>" +
                    "</a>"
                );
            }).join("") +
            "</div>"
        );
    }

    let rootEl = null, restoreBtn = null, bodyEl = null, statWishEl = null, statFirstEl = null, statDeepEl = null, tabWishN = null;

    function updateHeaderStats() {
        const wishN = data.wishlistOnSale.length || allDiscountedItems().filter((i) => data.wishlist.has(i.id)).length;
        const firstN = data.reasons.first.length || allDiscountedItems().filter((i) => data.reasonSets.first.has(i.id)).length;
        const deepN = Math.max(data.reasons.deep90.length, allDiscountedItems().filter((i) => i.pct >= 75).length);
        if (statWishEl) statWishEl.textContent = String(wishN);
        if (statFirstEl) statFirstEl.textContent = String(firstN);
        if (statDeepEl) statDeepEl.textContent = String(deepN);
        if (tabWishN) tabWishN.textContent = String(wishN);
    }

    function formatSaleCountdown() {
        if (!data.saleEndTs) return "";
        const now = Date.now() / 1000;
        if (data.saleEndTs <= now) return "";
        const d = new Date(data.saleEndTs * 1000);
        const dateStr = d.toLocaleDateString(TR ? "tr-TR" : "en-US", { month: "short", day: "numeric" });
        const days = Math.max(0, Math.ceil((data.saleEndTs - now) / 86400));
        return T.until(dateStr, days);
    }

    function shelfIdsFor(key) {
        if (key === "hot") return data.reasons.hot.length ? data.reasons.hot : data.topPicks;
        if (key === "top") return data.reasons.topSeller.concat(data.reasons.regionalTop);
        if (key === "rated") return data.reasons.rated;
        if (key === "deep90") return data.reasons.deep90;
        if (key === "first") return data.reasons.first;
        if (key === "ending") return data.reasons.ending.concat(data.reasons.fresh);
        if (key.indexOf("tag:") === 0) return data.tagLists.get(key.slice(4)) || [];
        return data.reasons.hot;
    }

    let hoverTimer = 0, prefetchTimer = 0, ssTimer = 0, activeCard = null, activeVid = null, activeSs = null, activeDrawer = null, activeSeq = 0;
    const hoverMetaMap = new Map();
    const hoverMetaPending = new Map();

    let listWarmSeq = 0;
    let listRowObserver = null;
    const listRowQueue = [];
    let listRowWorkers = 0;

    const putHtml = (e, h) => { if (e && e.sdHtml !== h) e.innerHTML = e.sdHtml = h; };
    function updateRowExtDom(appid, meta) {
        if (!rootEl || state.view !== "list" || !meta) return;
        rootEl.querySelectorAll('.sd-sp-row[data-ds-appid="' + appid + '"]').forEach((row) => {
            const crit = row.querySelector(".sd-sp-c-crit");
            const hltb = row.querySelector(".sd-sp-c-hltb");
            putHtml(crit, rowCritMarkup(meta));
            putHtml(hltb, rowHltbMarkup(meta));
        });
    }

    /* The row's tag when the price is the lowest so far. */
    const lowTags = new Map();
    let lowTurn = Promise.resolve();
    function rowLow(appid) {
        const seq = listWarmSeq;
        lowTurn = lowTurn.then(async () => {
            const it = data.items.get(appid);
            if (seq !== listWarmSeq || !it || !(it.finalCents > 0)) return;
            const g = await gameData(), v = g ? await g.low(lowItem(it)) : null;
            const tag = v && v.at ? '<span class="sd-low-tag" title="' + esc(g.say.tip(v)) + '">' + esc(g.say.tag(v)) + "</span>" : "";
            lowTags.set(appid, tag);
            rootEl.querySelectorAll('.sd-sp-row[data-ds-appid="' + appid + '"]').forEach((row) => {
                putHtml(row.querySelector(".sd-sp-rp-low"), tag);
                if (v) row.querySelectorAll(".discount_prices").forEach((p) => { p.title = [it.origCents > it.finalCents ? (TR ? "Normal: " : "Regular: ") + it.origStr : "", g.say.tip(v)].filter(Boolean).join(" · "); });
            });
        }).catch(() => {});
    }

    function enqueueRowMeta(appid) {
        if (!appid || listRowQueue.indexOf(appid) >= 0) return;
        rowLow(appid);
        const c = hoverMetaMap.get(appid);
        if (c && (Date.now() - c.at) < HMETA_TTL) {
            updateRowExtDom(appid, c);
            if (c.ht) return;
        }
        listRowQueue.push(appid);
        const seq = listWarmSeq;
        const run = async () => {
            listRowWorkers++;
            try {
                while (listRowQueue.length && seq === listWarmSeq && state.view === "list") {
                    const aid = listRowQueue.shift();
                    const meta = await fetchHoverMeta(aid);
                    if (seq === listWarmSeq && meta) updateRowExtDom(aid, meta);
                }
            } finally { listRowWorkers--; }
        };
        while (listRowWorkers < 3 && listRowQueue.length) run();
    }

    function observeListRows() {
        if (listRowObserver) { try { listRowObserver.disconnect(); } catch (e) {} listRowObserver = null; }
        listRowQueue.length = 0;
        listWarmSeq++;
        if (!rootEl || state.view !== "list") return;
        const rows = rootEl.querySelectorAll(".sd-sp-row[data-ds-appid]");
        if (!rows.length) return;
        if (!window.IntersectionObserver) {
            for (let i = 0; i < Math.min(rows.length, 16); i++) enqueueRowMeta(Number(rows[i].dataset.dsAppid));
            return;
        }
        listRowObserver = new IntersectionObserver((entries) => {
            for (let i = 0; i < entries.length; i++) {
                if (!entries[i].isIntersecting) continue;
                const el = entries[i].target;
                listRowObserver.unobserve(el);
                const aid = Number(el.dataset.dsAppid);
                if (aid) enqueueRowMeta(aid);
            }
        }, { rootMargin: "160px 0px" });
        rows.forEach((r) => listRowObserver.observe(r));
    }

    function fmtHltbMin(mins) {
        const m = Number(mins || 0);
        if (!m || m <= 0) return "";
        if (m < 60) return Math.round(m) + (TR ? " dk" : "m");
        if (m < 600) {
            const h = Math.round((m / 60) * 2) / 2;
            const s = TR ? String(h).replace(".", ",") : String(h);
            return s + (TR ? " sa" : "h");
        }
        return Math.round(m / 60) + (TR ? " sa" : "h");
    }

    function gameData() {
        if (window.sdGameData) return Promise.resolve(window.sdGameData);
        return new Promise((res) => {
            const t = setTimeout(() => res(null), 8000);
            document.addEventListener("sd-gamedata", () => { clearTimeout(t); res(window.sdGameData); }, { once: true });
        });
    }
    let lateDrawer = null;
    function fetchHoverMeta(appid) {
        if (hoverMetaPending.has(appid)) return hoverMetaPending.get(appid);
        const p = gameData().then((g) => g && g.get(appid, { late: (row) => {
            hoverMetaMap.set(appid, row);
            updateRowExtDom(appid, row);
            if (lateDrawer && lateDrawer.id === appid) lateDrawer.attach(row);
        } })).then((row) => { if (row) hoverMetaMap.set(appid, row); return row || null; }, () => null)
            .finally(() => hoverMetaPending.delete(appid));
        hoverMetaPending.set(appid, p);
        return p;
    }

    function renderDrawerExtrasHtml(meta, appid) {
        const t100 = appid ? data.top100Map.get(appid) : null;
        if (!meta && !t100) return "";
        const scores = [];
        if (meta && meta.mc > 0) {
            scores.push('<span class="sd-sp-dpill is-mc is-score"' + scoreInk(meta.mc) + ' title="' + esc(T.mcTip(outOf10(meta.mc))) + '">' + SP_ICO.mc + '<span>' + outOf10(meta.mc) + '</span></span>');
        }
        if (meta && meta.oc > 0) {
            scores.push('<span class="sd-sp-dpill is-oc is-score"' + scoreInk(meta.oc) + ' title="' + esc(T.ocTip(outOf10(meta.oc), meta.ocCnt)) + '">' + SP_ICO.oc + '<span>' + outOf10(meta.oc) + '</span></span>');
        }
        const rightPills = [];
        if (t100 && t100.ccu > 0) {
            const loc = TR ? "tr-TR" : "en-US";
            rightPills.push(
                '<span class="sd-sp-dpill is-ccu" title="' + esc(T.ccuPillTip(t100.rank, Number(t100.ccu).toLocaleString(loc), Number(t100.peak).toLocaleString(loc))) + '">' +
                '<i class="sd-sp-live-dot"></i><span>' + esc(fmtSpCcu(t100.ccu)) + '</span></span>'
            );
        }
        if (meta && meta.hltb) {
            const h = meta.hltb;
            const sStr = fmtHltbMin(h.story);
            const eStr = fmtHltbMin(h.extras);
            const cStr = fmtHltbMin(h.complete);
            const mainTxt = (sStr && eStr && sStr !== eStr)
                ? (sStr.replace(/\s*(sa|h)$/, "") + "–" + eStr)
                : (sStr || eStr || cStr);
            const tipBits = [];
            if (sStr) tipBits.push(T.hltbMain + ": " + sStr);
            if (eStr) tipBits.push(T.hltbExt + ": " + eStr);
            if (cStr) tipBits.push(T.hltbComp + ": " + cStr);
            if (mainTxt) {
                rightPills.push('<span class="sd-sp-dpill is-hltb" title="HowLongToBeat · ' + esc(tipBits.join(" · ")) + '">' + SP_ICO.clock + '<span>' + esc(mainTxt) + '</span></span>');
            }
        }
        if (!scores.length && !rightPills.length) return "";
        return '<div class="sd-sp-drow-ext"><div class="sd-sp-dscores">' + scores.join("") + '</div>' + (rightPills.length ? '<div class="sd-sp-dhltb">' + rightPills.join("") + '</div>' : '') + '</div>';
    }

    const playHtml = (ids) => (window.sdGameData && window.sdGameData.play ? window.sdGameData.play(ids) : "");

    function mountHoverDrawer(card, appid, seq) {
        if (!card || !appid || seq !== activeSeq || activeCard !== card) return;
        const info = card.querySelector(".sd-sp-info");
        if (!info) return;
        let lowHtml = "", last = null;
        const attach = (meta) => {
            if (seq !== activeSeq || activeCard !== card) return;
            last = meta || last;
            const extHtml = playHtml((data.items.get(appid) || {}).catIds) + renderDrawerExtrasHtml(last, appid) + lowHtml;
            if (!extHtml || (activeDrawer && activeDrawer.sdHtml === extHtml)) return;
            if (activeDrawer && activeDrawer.sdHtml && extHtml.startsWith(activeDrawer.sdHtml)) {
                activeDrawer.insertAdjacentHTML("beforeend", extHtml.slice(activeDrawer.sdHtml.length));
                activeDrawer.sdHtml = extHtml;
                return;
            }
            if (activeDrawer) { activeDrawer.innerHTML = activeDrawer.sdHtml = extHtml; return; }
            const dr = document.createElement("div");
            dr.className = "sd-sp-drawer";
            dr.innerHTML = dr.sdHtml = extHtml;
            activeDrawer = dr;
            info.appendChild(dr);
        };
        const cached = hoverMetaMap.get(appid);
        lateDrawer = { id: appid, attach };
        attach(cached || null);
        fetchHoverMeta(appid).then(attach);
        askLow(data.items.get(appid)).then((h) => { if (h) { lowHtml = h; attach(null); } });
    }

    const lowItem = (it) => ({ id: it.id, now: it.finalCents, reg: it.origCents > it.finalCents ? it.origCents : it.finalCents, pct: it.pct, cc: data.country });
    async function askLow(it) {
        const g = it && it.finalCents > 0 ? await gameData() : null, v = g ? await g.low(lowItem(it)) : null;
        return v ? '<div class="sd-low-row" title="' + esc(g.say.tip(v)) + '">' + g.say.line(v) + "</div>" : "";
    }

    function stopHoverPreview() {
        clearTimeout(hoverTimer);
        clearTimeout(prefetchTimer);
        clearInterval(ssTimer);
        hoverTimer = 0;
        prefetchTimer = 0;
        ssTimer = 0;
        activeSeq++;
        if (activeVid) {
            try {
                activeVid.pause();
                activeVid.removeAttribute("src");
                activeVid.load();
                activeVid.remove();
            } catch (e) {}
            activeVid = null;
        }
        if (activeSs) {
            try { activeSs.remove(); } catch (e) {}
            activeSs = null;
        }
        if (activeDrawer) {
            try { activeDrawer.remove(); } catch (e) {}
            activeDrawer = null;
        }
        if (activeCard) {
            activeCard.classList.remove("is-preview", "is-loading-vid");
            activeCard.style.height = "";
            activeCard = null;
        }
    }

    async function fetchHoverMedia(appid) {
        const it = data.items.get(appid);
        if (it && it.trailerChecked && (it.trailer || it.ssChecked)) {
            return { trailer: it.trailer || "", screenshots: it.screenshots || [] };
        }
        try {
            const inp = JSON.stringify({
                ids: [{ appid: appid }],
                context: { language: data.language, country_code: data.country },
                data_request: { include_trailers: true, include_screenshots: true },
            });
            const r = await fetchT("https://api.steampowered.com/IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(inp));
            if (!r.ok) return { trailer: "", screenshots: [] };
            const j = await r.json();
            const raw = j && j.response && j.response.store_items && j.response.store_items[0];
            const url = raw ? trailerUrl(raw.trailers) : "";
            const shots = raw ? screenshotUrls(raw.screenshots) : [];
            if (it) {
                it.trailer = url || it.trailer || "";
                it.trailerChecked = true;
                it.screenshots = shots.length ? shots : (it.screenshots || []);
                it.ssChecked = true;
            }
            return { trailer: url || (it && it.trailer) || "", screenshots: shots.length ? shots : ((it && it.screenshots) || []) };
        } catch (e) {
            return { trailer: "", screenshots: [] };
        }
    }

    function startSlideshow(card, media, shots, seq) {
        if (!shots.length || seq !== activeSeq || activeCard !== card) {
            card.classList.remove("is-loading-vid");
            return;
        }
        const wrap = document.createElement("div");
        wrap.className = "sd-sp-ss";
        const imgA = document.createElement("img");
        const imgB = document.createElement("img");
        wrap.appendChild(imgA);
        wrap.appendChild(imgB);
        let dots = null;
        if (shots.length > 1) {
            dots = document.createElement("div");
            dots.className = "sd-sp-ss-dots";
            dots.innerHTML = shots.map((_, i) => "<i" + (i === 0 ? ' class="is-on"' : "") + "></i>").join("");
            wrap.appendChild(dots);
        }
        activeSs = wrap;
        media.appendChild(wrap);

        let idx = 0, useA = true;
        const showIdx = (n) => {
            if (seq !== activeSeq) return;
            const nextImg = useA ? imgA : imgB;
            const prevImg = useA ? imgB : imgA;
            useA = !useA;
            nextImg.onload = () => {
                if (seq !== activeSeq) return;
                card.classList.remove("is-loading-vid");
                nextImg.classList.add("is-on");
                prevImg.classList.remove("is-on");
                if (dots) {
                    const ds = dots.children;
                    for (let i = 0; i < ds.length; i++) ds[i].classList.toggle("is-on", i === n);
                }
            };
            nextImg.src = shots[n];
            if (shots.length > 1) {
                const pre = new Image();
                pre.src = shots[(n + 1) % shots.length];
            }
        };
        showIdx(0);
        if (shots.length > 1) {
            ssTimer = setInterval(() => {
                if (seq !== activeSeq) { clearInterval(ssTimer); ssTimer = 0; return; }
                idx = (idx + 1) % shots.length;
                showIdx(idx);
            }, 1500);
        }
    }

    async function startHoverPreview(card) {
        if (!card || !document.body.contains(card)) return;
        const appid = Number(card.dataset.dsAppid);
        if (!appid) return;
        const seq = ++activeSeq;
        activeCard = card;
        card.style.height = Math.round(card.getBoundingClientRect().height) + "px";
        card.classList.add("is-preview");
        mountHoverDrawer(card, appid, seq);
        if (window.sdGameData && window.sdGameData.lift) window.sdGameData.lift(card);
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const media = card.querySelector(".sd-sp-media");
        if (!media) return;
        const it = data.items.get(appid);
        let url = it && it.trailer ? it.trailer : "";
        let shots = it && it.screenshots && it.screenshots.length ? it.screenshots : [];

        if (!url && (!it || !it.trailerChecked || !it.ssChecked)) {
            card.classList.add("is-loading-vid");
            const fetched = await fetchHoverMedia(appid);
            if (seq !== activeSeq || activeCard !== card || !document.body.contains(card)) return;
            url = fetched.trailer;
            shots = fetched.screenshots;
        }
        if (!url) {
            startSlideshow(card, media, shots, seq);
            return;
        }
        card.classList.add("is-loading-vid");
        const vid = document.createElement("video");
        vid.className = "sd-sp-vid";
        vid.muted = true;
        vid.autoplay = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.preload = "auto";
        vid.disablePictureInPicture = true;
        vid.addEventListener("playing", () => {
            if (seq !== activeSeq) return;
            card.classList.remove("is-loading-vid");
            vid.classList.add("is-ready");
        }, { once: true });
        vid.addEventListener("error", async () => {
            if (seq !== activeSeq) return;
            try { vid.remove(); } catch (e) {}
            if (activeVid === vid) activeVid = null;
            if (!shots.length) {
                const fetched = await fetchHoverMedia(appid);
                if (seq !== activeSeq || activeCard !== card) return;
                shots = fetched.screenshots;
            }
            startSlideshow(card, media, shots, seq);
        }, { once: true });
        vid.src = url;
        activeVid = vid;
        media.appendChild(vid);
        try {
            const p = vid.play();
            if (p && typeof p.catch === "function") p.catch(() => { card.classList.remove("is-loading-vid"); });
        } catch (e) { card.classList.remove("is-loading-vid"); }
    }

    let bodyLockH = 0;
    function lockBodyHeight() {
        if (!bodyEl) return;
        const h = Math.round(bodyEl.getBoundingClientRect().height);
        if (h > bodyLockH && h > 200) {
            bodyLockH = h;
            bodyEl.style.minHeight = h + "px";
        }
    }
    function maybeReleaseBodyHeight() {
        if (!bodyEl || !bodyLockH) return;
        if (state.loadingMore || data.browse.loading) return;
        const prevMin = bodyEl.style.minHeight;
        bodyEl.style.minHeight = "";
        const natH = Math.round(bodyEl.getBoundingClientRect().height);
        if (natH >= bodyLockH || window.scrollY <= 80) {
            bodyLockH = 0;
        } else {
            bodyEl.style.minHeight = prevMin;
        }
    }

    /* Full rows of cards in the grid, also with the Wide store. */
    const inRow = () => (state.view === "list" ? 4 : Number(getComputedStyle(document.documentElement).getPropertyValue("--sd-store-cols")) || 4);
    [1600, 1950].forEach((w) => matchMedia("(min-width: " + w + "px)").addEventListener("change", () => { if (state.view !== "list" && state.tab === "overview") renderBody(); }));

    const fromServer = () => state.tab === "browse" || (state.tab === "overview" && (!!state.fCat || state.fLang >= 0 || state.fDeal === "ea") && (!state.fDeal || state.fDeal === "ea"));
    const moreOnServer = () => data.browse.ids.length < data.browse.total && data.browse.ids.length < 300;

    /* Shows the first n games of a list and loads what is missing. */
    function showUpTo(n) {
        state.shown = n;
        if (fromServer()) {
            if (moreOnServer() && applyFiltersAndSort(itemsFromIds(data.browse.ids)).length < n) fetchBrowsePage(false);
            else renderBody();
            return;
        }
        if (state.tab !== "wishlist" || data.wishlistAllLoaded) { renderBody(); return; }
        state.loadingMore = true;
        renderBody();
        hydrateIds(data.wishlistOnSale.slice(0, state.shown), true).then(() => {
            state.loadingMore = false;
            renderBody();
        });
    }

    function renderBody() {
        stopHoverPreview();
        if (!bodyEl) return;
        const savedY = window.scrollY;
        const hasFilter = hasExplicitViewFilter();

        if (state.tab === "events") {
            bodyEl.innerHTML =
                "<section>" +
                  '<div class="sd-sp-sec-head"><h2 class="sd-sp-sec-title"><strong>' + esc(T.secEvents) + "</strong></h2></div>" +
                  (eventsMarkup() || '<div class="sd-sp-empty">' + esc(T.empty) + "</div>") +
                "</section>";
            return;
        }

        if (state.tab === "overview" && !hasFilter) {
            const vrKeep = (i) => !state.fHideVr || !i.isVrOnly;
            const row = inRow();
            const picks = itemsFromIds(data.topPicks).filter(vrKeep).slice(0, row);
            const usedIds = new Set(picks.map((i) => i.id));
            const wishRow = itemsFromIds(data.wishlistOnSale).filter((i) => !usedIds.has(i.id) && vrKeep(i)).slice(0, row);
            wishRow.forEach((i) => usedIds.add(i.id));
            const shelfIds = shelfIdsFor(state.shelf);
            const rawShelf = itemsFromIds(shelfIds).filter(vrKeep);
            const freshShelf = rawShelf.filter((i) => !usedIds.has(i.id));
            const shelfItems = (freshShelf.length >= row ? freshShelf : rawShelf).slice(0, row * 2);
            const shelfTabs = [
                ["hot", T.shelfHot],
                ["top", T.shelfTop],
                ["rated", T.shelfRated],
                ["deep90", T.shelfDeep90],
                ["first", T.shelfFirst],
                ["ending", T.shelfEnding],
            ];

            bodyEl.innerHTML =
                (picks.length ? (
                    "<section>" +
                      '<div class="sd-sp-sec-head">' +
                        '<h2 class="sd-sp-sec-title"><strong>' + esc(T.secPicks) + "</strong></h2>" +
                        '<span style="font-size:12px;color:var(--sp-muted)">' + esc(T.secPicksSub) + "</span>" +
                      "</div>" +
                      renderListMarkup(picks) +
                    "</section>"
                ) : "") +
                (wishRow.length ? (
                    "<section>" +
                      '<div class="sd-sp-sec-head">' +
                        '<h2 class="sd-sp-sec-title"><strong>' + esc(T.secWish) + "</strong></h2>" +
                        '<button type="button" class="sd-sp-link" data-jump="wishlist">' + esc(T.seeAll(data.wishlistOnSale.length || wishRow.length)) + "</button>" +
                      "</div>" +
                      renderListMarkup(wishRow) +
                    "</section>"
                ) : "") +
                "<section>" +
                  '<div class="sd-sp-sec-head">' +
                    '<h2 class="sd-sp-sec-title"><strong>' + esc(T.secShelf) + "</strong></h2>" +
                    '<div class="sd-sp-shelf-tabs">' +
                      shelfTabs.map(([k, lbl]) => '<button type="button" class="sd-sp-chip' + (state.shelf === k ? " is-on" : "") + '" data-shelf="' + esc(k) + '">' + esc(lbl) + "</button>").join("") +
                    "</div>" +
                  "</div>" +
                  (shelfItems.length ? renderListMarkup(shelfItems) : '<div class="sd-sp-grid"><div class="sd-sp-skel"></div><div class="sd-sp-skel"></div><div class="sd-sp-skel"></div><div class="sd-sp-skel"></div></div>') +
                "</section>" +
                (data.events.length ? (
                    "<section>" +
                      '<div class="sd-sp-sec-head"><h2 class="sd-sp-sec-title"><strong>' + esc(T.secEvents) + "</strong></h2></div>" +
                      eventsMarkup() +
                    "</section>"
                ) : "");
            if (shelfIds.length && shelfItems.length < Math.min(8, shelfIds.length)) {
                hydrateIds(shelfIds.slice(0, 16), true).then((n) => { if (n) renderBody(); });
            }
            ensureVisibleReviews(picks.concat(wishRow, shelfItems));
            maybeReleaseBodyHeight();
            if (Math.abs(window.scrollY - savedY) > 2) window.scrollTo(0, savedY);
            observeListRows();
            return;
        }

        if (fromServer()) {
            const full = applyFiltersAndSort(itemsFromIds(data.browse.ids));
            const list = full.slice(0, state.shown);
            const canMore = full.length > state.shown || moreOnServer();
            const headTitle = state.fCat ? (state.fSub ? state.fCat.label + " › " + state.fSub.label : state.fCat.label) : T.tabBrowse;
            bodyEl.innerHTML =
                "<section>" +
                  '<div class="sd-sp-sec-head">' +
                    '<h2 class="sd-sp-sec-title"><strong>' + esc(headTitle) + "</strong> · " + esc(T.gamesCount(data.browse.total || list.length)) + "</h2>" +
                    (hasFilter ? '<button type="button" class="sd-sp-link" data-action="clear">' + esc(T.clearFilters) + "</button>" : "") +
                  "</div>" +
                  (data.browse.loading && !list.length
                      ? '<div class="sd-sp-grid">' + '<div class="sd-sp-skel"></div>'.repeat(8) + "</div>"
                      : renderListMarkup(list)) +
                  (canMore ? '<div class="sd-sp-more-wrap"><button type="button" class="sd-sp-more" data-action="more"' + (data.browse.loading ? " disabled" : "") + ">" + esc(data.browse.loading ? T.loading : T.loadMore) + "</button></div>" : "") +
                "</section>";
            ensureVisibleReviews(list);
            maybeReleaseBodyHeight();
            if (Math.abs(window.scrollY - savedY) > 2) window.scrollTo(0, savedY);
            observeListRows();
            return;
        }

        let title = T.tabBrowse;
        let sourceIds = null;
        let baseList = null;
        let canMoreWish = false;
        let totalMatched = 0;

        if (state.tab === "wishlist") {
            title = T.secWish;
            const needAll = state.sort !== "featured" || activeFilterCount() > 0 || !!state.query;
            if (needAll && !data.wishlistAllLoaded) {
                bodyEl.innerHTML =
                    "<section>" +
                      '<div class="sd-sp-sec-head">' +
                        '<h2 class="sd-sp-sec-title"><strong>' + esc(title) + "</strong> · " + esc(T.loadingWish) + "</h2>" +
                      "</div>" +
                      '<div class="sd-sp-grid">' + '<div class="sd-sp-skel"></div>'.repeat(8) + "</div>" +
                    "</section>";
                hydrateAllWishlist().then(() => { updateHeaderStats(); renderBody(); });
                return;
            }
            if (data.wishlistAllLoaded) {
                const full = applyFiltersAndSort(itemsFromIds(data.wishlistOnSale));
                totalMatched = full.length;
                baseList = full.slice(0, state.shown);
                canMoreWish = state.shown < full.length;
            } else {
                sourceIds = data.wishlistOnSale.slice(0, state.shown);
                baseList = applyFiltersAndSort(itemsFromIds(sourceIds));
                totalMatched = data.wishlistOnSale.length;
                canMoreWish = state.shown < data.wishlistOnSale.length;
            }
        } else if (state.tab === "fresh") {
            title = T.tabFresh;
            sourceIds = data.reasons.first.concat(data.reasons.ending, data.reasons.fresh);
            baseList = applyFiltersAndSort(itemsFromIds(sourceIds));
            totalMatched = baseList.length;
        } else if (state.tab === "deep") {
            title = T.tabDeep;
            sourceIds = data.reasons.deep90;
            const combined = itemsFromIds(sourceIds).concat(allDiscountedItems().filter((i) => i.pct >= 75));
            const seen = new Set();
            baseList = applyFiltersAndSort(combined.filter((i) => (seen.has(i.id) ? false : (seen.add(i.id), true))));
            totalMatched = baseList.length;
        } else {
            title = T.tabOverview;
            if (state.fDeal === "topSeller") sourceIds = data.reasons.topSeller.concat(data.reasons.regionalTop);
            else if (state.fDeal === "hot") sourceIds = data.reasons.hot;
            else if (state.fDeal === "rated") sourceIds = data.reasons.rated;
            else if (state.fDeal === "fresh") sourceIds = data.reasons.fresh;
            else if (state.fDeal === "first") sourceIds = data.reasons.first;
            else if (state.fDeal === "ending") sourceIds = data.reasons.ending;
            else if (state.fDeal === "updated") sourceIds = data.reasons.updated;
            baseList = applyFiltersAndSort(allDiscountedItems());
            totalMatched = baseList.length;
        }
        if (state.tab !== "wishlist") {
            canMoreWish = baseList.length > state.shown;
            baseList = baseList.slice(0, state.shown);
        }

        const list = baseList;
        bodyEl.innerHTML =
            "<section>" +
              '<div class="sd-sp-sec-head">' +
                '<h2 class="sd-sp-sec-title"><strong>' + esc(title) + "</strong> · " + esc(T.gamesCount(totalMatched)) + "</h2>" +
                (hasFilter ? '<button type="button" class="sd-sp-link" data-action="clear">' + esc(T.clearFilters) + "</button>" : "") +
              "</div>" +
              (state.loadingMore && !list.length
                  ? '<div class="sd-sp-grid">' + '<div class="sd-sp-skel"></div>'.repeat(8) + "</div>"
                  : renderListMarkup(list)) +
              (canMoreWish ? '<div class="sd-sp-more-wrap"><button type="button" class="sd-sp-more" data-action="more"' + (state.loadingMore ? " disabled" : "") + ">" + esc(state.loadingMore ? T.loading : T.loadMore) + "</button></div>" : "") +
            "</section>";

        if (sourceIds && sourceIds.length) {
            const missing = sourceIds.filter((id) => !data.items.has(Number(id)));
            if (missing.length) {
                state.loadingMore = true;
                hydrateIds(missing.slice(0, 48), true).then((n) => {
                    state.loadingMore = false;
                    if (n) { updateHeaderStats(); renderBody(); }
                });
            }
        }
        ensureVisibleReviews(list);
        maybeReleaseBodyHeight();
        if (Math.abs(window.scrollY - savedY) > 2) window.scrollTo(0, savedY);
        observeListRows();
    }

    function sortLabel(key) {
        if (key === "discount") return T.sortDiscount;
        if (key === "price") return T.sortPrice;
        if (key === "rating") return T.sortRating;
        if (key === "ending") return T.sortEnding;
        return T.sortFeatured;
    }

    function dealLabel(key) {
        if (key === "hot") return T.chipHot;
        if (key === "topSeller") return T.chipTop;
        if (key === "rated") return T.chipRated;
        if (key === "fresh") return T.chipFresh;
        if (key === "first") return T.chipFirst;
        if (key === "ending") return T.chipEnding;
        if (key === "updated") return T.badgeUpd;
        if (key === "ea") return T.chipEa;
        return "";
    }

    function fitFilterPopover() {
        const fltPop = rootEl && rootEl.querySelector("#sd-sp-filter-pop");
        if (!fltPop || !fltPop.classList.contains("is-open")) return;
        const hasCat = !!fltPop.querySelector(".sd-sp-fcol-r");
        fltPop.classList.toggle("is-wide", hasCat && window.innerWidth >= 740);
    }

    function renderCatSection() {
        const box = rootEl && rootEl.querySelector("#sd-sp-cat-box");
        if (!box) return;
        const nodes = data.taxonomy[state.fCatTab] || [];
        const pills = nodes.map((n) => {
            const on = state.fCat && state.fCat.key === n.key;
            return '<button type="button" class="sd-sp-fpill' + (on ? " is-on" : "") + '" data-fcat="' + esc(n.key) + '">' + esc(n.label) + "</button>";
        }).join("");
        let subHtml = "";
        if (state.fCat && nodes.some((n) => n.key === state.fCat.key) && state.fCat.children && state.fCat.children.length) {
            subHtml =
                '<div class="sd-sp-fsub">' +
                  '<div class="sd-sp-fsub-lbl">' + esc(state.fCat.label + " · " + T.fSubPrefix) + "</div>" +
                  '<div class="sd-sp-fpills">' +
                    state.fCat.children.map((c) => {
                        const on = state.fSub && state.fSub.key === c.key;
                        return '<button type="button" class="sd-sp-fpill' + (on ? " is-on" : "") + '" data-fsub="' + esc(c.key) + '">' + esc(c.label) + "</button>";
                    }).join("") +
                  "</div>" +
                "</div>";
        }
        box.innerHTML = '<div class="sd-sp-fpills">' + pills + "</div>" + subHtml;
    }

    function syncControlUI() {
        if (!rootEl) return;
        rootEl.querySelectorAll(".sd-sp-tab").forEach((b) => b.classList.toggle("is-on", b.dataset.tab === state.tab));

        const sortBtn = rootEl.querySelector("#sd-sp-sort-btn");
        const sortPop = rootEl.querySelector("#sd-sp-sort-pop");
        if (sortBtn) {
            sortBtn.classList.toggle("is-open", state.openPop === "sort");
            sortBtn.classList.toggle("has-val", state.sort !== "featured");
            const lbl = sortBtn.querySelector(".sd-sp-sort-lbl");
            if (lbl) lbl.textContent = sortLabel(state.sort);
            const arr = sortBtn.querySelector(".sd-sp-sort-dir-ic");
            if (arr) arr.textContent = state.sortDir === "asc" ? "↑" : "↓";
        }
        if (sortPop) {
            sortPop.classList.toggle("is-open", state.openPop === "sort");
            sortPop.querySelectorAll(".sd-sp-sort-item").forEach((b) => b.classList.toggle("is-on", b.dataset.sort === state.sort));
            const dirBox = sortPop.querySelector(".sd-sp-dir");
            if (dirBox) {
                dirBox.classList.toggle("is-dis", state.sort === "featured");
                dirBox.querySelectorAll("button").forEach((b) => b.classList.toggle("is-on", b.dataset.dir === state.sortDir));
            }
        }

        const fCount = activeFilterCount();
        const fltBtn = rootEl.querySelector("#sd-sp-filter-btn");
        const fltPop = rootEl.querySelector("#sd-sp-filter-pop");
        if (fltBtn) {
            fltBtn.classList.toggle("is-open", state.openPop === "filter");
            fltBtn.classList.toggle("has-val", fCount > 0);
            const badge = fltBtn.querySelector(".sd-sp-mbtn-n");
            if (badge) {
                badge.textContent = String(fCount);
                badge.style.display = fCount > 0 ? "" : "none";
            }
        }
        if (fltPop) {
            fltPop.classList.toggle("is-open", state.openPop === "filter");
            const hw = fltPop.querySelector('[data-ftoggle="hidewish"]');
            if (hw) {
                const dis = state.tab === "wishlist";
                hw.classList.toggle("is-on", !dis && state.fHideWish);
                hw.disabled = dis;
            }
            const hv = fltPop.querySelector('[data-ftoggle="hidevr"]');
            if (hv) hv.classList.toggle("is-on", state.fHideVr);
            const hea = fltPop.querySelector('[data-ftoggle="hideea"]');
            if (hea) hea.classList.toggle("is-on", state.fHideEa);
            fltPop.querySelectorAll("[data-fdeal]").forEach((b) => b.classList.toggle("is-on", b.dataset.fdeal === state.fDeal));
            fltPop.querySelectorAll("[data-flang]").forEach((b) => b.classList.toggle("is-on", Number(b.dataset.flang) === state.fLang));
            const lsel = fltPop.querySelector("select[data-langsel]");
            if (lsel) {
                const isMore = state.fLang >= 0 && !LANG_QUICK.some((l) => l.id === state.fLang);
                lsel.value = isMore ? String(state.fLang) : "";
                lsel.classList.toggle("is-on", isMore);
            }
            updateSliderInPlace("price");
            updateSliderInPlace("disc");
            fltPop.querySelectorAll("[data-fcattab]").forEach((b) => b.classList.toggle("is-on", b.dataset.fcattab === state.fCatTab));
            renderCatSection();
            fitFilterPopover();
        }

        const activeWrap = rootEl.querySelector("#sd-sp-active-chips");
        if (activeWrap) {
            const pills = [];
            if (state.fHideWish && state.tab !== "wishlist") pills.push('<button type="button" class="sd-sp-achip is-excl" data-rm="hidewish">− ' + esc(T.fHideWish) + "<span>×</span></button>");
            if (state.fHideVr) pills.push('<button type="button" class="sd-sp-achip is-excl" data-rm="hidevr">− ' + esc(T.fHideVr) + "<span>×</span></button>");
            if (state.fHideEa) pills.push('<button type="button" class="sd-sp-achip is-excl" data-rm="hideea">− ' + esc(T.fHideEa) + "<span>×</span></button>");
            if (state.fDeal) pills.push('<button type="button" class="sd-sp-achip" data-rm="deal">' + esc(dealLabel(state.fDeal)) + "<span>×</span></button>");
            if (state.fMaxPrice) pills.push('<button type="button" class="sd-sp-achip" data-rm="price">≤ ' + esc(priceLabelFor(state.fMaxPrice)) + "<span>×</span></button>");
            if (state.fMinDisc) pills.push('<button type="button" class="sd-sp-achip" data-rm="disc">' + (TR ? "%" + state.fMinDisc + "+" : "≥ " + state.fMinDisc + "%") + "<span>×</span></button>");
            if (state.fLang >= 0) pills.push('<button type="button" class="sd-sp-achip" data-rm="lang">' + esc(LANG_BY_ID.get(state.fLang) || String(state.fLang)) + "<span>×</span></button>");
            if (state.fCat) {
                const cLbl = state.fSub ? (state.fCat.label + " › " + state.fSub.label) : state.fCat.label;
                pills.push('<button type="button" class="sd-sp-achip" data-rm="cat">' + esc(cLbl) + "<span>×</span></button>");
            }
            if (state.query) pills.push('<button type="button" class="sd-sp-achip" data-rm="query">“' + esc(state.query) + "”<span>×</span></button>");
            if (pills.length) {
                pills.push('<button type="button" class="sd-sp-pop-reset" data-action="clear">' + esc(T.filterReset) + "</button>");
                activeWrap.innerHTML = pills.join("");
            } else {
                activeWrap.innerHTML = "";
            }
            activeWrap.classList.toggle("has-any", pills.length > 0 && state.tab !== "events");
        }

        const vBtn = rootEl.querySelector("#sd-sp-vbtn"), vPop = rootEl.querySelector("#sd-sp-vpop");
        if (vBtn && vPop) {
            const open = state.openPop === "view", shelves = state.tab === "overview" && !hasExplicitViewFilter();
            vBtn.innerHTML = state.view === "list" ? ICON_ROWS : ICON_TILES;
            vBtn.classList.toggle("is-open", open);
            vPop.classList.toggle("is-open", open);
            if (open && window.sdGameData) vPop.innerHTML = window.sdGameData.viewMenu(state.view, shelves ? 0 : state.per);
        }
        const ctrlsEl = rootEl.querySelector(".sd-sp-controls");
        if (ctrlsEl) ctrlsEl.style.display = state.tab === "events" ? "none" : "";
    }

    function setTab(tab) {
        lockBodyHeight();
        const savedY = window.scrollY;
        state.tab = tab;
        state.shown = state.per;
        syncControlUI();
        if (tab === "browse") fetchBrowsePage(false);
        else renderBody();
        if (Math.abs(window.scrollY - savedY) > 2) window.scrollTo(0, savedY);
        if (tab === "wishlist") {
            const batch = data.wishlistOnSale.slice(0, state.shown);
            hydrateIds(batch, true).then((n) => { if (n) { updateHeaderStats(); renderBody(); } });
        } else if (tab === "fresh") {
            hydrateIds(data.reasons.first.concat(data.reasons.ending, data.reasons.fresh).slice(0, 48), true).then((n) => { if (n) renderBody(); });
        } else if (tab === "deep") {
            hydrateIds(data.reasons.deep90.slice(0, 48), true).then((n) => { if (n) renderBody(); });
        }
    }

    function setClassicMode(on) {
        state.classic = !!on;
        try { localStorage.setItem(LS_CLASSIC, state.classic ? "1" : "0"); } catch (e) {}
        document.documentElement.classList.toggle("sd-sp", !state.classic);
        document.documentElement.classList.toggle("sd-sp-classic", state.classic);
        if (rootEl) rootEl.style.display = state.classic ? "none" : "";
    }

    function markNativeNodes() {
        Array.prototype.forEach.call(document.body.children, (ch) => {
            if (!ch || ch.nodeType !== 1) return;
            if (ch.id === "sd-sp-root" || ch.id === "sd-sp-restore" || ch.id === "sd-sp-toast" || ch.id === "sd-dn-sky" || ch.classList.contains("sd-try-tip")) return;
            if (/^(SCRIPT|STYLE|LINK)$/i.test(ch.tagName)) return;
            if (ch.getAttribute("data-sd-sp-native") !== "1") ch.setAttribute("data-sd-sp-native", "1");
        });
    }

    function isReactHydrated() {
        try {
            const keys = Object.keys(document);
            for (let i = 0; i < keys.length; i++) {
                if (keys[i].indexOf("__reactContainer$") === 0) return true;
            }
        } catch (e) {}
        return false;
    }

    function ensureAttached() {
        if (!rootEl || !restoreBtn) return;
        const wantSp = !state.classic;
        const wantCls = !!state.classic;
        const cl = document.documentElement.classList;
        if (cl.contains("sd-sp") !== wantSp) cl.toggle("sd-sp", wantSp);
        if (cl.contains("sd-sp-classic") !== wantCls) cl.toggle("sd-sp-classic", wantCls);
        if (document.body) {
            if (!document.body.contains(rootEl)) document.body.prepend(rootEl);
            if (!document.body.contains(restoreBtn)) document.body.appendChild(restoreBtn);
            if (!state.classic) markNativeNodes();
        }
    }

    function mount() {
        if (!parseSSR()) return false;
        trySessionPriceStops();
        trySessionTop100();
        markNativeNodes();

        restoreBtn = document.createElement("button");
        restoreBtn.id = "sd-sp-restore";
        restoreBtn.type = "button";
        restoreBtn.textContent = T.backBahadex;
        restoreBtn.addEventListener("click", () => setClassicMode(false));
        document.body.appendChild(restoreBtn);

        toastEl = document.createElement("div");
        toastEl.id = "sd-sp-toast";
        toastEl.addEventListener("click", (e) => {
            const o = e.target.closest("[data-open]");
            if (o) { window.location.href = o.dataset.open; return; }
            const u = e.target.closest("[data-undo-ign]");
            if (u) setIgnoredApp(Number(u.dataset.undoIgn), true);
        });
        document.body.appendChild(toastEl);

        rootEl = document.createElement("div");
        rootEl.id = "sd-sp-root";

        const countdown = formatSaleCountdown();
        const ic = (p) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>";
        const exclPills =
            '<button type="button" class="sd-sp-fpill is-excl" data-ftoggle="hidewish">' + esc(T.fHideWish) + "</button>" +
            '<button type="button" class="sd-sp-fpill is-excl" data-ftoggle="hidevr">' + esc(T.fHideVr) + "</button>" +
            '<button type="button" class="sd-sp-fpill is-excl" data-ftoggle="hideea">' + esc(T.fHideEa) + "</button>";
        const dealPills = [
            data.reasonSets.hot.size ? ['<button type="button" class="sd-sp-fpill" data-fdeal="hot">' + esc(T.chipHot) + "</button>"] : [],
            (data.reasonSets.topSeller.size || data.reasonSets.regionalTop.size) ? ['<button type="button" class="sd-sp-fpill" data-fdeal="topSeller">' + esc(T.chipTop) + "</button>"] : [],
            data.reasonSets.rated.size ? ['<button type="button" class="sd-sp-fpill" data-fdeal="rated">' + esc(T.chipRated) + "</button>"] : [],
            data.reasonSets.fresh.size ? ['<button type="button" class="sd-sp-fpill" data-fdeal="fresh">' + esc(T.chipFresh) + "</button>"] : [],
            ['<button type="button" class="sd-sp-fpill" data-fdeal="first">' + esc(T.chipFirst) + "</button>"],
            ['<button type="button" class="sd-sp-fpill" data-fdeal="ending">' + esc(T.chipEnding) + "</button>"],
            data.reasonSets.updated.size ? ['<button type="button" class="sd-sp-fpill" data-fdeal="updated">' + esc(T.badgeUpd) + "</button>"] : [],
            ['<button type="button" class="sd-sp-fpill" data-fdeal="ea">' + esc(T.chipEa) + "</button>"],
        ].flat().join("");
        const langSecHtml =
            '<div class="sd-sp-pop-div"></div>' +
            '<div class="sd-sp-pop-sec">' + esc(T.fSecLang) + "</div>" +
            '<div class="sd-sp-fpills">' +
              LANG_QUICK.map((l) =>
                  '<button type="button" class="sd-sp-fpill" data-flang="' + l.id + '">' + esc(l.label) + "</button>"
              ).join("") +
              '<select class="sd-sp-langsel" data-langsel="1" aria-label="' + esc(T.fSecLang) + '">' +
                '<option value="">' + esc(T.langOther) + "</option>" +
                LANG_MORE.map((l) => '<option value="' + l.id + '">' + esc(l.label) + "</option>").join("") +
              "</select>" +
            "</div>";
        const hasTax = data.taxonomy.genre.length || data.taxonomy.theme.length || data.taxonomy.feature.length || data.taxonomy.yours.length;

        rootEl.innerHTML =
            '<header class="sd-sp-hero">' +
              (data.bannerSrc ? '<div class="sd-sp-hero-art" style="background-image:url(\'' + esc(data.bannerSrc) + '\')"></div>' : "") +
              '<div class="sd-sp-hero-glow"></div>' +
              '<div class="sd-sp-hero-top">' +
                '<div class="sd-sp-hero-meta">' +
                  (data.seasonLabel ? '<span class="sd-sp-pill"><span class="sd-sp-pill-dot"></span>' + esc(data.seasonLabel) + "</span>" : "") +
                  (countdown ? "<span>" + esc(countdown) + "</span>" : "") +
                "</div>" +
                '<button type="button" class="sd-sp-classic-btn" id="sd-sp-classic">' + esc(T.steamClassic) + "</button>" +
              "</div>" +
              '<div class="sd-sp-hero-main">' +
                '<div class="sd-sp-hero-left">' +
                  "<h1>" + esc(T.title) + "</h1>" +
                  '<p class="sd-sp-hero-sub">' + esc(T.sub) + "</p>" +
                "</div>" +
                '<div class="sd-sp-hero-right">' +
                  '<button type="button" class="sd-sp-stat" data-k="wishlist" data-jump="wishlist"><div class="sd-sp-stat-k">' + esc(T.statWish) + '</div><div class="sd-sp-stat-v" id="sd-sp-sw">–</div><div class="sd-sp-stat-l">' + esc(T.statWishGo) + "</div></button>" +
                  '<button type="button" class="sd-sp-stat" data-k="first" data-jump="fresh"><div class="sd-sp-stat-k">' + esc(T.statFirst) + '</div><div class="sd-sp-stat-v" id="sd-sp-sf">–</div><div class="sd-sp-stat-l">' + esc(T.statFirstGo) + "</div></button>" +
                  '<button type="button" class="sd-sp-stat" data-k="deep" data-jump="deep"><div class="sd-sp-stat-k">' + esc(T.statDeep) + '</div><div class="sd-sp-stat-v" id="sd-sp-sd">–</div><div class="sd-sp-stat-l">' + esc(T.statDeepGo) + "</div></button>" +
                "</div>" +
              "</div>" +
            "</header>" +

            '<div class="sd-sp-bar">' +
              '<div class="sd-sp-bar-top">' +
                '<nav class="sd-sp-tabs">' +
                  '<button type="button" class="sd-sp-tab is-on" data-tab="overview">' + esc(T.tabOverview) + "</button>" +
                  '<button type="button" class="sd-sp-tab" data-tab="wishlist">' + esc(T.tabWishlist) + '<span class="sd-sp-tab-n" id="sd-sp-twn">0</span></button>' +
                  '<button type="button" class="sd-sp-tab" data-tab="fresh">' + esc(T.tabFresh) + "</button>" +
                  '<button type="button" class="sd-sp-tab" data-tab="deep">' + esc(T.tabDeep) + "</button>" +
                  (data.events.length ? '<button type="button" class="sd-sp-tab" data-tab="events">' + esc(T.tabEvents) + "</button>" : "") +
                  '<button type="button" class="sd-sp-tab" data-tab="browse">' + esc(T.tabBrowse) + "</button>" +
                "</nav>" +
                '<div class="sd-sp-controls">' +
                  '<div class="sd-sp-search-wrap" id="sd-sp-swrap">' +
                    '<button type="button" class="sd-sp-search-btn" id="sd-sp-sbtn" title="' + esc(T.searchPh) + '">' + ic('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>') + "</button>" +
                    '<input type="search" class="sd-sp-search" id="sd-sp-q" placeholder="' + esc(T.searchPh) + '" />' +
                  "</div>" +
                  '<div class="sd-sp-menu-wrap">' +
                    '<button type="button" class="sd-sp-mbtn" id="sd-sp-sort-btn" data-pop="sort">' +
                      '<span class="sd-sp-sort-dir-ic" style="color:var(--sp-ac-t);font-weight:700">↓</span>' +
                      '<span class="sd-sp-sort-lbl">' + esc(T.sortFeatured) + "</span>" +
                      '<svg class="sd-sp-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>' +
                    "</button>" +
                    '<div class="sd-sp-pop" id="sd-sp-sort-pop">' +
                      '<div class="sd-sp-pop-head">' +
                        '<span class="sd-sp-pop-title">' + esc(T.sortTitle) + "</span>" +
                        '<div class="sd-sp-dir">' +
                          '<button type="button" data-dir="asc">↑ ' + esc(T.sortAsc) + "</button>" +
                          '<button type="button" data-dir="desc">↓ ' + esc(T.sortDesc) + "</button>" +
                        "</div>" +
                      "</div>" +
                      '<div class="sd-sp-sort-list">' +
                        '<button type="button" class="sd-sp-sort-item is-on" data-sort="featured"><span class="sd-sp-sort-l">' + ic('<path d="M12 3.5l2.4 5 5.6.8-4 4 1 5.6L12 16.3l-5 2.6 1-5.6-4-4 5.6-.8z"/>') + esc(T.sortFeatured) + '</span><span class="sd-sp-sort-chk">✓</span></button>' +
                        '<button type="button" class="sd-sp-sort-item" data-sort="discount"><span class="sd-sp-sort-l">' + ic('<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.2" cy="9.2" r="1" fill="currentColor" stroke="none"/><circle cx="14.8" cy="14.8" r="1" fill="currentColor" stroke="none"/>') + esc(T.sortDiscount) + '</span><span class="sd-sp-sort-chk">✓</span></button>' +
                        '<button type="button" class="sd-sp-sort-item" data-sort="price"><span class="sd-sp-sort-l">' + ic('<path d="M12 3v18M16.5 7.5c0-1.8-2-3-4.5-3s-4.5 1.2-4.5 3 2 2.8 4.5 3.3 4.5 1.5 4.5 3.5-2 3.2-4.5 3.2-4.5-1.3-4.5-3.2"/>') + esc(T.sortPrice) + '</span><span class="sd-sp-sort-chk">✓</span></button>' +
                        '<button type="button" class="sd-sp-sort-item" data-sort="rating"><span class="sd-sp-sort-l">' + ic('<rect x="3.6" y="10.4" width="3.7" height="9.2" rx="1.2"/><path d="M7.3 11.5l3.5-6.4a1.75 1.75 0 0 1 3.2 1.3l-.9 3.8h4.9a2.1 2.1 0 0 1 2 2.6l-1.3 5.2a2.1 2.1 0 0 1-2 1.6H7.3"/>') + esc(T.sortRating) + '</span><span class="sd-sp-sort-chk">✓</span></button>' +
                        '<button type="button" class="sd-sp-sort-item" data-sort="ending"><span class="sd-sp-sort-l">' + ic('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5l3 2"/>') + esc(T.sortEnding) + '</span><span class="sd-sp-sort-chk">✓</span></button>' +
                      "</div>" +
                    "</div>" +
                  "</div>" +
                  '<div class="sd-sp-menu-wrap">' +
                    '<button type="button" class="sd-sp-mbtn" id="sd-sp-filter-btn" data-pop="filter">' +
                      ic('<path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/>') +
                      "<span>" + esc(T.filterBtn) + "</span>" +
                      '<span class="sd-sp-mbtn-n" style="display:none">0</span>' +
                    "</button>" +
                    '<div class="sd-sp-pop sd-sp-pop-filter" id="sd-sp-filter-pop">' +
                      '<div class="sd-sp-pop-head">' +
                        '<span class="sd-sp-pop-title">' + esc(T.filterTitle) + "</span>" +
                        '<button type="button" class="sd-sp-pop-reset" data-action="clear">' + esc(T.filterReset) + "</button>" +
                      "</div>" +
                      '<div class="sd-sp-fcols">' +
                        '<div class="sd-sp-fcol-l">' +
                          '<div id="sd-sp-sl-price-host">' + renderSliderHtml("price") + "</div>" +
                          '<div id="sd-sp-sl-disc-host">' + renderSliderHtml("disc") + "</div>" +
                          '<div class="sd-sp-pop-div"></div>' +
                          '<div class="sd-sp-pop-sec">' + esc(T.fSecExcl) + "</div>" +
                          '<div class="sd-sp-fpills">' + exclPills + "</div>" +
                          '<div class="sd-sp-pop-div"></div>' +
                          '<div class="sd-sp-pop-sec">' + esc(T.fSecDeal) + "</div>" +
                          '<div class="sd-sp-fpills">' + dealPills + "</div>" +
                        "</div>" +
                        (hasTax ? (
                            '<div class="sd-sp-pop-div sd-sp-fcol-div"></div>' +
                            '<div class="sd-sp-fcol-r">' +
                              '<div class="sd-sp-pop-sec">' + esc(T.fSecCat) + "</div>" +
                              '<div class="sd-sp-ftabs">' +
                                '<button type="button" class="sd-sp-ftab is-on" data-fcattab="genre">' + esc(T.catGenre) + "</button>" +
                                '<button type="button" class="sd-sp-ftab" data-fcattab="theme">' + esc(T.catTheme) + "</button>" +
                                '<button type="button" class="sd-sp-ftab" data-fcattab="feature">' + esc(T.catFeature) + "</button>" +
                                '<button type="button" class="sd-sp-ftab" data-fcattab="yours">' + esc(T.catYours) + "</button>" +
                              "</div>" +
                              '<div id="sd-sp-cat-box"></div>' +
                              langSecHtml +
                            "</div>"
                        ) : (
                            '<div class="sd-sp-pop-div sd-sp-fcol-div"></div>' +
                            '<div class="sd-sp-fcol-r">' + langSecHtml.replace('<div class="sd-sp-pop-div"></div>', "") + "</div>"
                        )) +
                      "</div>" +
                    "</div>" +
                  "</div>" +
                  '<div class="sd-sp-menu-wrap">' +
                    '<button type="button" class="sd-sp-mbtn sd-vm-btn" id="sd-sp-vbtn" data-pop="view" title="' + esc(T.view) + '" aria-label="' + esc(T.view) + '"></button>' +
                    '<div class="sd-sp-pop sd-vm-pop" id="sd-sp-vpop"></div>' +
                  "</div>" +
                "</div>" +
              "</div>" +
              '<div class="sd-sp-active-chips" id="sd-sp-active-chips"></div>' +
            "</div>" +

            '<main class="sd-sp-body" id="sd-sp-body"></main>';

        document.body.prepend(rootEl);
        bodyEl = rootEl.querySelector("#sd-sp-body");
        statWishEl = rootEl.querySelector("#sd-sp-sw");
        statFirstEl = rootEl.querySelector("#sd-sp-sf");
        statDeepEl = rootEl.querySelector("#sd-sp-sd");
        tabWishN = rootEl.querySelector("#sd-sp-twn");

        const ensurePoolLangsHydrated = () => {
            if (state.fLang < 0) return;
            const need = [];
            data.items.forEach((it) => { if (it && it.pct > 0 && !it.langsChecked) need.push(it.id); });
            if (need.length) {
                hydrateIds(need, false, true).then((n) => { if (n > 0) renderBody(); });
            }
        };

        const applyChange = (refetchBrowse) => {
            state.shown = state.per;
            lockBodyHeight();
            syncControlUI();
            if (fromServer() && refetchBrowse) fetchBrowsePage(true);
            else {
                renderBody();
                ensurePoolLangsHydrated();
            }
        };

        rootEl.addEventListener("click", (e) => {
            const cartBtn = e.target.closest("[data-cart]");
            if (cartBtn) {
                e.preventDefault();
                e.stopPropagation();
                handleAddToCart(Number(cartBtn.dataset.cart), cartBtn);
                return;
            }
            const wish = e.target.closest("[data-wish]");
            if (wish) {
                e.preventDefault();
                e.stopPropagation();
                toggleWishlist(Number(wish.dataset.wish), wish);
                return;
            }
            const ign = e.target.closest("[data-ignore]");
            if (ign) {
                e.preventDefault();
                e.stopPropagation();
                setIgnoredApp(Number(ign.dataset.ignore), false);
                return;
            }
            const popBtn = e.target.closest("[data-pop]");
            if (popBtn) {
                e.stopPropagation();
                state.openPop = state.openPop === popBtn.dataset.pop ? "" : popBtn.dataset.pop;
                syncControlUI();
                return;
            }
            const viewBtn = e.target.closest(".sd-vm [data-view]");
            if (viewBtn) {
                state.view = viewBtn.dataset.view;
                try { localStorage.setItem(LS_VIEW, state.view); } catch (er) {}
                e.stopPropagation();
                syncControlUI();
                renderBody();
                return;
            }
            const perBtn = e.target.closest(".sd-vm [data-per]");
            if (perBtn) {
                state.per = Number(perBtn.dataset.per);
                try { localStorage.setItem(LS_PER, String(state.per)); } catch (er) {}
                e.stopPropagation();
                syncControlUI();
                showUpTo(state.per);
                return;
            }
            const sortItem = e.target.closest("[data-sort]");
            if (sortItem) {
                const next = sortItem.dataset.sort;
                state.sort = next;
                state.sortDir = (next === "price" || next === "ending") ? "asc" : "desc";
                state.openPop = "";
                applyChange(true);
                return;
            }
            const dirBtn = e.target.closest("[data-dir]");
            if (dirBtn) {
                state.sortDir = dirBtn.dataset.dir;
                applyChange(false);
                return;
            }
            const ftog = e.target.closest("[data-ftoggle]");
            if (ftog) {
                const k = ftog.dataset.ftoggle;
                if (k === "hidewish" && state.tab !== "wishlist") state.fHideWish = !state.fHideWish;
                else if (k === "hidevr") { state.fHideVr = !state.fHideVr; setSavedHideVr(state.fHideVr); }
                else if (k === "hideea") { state.fHideEa = !state.fHideEa; if (state.fHideEa && state.fDeal === "ea") state.fDeal = ""; }
                applyChange(k === "hidewish" || k === "hidevr" || k === "hideea");
                return;
            }
            const flang = e.target.closest("[data-flang]");
            if (flang) {
                const lv = Number(flang.dataset.flang);
                state.fLang = state.fLang === lv ? -1 : lv;
                applyChange(true);
                return;
            }
            const fdeal = e.target.closest("[data-fdeal]");
            if (fdeal) {
                const nextDeal = state.fDeal === fdeal.dataset.fdeal ? "" : fdeal.dataset.fdeal;
                state.fDeal = nextDeal;
                if (nextDeal === "ea") state.fHideEa = false;
                applyChange(nextDeal === "ea" || fdeal.dataset.fdeal === "ea");
                return;
            }
            const slTick = e.target.closest("[data-sltick]");
            if (slTick) {
                e.stopPropagation();
                const kind = slTick.dataset.sltick;
                const idx = Math.max(0, Number(slTick.dataset.idx) || 0);
                if (kind === "price") {
                    const st = priceStops[Math.min(priceStops.length - 1, idx)];
                    state.fMaxPrice = st ? st.cents : 0;
                } else {
                    state.fMinDisc = DISC_STOPS[Math.min(DISC_STOPS.length - 1, idx)] || 0;
                }
                applyChange(true);
                return;
            }
            const fcattab = e.target.closest("[data-fcattab]");
            if (fcattab) {
                e.stopPropagation();
                state.fCatTab = fcattab.dataset.fcattab;
                syncControlUI();
                return;
            }
            const fcat = e.target.closest("[data-fcat]");
            if (fcat) {
                e.stopPropagation();
                const list = data.taxonomy[state.fCatTab] || [];
                const hit = list.find((n) => n.key === fcat.dataset.fcat) || null;
                if (state.fCat && hit && state.fCat.key === hit.key) {
                    state.fCat = null;
                    state.fSub = null;
                } else {
                    state.fCat = hit;
                    state.fSub = null;
                }
                applyChange(true);
                return;
            }
            const fsub = e.target.closest("[data-fsub]");
            if (fsub && state.fCat && state.fCat.children) {
                e.stopPropagation();
                const hit = state.fCat.children.find((c) => c.key === fsub.dataset.fsub) || null;
                state.fSub = (state.fSub && hit && state.fSub.key === hit.key) ? null : hit;
                applyChange(true);
                return;
            }
            const rm = e.target.closest("[data-rm]");
            if (rm) {
                const k = rm.dataset.rm;
                if (k === "hidewish") state.fHideWish = false;
                else if (k === "hidevr") { state.fHideVr = false; setSavedHideVr(false); }
                else if (k === "hideea") state.fHideEa = false;
                else if (k === "lang") state.fLang = -1;
                else if (k === "deal") state.fDeal = "";
                else if (k === "price") state.fMaxPrice = 0;
                else if (k === "disc") state.fMinDisc = 0;
                else if (k === "cat") { state.fCat = null; state.fSub = null; }
                else if (k === "query") {
                    state.query = "";
                    const qi = rootEl.querySelector("#sd-sp-q"); if (qi) qi.value = "";
                    const sw = rootEl.querySelector("#sd-sp-swrap"); if (sw) sw.classList.remove("is-open");
                }
                applyChange(k === "price" || k === "disc" || k === "cat" || k === "query" || k === "lang" || k === "hideea" || k === "hidewish" || k === "hidevr" || k === "deal");
                return;
            }
            const tab = e.target.closest(".sd-sp-tab");
            if (tab) { state.openPop = ""; setTab(tab.dataset.tab); return; }
            const jump = e.target.closest("[data-jump]");
            if (jump) { state.openPop = ""; setTab(jump.dataset.jump); return; }
            const shelf = e.target.closest("[data-shelf]");
            if (shelf) { lockBodyHeight(); state.shelf = shelf.dataset.shelf; renderBody(); return; }
            const act = e.target.closest("[data-action]");
            if (act) {
                const a = act.dataset.action;
                if (a === "clear") {
                    state.fHideWish = false; state.fHideVr = false; setSavedHideVr(false); state.fHideEa = false;
                    state.fLang = -1; state.fDeal = ""; state.fMaxPrice = 0; state.fMinDisc = 0;
                    state.fCat = null; state.fSub = null;
                    state.query = ""; state.sort = "featured"; state.sortDir = "desc";
                    const qi = rootEl.querySelector("#sd-sp-q"); if (qi) qi.value = "";
                    const sw = rootEl.querySelector("#sd-sp-swrap"); if (sw) sw.classList.remove("is-open");
                    applyChange(true);
                } else if (a === "more") {
                    showUpTo(state.shown + state.per);
                }
            }
        });

        document.addEventListener("click", (e) => {
            if (!state.openPop) return;
            if (!e.target.closest(".sd-sp-menu-wrap")) {
                state.openPop = "";
                syncControlUI();
            }
        });
        window.addEventListener("resize", () => { if (state.openPop === "filter") fitFilterPopover(); }, { passive: true });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && state.openPop) {
                state.openPop = "";
                syncControlUI();
            } else if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/i.test((document.activeElement && document.activeElement.tagName) || "")) {
                e.preventDefault();
                const sw = rootEl.querySelector("#sd-sp-swrap");
                const qi = rootEl.querySelector("#sd-sp-q");
                if (sw && qi) { sw.classList.add("is-open"); qi.focus(); }
            }
        });

        const sWrap = rootEl.querySelector("#sd-sp-swrap");
        const sBtn = rootEl.querySelector("#sd-sp-sbtn");
        const sInp = rootEl.querySelector("#sd-sp-q");
        sBtn.addEventListener("click", () => {
            sWrap.classList.add("is-open");
            sInp.focus();
        });
        sInp.addEventListener("blur", () => {
            if (!sInp.value.trim()) sWrap.classList.remove("is-open");
        });
        let qTimer = 0;
        let slTimer = 0;
        rootEl.addEventListener("input", (e) => {
            const sl = e.target.closest("input[data-sl]");
            if (!sl) return;
            const kind = sl.dataset.sl;
            const idx = Math.max(0, Number(sl.value) || 0);
            if (kind === "price") {
                const st = priceStops[Math.min(priceStops.length - 1, idx)];
                state.fMaxPrice = st ? st.cents : 0;
            } else {
                state.fMinDisc = DISC_STOPS[Math.min(DISC_STOPS.length - 1, idx)] || 0;
            }
            syncControlUI();
            clearTimeout(slTimer);
            slTimer = setTimeout(() => applyChange(true), 150);
        });
        rootEl.addEventListener("change", (e) => {
            const lsel = e.target.closest("select[data-langsel]");
            if (lsel) {
                const nv = lsel.value === "" ? -1 : Number(lsel.value);
                state.fLang = isNaN(nv) ? -1 : nv;
                applyChange(true);
                return;
            }
            const sl = e.target.closest("input[data-sl]");
            if (!sl) return;
            clearTimeout(slTimer);
            applyChange(true);
        });
        sInp.addEventListener("input", (e) => {
            state.query = e.target.value.trim();
            state.shown = state.per;
            syncControlUI();
            clearTimeout(qTimer);
            if (state.tab === "browse") qTimer = setTimeout(() => fetchBrowsePage(true), 300);
            else renderBody();
        });
        rootEl.querySelector("#sd-sp-classic").addEventListener("click", () => setClassicMode(true));

        rootEl.addEventListener("pointerover", (e) => {
            const card = e.target.closest(".sd-sp-card");
            if (!card) return;
            if (e.relatedTarget && card.contains(e.relatedTarget)) return;
            if (activeCard && activeCard !== card) stopHoverPreview();
            clearTimeout(hoverTimer);
            clearTimeout(prefetchTimer);
            const aid = Number(card.dataset.dsAppid);
            if (aid) prefetchTimer = setTimeout(() => { fetchHoverMeta(aid); }, 90);
            hoverTimer = setTimeout(() => startHoverPreview(card), 300);
        });
        rootEl.addEventListener("pointerout", (e) => {
            const card = e.target.closest(".sd-sp-card");
            if (!card) return;
            if (e.relatedTarget && card.contains(e.relatedTarget)) return;
            clearTimeout(hoverTimer);
            clearTimeout(prefetchTimer);
            hoverTimer = 0;
            prefetchTimer = 0;
            if (activeCard === card) stopHoverPreview();
        });
        window.addEventListener("scroll", () => {
            if (activeCard || hoverTimer) stopHoverPreview();
            if (bodyLockH && window.scrollY <= 80) maybeReleaseBodyHeight();
        }, { passive: true });
        document.addEventListener("visibilitychange", () => { if (document.hidden) stopHoverPreview(); });

        setClassicMode(state.classic);
        syncControlUI();
        updateHeaderStats();
        renderBody();

        gameData().then((g) => (g ? g.all() : [])).then((rows) => {
            rows.forEach((r) => hoverMetaMap.set(r.k, r));
            if (rows.length && state.view === "list" && bodyEl) renderBody();
        });
        const initialIds = data.topPicks.concat(data.wishlistOnSale.slice(0, 12), data.reasons.hot.slice(0, 16));
        setTimeout(() => {
            loadRegionalPriceStops();
            loadTop100Map();
            hydrateIds(initialIds, true).then((n) => { if (n) renderBody(); });
        }, 120);

        new MutationObserver(() => { ensureAttached(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
        new MutationObserver(() => { ensureAttached(); }).observe(document.body, { childList: true });
        return true;
    }

    /* Wait until React has taken the page, or it wipes the theme's changes */
    ["sd-rating", "sd-rating-face"].forEach((ev) => document.addEventListener(ev, () => { if (rootEl && !state.classic) renderBody(); }));

    let tries = 0, mounted = false;
    function boot() {
        if (mounted) return;
        const hasSSR = !!(document.body && window.SSR && window.SSR.renderContext && window.SSR.renderContext.queryData);
        if (hasSSR && (isReactHydrated() || tries >= 20)) {
            mounted = true;
            const runMount = () => {
                if (!mount()) document.documentElement.classList.add("sd-sp-classic");
            };
            if (document.hidden) setTimeout(runMount, 0);
            else requestAnimationFrame(runMount);
            return;
        }
        if (tries++ < 50) setTimeout(boot, 100);
        else document.documentElement.classList.add("sd-sp-classic");
    }
    if (state.classic) document.documentElement.classList.add("sd-sp-classic");
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
    else boot();
})();
