/* Wishlist, from Steam's own data for the page. */
(function () {
    "use strict";
    if (window.__sdStoreWishlist) return;
    if (!/^\/wishlist(\/|$)/i.test(location.pathname || "")) return;
    window.__sdStoreWishlist = true;

    const fetchT = (url, opts) => {
        const o = Object.assign({}, opts || {});
        if (!o.signal && typeof AbortSignal !== "undefined" && AbortSignal.timeout) o.signal = AbortSignal.timeout(o.method === "POST" ? 20000 : 12000);
        return fetch(url, o);
    };

    const ASSET_BASE = "https://shared.akamai.steamstatic.com/store_item_assets/";
    const INITIAL_SEARCH = window.location.search || "";
    const INITIAL_HASH = window.location.hash || "";
    const TRAILER_BASE = "https://video.akamai.steamstatic.com/store_trailers/";
    const AVATAR_BASE = "https://avatars.fastly.steamstatic.com/";
    const LS_VIEW = "sd-wl-view";
    const LS_PER = "sd-wl-per";
    const LS_CLASSIC = "sd-wl-classic";
    const LS_HIDE_VR = "sd-store-hide-vr";
    const LS_HIDE_IAP = "sd-store-hide-iap";
    const LS_HIDE_18 = "sd-sp-free-adult";
    const LS_TARGETS = "sd-wl-targets";
    const LS_BUDGET = "sd-wl-budget";
    const HMETA_TTL = 30 * 86400e3;
    const PSTOPS_SS_PREFIX = "sd-store-pstops-v1:";
    const PSTOPS_TTL = 6 * 3600e3;
    const TOP100_SS_KEY = "sd-store-top100-v1";
    const TOP100_TTL = 15 * 60e3;

    let priceStops = [0, 500, 1000, 2000, 3000, 5000, -1];
    const priceStopLabels = new Map([[500, "$5"], [1000, "$10"], [2000, "$20"], [3000, "$30"], [5000, "$50"]]);
    let priceStopsLoaded = false;
    const DISC_STOPS = [0, 25, 50, 75, 85, 90];

    const langCookie = (/\bSteam_Language=([^;]+)/i.exec(document.cookie || "") || [])[1] || "";
    const TR = /^tr\b|turkish/i.test(langCookie || document.documentElement.lang || navigator.language || "");

    const T = TR ? {
        titleOwn: "İstek Listem",
        titleOther: (n) => n + " — İstek Listesi",
        subOwn: "Kategorilerin, indirimlerin ve etiketlerin tek sade görünümde.",
        subOther: "İndirimler, türler ve etiketlerle filtrelenebilir istek listesi.",
        itemsCount: (n) => Number(n).toLocaleString("tr-TR") + " öge",
        statSale: "İndirimde",
        statDeep: "%75+ İndirim",
        statUp: "Yakında",
        steamClassic: "Steam Klasik",
        backBahadex: "BAHADEX Görünümü",
        catsLbl: "Kategoriler",
        catAll: "Tümü",
        catUncat: "Kategorisiz",
        tabAll: "Tümü",
        tabSale: "İndirimde",
        tabUp: "Yakında",
        tabDemo: "Demolu",
        tabTarget: "Hedefe Ulaşanlar",
        searchPh: "İstek listesinde ara…",
        sortDiscount: "İndirim Oranı",
        sortPrice: "Fiyat",
        sortEnding: "Bitişi Yakın",
        sortReview: "Steam Puanı",
        sortAdded: "Eklenme Tarihi",
        sortRelease: "Çıkış Tarihi",
        sortRank: "Sıralaman",
        sortName: "İsim",
        filterBtn: "Filtre",
        filterTitle: "FİLTRELER",
        filterReset: "Sıfırla",
        secPrice: "FİYAT",
        secDisc: "EN AZ İNDİRİM",
        secScore: "EN AZ PUAN",
        secRev: "EN AZ İNCELEME",
        secDate: "ÇIKIŞ TARİHİ",
        secExcl: "GİZLE",
        secType: "TÜR",
        secFeat: "ÖZELLİKLER",
        secTags: "ETİKETLER",
        secLang: "DİL",
        langOther: "Diğer…",
        fDates: { month: "Bu Ay", three: "Son 3 Ay", year: "Son 1 Yıl" },
        fYearPh: "Yıl…",
        fGrpYear: "Belirli Yıl",
        fGrpEra: "Dönem",
        fEras: { "era:2020-2024": "2020–2024", "era:2015-2019": "2015–2019", "era:2010-2014": "2010–2014", "era:pre2010": "2010 öncesi" },
        pScore: (n) => "Puan " + n + "+",
        pRev: (s) => s + "+ inceleme",
        fHideVr: "Yalnızca VR",
        fHideEa: "Erken Erişim",
        fHideIap: "Oyun İçi Satın Alım",
        fHide18: "+18",
        tip18: "Steam'in yetişkin içeriği olarak işaretlediği oyunlar (varsayılan sessiz)",
        iapTip: "Yapımcısının Steam'de oyun içi satın alma var dediği oyunlar",
        tagSearchPh: "Etiket ara… (Cozy, Souls-like…)",
        tagNone: "Eşleşen etiket yok.",
        priceAny: "Tümü",
        priceFree: "Ücretsiz",
        discAny: "Tümü",
        typeAll: "Tümü",
        types: {
            game: "Oyunlar",
            dlc: "DLC",
            software: "Yazılım",
            demo: "Demolar",
            video: "Videolar",
            series: "Diziler",
            music: "Müzik",
            mod: "Modlar",
        },
        featDemo: "Demo Mevcut",
        featEa: "Erken Erişim",
        featSp: "Tek Oyunculu",
        featMp: "Çok Oyunculu",
        featCoop: "Eşli (Co-op)",
        featCtrl: "Kumanda",
        featAch: "Başarımlar",
        featCloud: "Steam Cloud",
        featDeck: "Deck Onaylı",
        featDeckOk: "Deck'te Oynanır",
        featWorkshop: "Atölye",
        featRemote: "Remote Play",
        featCards: "Kartlar",
        endSoonLt1: "<1 sa kaldı",
        endSoonH: (h) => h + " sa kaldı",
        planBtn: "Plan",
        planBtnTitle: "Bütçe, sepet ve kategori planlayıcı modu",
        planCount: (n) => n + " oyun seçildi",
        planHint: "Kartlara tıklayarak sepet veya kategori düzenle",
        planSave: (p) => "%" + p + " tasarruf",
        planBudget: "Bütçe",
        planLeft: (v) => v + " kaldı",
        planOver: (v) => v + " aştı",
        planClear: "Temizle",
        planAddAll: (n) => "Hepsini Sepete Ekle (" + n + ")",
        planAdding: (a, b) => "Ekleniyor (" + a + "/" + b + ")…",
        planOpenCart: "Sepeti Aç →",
        planCatBtn: "Kategori",
        planCatTitle: (n) => "KATEGORİ ATA (" + n + ")",
        planCatEmpty: "Henüz kategori yok. Aşağıdan oluşturabilirsin.",
        planCatNewPh: "Yeni kategori adı…",
        planCatCreate: "Oluştur",
        planCatRemAll: "Seçilenlerden çıkar",
        planCatAdded: (n, name) => n + " oyun '" + name + "' kategorisine eklendi",
        planCatRemoved: (n, name) => n + " oyun '" + name + "' kategorisinden çıkarıldı",
        planCatCreated: (name, n) => "'" + name + "' kategorisi oluşturuldu (" + n + " oyun)",
        planCatErr: "Kategori güncellenemedi.",
        tgtHit: "Hedef",
        tgtBtnTip: "Hedef fiyat belirle",
        tgtSetTip: (v) => "Hedef fiyat: ≤ " + v,
        tgtCur: (v) => "Güncel fiyat: " + v,
        tgtPh: "Örn. 5.00",
        tgtSave: "Kaydet",
        tgtClear: "Sil",
        view: "Görünüm",
        showing: (a, b) => Number(b).toLocaleString("tr-TR") + " ögeden " + Number(a).toLocaleString("tr-TR") + " tanesi gösteriliyor",
        priced: (n) => Number(n).toLocaleString("tr-TR") + " tanesinin fiyatı belli",
        saveSum: (s) => s + " tasarruf",
        hydrating: (done, total) => "İstek listesi yükleniyor (" + done + "/" + total + ")…",
        badgeDemo: "Demo",
        badgeOwn: "Kütüphanede",
        badgeFree: "Ücretsiz",
        badgeTba: "Yakında",
        addCart: "+ Sepet",
        inCart: "Sepette ✓",
        viewGame: "İncele",
        adding: "…",
        remTitle: "İstek listesinden çıkar",
        removed: (n) => "İstek listesinden çıkarıldı: " + n,
        undo: "Geri Al",
        removeErr: (n) => "Steam yanıt vermedi, hâlâ istek listende: " + n,
        undoErr: (n) => "Geri alınamadı, istek listende değil: " + n,
        addedOn: (d) => "Eklendi: " + d,
        relOn: (d) => "Çıkış: " + d,
        showMore: (rem) => "Daha Fazla Göster (" + Number(rem).toLocaleString("tr-TR") + " kaldı)",
        empty: "Seçili filtrelere uyan öge bulunamadı.",
        clearFilters: "Filtreleri temizle",
        wngBanner: (m, tot) => (m === tot
            ? "İndirim bildirimindeki <strong>" + m + " oyun</strong> gösteriliyor"
            : "İndirim bildirimindeki " + tot + " oyundan <strong>" + m + " tanesi</strong> gösteriliyor"),
        wngShowAll: "Tüm İstek Listesini Göster",
        wngMissLbl: "Listede değil:",
        wngReasonOwned: "Kütüphanede",
        wngReasonDelisted: "Mağazadan kaldırılmış",
        wngReasonUnsold: "Artık satılmıyor",
        wngReasonRemoved: "İstek listesinden çıkarılmış",
        wngMore: (n) => "+" + n + " oyun daha",
        wngLess: "Daha az göster",
        colGame: "OYUN",
        colRel: "ÇIKIŞ",
        colCrit: "ELEŞTİRMEN",
        colHltb: "SÜRE",
        colSteam: "İNCELEME",
        colPrice: "FİYAT",
        revTip: (lbl, n, pct) => (lbl ? lbl + " · " : "") + "%" + pct + " olumlu" + (n ? " · " + Number(n).toLocaleString("tr-TR") + " inceleme" : ""),
        revCnt: (n) => (n >= 1000 ? (n >= 10000 ? Math.round(n / 1000) : (Math.round(n / 100) / 10).toString().replace(".", ",")) + " B" : Number(n).toLocaleString("tr-TR")) + " inceleme",
        hltbMain: "Ana",
        hltbExt: "+Ekstra",
        hltbComp: "%100",
        mcTip: (v) => "Metacritic Eleştirmen: " + v,
        ocTip: (v, n) => "OpenCritic: " + v + (n ? " · " + n + " eleştirmen" : ""),
        top100Badge: (r) => "#" + r + " Top 100",
        top100Tip: (r, ccu, pk) => "Steam Top 100 · #" + r + " Anlık · " + ccu + " oyuncu (24s zirve: " + pk + ")",
        ccuPillTip: (r, ccu, pk) => "Steam'de şu an #" + r + " · " + ccu + " aktif · 24s zirve: " + pk,
    } : {
        titleOwn: "Wishlist",
        titleOther: (n) => n + "'s Wishlist",
        subOwn: "Your categories, live discounts, and tags in one calm view.",
        subOther: "Browse discounts, types, and tags in one clean view.",
        itemsCount: (n) => Number(n).toLocaleString("en-US") + " items",
        statSale: "On Sale",
        statDeep: "75%+ Off",
        statUp: "Upcoming",
        steamClassic: "Steam Classic",
        backBahadex: "BAHADEX View",
        catsLbl: "Categories",
        catAll: "All",
        catUncat: "Uncategorized",
        tabAll: "All",
        tabSale: "On Sale",
        tabUp: "Upcoming",
        tabDemo: "With Demo",
        tabTarget: "Target Hit",
        searchPh: "Search wishlist…",
        sortDiscount: "Discount %",
        sortPrice: "Price",
        sortEnding: "Ending Soon",
        sortReview: "Steam Score",
        sortAdded: "Date Added",
        sortRelease: "Release Date",
        sortRank: "Your Rank",
        sortName: "Name",
        filterBtn: "Filter",
        filterTitle: "FILTERS",
        filterReset: "Reset",
        secPrice: "PRICE",
        secDisc: "MIN DISCOUNT",
        secScore: "MIN SCORE",
        secRev: "MIN REVIEWS",
        secDate: "RELEASE DATE",
        secExcl: "EXCLUDE",
        secType: "TYPE",
        secFeat: "FEATURES",
        secTags: "TAGS",
        secLang: "LANGUAGE",
        langOther: "Other…",
        fDates: { month: "This Month", three: "Last 3M", year: "Past Year" },
        fYearPh: "Year…",
        fGrpYear: "Specific Year",
        fGrpEra: "Era",
        fEras: { "era:2020-2024": "2020–2024", "era:2015-2019": "2015–2019", "era:2010-2014": "2010–2014", "era:pre2010": "Before 2010" },
        pScore: (n) => "Score " + n + "+",
        pRev: (s) => s + "+ reviews",
        fHideVr: "VR Only",
        fHideEa: "Early Access",
        fHideIap: "In-App Purchases",
        fHide18: "18+",
        tip18: "Games that Steam itself marks as adult content (quiet default)",
        iapTip: "Games whose maker says on Steam that they have in-app purchases",
        tagSearchPh: "Search tags… (Cozy, Souls-like…)",
        tagNone: "No matching tags.",
        priceAny: "Any",
        priceFree: "Free",
        discAny: "Any",
        typeAll: "All",
        types: {
            game: "Games",
            dlc: "DLC",
            software: "Software",
            demo: "Demos",
            video: "Videos",
            series: "Series",
            music: "Music",
            mod: "Mods",
        },
        featDemo: "Demo Available",
        featEa: "Early Access",
        featSp: "Singleplayer",
        featMp: "Multiplayer",
        featCoop: "Co-op",
        featCtrl: "Controller",
        featAch: "Achievements",
        featCloud: "Steam Cloud",
        featDeck: "Deck Verified",
        featDeckOk: "Deck Playable",
        featWorkshop: "Workshop",
        featRemote: "Remote Play",
        featCards: "Trading Cards",
        endSoonLt1: "<1h left",
        endSoonH: (h) => h + "h left",
        planBtn: "Plan",
        planBtnTitle: "Budget, cart & category planner mode",
        planCount: (n) => n + (n === 1 ? " game selected" : " games selected"),
        planHint: "Click cards to plan cart or assign categories",
        planSave: (p) => "Save " + p + "%",
        planBudget: "Budget",
        planLeft: (v) => v + " left",
        planOver: (v) => v + " over",
        planClear: "Clear",
        planAddAll: (n) => "Add All to Cart (" + n + ")",
        planAdding: (a, b) => "Adding (" + a + "/" + b + ")…",
        planOpenCart: "Open Cart →",
        planCatBtn: "Category",
        planCatTitle: (n) => "ASSIGN CATEGORY (" + n + ")",
        planCatEmpty: "No categories yet. Create one below.",
        planCatNewPh: "New category name…",
        planCatCreate: "Create",
        planCatRemAll: "Remove from selected",
        planCatAdded: (n, name) => "Added " + n + (n === 1 ? " game" : " games") + " to '" + name + "'",
        planCatRemoved: (n, name) => "Removed " + n + (n === 1 ? " game" : " games") + " from '" + name + "'",
        planCatCreated: (name, n) => "Created '" + name + "' (" + n + (n === 1 ? " game" : " games") + ")",
        planCatErr: "Could not update category.",
        tgtHit: "Target",
        tgtBtnTip: "Set target price",
        tgtSetTip: (v) => "Target price: ≤ " + v,
        tgtCur: (v) => "Current: " + v,
        tgtPh: "e.g. 5.00",
        tgtSave: "Save",
        tgtClear: "Clear",
        view: "View",
        showing: (a, b) => "Showing " + Number(a).toLocaleString("en-US") + " of " + Number(b).toLocaleString("en-US"),
        priced: (n) => Number(n).toLocaleString("en-US") + " with a price",
        saveSum: (s) => "Save " + s,
        hydrating: (done, total) => "Loading wishlist (" + done + "/" + total + ")…",
        badgeDemo: "Demo",
        badgeOwn: "In Library",
        badgeFree: "Free",
        badgeTba: "Coming Soon",
        addCart: "+ Cart",
        inCart: "In Cart ✓",
        viewGame: "View",
        adding: "…",
        remTitle: "Remove from wishlist",
        removed: (n) => "Removed " + n,
        removeErr: (n) => "Steam did not confirm, still on your wishlist: " + n,
        undoErr: (n) => "Could not undo, not on your wishlist: " + n,
        undo: "Undo",
        addedOn: (d) => "Added " + d,
        relOn: (d) => "Release " + d,
        showMore: (rem) => "Show More (" + Number(rem).toLocaleString("en-US") + " left)",
        empty: "No wishlist items match your current filters.",
        clearFilters: "Clear filters",
        wngBanner: (m, tot) => (m === tot
            ? "Showing <strong>" + m + (m === 1 ? " game" : " games") + "</strong> from your sale notification"
            : "Showing <strong>" + m + " of " + tot + " games</strong> from your sale notification"),
        wngShowAll: "Show Full Wishlist",
        wngMissLbl: "Not listed:",
        wngReasonOwned: "In Library",
        wngReasonDelisted: "Delisted from Store",
        wngReasonUnsold: "No longer for sale",
        wngReasonRemoved: "Removed from wishlist",
        wngMore: (n) => "+" + n + " more",
        wngLess: "Show less",
        colGame: "GAME",
        colRel: "RELEASE",
        colCrit: "CRITICS",
        colHltb: "LENGTH",
        colSteam: "REVIEWS",
        colPrice: "PRICE",
        revTip: (lbl, n, pct) => (lbl ? lbl + " · " : "") + pct + "% positive" + (n ? " · " + Number(n).toLocaleString("en-US") + " reviews" : ""),
        revCnt: (n) => (n >= 1000 ? (n >= 10000 ? Math.round(n / 1000) : (Math.round(n / 100) / 10)) + "K" : Number(n).toLocaleString("en-US")) + " reviews",
        hltbMain: "Main",
        hltbExt: "+Extras",
        hltbComp: "100%",
        mcTip: (v) => "Metacritic Critic: " + v,
        ocTip: (v, n) => "OpenCritic: " + v + (n ? " · " + n + " critic reviews" : ""),
        top100Badge: (r) => "#" + r + " Top 100",
        top100Tip: (r, ccu, pk) => "Steam Top 100 · #" + r + " Most Played · " + ccu + " playing (24h peak: " + pk + ")",
        ccuPillTip: (r, ccu, pk) => "Live on Steam #" + r + " · " + ccu + " playing · 24h peak: " + pk,
    };

    const ICO = {
        search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>',
        sort: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h11M4 12h8M4 17h5M17 6v12m0 0l-3-3m3 3l3-3"/></svg>',
        filter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/></svg>',
        grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/></svg>',
        list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>',
        bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17.4v-6.1a5 5 0 0 1 10 0v6.1M5.2 17.4h13.6M12 6.3V4M10.4 20.4h3.2"/></svg>',
        plan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M9 12l2 2 4-4"/></svg>',
        tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.8A1.8 1.8 0 0 1 5.8 4h5.6a2.4 2.4 0 0 1 1.7.7l6.2 6.2a2.4 2.4 0 0 1 0 3.4l-5 5a2.4 2.4 0 0 1-3.4 0l-6.2-6.2a2.4 2.4 0 0 1-.7-1.7z"/><circle cx="8.4" cy="8.4" r="1.3" fill="currentColor" stroke="none"/></svg>',
        cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.6" y="5.2" width="16.8" height="15.2" rx="3"/><path d="M3.6 10h16.8M8.3 3.4v3.4M15.7 3.4v3.4M8.3 14.6h2.4"/></svg>',
        clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
        mc: '<svg class="sd-wl-dlogo" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#ffcc34"/><g transform="rotate(-14 12 12)"><path d="M5.4 16.3V8.4h2.3v1.2c.5-.9 1.3-1.4 2.3-1.4 1 0 1.8.5 2.2 1.4.6-.9 1.5-1.4 2.6-1.4 1.8 0 3 1.2 3 3.2v4.9h-2.4v-4.4c0-1-.5-1.6-1.4-1.6s-1.5.6-1.5 1.7v4.3h-2.4v-4.4c0-1-.5-1.6-1.4-1.6s-1.5.6-1.5 1.7v4.3H5.4z" fill="#141414"/></g></svg>',
        oc: '<svg class="sd-wl-dlogo" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#181920"/><circle cx="12" cy="12" r="9.4" fill="none" stroke="#fc430a" stroke-width="2.5"/><circle cx="12" cy="12" r="5.9" fill="#fc430a"/><path d="M6.8 6.8L17.2 17.2M17.2 6.8L6.8 17.2" stroke="#181920" stroke-width="2.5"/></svg>',
    };

    function esc(s) {
        return String(s == null ? "" : s)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function getCookie(name) {
        const m = new RegExp("(?:^|;\\s*)" + name + "=([^;]+)").exec(document.cookie || "");
        return m ? decodeURIComponent(m[1]) : "";
    }

    function fmtDate(ts) {
        if (!ts || ts <= 0) return "";
        try {
            return new Date(ts * 1000).toLocaleDateString(TR ? "tr-TR" : "en-US", {
                year: "numeric", month: "short", day: "numeric",
            });
        } catch (e) { return ""; }
    }

    function fmtCardRel(it) {
        if (!it) return { txt: "", tip: "" };
        if (it.isComingSoon) {
            const full = it.customRel || fmtDate(it.relTs) || T.badgeTba;
            return { txt: full, tip: full };
        }
        if (it.relTs > 0) {
            const d = new Date(it.relTs * 1000);
            const yr = d.getFullYear();
            const curYr = new Date().getFullYear();
            const full = fmtDate(it.relTs);
            if (yr && yr < curYr) return { txt: String(yr), tip: full };
            return { txt: full, tip: full };
        }
        if (it.customRel) return { txt: it.customRel, tip: it.customRel };
        return { txt: "", tip: "" };
    }

    function avatarUrlFromSha(shaObj) {
        const arr = shaObj && Array.isArray(shaObj.v) ? shaObj.v : (Array.isArray(shaObj) ? shaObj : null);
        if (!arr || arr.length < 20) return "";
        let hex = "";
        for (let i = 0; i < arr.length; i++) {
            const h = (Number(arr[i]) & 0xff).toString(16);
            hex += h.length === 1 ? "0" + h : h;
        }
        return AVATAR_BASE + hex + "_medium.jpg";
    }

    function mapAppType(num) {
        switch (Number(num)) {
            case 0: return "game";
            case 1: return "demo";
            case 2: return "mod";
            case 4: return "dlc";
            case 6: return "video";
            case 10: return "software";
            case 11: return "series";
            case 12: return "music";
            default: return "game";
        }
    }

    function assetUrl(assets, kind) {
        if (!assets || !assets.asset_url_format) return "";
        const pick = kind === "header"
            ? (assets.header || assets.main_capsule || assets.header_2x || assets.main_capsule_2x || assets.small_capsule)
            : (assets.main_capsule || assets.header || assets.main_capsule_2x || assets.header_2x || assets.small_capsule);
        if (!pick) return "";
        return ASSET_BASE + assets.asset_url_format.replace("${FILENAME}", pick);
    }

    function trailerUrl(tr) {
        const list = (tr && (tr.highlights || tr.other_trailers)) || [];
        for (let i = 0; i < list.length; i++) {
            const mt = list[i] && list[i].microtrailer;
            if (!Array.isArray(mt) || !mt.length) continue;
            const mp4 = mt.find((m) => m && /mp4/i.test(m.type || "")) || mt[0];
            if (mp4 && mp4.filename) {
                const fn = String(mp4.filename);
                return /^https?:\/\//i.test(fn) ? fn : (TRAILER_BASE + fn.replace(/^\/+/, ""));
            }
        }
        return "";
    }

    function screenshotUrls(ss) {
        if (!ss) return [];
        const raw = (Array.isArray(ss.all_ages_screenshots) && ss.all_ages_screenshots.length)
            ? ss.all_ages_screenshots
            : (Array.isArray(ss.mature_content_screenshots) ? ss.mature_content_screenshots : []);
        const out = [];
        for (let i = 0; i < raw.length && out.length < 5; i++) {
            const fn = raw[i] && raw[i].filename;
            if (!fn) continue;
            if (/^https?:\/\//i.test(fn)) {
                out.push(fn);
            } else {
                const sized = fn.replace(/(\.[a-z0-9]+)$/i, ".600x338$1");
                out.push(ASSET_BASE + sized.replace(/^\/+/, ""));
            }
        }
        return out;
    }

    const data = {
        country: "US",
        language: TR ? "turkish" : "english",
        priceLike: "$0.00",
        ownerSteamId: "",
        viewerSteamId: "",
        isOwnWishlist: false,
        ownerName: "",
        ownerAvatar: "",
        entries: [],
        categories: [],
        catMap: new Map(),
        items: new Map(),
        owned: new Set(),
        inCartApps: new Set(),
        inCartPkgs: new Set(),
        inCartBundles: new Set(),
        tagNames: {},
        hydrating: new Set(),
        triedHydrate: new Set(),
        hydratedCount: 0,
        allHydrated: false,
        hydratingAll: false,
        lastRemoved: null,
        targets: {},
        wngMissing: new Map(),
        wngMissingFetched: new Set(),
        top100Map: new Map(),
    };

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

    function getSavedHideVr() {
        try { return localStorage.getItem(LS_HIDE_VR) === "1"; } catch (e) { return false; }
    }
    function setSavedHideVr(on) {
        try { localStorage.setItem(LS_HIDE_VR, on ? "1" : "0"); } catch (e) {}
    }
    function getSavedHideIap() {
        try { return localStorage.getItem(LS_HIDE_IAP) === "1"; } catch (e) { return false; }
    }
    function setHideIap(on) {
        state.fHideIap = on;
        try { localStorage.setItem(LS_HIDE_IAP, on ? "1" : "0"); } catch (e) {}
    }
    function getSavedHide18() {
        try { const v = localStorage.getItem(LS_HIDE_18); return v == null ? true : v === "1"; } catch (e) { return true; }
    }
    function setSavedHide18(on) {
        state.fHide18 = on;
        try { localStorage.setItem(LS_HIDE_18, on ? "1" : "0"); } catch (e) {}
    }

    const ADULT = [3, 4];
    const isAdult = (marks) => Array.isArray(marks) && marks.some((m) => ADULT.indexOf(m) >= 0);
    const MIN_SCORES = [0, 80, 90], MIN_REVIEWS = [0, 100, 1000, 10000];
    const DATE_YEARS = (function () {
        const y0 = new Date().getFullYear(), out = [];
        for (let y = y0; y >= y0 - 23; y--) out.push(y);
        return out;
    })();
    const shortRevStep = (v) => (!v ? T.priceAny : v >= 1000 ? (v / 1000) + (TR ? " B" : "K") : String(v));
    const dateLabel = (val) => (!val ? "" : T.fDates[val] || (val.indexOf("y:") === 0 ? val.slice(2) : (T.fEras[val] || val)));
    function dateSpan(v) {
        if (!v) return [0, Infinity];
        const d = new Date(), nowSec = Math.floor(Date.now() / 1000);
        if (v === "month") return [Math.floor(new Date(d.getFullYear(), d.getMonth(), 1) / 1000), Math.floor(new Date(d.getFullYear(), d.getMonth() + 1, 1) / 1000)];
        if (v === "three") return [nowSec - 90 * 86400, nowSec + 86400];
        if (v === "year") return [nowSec - 365 * 86400, nowSec + 86400];
        if (v.indexOf("y:") === 0) {
            const yr = Number(v.slice(2));
            if (yr >= 1970 && yr <= 2100) return [Math.floor(new Date(yr, 0, 1) / 1000), Math.floor(new Date(yr + 1, 0, 1) / 1000)];
        }
        const m = /^era:(\d{4})-(\d{4})$/.exec(v);
        if (m) return [Math.floor(new Date(Number(m[1]), 0, 1) / 1000), Math.floor(new Date(Number(m[2]) + 1, 0, 1) / 1000)];
        if (v === "era:pre2010") return [1, Math.floor(new Date(2010, 0, 1) / 1000)];
        return [0, Infinity];
    }
    const inDates = (ts, v) => {
        if (!v) return true;
        if (!ts || ts <= 0) return false;
        const [from, to] = dateSpan(v);
        return ts >= from && ts < to;
    };

    const state = {
        classic: false,
        view: "grid",
        cat: "all",
        tab: "all",
        sort: "discount",
        sortDir: "desc",
        query: "",
        priceIdx: priceStops.length - 1,
        discIdx: 0,
        fPct: 0,
        fRev: 0,
        fDate: "",
        fHideVr: getSavedHideVr(),
        fHideEa: false,
        fHideIap: getSavedHideIap(),
        fHide18: getSavedHide18(),
        fLang: -1,
        fType: "all",
        fFeats: new Set(),
        fTags: new Set(),
        tagQuery: "",
        openPop: "",
        openSub: "",
        per: 96,
        shown: 96,
        planMode: false,
        planIds: new Set(),
        planBudget: 0,
        planBusy: false,
        planDone: false,
        catPopOpen: false,
        catPopBusy: false,
        tgtPopAppId: 0,
        wngIds: new Set(),
        wngOrder: new Map(),
        wngMissExp: false,
    };

    try {
        if (localStorage.getItem(LS_CLASSIC) === "1") state.classic = true;
        const sv = localStorage.getItem(LS_VIEW);
        if (sv === "list" || sv === "grid") state.view = sv;
        const sp = Number(localStorage.getItem(LS_PER));
        if ([24, 48, 96].includes(sp)) state.per = state.shown = sp;
        const rawTgt = JSON.parse(localStorage.getItem(LS_TARGETS) || "{}");
        if (rawTgt && typeof rawTgt === "object") data.targets = rawTgt;
        const sb = Number(localStorage.getItem(LS_BUDGET) || 0);
        if (sb > 0) state.planBudget = sb;
    } catch (e) {}

    const SORT_DEFS = [
        { key: "discount", label: T.sortDiscount, defDir: "desc" },
        { key: "price",    label: T.sortPrice,    defDir: "asc" },
        { key: "ending",   label: T.sortEnding,   defDir: "asc" },
        { key: "review",   label: T.sortReview,   defDir: "desc" },
        { key: "added",    label: T.sortAdded,    defDir: "desc" },
        { key: "release",  label: T.sortRelease,  defDir: "desc" },
        { key: "rank",     label: T.sortRank,     defDir: "asc" },
        { key: "name",     label: T.sortName,     defDir: "asc" },
    ];

    const TYPE_ORDER = ["game", "dlc", "software", "demo", "music", "video", "series", "mod"];

    function parseUrlParams(searchStr, hashStr) {
        try {
            const sp = new URLSearchParams((searchStr || "").replace(/^\?/, ""));
            const hp = new URLSearchParams((hashStr || "").replace(/^#/, ""));
            const getP = (k) => sp.get(k) || hp.get(k) || "";

            const rawWng = getP("wng") || getP("appids");
            state.wngIds.clear();
            state.wngOrder.clear();
            if (rawWng) {
                rawWng.split(/[\s,|]+/).forEach((tok) => {
                    const id = Number(tok.trim());
                    if (id > 0 && Number.isFinite(id) && !state.wngIds.has(id)) {
                        state.wngOrder.set(id, state.wngIds.size);
                        state.wngIds.add(id);
                    }
                });
                if (state.wngIds.size > state.per) state.shown = state.wngIds.size;
            }

            if (getP("discount_any") === "1" || getP("discount_any") === "true") {
                state.tab = "sale";
            }

            const rawSort = getP("sort");
            if (rawSort) {
                const sMap = {
                    discount: "discount",
                    price: "price",
                    reviewscore: "review",
                    dateadded: "added",
                    releasedate: "release",
                    order: "rank",
                    name: "name",
                };
                const mapped = sMap[rawSort.toLowerCase()];
                if (mapped) {
                    state.sort = mapped;
                    const def = SORT_DEFS.find((x) => x.key === mapped);
                    if (def) state.sortDir = def.defDir;
                }
            }

            const rawTerm = getP("term");
            if (rawTerm) state.query = rawTerm;
        } catch (e) {}
    }

    function clearWngFilter() {
        const prevSize = state.wngIds.size;
        if (!prevSize) return;
        state.wngIds.clear();
        state.wngOrder.clear();
        state.wngMissExp = false;
        state.shown = state.per;
        try {
            const u = new URL(window.location.href);
            u.searchParams.delete("wng");
            u.searchParams.delete("appids");
            const cleanUrl = u.pathname + (u.searchParams.toString() ? ("?" + u.searchParams.toString()) : "") + (u.hash || "");
            if (data.entries.length <= prevSize) {
                window.location.href = cleanUrl;
                return;
            }
            window.history.replaceState(null, "", cleanUrl);
        } catch (e) {}
    }

    function getMissingWngIds() {
        if (!state.wngIds.size) return [];
        const inWl = new Set();
        for (let i = 0; i < data.entries.length; i++) inWl.add(data.entries[i].appid);
        const out = [];
        state.wngIds.forEach((id) => { if (!inWl.has(id)) out.push(id); });
        return out;
    }

    async function fetchMissingWngInfo(ids) {
        const todo = ids.filter((id) => id > 0 && !data.wngMissingFetched.has(id));
        if (!todo.length) return;
        todo.forEach((id) => data.wngMissingFetched.add(id));
        try {
            const inp = JSON.stringify({
                ids: todo.map((id) => ({ appid: id })),
                context: { language: data.language, country_code: data.country },
                data_request: { include_basic_info: true, include_release: true },
            });
            const r = await fetchT("https://api.steampowered.com/IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(inp));
            const byId = new Map();
            if (r.ok) {
                const j = await r.json();
                const list = (j && j.response && j.response.store_items) || [];
                list.forEach((x) => {
                    const aid = Number(x && (x.appid || x.id));
                    if (aid) byId.set(aid, x);
                });
            }
            todo.forEach((id) => {
                const raw = byId.get(id) || null;
                const isOwned = Boolean(data.isOwnWishlist && data.owned.has(id));
                const isDelisted = !raw || raw.visible === false || raw.unlisted === true || !raw.name;
                const rel = raw && raw.release;
                const isComing = Boolean(rel && rel.is_coming_soon);
                const hasPurchase = Boolean(raw && (raw.best_purchase_option || raw.is_free || isComing));
                let reason = "removed";
                if (isOwned) reason = "owned";
                else if (isDelisted) reason = "delisted";
                else if (!hasPurchase) reason = "unsold";
                const slug = (raw && raw.store_url_path && !isDelisted)
                    ? ("https://store.steampowered.com/" + String(raw.store_url_path).replace(/^\/+/, ""))
                    : (!isDelisted ? ("https://store.steampowered.com/app/" + id + "/") : "");
                data.wngMissing.set(id, {
                    id: id,
                    name: (raw && raw.name) || ("App " + id),
                    url: slug,
                    reason: reason,
                    delisted: isDelisted,
                });
            });
            updateWngBanner();
        } catch (e) {}
    }

    function updateWngBanner() {
        if (!rootEl) return;
        const wngEl = rootEl.querySelector("#sd-wl-wng");
        if (!wngEl) return;
        if (state.wngIds.size <= 0) {
            wngEl.classList.remove("is-on");
            wngEl.innerHTML = "";
            return;
        }
        const missingIds = getMissingWngIds();
        const matched = Math.max(0, state.wngIds.size - missingIds.length);
        if (missingIds.length) fetchMissingWngInfo(missingIds);

        let missHtml = "";
        if (missingIds.length) {
            const reasonLabel = {
                owned: T.wngReasonOwned,
                delisted: T.wngReasonDelisted,
                unsold: T.wngReasonUnsold,
                removed: T.wngReasonRemoved,
            };
            const resolved = missingIds.map((id) => data.wngMissing.get(id)).filter(Boolean);
            if (resolved.length) {
                const limit = state.wngMissExp ? resolved.length : 4;
                const shown = resolved.slice(0, limit);
                const chips = shown.map((m) => {
                    const rLbl = reasonLabel[m.reason] || T.wngReasonRemoved;
                    const rCls = "sd-wl-wng-r is-" + m.reason;
                    const nm = m.url
                        ? '<a class="sd-wl-wng-mname" href="' + esc(m.url) + '">' + esc(m.name) + '</a>'
                        : '<span class="sd-wl-wng-mname is-dead">' + esc(m.name) + '</span>';
                    return '<span class="sd-wl-wng-mitem">' + nm + '<em class="' + rCls + '">' + esc(rLbl) + '</em></span>';
                }).join("");
                const extra = resolved.length > 4
                    ? '<button type="button" class="sd-wl-wng-mbtn" data-action="wng-more">' +
                        esc(state.wngMissExp ? T.wngLess : T.wngMore(resolved.length - 4)) + '</button>'
                    : "";
                missHtml = '<div class="sd-wl-wng-miss"><span class="sd-wl-wng-mlbl">' + esc(T.wngMissLbl) + '</span>' + chips + extra + '</div>';
            }
        }

        wngEl.classList.add("is-on");
        wngEl.innerHTML =
            '<div class="sd-wl-wng-top">' +
            '<div class="sd-wl-wng-l">' + ICO.bell + '<span>' + T.wngBanner(matched, state.wngIds.size) + '</span></div>' +
            '<button type="button" class="sd-wl-wng-btn" data-action="clear-wng">' + esc(T.wngShowAll) + '</button>' +
            '</div>' +
            missHtml;
    }

    /* Sums are written the way Steam writes the longest price on the list: its symbol, separators and decimals. */
    const PRICE_NUM = /\d[\d.,\s]*(?:\d|--)|\d/;
    let priceRank = 0;
    function learnPrice(text) {
        const n = (PRICE_NUM.exec(text) || [""])[0], rank = n ? n.length + (/[.,](?:\d\d|--)$/.test(n) ? 100 : 0) : 0;
        if (rank && rank >= priceRank) { priceRank = rank; data.priceLike = text; }
    }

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
        const rawIdxs = want === 5
            ? [0, 1, Math.round((n - 1) * 0.28), Math.round((n - 1) * 0.46), Math.round((n - 1) * 0.82)]
            : [0, 1, 2, Math.round((n - 1) * 0.46)];
        const picked = [];
        const used = new Set();
        for (let i = 0; i < rawIdxs.length; i++) {
            let idx = Math.max(0, Math.min(n - 1, rawIdxs[i]));
            while (used.has(idx) && idx < n - 1) idx++;
            if (!used.has(idx)) { used.add(idx); picked.push(list[idx]); }
        }
        return picked;
    }

    function applyRegionalPriceStops(raw, saveCache) {
        const norm = normalizeRawPriceStops(raw);
        if (!norm.length) return false;
        const chosen = pickStopSubset(norm, 5);
        if (!chosen.length) return false;
        const wasAny = state.priceIdx >= priceStops.length - 1;
        const prevCents = priceStops[state.priceIdx];
        priceStopLabels.clear();
        const next = [0];
        chosen.forEach((s) => {
            next.push(s.cents);
            priceStopLabels.set(s.cents, s.label);
        });
        next.push(-1);
        priceStops = next;
        priceStopsLoaded = true;
        if (wasAny) {
            state.priceIdx = priceStops.length - 1;
        } else if (prevCents === 0) {
            state.priceIdx = 0;
        } else {
            let best = priceStops.length - 1, bestDiff = Infinity;
            for (let i = 1; i < priceStops.length - 1; i++) {
                const df = Math.abs(priceStops[i] - prevCents);
                if (df < bestDiff) { bestDiff = df; best = i; }
            }
            state.priceIdx = best;
        }
        if (saveCache && data.country) {
            try {
                sessionStorage.setItem(PSTOPS_SS_PREFIX + data.country, JSON.stringify({ at: Date.now(), stops: norm }));
            } catch (e) {}
        }
        if (rootEl) {
            if (state.openPop === "filter") renderFilterPopover();
            syncControlUI();
        }
        return true;
    }

    async function loadRegionalPriceStops() {
        const cc = (data.country || "US").toUpperCase();
        if (!priceStopsLoaded) {
            try {
                const raw = JSON.parse(sessionStorage.getItem(PSTOPS_SS_PREFIX + cc) || "null");
                if (raw && Array.isArray(raw.stops) && raw.stops.length && (Date.now() - (raw.at || 0)) < PSTOPS_TTL) {
                    if (applyRegionalPriceStops(raw.stops, false)) return;
                }
            } catch (e) {}
        } else {
            return;
        }
        try {
            const inp = JSON.stringify({ country_code: cc });
            const r = await fetchT("https://api.steampowered.com/IStoreBrowseService/GetPriceStops/v1?input_json=" + encodeURIComponent(inp));
            if (!r.ok) return;
            const j = await r.json();
            const stops = j && j.response && j.response.price_stops;
            if (Array.isArray(stops) && stops.length) applyRegionalPriceStops(stops, true);
        } catch (e) {}
    }

    function fmtStopPrice(cents) {
        if (cents < 0) return T.priceAny;
        if (cents === 0) return T.priceFree;
        if (priceStopLabels.has(cents)) return priceStopLabels.get(cents);
        return cleanStopLabel(fmtMoney(cents));
    }

    function fmtMoney(cents) {
        const n = PRICE_NUM.exec(data.priceLike)[0], dec = (/([.,])(?:\d\d|--)$/.exec(n) || [])[1] || "";
        const gap = (/^\d{1,3}([.,\s])\d{3}(?!\d)/.exec(n) || [])[1] || (dec === "," ? "." : /^\d{4}/.test(n) ? "" : ",");
        const c = Math.max(0, Math.round(Number(cents) || 0)), whole = dec ? Math.floor(c / 100) : Math.round(c / 100);
        const text = String(whole).replace(/\B(?=(\d{3})+$)/g, gap) + (dec ? dec + String(c % 100).padStart(2, "0") : "");
        return data.priceLike.replace(PRICE_NUM, () => text);
    }

    /* What everything on this list costs today: categories and filters change it. */
    function totalHtml(list) {
        let n = 0, now = 0, full = 0;
        list.forEach((x) => {
            const it = x.item;
            if (!it || !(it.finalCents > 0)) return;
            n++;
            now += it.finalCents;
            full += Math.max(it.origCents || 0, it.finalCents);
        });
        if (n < 2) return "";
        return '<span>' + esc(T.priced(n)) + '</span><b class="discount_final_price">' + esc(fmtMoney(now)) + '</b>' +
            (full > now ? '<s>' + esc(fmtMoney(full)) + '</s><em>' + esc(T.saveSum(fmtMoney(full - now))) + '</em>' : '');
    }

    function saveTargets() {
        try { localStorage.setItem(LS_TARGETS, JSON.stringify(data.targets)); } catch (e) {}
    }

    function isTargetHit(it) {
        if (!it || it.isComingSoon || it.finalCents < 0) return false;
        const tc = Number(data.targets[String(it.id)] || 0);
        return tc > 0 && it.finalCents <= tc;
    }

    function endingSoonLabel(it) {
        if (!it || it.pct <= 0 || !it.endTs) return "";
        const left = it.endTs - Math.floor(Date.now() / 1000);
        if (left <= 0 || left > 48 * 3600) return "";
        const hrs = Math.floor(left / 3600);
        return hrs < 1 ? T.endSoonLt1 : T.endSoonH(hrs);
    }

    function normalizeItem(raw, isFull) {
        if (!raw) return null;
        const id = Number(raw.appid || raw.id);
        if (!id) return null;
        const prev = data.items.get(id) || {};

        const bpo = raw.best_purchase_option || null;
        const pct = bpo ? Number(bpo.discount_pct || 0) : (prev.pct || 0);
        const finalCents = bpo && bpo.final_price_in_cents != null
            ? Number(bpo.final_price_in_cents)
            : (raw.is_free ? 0 : (prev.finalCents != null ? prev.finalCents : -1));
        const origCents = bpo && bpo.original_price_in_cents != null
            ? Number(bpo.original_price_in_cents)
            : (prev.origCents || 0);
        const formattedFinal = (bpo && bpo.formatted_final_price) || (raw.is_free ? T.badgeFree : (prev.formattedFinal || ""));
        const formattedOrig = (bpo && bpo.formatted_original_price) || (prev.formattedOrig || "");
        const ad = bpo && Array.isArray(bpo.active_discounts) ? bpo.active_discounts[0] : null;
        const endTs = Number((ad && ad.discount_end_date) || prev.endTs || 0);
        if (formattedFinal && finalCents > 0) learnPrice(formattedFinal);

        const rel = raw.release || null;
        const isComingSoon = rel ? Boolean(rel.is_coming_soon) : Boolean(prev.isComingSoon);
        const relTs = rel ? Number(rel.steam_release_date || 0) : (prev.relTs || 0);
        const customRel = rel ? (rel.custom_release_date_message || "") : (prev.customRel || "");

        const rev = raw.reviews ? (raw.reviews.summary_filtered || raw.reviews.summary_unfiltered || null) : null;
        const reviewPct = rev && rev.percent_positive != null ? Number(rev.percent_positive) : (prev.reviewPct || 0);
        const reviewCount = rev && rev.review_count != null ? Number(rev.review_count) : (prev.reviewCount || 0);
        const reviewLabel = (rev && rev.review_score_label) || prev.reviewLabel || "";

        const tagIds = Array.isArray(raw.tags) && raw.tags.length
            ? raw.tags.map((t) => Number(t && (t.tagid != null ? t.tagid : t))).filter(Boolean)
            : (prev.tagIds || []);

        const cats = raw.categories || null;
        const playerIds = cats && Array.isArray(cats.supported_player_categoryids) ? cats.supported_player_categoryids : null;
        const featIds = cats && Array.isArray(cats.feature_categoryids) ? cats.feature_categoryids : null;
        const ctrlIds = cats && Array.isArray(cats.controller_categoryids) ? cats.controller_categoryids : null;

        const hasDemo = Boolean(
            (raw.related_items && (
                (Array.isArray(raw.related_items.demo_appid) && raw.related_items.demo_appid.length) ||
                (Array.isArray(raw.related_items.demos) && raw.related_items.demos.length) ||
                (Array.isArray(raw.related_items.standalone_demo_appid) && raw.related_items.standalone_demo_appid.length)
            )) || prev.hasDemo
        );
        const isSingleplayer = Boolean((playerIds && playerIds.indexOf(2) >= 0) || tagIds.indexOf(4182) >= 0 || prev.isSingleplayer);
        const isMultiplayer = Boolean((playerIds && playerIds.some((c) => c === 1 || c === 36 || c === 37 || c === 49)) || tagIds.indexOf(3859) >= 0 || prev.isMultiplayer);
        const isCoop = Boolean(
            (playerIds && playerIds.some((c) => c === 9 || c === 38 || c === 39 || c === 48)) ||
            tagIds.indexOf(1685) >= 0 || tagIds.indexOf(3843) >= 0 || prev.isCoop
        );
        const hasCtrl = Boolean((ctrlIds && ctrlIds.length > 0) || prev.hasCtrl);
        const hasAch = Boolean((featIds && featIds.indexOf(22) >= 0) || prev.hasAch);
        const hasCloud = Boolean((featIds && featIds.indexOf(23) >= 0) || prev.hasCloud);
        const hasWorkshop = Boolean((featIds && featIds.indexOf(30) >= 0) || prev.hasWorkshop);
        const hasRemotePlay = Boolean((featIds && featIds.indexOf(44) >= 0) || tagIds.indexOf(7368) >= 0 || prev.hasRemotePlay);
        const hasCards = Boolean((featIds && featIds.indexOf(29) >= 0) || prev.hasCards);
        const deckVerified = Boolean(
            (raw.platforms && Number(raw.platforms.steam_deck_compat_category || 0) === 3) || prev.deckVerified
        );
        const deckPlayable = deckVerified || Boolean(raw.platforms ? Number(raw.platforms.steam_deck_compat_category || 0) === 2 : prev.deckPlayable);
        const isVrOnly = Boolean(
            (raw.platforms && raw.platforms.vr_support && raw.platforms.vr_support.vrhmd_only) ||
            (featIds && featIds.indexOf(54) >= 0) || prev.isVrOnly
        );
        const isVr = Boolean(
            (raw.platforms && raw.platforms.vr_support && (raw.platforms.vr_support.vrhmd || raw.platforms.vr_support.vrhmd_only)) ||
            (featIds && featIds.some((c) => c === 52 || c === 53 || c === 54)) ||
            tagIds.indexOf(21978) >= 0 || prev.isVr
        );
        const hasEaField = raw.is_early_access !== undefined || Boolean(raw.release);
        const isEarlyAccess = hasEaField
            ? Boolean(raw.is_early_access || (rel && rel.is_early_access))
            : Boolean(prev.isEarlyAccess);
        let langIds = prev.langIds || null;
        if (Array.isArray(raw.supported_languages) && raw.supported_languages.length) {
            langIds = [];
            for (let i = 0; i < raw.supported_languages.length; i++) {
                const l = raw.supported_languages[i];
                if (l && l.elanguage != null && (l.supported || l.subtitles || l.full_audio)) langIds.push(Number(l.elanguage));
            }
        }

        const img = assetUrl(raw.assets, "main") || prev.img ||
            ("https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/" + id + "/header.jpg");
        const trUrl = raw.trailers ? trailerUrl(raw.trailers) : (prev.trailer || "");
        const shots = raw.screenshots ? screenshotUrls(raw.screenshots) : (prev.screenshots || []);

        const slug = raw.store_url_path
            ? ("https://store.steampowered.com/" + String(raw.store_url_path).replace(/^\/+/, ""))
            : (prev.url || ("https://store.steampowered.com/app/" + id + "/"));

        const item = {
            id: id,
            name: raw.name || prev.name || ("App " + id),
            url: slug,
            type: raw.type != null ? mapAppType(raw.type) : (prev.type || "game"),
            img: img,
            pct: pct,
            finalCents: finalCents,
            origCents: origCents,
            formattedFinal: formattedFinal,
            formattedOrig: formattedOrig,
            endTs: endTs,
            isFree: Boolean(raw.is_free || (bpo && finalCents === 0 && pct === 0) || prev.isFree),
            packageid: Number((bpo && bpo.packageid) || prev.packageid || 0),
            bundleid: Number((bpo && bpo.bundleid) || prev.bundleid || 0),
            isComingSoon: isComingSoon,
            relTs: relTs,
            customRel: customRel,
            reviewPct: reviewPct,
            reviewCount: reviewCount,
            reviewLabel: reviewLabel,
            marks: raw.content_descriptorids || prev.marks || [],
            tagIds: tagIds,
            hasDemo: hasDemo,
            playIds: playerIds || prev.playIds || [],
            isSingleplayer: isSingleplayer,
            isMultiplayer: isMultiplayer,
            isCoop: isCoop,
            hasCtrl: hasCtrl,
            hasAch: hasAch,
            hasCloud: hasCloud,
            hasWorkshop: hasWorkshop,
            hasRemotePlay: hasRemotePlay,
            hasCards: hasCards,
            deckVerified: deckVerified,
            deckPlayable: deckPlayable,
            isVrOnly: isVrOnly,
            hasIap: Boolean((featIds && featIds.indexOf(35) >= 0) || (playerIds && playerIds.indexOf(35) >= 0) || prev.hasIap),
            isVr: isVr,
            isEarlyAccess: isEarlyAccess,
            langIds: langIds,
            trailer: trUrl,
            trailerChecked: Boolean(trUrl || raw.trailers || prev.trailerChecked),
            screenshots: shots,
            ssChecked: Boolean(shots.length || raw.screenshots || prev.ssChecked),
            full: Boolean(isFull || prev.full),
        };
        data.items.set(id, item);
        return item;
    }

    function itemTagLabels(it, limit) {
        if (!it || !it.tagIds || !it.tagIds.length) return [];
        const out = [];
        for (let i = 0; i < it.tagIds.length && out.length < (limit || 3); i++) {
            const lbl = data.tagNames[String(it.tagIds[i])];
            if (lbl) out.push(lbl);
        }
        return out;
    }

    function isInCart(it) {
        if (!it) return false;
        return data.inCartApps.has(it.id) ||
            (it.packageid > 0 && data.inCartPkgs.has(it.packageid)) ||
            (it.bundleid > 0 && data.inCartBundles.has(it.bundleid));
    }

    function parseSSR() {
        const ssr = window.SSR;
        if (!ssr || !ssr.renderContext || !ssr.renderContext.queryData) return false;

        let parsed = ssr.renderContext.queryData;
        if (typeof parsed === "string") {
            try { parsed = JSON.parse(parsed); } catch (e) { return false; }
        }
        const queries = (parsed && parsed.queries) || [];
        if (!queries.length) return false;

        const ld = Array.isArray(ssr.loaderData) ? ssr.loaderData : [];
        for (let i = 0; i < ld.length; i++) {
            if (!ld[i]) continue;
            let obj = ld[i];
            if (typeof obj === "string") {
                try { obj = JSON.parse(obj); } catch (e) { continue; }
            }
            if (!obj || typeof obj !== "object") continue;
            if (obj.currentUserLinkDetails && obj.currentUserLinkDetails.public_data) {
                data.viewerSteamId = String(obj.currentUserLinkDetails.public_data.steamid || "");
            }
            if (obj.steamid && typeof obj.sort === "string") {
                data.ownerSteamId = String(obj.steamid);
                const sMap = {
                    discount: "discount",
                    price: "price",
                    reviewscore: "review",
                    dateadded: "added",
                    releasedate: "release",
                    order: "rank",
                    name: "name",
                };
                const mapped = sMap[obj.sort.toLowerCase()];
                if (mapped) {
                    state.sort = mapped;
                    const def = SORT_DEFS.find((x) => x.key === mapped);
                    if (def) state.sortDir = def.defDir;
                }
            }
        }

        const rawItems = new Map();
        queries.forEach((q) => {
            const k = q && q.queryKey;
            const d = q && q.state && q.state.data;
            if (!Array.isArray(k) || d == null) return;
            const head = k[0];

            if (head === "WishlistSortedFiltered" && Array.isArray(d.items)) {
                if (!data.ownerSteamId && d.steamid) data.ownerSteamId = String(d.steamid);
                if (!data.entries.length) {
                    data.entries = d.items.map((x, idx) => ({
                        appid: Number(x.appid),
                        priority: Number(x.priority || 0),
                        rank: Number(x.priority || 0) > 0 ? Number(x.priority) : (idx + 1),
                        dateAdded: Number(x.date_added || 0),
                        catIds: Array.isArray(x.category_ids) ? x.category_ids.map(String) : [],
                    })).filter((x) => x.appid > 0);
                }
            } else if (head === "wishlistcategories" && Array.isArray(d)) {
                data.categories = d.map((c) => ({
                    id: String(c.id),
                    name: String(c.name || ""),
                    cItems: Number(c.cItems || 0),
                })).filter((c) => c.id && c.name);
                data.catMap.clear();
                data.categories.forEach((c) => data.catMap.set(c.id, c.name));
            } else if (head === "PlayerLinkDetails" && d.public_data) {
                const sid = String(d.public_data.steamid || "");
                if (!data.ownerSteamId || sid === data.ownerSteamId) {
                    data.ownerName = String(d.public_data.persona_name || "");
                    data.ownerAvatar = avatarUrlFromSha(d.public_data.sha_digest_avatar);
                    if (!data.ownerSteamId) data.ownerSteamId = sid;
                }
            } else if (head === "shopping_cart" && Array.isArray(d.line_items)) {
                d.line_items.forEach((li) => {
                    if (li && li.packageid) data.inCartPkgs.add(Number(li.packageid));
                    if (li && li.bundleid) data.inCartBundles.add(Number(li.bundleid));
                    if (li && li.appid) data.inCartApps.add(Number(li.appid));
                });
            } else if (head === "AccountOwnedApps") {
                const arr = Array.isArray(d) ? d : (d && Array.isArray(d.v) ? d.v : []);
                arr.forEach((id) => { if (Number(id)) data.owned.add(Number(id)); });
            } else if (head === "LocalizedTagNames" && typeof d === "object") {
                Object.assign(data.tagNames, d);
            } else if (head === "StoreBrowsePriceStops" && typeof k[1] === "string" && k[1].length === 2) {
                data.country = k[1].toUpperCase();
                applyRegionalPriceStops(d, true);
            } else if (head === "StoreItem" && typeof k[1] === "string" && k[1].indexOf("app_") === 0) {
                const id = Number(k[1].slice(4));
                if (!id) return;
                let entry = rawItems.get(id);
                if (!entry) { entry = { id: id }; rawItems.set(id, entry); }
                const sub = k[2];
                if (sub === "default_info") entry.info = d;
                else if (sub === "include_assets") entry.assets = d;
                else if (sub === "top_tags" || sub === "include_tags") entry.tags = d;
                else if (sub === "include_release") entry.release = d;
                else if (sub === "include_reviews") entry.reviews = d;
                else if (sub === "include_platforms") entry.platforms = d;
                else if (sub === "include_trailers") entry.trailers = d;
                else if (sub === "include_screenshots") entry.screenshots = d;
                else if (sub === "include_basic_info") entry.basic = d;
            }
        });

        data.isOwnWishlist = Boolean(data.viewerSteamId && data.ownerSteamId && data.viewerSteamId === data.ownerSteamId);

        rawItems.forEach((e) => {
            if (!e.info) return;
            const merged = Object.assign({}, e.info, {
                assets: e.assets || null,
                tags: Array.isArray(e.tags) ? e.tags : (e.info.tags || []),
                release: e.release || e.info.release || null,
                reviews: e.reviews || e.info.reviews || null,
                platforms: e.platforms || e.info.platforms || null,
                trailers: e.trailers || e.info.trailers || null,
                screenshots: e.screenshots || e.info.screenshots || null,
            });
            normalizeItem(merged, false);
        });

        return data.entries.length > 0 || Boolean(data.ownerSteamId);
    }

    async function loadPopularTagNames() {
        try {
            const lang = TR ? "turkish" : "english";
            const r = await fetchT("https://store.steampowered.com/tagdata/populartags/" + lang);
            if (!r.ok) return;
            const arr = await r.json();
            if (!Array.isArray(arr)) return;
            let added = 0;
            for (let i = 0; i < arr.length; i++) {
                const t = arr[i];
                if (t && t.tagid && t.name && !data.tagNames[String(t.tagid)]) {
                    data.tagNames[String(t.tagid)] = String(t.name);
                    added++;
                }
            }
            if (added > 0 && rootEl) {
                if (state.openPop === "filter") renderFilterPopover();
                renderList();
            }
        } catch (e) {}
    }

    async function hydrateBatch(ids) {
        const todo = [];
        for (let i = 0; i < ids.length; i++) {
            const id = Number(ids[i]);
            if (!id || data.hydrating.has(id) || data.triedHydrate.has(id)) continue;
            const cur = data.items.get(id);
            if (cur && cur.full) continue;
            todo.push(id);
            if (todo.length >= 80) break;
        }
        if (!todo.length) return 0;
        todo.forEach((id) => data.hydrating.add(id));
        try {
            const inp = JSON.stringify({
                ids: todo.map((id) => ({ appid: id })),
                context: { language: data.language, country_code: data.country },
                data_request: {
                    include_assets: true,
                    include_reviews: true,
                    include_release: true,
                    include_platforms: true,
                    include_supported_languages: true,
                    include_trailers: true,
                    include_tag_count: 20,
                },
            });
            const r = await fetchT("https://api.steampowered.com/IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(inp));
            if (!r.ok) return 0;
            const j = await r.json();
            const list = (j && j.response && j.response.store_items) || [];
            let added = 0;
            for (let i = 0; i < list.length; i++) {
                if (normalizeItem(list[i], true)) added++;
            }
            return added;
        } catch (e) {
            return 0;
        } finally {
            todo.forEach((id) => {
                data.hydrating.delete(id);
                data.triedHydrate.add(id);
            });
            data.hydratedCount = data.triedHydrate.size;
        }
    }

    async function hydrateAllWishlist() {
        if (data.allHydrated || data.hydratingAll) return;
        data.hydratingAll = true;
        let allIds = data.entries.map((e) => e.appid);
        if (!allIds.length) {
            data.allHydrated = true;
            data.hydratingAll = false;
            return;
        }
        if (state.wngIds.size > 0) {
            const prio = [];
            const restIds = [];
            for (let i = 0; i < allIds.length; i++) {
                if (state.wngIds.has(allIds[i])) prio.push(allIds[i]);
                else restIds.push(allIds[i]);
            }
            allIds = prio.concat(restIds);
        }

        const firstAdded = await hydrateBatch(allIds.slice(0, 80));
        if (firstAdded > 0 && rootEl) refreshAll(false);

        const rest = [];
        for (let i = 80; i < allIds.length; i += 80) rest.push(allIds.slice(i, i + 80));
        let idx = 0;
        let lastUi = performance.now();
        const worker = async () => {
            while (idx < rest.length) {
                const batch = rest[idx++];
                const added = await hydrateBatch(batch);
                const now = performance.now();
                if (added > 0 && rootEl && (now - lastUi > 550)) {
                    lastUi = now;
                    cachedFacets = computeFacets();
                    updateHeaderAndCats();
                    const prog = rootEl.querySelector("#sd-wl-meta span:last-child");
                    if (prog) prog.textContent = T.hydrating(Math.min(data.hydratedCount, data.entries.length), data.entries.length);
                    if (state.tab !== "all" || activeFilterCount() > 0 || state.query.trim()) renderList();
                }
            }
        };
        await Promise.all([worker(), worker(), worker()]);
        data.allHydrated = true;
        data.hydratingAll = false;
        if (rootEl) refreshAll(state.openPop === "filter");
    }

    function computeFacets() {
        const typeCounts = {};
        const featCounts = { demo: 0, ea: 0, sp: 0, mp: 0, coop: 0, ctrl: 0, ach: 0, cloud: 0, deck: 0, deckOk: 0, workshop: 0, remote: 0, cards: 0 };
        const tagCounts = new Map();
        let onSale = 0, deep75 = 0, upcoming = 0, withDemo = 0, targetHit = 0, vrOnlyCount = 0, iapCount = 0;

        for (let i = 0; i < data.entries.length; i++) {
            const it = data.items.get(data.entries[i].appid);
            if (!it) continue;
            const tp = it.type || "game";
            typeCounts[tp] = (typeCounts[tp] || 0) + 1;

            if (it.pct > 0) onSale++;
            if (it.pct >= 75) deep75++;
            if (it.isComingSoon) upcoming++;
            if (it.hasDemo) { withDemo++; featCounts.demo++; }
            if (it.isEarlyAccess) featCounts.ea++;
            if (it.isSingleplayer) featCounts.sp++;
            if (it.isMultiplayer) featCounts.mp++;
            if (it.isCoop) featCounts.coop++;
            if (it.hasCtrl) featCounts.ctrl++;
            if (it.hasAch) featCounts.ach++;
            if (it.hasCloud) featCounts.cloud++;
            if (it.deckVerified) featCounts.deck++;
            if (it.deckPlayable) featCounts.deckOk++;
            if (it.hasWorkshop) featCounts.workshop++;
            if (it.hasRemotePlay) featCounts.remote++;
            if (it.hasCards) featCounts.cards++;
            if (it.isVrOnly) vrOnlyCount++;
            if (it.hasIap) iapCount++;
            if (isTargetHit(it)) targetHit++;

            if (it.tagIds && it.tagIds.length) {
                for (let j = 0; j < it.tagIds.length; j++) {
                    const tid = String(it.tagIds[j]);
                    if (!data.tagNames[tid]) continue;
                    tagCounts.set(tid, (tagCounts.get(tid) || 0) + 1);
                }
            }
        }

        const types = TYPE_ORDER
            .filter((k) => (typeCounts[k] || 0) > 0)
            .map((k) => ({ key: k, label: T.types[k] || k, count: typeCounts[k] }));

        const feats = [
            { key: "demo",     label: T.featDemo,     count: featCounts.demo },
            { key: "ea",       label: T.featEa,       count: featCounts.ea },
            { key: "sp",       label: T.featSp,       count: featCounts.sp },
            { key: "mp",       label: T.featMp,       count: featCounts.mp },
            { key: "coop",     label: T.featCoop,     count: featCounts.coop },
            { key: "ctrl",     label: T.featCtrl,     count: featCounts.ctrl },
            { key: "ach",      label: T.featAch,      count: featCounts.ach },
            { key: "cloud",    label: T.featCloud,    count: featCounts.cloud },
            { key: "deck",     label: T.featDeck,     count: featCounts.deck },
            { key: "deckOk",   label: T.featDeckOk,   count: featCounts.deckOk },
            { key: "workshop", label: T.featWorkshop, count: featCounts.workshop },
            { key: "remote",   label: T.featRemote,   count: featCounts.remote },
            { key: "cards",    label: T.featCards,    count: featCounts.cards },
        ].filter((f) => f.count > 0);

        const tags = [];
        tagCounts.forEach((cnt, tid) => {
            tags.push({ id: tid, name: data.tagNames[tid], count: cnt });
        });
        tags.sort((a, b) => (b.count - a.count) || a.name.localeCompare(b.name));

        return { types, feats, tags, onSale, deep75, upcoming, withDemo, targetHit, vrOnlyCount, iapCount, eaCount: featCounts.ea };
    }

    function getFilteredEntries() {
        const q = state.query.trim().toLowerCase();
        const maxPrice = priceStops[state.priceIdx];
        const minDisc = DISC_STOPS[state.discIdx];
        const hasType = state.fType !== "all";
        const hasFeats = state.fFeats.size > 0;
        const hasTags = state.fTags.size > 0;

        const out = [];
        for (let i = 0; i < data.entries.length; i++) {
            const en = data.entries[i];
            const it = data.items.get(en.appid);

            if (state.wngIds.size > 0 && !state.wngIds.has(en.appid)) continue;

            if (state.cat === "uncat") {
                if (en.catIds && en.catIds.length > 0) continue;
            } else if (state.cat !== "all") {
                if (!en.catIds || en.catIds.indexOf(state.cat) < 0) continue;
            }

            const needsMeta = Boolean(q || state.tab !== "all" || maxPrice >= 0 || minDisc > 0 || state.fPct > 0 || state.fRev > 0 || !!state.fDate || hasType || hasFeats || hasTags || state.fHideEa || state.fLang >= 0);
            if (!it) {
                if (!needsMeta) out.push({ entry: en, item: null });
                continue;
            }

            if (state.fHideVr && it.isVrOnly) continue;
            if (state.fHideEa && it.isEarlyAccess) continue;
            if (state.fHideIap && it.hasIap) continue;
            if (state.fHide18 && isAdult(it.marks)) continue;
            if (state.fPct > 0 && sortScore(it) < state.fPct) continue;
            if (state.fRev > 0 && (it.reviewCount || 0) < state.fRev) continue;
            if (state.fDate && !inDates(it.relTs, state.fDate)) continue;
            if (state.fLang >= 0 && (!it.langIds || it.langIds.indexOf(state.fLang) < 0)) continue;

            if (state.tab === "sale" && it.pct <= 0) continue;
            if (state.tab === "upcoming" && !it.isComingSoon) continue;
            if (state.tab === "demo" && !it.hasDemo) continue;
            if (state.tab === "target" && !isTargetHit(it)) continue;

            if (q) {
                const inName = it.name.toLowerCase().indexOf(q) >= 0;
                let inTag = false;
                if (!inName && it.tagIds) {
                    const tCat = window.sdGameData && window.sdGameData.tagsSync && window.sdGameData.tagsSync();
                    if (tCat && tCat.matchesQuery(it.tagIds, q)) inTag = true;
                    else {
                        for (let j = 0; j < it.tagIds.length; j++) {
                            const tn = data.tagNames[String(it.tagIds[j])];
                            if (tn && tn.toLowerCase().indexOf(q) >= 0) { inTag = true; break; }
                        }
                    }
                }
                if (!inName && !inTag) continue;
            }

            if (maxPrice === 0) {
                if (!it.isFree && it.finalCents !== 0) continue;
            } else if (maxPrice > 0) {
                if (it.finalCents < 0 || it.finalCents > maxPrice) continue;
            }

            if (minDisc > 0 && it.pct < minDisc) continue;

            if (hasType && (it.type || "game") !== state.fType) continue;

            if (hasFeats) {
                if (state.fFeats.has("demo") && !it.hasDemo) continue;
                if (state.fFeats.has("ea") && !it.isEarlyAccess) continue;
                if (state.fFeats.has("sp") && !it.isSingleplayer) continue;
                if (state.fFeats.has("mp") && !it.isMultiplayer) continue;
                if (state.fFeats.has("coop") && !it.isCoop) continue;
                if (state.fFeats.has("ctrl") && !it.hasCtrl) continue;
                if (state.fFeats.has("ach") && !it.hasAch) continue;
                if (state.fFeats.has("cloud") && !it.hasCloud) continue;
                if (state.fFeats.has("deck") && !it.deckVerified) continue;
                if (state.fFeats.has("deckOk") && !it.deckPlayable) continue;
                if (state.fFeats.has("workshop") && !it.hasWorkshop) continue;
                if (state.fFeats.has("remote") && !it.hasRemotePlay) continue;
                if (state.fFeats.has("cards") && !it.hasCards) continue;
            }

            if (hasTags) {
                let ok = true;
                state.fTags.forEach((tid) => {
                    if (!it.tagIds || it.tagIds.indexOf(Number(tid)) < 0) ok = false;
                });
                if (!ok) continue;
            }

            out.push({ entry: en, item: it });
        }

        const dir = state.sortDir === "asc" ? 1 : -1;
        out.sort((A, B) => {
            const a = A.item, b = B.item;
            if (!a && !b) return A.entry.rank - B.entry.rank;
            if (!a) return 1;
            if (!b) return -1;

            let d = 0;
            switch (state.sort) {
                case "discount":
                    d = (a.pct - b.pct) * dir;
                    if (!d) d = (a.finalCents >= 0 ? a.finalCents : 1e9) - (b.finalCents >= 0 ? b.finalCents : 1e9);
                    break;
                case "price": {
                    const pa = a.finalCents >= 0 ? a.finalCents : 1e9;
                    const pb = b.finalCents >= 0 ? b.finalCents : 1e9;
                    if (pa === 1e9 && pb !== 1e9) return 1;
                    if (pb === 1e9 && pa !== 1e9) return -1;
                    d = (pa - pb) * dir;
                    break;
                }
                case "ending": {
                    const nowSec = Math.floor(Date.now() / 1000);
                    const ea = (a.pct > 0 && a.endTs > nowSec) ? a.endTs : 9e12;
                    const eb = (b.pct > 0 && b.endTs > nowSec) ? b.endTs : 9e12;
                    if (ea === 9e12 && eb !== 9e12) return 1;
                    if (eb === 9e12 && ea !== 9e12) return -1;
                    d = (ea - eb) * dir;
                    if (!d) d = b.pct - a.pct;
                    break;
                }
                case "review": {
                    const ra = sortScore(a);
                    const rb = sortScore(b);
                    if (!ra && rb) return 1;
                    if (!rb && ra) return -1;
                    d = (ra - rb) * dir;
                    if (!d) d = (b.reviewCount - a.reviewCount);
                    break;
                }
                case "added":
                    d = (A.entry.dateAdded - B.entry.dateAdded) * dir;
                    break;
                case "release": {
                    const ta = a.relTs || 0;
                    const tb = b.relTs || 0;
                    if (!ta && tb) return 1;
                    if (!tb && ta) return -1;
                    d = (ta - tb) * dir;
                    break;
                }
                case "rank": {
                    const pa = A.entry.priority > 0 ? A.entry.priority : 999999;
                    const pb = B.entry.priority > 0 ? B.entry.priority : 999999;
                    d = (pa - pb) * dir;
                    if (!d) d = A.entry.rank - B.entry.rank;
                    break;
                }
                case "name":
                    d = a.name.localeCompare(b.name) * dir;
                    break;
            }
            return d || (A.entry.rank - B.entry.rank);
        });

        return out;
    }

    function activeFilterCount() {
        let n = 0;
        if (state.priceIdx < priceStops.length - 1) n++;
        if (state.discIdx > 0) n++;
        if (state.fPct > 0) n++;
        if (state.fRev > 0) n++;
        if (state.fDate) n++;
        if (state.fHideVr) n++;
        if (state.fHideEa) n++;
        if (state.fHideIap) n++;
        if (state.fLang >= 0) n++;
        if (state.fType !== "all") n++;
        n += state.fFeats.size;
        n += state.fTags.size;
        return n;
    }

    let hoverTimer = 0, prefetchTimer = 0, activeCard = null, activeVid = null, activeSs = null, activeDrawer = null, ssTimer = 0, activeSeq = 0;
    const hoverMetaMap = new Map();
    const hoverMetaPending = new Map();

    function renderRowCritHtml(meta) {
        const mcHtml = (meta && meta.mc > 0)
            ? '<span class="sd-wl-dpill is-mc is-score"' + scoreInk(meta.mc) + ' title="' + esc(T.mcTip(outOf10(meta.mc)) + sourced(meta.mcSay)) + '">' + ICO.mc + '<span>' + outOf10(meta.mc) + '</span></span>'
            : '<span class="sd-wl-dash">—</span>';
        const ocHtml = (meta && meta.oc > 0)
            ? '<span class="sd-wl-dpill is-oc is-score"' + scoreInk(meta.oc) + ' title="' + esc(T.ocTip(outOf10(meta.oc), meta.ocCnt) + sourced(meta.ocSay)) + '">' + ICO.oc + '<span>' + outOf10(meta.oc) + '</span></span>'
            : '<span class="sd-wl-dash">—</span>';
        return '<span class="sd-wl-crit-slot">' + mcHtml + '</span><span class="sd-wl-crit-slot">' + ocHtml + '</span>';
    }

    function renderRowHltbHtml(meta) {
        if (!meta || !meta.hltb) return '<span class="sd-wl-dash">—</span>';
        const h = meta.hltb;
        const sStr = fmtHltbMin(h.story);
        const eStr = fmtHltbMin(h.extras);
        const cStr = fmtHltbMin(h.complete);
        const mainTxt = (sStr && eStr && sStr !== eStr)
            ? (sStr.replace(/\s*(sa|h)$/, "") + "–" + eStr)
            : (sStr || eStr || cStr);
        if (!mainTxt) return '<span class="sd-wl-dash">—</span>';
        const tipBits = [];
        if (sStr) tipBits.push(T.hltbMain + ": " + sStr);
        if (eStr) tipBits.push(T.hltbExt + ": " + eStr);
        if (cStr) tipBits.push(T.hltbComp + ": " + cStr);
        return '<span class="sd-wl-dpill is-hltb" title="HowLongToBeat · ' + esc(tipBits.join(" · ")) + '">' + ICO.clock + '<span>' + esc(mainTxt) + '</span></span>';
    }

    const putHtml = (e, h) => { if (e && e.sdHtml !== h) e.innerHTML = e.sdHtml = h; };
    function updateRowExtDom(appid, meta) {
        if (!rootEl || state.view !== "list" || !meta) return;
        const row = rootEl.querySelector('.sd-wl-row[data-ds-appid="' + appid + '"]');
        if (!row) return;
        const crit = row.querySelector(".sd-wl-c-crit");
        const hltb = row.querySelector(".sd-wl-c-hltb");
        putHtml(crit, renderRowCritHtml(meta));
        putHtml(hltb, renderRowHltbHtml(meta));
    }

    let listWarmSeq = 0;
    let listRowObserver = null;
    const listRowQueue = [];
    let listRowWorkers = 0;

    function isMetaFresh(c, rel) {
        if (!c) return false;
        if (window.sdGameData && typeof window.sdGameData.fresh === "function") return window.sdGameData.fresh(c, null, rel);
        return (Date.now() - c.at) < HMETA_TTL;
    }

    function enqueueRowMeta(appid) {
        if (!appid || listRowQueue.indexOf(appid) >= 0) return;
        const it = data.items.get(appid);
        const c = hoverMetaMap.get(appid);
        if (isMetaFresh(c, it && it.relTs)) {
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
                    const cur = data.items.get(aid);
                    const wantSm = !(window.sdCritics && window.sdCritics.on());
                    const meta = await fetchHoverMeta(aid, { rel: cur && cur.relTs, steamMc: wantSm });
                    if (seq === listWarmSeq && meta) updateRowExtDom(aid, meta);
                }
            } finally {
                listRowWorkers--;
            }
        };
        while (listRowWorkers < 3 && listRowQueue.length) run();
    }

    function observeListRows() {
        if (listRowObserver) { try { listRowObserver.disconnect(); } catch (e) {} listRowObserver = null; }
        listRowQueue.length = 0;
        listWarmSeq++;
        if (!rootEl) return;
        const seq = listWarmSeq;
        const nodes = rootEl.querySelectorAll((state.view === "list" ? ".sd-wl-row" : ".sd-wl-card") + "[data-ds-appid]");
        if (!nodes.length) return;
        const bulk = [];
        nodes.forEach((r) => {
            const aid = Number(r.dataset.dsAppid);
            const it = data.items.get(aid);
            if (aid && (!it || !it.isComingSoon)) bulk.push({ id: aid, rel: it && it.relTs });
        });
        if (bulk.length) {
            gameData().then((g) => g && g.prefetch && g.prefetch(bulk, {
                onBatch: (map) => {
                    if (!map || !map.size) return;
                    map.forEach((row, id) => {
                        hoverMetaMap.set(id, row);
                        if (seq === listWarmSeq && state.view === "list") updateRowExtDom(id, row);
                    });
                },
            }));
        }
        if (state.view !== "list") return;
        if (!window.IntersectionObserver) {
            for (let i = 0; i < Math.min(nodes.length, 16); i++) {
                enqueueRowMeta(Number(nodes[i].dataset.dsAppid));
            }
            return;
        }
        listRowObserver = new IntersectionObserver((entries) => {
            for (let i = 0; i < entries.length; i++) {
                if (!entries[i].isIntersecting) continue;
                const el = entries[i].target;
                listRowObserver.unobserve(el);
                const aid = Number(el.dataset.dsAppid);
                const it = data.items.get(aid);
                if (aid && (!it || !it.isComingSoon)) enqueueRowMeta(aid);
            }
        }, { rootMargin: "160px 0px" });
        nodes.forEach((r) => listRowObserver.observe(r));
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
    function fetchHoverMeta(appid, opt) {
        if (hoverMetaPending.has(appid)) return hoverMetaPending.get(appid);
        const it = data.items.get(appid);
        const o = Object.assign({ rel: it && it.relTs }, opt || {}, {
            late: (row) => {
                hoverMetaMap.set(appid, row);
                updateRowExtDom(appid, row);
                if (lateDrawer && lateDrawer.id === appid) lateDrawer.attach(row);
            },
        });
        const p = gameData().then((g) => g && g.get(appid, o)).then((row) => { if (row) hoverMetaMap.set(appid, row); return row || null; }, () => null)
            .finally(() => hoverMetaPending.delete(appid));
        hoverMetaPending.set(appid, p);
        return p;
    }

    function fmtWlCcu(n) {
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

    function applyWlTop100(list, saveCache) {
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
                return applyWlTop100(raw.list, false);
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
            if (Array.isArray(ranks) && ranks.length && applyWlTop100(ranks, true) && rootEl) renderList();
        } catch (e) {}
    }

    function renderDrawerExtrasHtml(meta, appid) {
        const t100 = appid ? data.top100Map.get(appid) : null;
        if (!meta && !t100) return "";
        const scores = [];
        if (meta && meta.mc > 0) {
            scores.push('<span class="sd-wl-dpill is-mc is-score"' + scoreInk(meta.mc) + ' title="' + esc(T.mcTip(outOf10(meta.mc)) + sourced(meta.mcSay)) + '">' + ICO.mc + '<span>' + outOf10(meta.mc) + '</span></span>');
        }
        if (meta && meta.oc > 0) {
            scores.push('<span class="sd-wl-dpill is-oc is-score"' + scoreInk(meta.oc) + ' title="' + esc(T.ocTip(outOf10(meta.oc), meta.ocCnt) + sourced(meta.ocSay)) + '">' + ICO.oc + '<span>' + outOf10(meta.oc) + '</span></span>');
        }
        const rightPills = [];
        if (t100 && t100.ccu > 0) {
            const loc = TR ? "tr-TR" : "en-US";
            rightPills.push(
                '<span class="sd-wl-dpill is-ccu" title="' + esc(T.ccuPillTip(t100.rank, Number(t100.ccu).toLocaleString(loc), Number(t100.peak).toLocaleString(loc))) + '">' +
                '<i class="sd-wl-live-dot"></i><span>' + esc(fmtWlCcu(t100.ccu)) + '</span></span>'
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
                rightPills.push('<span class="sd-wl-dpill is-hltb" title="HowLongToBeat · ' + esc(tipBits.join(" · ")) + '">' + ICO.clock + '<span>' + esc(mainTxt) + '</span></span>');
            }
        }
        if (!scores.length && !rightPills.length) return "";
        return '<div class="sd-wl-drow-ext">' +
            '<div class="sd-wl-dscores">' + scores.join("") + '</div>' +
            (rightPills.length ? '<div class="sd-wl-dhltb">' + rightPills.join("") + '</div>' : '') +
            '</div>';
    }

    const playHtml = (ids) => (window.sdGameData && window.sdGameData.play ? window.sdGameData.play(ids) : "");

    function mountHoverDrawer(card, it, seq) {
        if (!card || !it || seq !== activeSeq || activeCard !== card) return;
        const info = card.querySelector(".sd-wl-info");
        if (!info) return;

        let last = null;
        const attach = (meta) => {
            if (seq !== activeSeq || activeCard !== card) return;
            last = meta || last;
            const extHtml = playHtml((data.items.get(it.id) || it).playIds) + renderDrawerExtrasHtml(last, it.id);
            if (!extHtml || (activeDrawer && activeDrawer.sdHtml === extHtml)) return;
            if (activeDrawer && activeDrawer.sdHtml && extHtml.startsWith(activeDrawer.sdHtml)) {
                activeDrawer.insertAdjacentHTML("beforeend", extHtml.slice(activeDrawer.sdHtml.length));
                activeDrawer.sdHtml = extHtml;
                return;
            }
            if (activeDrawer) { activeDrawer.innerHTML = activeDrawer.sdHtml = extHtml; return; }
            const dr = document.createElement("div");
            dr.className = "sd-wl-drawer";
            dr.innerHTML = dr.sdHtml = extHtml;
            activeDrawer = dr;
            info.appendChild(dr);
            card.classList.add("has-drawer");
        };

        const cached = hoverMetaMap.get(it.id);
        lateDrawer = { id: it.id, attach };
        attach(cached || null);
        fetchHoverMeta(it.id).then(attach);
    }

    function stopHoverPreview() {
        clearTimeout(hoverTimer);
        hoverTimer = 0;
        clearTimeout(prefetchTimer);
        prefetchTimer = 0;
        activeSeq++;
        if (ssTimer) { clearInterval(ssTimer); ssTimer = 0; }
        if (activeVid) {
            try { activeVid.pause(); activeVid.removeAttribute("src"); activeVid.load(); activeVid.remove(); } catch (e) {}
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
            activeCard.classList.remove("is-preview", "is-loading-vid", "has-drawer");
            activeCard.style.height = "";
            activeCard = null;
        }
    }

    async function fetchHoverMedia(appid) {
        const it = data.items.get(appid);
        if (it && it.trailer) return { trailer: it.trailer, screenshots: it.screenshots || [] };
        if (it && it.trailerChecked && it.ssChecked) return { trailer: "", screenshots: it.screenshots || [] };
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
        wrap.className = "sd-wl-ss";
        const imgA = document.createElement("img");
        const imgB = document.createElement("img");
        wrap.appendChild(imgA);
        wrap.appendChild(imgB);
        let dots = null;
        if (shots.length > 1) {
            dots = document.createElement("div");
            dots.className = "sd-wl-ss-dots";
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
        const it = data.items.get(appid);
        mountHoverDrawer(card, it, seq);
        if (window.sdGameData && window.sdGameData.lift) window.sdGameData.lift(card);
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const media = card.querySelector(".sd-wl-media");
        if (!media) return;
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
        vid.className = "sd-wl-vid";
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
        try { const p = vid.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
    }

    async function handleAddToCart(appid, btn) {
        const it = data.items.get(appid);
        if (!it) return;
        if (isInCart(it)) {
            window.location.href = "https://store.steampowered.com/cart/";
            return;
        }
        if ((!it.packageid && !it.bundleid) || it.isComingSoon || it.isFree) {
            window.location.href = it.url;
            return;
        }
        const sid = getCookie("sessionid");
        if (!sid) {
            window.location.href = it.url;
            return;
        }
        if (btn) { btn.disabled = true; btn.textContent = T.adding; }
        try {
            if (window.sdCart && await window.sdCart.add(it)) {
                if (it.packageid) data.inCartPkgs.add(it.packageid);
                if (it.bundleid) data.inCartBundles.add(it.bundleid);
                data.inCartApps.add(appid);
                if (btn) {
                    btn.disabled = false;
                    btn.classList.add("is-in");
                    btn.textContent = T.inCart;
                }
                return;
            }
        } catch (e) {}
        if (btn) { btn.disabled = false; btn.textContent = T.addCart; }
        if (!window.sdCart || !toastEl) { window.location.href = it.url; return; }
        cartToast([it], 0);
    }
    let cartToastT = 0;
    function cartToast(items, ok) {
        clearTimeout(cartToastT);
        showToast(window.sdCart.failed(items.map((x) => x.name || "App " + x.id), ok), items.length === 1 ? () => { window.location.href = items[0].url; } : null);
        const b = toastEl.querySelector("#sd-wl-undo");
        if (b) b.textContent = window.sdCart.open;
        const mark = toastEl.firstChild;
        cartToastT = setTimeout(() => { if (toastEl && toastEl.firstChild === mark) hideToast(); }, 9000);
    }

    function showToast(text, onUndo) {
        if (!toastEl) return;
        toastEl.innerHTML = '<span>' + esc(text) + '</span>' +
            (onUndo ? '<button type="button" class="sd-wl-undo" id="sd-wl-undo">' + esc(T.undo) + '</button>' : '');
        toastEl.classList.add("is-on");
        const ub = toastEl.querySelector("#sd-wl-undo");
        if (ub && onUndo) ub.addEventListener("click", onUndo, { once: true });
    }

    function hideToast() {
        if (toastEl) toastEl.classList.remove("is-on");
    }

    async function postWish(path, appid) {
        const sid = getCookie("sessionid");
        if (!sid) return false;
        try {
            const r = await fetchT("https://store.steampowered.com/api/" + path, {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
                body: "sessionid=" + encodeURIComponent(sid) + "&appid=" + encodeURIComponent(appid),
            });
            if (!r.ok) return false;
            const j = await r.json().catch(() => null);
            return !(j && "success" in j && !j.success);
        } catch (e) { return false; }
    }

    async function handleRemove(appid) {
        if (!data.isOwnWishlist) return;
        const idx = data.entries.findIndex((e) => e.appid === appid);
        if (idx < 0) return;
        const entry = data.entries[idx];
        const it = data.items.get(appid);
        const name = (it && it.name) || ("App " + appid);

        data.entries.splice(idx, 1);
        if (data.lastRemoved && data.lastRemoved.timer) clearTimeout(data.lastRemoved.timer);
        const timer = setTimeout(() => { hideToast(); data.lastRemoved = null; }, 5500);
        data.lastRemoved = { entry: entry, idx: idx, timer: timer };
        refreshAll(false);

        const removal = postWish("removefromwishlist", appid);
        const listed = () => data.entries.some((e) => e.appid === appid);

        showToast(T.removed(name), async () => {
            if (!data.lastRemoved || data.lastRemoved.entry.appid !== appid) return;
            clearTimeout(data.lastRemoved.timer);
            const pos = Math.min(data.lastRemoved.idx, data.entries.length);
            data.entries.splice(pos, 0, data.lastRemoved.entry);
            data.lastRemoved = null;
            hideToast();
            refreshAll(false);
            if (!(await removal)) return;
            if (await postWish("addtowishlist", appid)) return;
            const at = data.entries.findIndex((e) => e.appid === appid);
            if (at >= 0) data.entries.splice(at, 1);
            refreshAll(false);
            showInfoToast(T.undoErr(name), true);
        });

        if (await removal || listed()) return;
        if (data.lastRemoved && data.lastRemoved.entry.appid === appid) {
            clearTimeout(data.lastRemoved.timer);
            data.lastRemoved = null;
        }
        data.entries.splice(Math.min(idx, data.entries.length), 0, entry);
        refreshAll(false);
        showInfoToast(T.removeErr(name), true);
    }

    let rootEl = null, restoreBtn = null, toastEl = null, tgtPopEl = null, planBarEl = null, catPopEl = null;
    let inAttach = false;
    let infoToastTimer = 0;

    function showInfoToast(msg, isErr) {
        if (!toastEl) return;
        if (infoToastTimer) { clearTimeout(infoToastTimer); infoToastTimer = 0; }
        toastEl.innerHTML = '<span' + (isErr ? ' style="color:var(--wl-neg)"' : '') + '>' + esc(msg) + '</span>';
        toastEl.classList.add("is-on");
        infoToastTimer = setTimeout(() => { hideToast(); infoToastTimer = 0; }, 3200);
    }

    function pbWriteVarint(out, val) {
        let v = typeof val === "bigint" ? val : BigInt(val);
        if (v < 0n) v = 0n;
        while (v >= 0x80n) {
            out.push(Number((v & 0x7fn) | 0x80n));
            v >>= 7n;
        }
        out.push(Number(v));
    }

    function pbEncodeBulkCatReq(appids, catId, catName, remove) {
        const out = [];
        for (let i = 0; i < appids.length; i++) {
            const id = Number(appids[i]);
            if (id > 0) {
                out.push(0x08);
                pbWriteVarint(out, id);
            }
        }
        if (catId && String(catId) !== "0") {
            out.push(0x10);
            pbWriteVarint(out, BigInt(String(catId)));
        } else if (catName) {
            const enc = new TextEncoder().encode(String(catName));
            out.push(0x1a);
            pbWriteVarint(out, enc.length);
            for (let i = 0; i < enc.length; i++) out.push(enc[i]);
        }
        if (remove) {
            out.push(0x20, 0x01);
        }
        return new Uint8Array(out);
    }

    function pbReadVarint(buf, pos) {
        let val = 0n, shift = 0n;
        while (pos < buf.length) {
            const b = buf[pos++];
            val |= BigInt(b & 0x7f) << shift;
            if ((b & 0x80) === 0) break;
            shift += 7n;
        }
        return [val, pos];
    }

    function pbDecodeCategory(buf) {
        const cat = { id: "", name: "", cItems: 0 };
        let pos = 0;
        while (pos < buf.length) {
            const r1 = pbReadVarint(buf, pos); const tag = r1[0]; pos = r1[1];
            const f = Number(tag >> 3n), wt = Number(tag & 7n);
            if (wt === 0) {
                const r2 = pbReadVarint(buf, pos); const v = r2[0]; pos = r2[1];
                if (f === 1) cat.id = v.toString();
                else if (f === 3) cat.cItems = Number(v);
            } else if (wt === 2) {
                const r2 = pbReadVarint(buf, pos); const len = Number(r2[0]); pos = r2[1];
                const sl = buf.subarray(pos, pos + len); pos += len;
                if (f === 2) cat.name = new TextDecoder("utf-8").decode(sl);
            } else if (wt === 5) { pos += 4; }
            else if (wt === 1) { pos += 8; }
            else break;
        }
        return cat.id ? cat : null;
    }

    function pbDecodeBulkCatResp(buf) {
        const res = { category: null, updated: [], failed: [] };
        let pos = 0;
        while (pos < buf.length) {
            const r1 = pbReadVarint(buf, pos); const tag = r1[0]; pos = r1[1];
            const f = Number(tag >> 3n), wt = Number(tag & 7n);
            if (wt === 0) {
                const r2 = pbReadVarint(buf, pos); const v = Number(r2[0]); pos = r2[1];
                if (f === 2) res.updated.push(v);
                else if (f === 3) res.failed.push(v);
            } else if (wt === 2) {
                const r2 = pbReadVarint(buf, pos); const len = Number(r2[0]); pos = r2[1];
                const sl = buf.subarray(pos, pos + len); pos += len;
                if (f === 1) {
                    res.category = pbDecodeCategory(sl);
                } else if (f === 2 || f === 3) {
                    let p = 0;
                    const dst = f === 2 ? res.updated : res.failed;
                    while (p < sl.length) {
                        const rv = pbReadVarint(sl, p); dst.push(Number(rv[0])); p = rv[1];
                    }
                }
            } else if (wt === 5) { pos += 4; }
            else if (wt === 1) { pos += 8; }
            else break;
        }
        return res;
    }

    async function applyBulkWishlistCategory(opts) {
        const appids = Array.from(opts.appids || []).map(Number).filter((x) => x > 0);
        if (!appids.length || (!opts.categoryId && !opts.categoryName)) return { ok: false, updated: [], failed: appids };
        let catId = opts.categoryId ? String(opts.categoryId) : "";
        let finalCat = null;
        const updated = [];
        const failed = [];
        for (let i = 0; i < appids.length; i += 256) {
            const chunk = appids.slice(i, i + 256);
            const body = pbEncodeBulkCatReq(chunk, catId, catId ? "" : opts.categoryName, !!opts.remove);
            try {
                const r = await fetchT("https://store.steampowered.com/um/Wishlist/SetWishlistItemCategoryBulk/", {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        "Content-Type": "application/octet-stream",
                        Accept: "application/octet-stream",
                    },
                    body: body,
                });
                const er = Number(r.headers.get("x-eresult") || (r.ok ? 1 : 2));
                if (!r.ok || er !== 1) {
                    failed.push.apply(failed, appids.slice(i));
                    return { ok: false, eresult: er, category: finalCat, updated: updated, failed: failed };
                }
                const dec = pbDecodeBulkCatResp(new Uint8Array(await r.arrayBuffer()));
                if (dec.category) {
                    finalCat = dec.category;
                    if (!catId && finalCat.id) catId = finalCat.id;
                }
                if (dec.updated.length) updated.push.apply(updated, dec.updated);
                else updated.push.apply(updated, chunk);
                if (dec.failed.length) failed.push.apply(failed, dec.failed);
            } catch (e) {
                failed.push.apply(failed, appids.slice(i));
                return { ok: false, eresult: 2, category: finalCat, updated: updated, failed: failed };
            }
        }
        return { ok: updated.length > 0, eresult: 1, category: finalCat, updated: updated, failed: failed };
    }

    function priceTooltip(it) {
        if (!it) return "";
        const lines = [];
        if (it.pct > 0 && it.formattedOrig) {
            lines.push((TR ? "Normal: " : "Regular: ") + it.formattedOrig);
        }
        const tc = Number(data.targets[String(it.id)] || 0);
        if (tc > 0) lines.push(T.tgtSetTip(fmtMoney(tc)));
        return lines.join(" · ");
    }

    function renderDiscountPill(it) {
        if (!it || it.pct <= 0) return "";
        return '<span class="sd-wl-pct">-' + it.pct + '%</span>';
    }

    function renderPriceHtml(it) {
        if (!it) return '<span class="sd-wl-final is-muted">…</span>';
        const tip = priceTooltip(it);
        const tAttr = tip ? (' title="' + esc(tip) + '"') : '';
        const hitHtml = isTargetHit(it) ? '<span class="sd-wl-tgt-hit">' + esc(T.tgtHit) + '</span>' : '';

        if (it.pct > 0 && it.formattedFinal) {
            return '<div class="sd-wl-price discount_prices"' + tAttr + '>' +
                '<span class="sd-wl-final discount_final_price">' + esc(it.formattedFinal) + '</span>' +
                renderDiscountPill(it) +
                hitHtml +
                '</div>';
        }
        if (it.formattedFinal) {
            return '<div class="sd-wl-price discount_prices"' + tAttr + '><span class="sd-wl-final discount_final_price">' + esc(it.formattedFinal) + '</span>' + hitHtml + '</div>';
        }
        if (it.isFree) {
            return '<div class="sd-wl-price"' + tAttr + '><span class="sd-wl-final">' + esc(T.badgeFree) + '</span>' + hitHtml + '</div>';
        }
        if (it.isComingSoon) {
            const rel = it.customRel || fmtDate(it.relTs) || T.badgeTba;
            return '<div class="sd-wl-price"' + tAttr + '><span class="sd-wl-final is-muted">' + esc(rel) + '</span></div>';
        }
        return '<div class="sd-wl-price"' + tAttr + '><span class="sd-wl-final is-muted">—</span></div>';
    }

    function renderCartBtnHtml(it, appid) {
        const inC = isInCart(it);
        const canBuy = Boolean(it && !it.isComingSoon && !it.isFree && (it.packageid || it.bundleid));
        const cartCls = "sd-wl-cart" + (inC ? " is-in" : "");
        const cartLbl = inC ? T.inCart : (canBuy ? T.addCart : T.viewGame);
        return '<button type="button" class="' + cartCls + '" data-cart="' + appid + '">' + esc(cartLbl) + '</button>';
    }

    function renderSecondaryActsHtml(it, appid, isCover) {
        const tc = Number(data.targets[String(appid)] || 0);
        const hit = isTargetHit(it);
        const tgtCls = "sd-wl-tgt-btn" + (tc > 0 ? " has-tgt" : "") + (hit ? " is-hit" : "");
        const tgtTip = tc > 0 ? T.tgtSetTip(fmtMoney(tc)) : T.tgtBtnTip;
        const bell = (it && !it.isFree)
            ? '<button type="button" class="' + tgtCls + '" data-tgt="' + appid + '" title="' + esc(tgtTip) + '">' + ICO.bell + '</button>'
            : '';
        const rem = data.isOwnWishlist
            ? '<button type="button" class="sd-wl-rem" data-rem="' + appid + '" title="' + esc(T.remTitle) + '">×</button>'
            : '';
        if (!bell && !rem) return '';
        return isCover
            ? '<div class="sd-wl-hover-acts' + (tc > 0 ? ' has-pin' : '') + '">' + bell + rem + '</div>'
            : '<div class="sd-wl-row-sec' + (tc > 0 ? ' has-pin' : '') + '">' + bell + rem + '</div>';
    }

    function steamScore(it) {
        const R = window.sdRating, pct = it ? Number(it.reviewPct) : 0, n = it ? Number(it.reviewCount) : 0;
        if (!R || !(pct > 0) || !(n > 0)) return null;
        const v = R.steam(pct, n), off = R.few(n), l = R.level(v);
        return { v, off, txt: R.num(v), mark: R.mark(v, off), ring: R.ring(v, off), face: R.face(l, off, true), tint: R.tint(l, off), tip: T.revTip(it.reviewLabel, n, Math.round(pct)) };
    }
    const sortScore = (it) => { const s = steamScore(it); return s && !s.off ? s.v : 0; };
    const outOf10 = (v) => (window.sdRating ? window.sdRating.num(v) : String(v));
    const sourced = (say) => (say ? " · " + say : "");
    const scoreInk = (v) => (window.sdRating ? ' style="--sc:' + window.sdRating.ink(window.sdRating.level(v)) + '"' : "");

    /* part: "tag" for the row under the name, "pic" for the picture, none for the list */
    function renderBadgesHtml(en, it, maxBadges, part) {
        const b = [], own = part !== "pic", pic = part !== "tag";
        if (own && en.catIds && en.catIds.length) {
            const cname = data.catMap.get(en.catIds[0]);
            if (cname) b.push('<span class="sd-wl-badge is-cat">' + esc(cname) + '</span>');
        }
        if (it) {
            if (own && !data.isOwnWishlist && data.owned.has(it.id)) {
                b.push('<span class="sd-wl-badge is-own">' + esc(T.badgeOwn) + '</span>');
            }
            if (pic && it.type && it.type !== "game") {
                b.push('<span class="sd-wl-badge is-type">' + esc(T.types[it.type] || it.type.toUpperCase()) + '</span>');
            }
            const endLbl = pic && endingSoonLabel(it);
            if (endLbl) {
                b.push('<span class="sd-wl-badge is-end">' + esc(endLbl) + '</span>');
            }
            const t100 = pic && data.top100Map.get(it.id);
            if (t100) {
                const loc = TR ? "tr-TR" : "en-US";
                b.push(
                    '<span class="sd-wl-badge is-top100" title="' + esc(T.top100Tip(t100.rank, Number(t100.ccu).toLocaleString(loc), Number(t100.peak).toLocaleString(loc))) + '">' +
                    '<i class="sd-wl-live-dot"></i>' + esc(T.top100Badge(t100.rank)) + '</span>'
                );
            }
        }
        return b.slice(0, maxBadges || 2).join("");
    }

    function renderReviewBarHtml(it) {
        const s = steamScore(it);
        if (!s) return '<div class="sd-wl-rbar-wrap"><div class="sd-wl-rbar"></div></div>';
        return (
            '<div class="sd-wl-rbar-wrap' + (s.off ? " is-off" : "") + '" style="--rb-c:' + s.tint + '" title="' + esc(s.tip) + '">' +
              '<div class="sd-wl-rbar"><span class="sd-wl-rbar-f" style="width:' + s.v.toFixed(1) + '%"></span></div>' +
              '<div class="sd-wl-rbar-sub"><span class="sd-wl-rbar-pct">' + s.mark + '</span><span class="sd-wl-rbar-cnt">' + esc(T.revCnt(it.reviewCount)) + '</span></div>' +
            '</div>'
        );
    }

    function renderCardHtml(row, idx) {
        const en = row.entry, it = row.item;
        if (!it) return '<div class="sd-wl-skel"></div>';
        const tags = itemTagLabels(it, 2).join(" · ");
        const relInfo = fmtCardRel(it);
        const sub = tags || (it.customRel || fmtDate(it.relTs) || (en.dateAdded ? T.addedOn(fmtDate(en.dateAdded)) : ""));
        const showRelPill = Boolean(relInfo.txt && relInfo.txt !== sub);
        const badges = renderBadgesHtml(en, it, 2, "pic");
        const loadMode = idx < 8 ? "eager" : "lazy";
        const picked = state.planIds.has(it.id);
        return '<a class="sd-wl-card' + (picked ? " is-picked" : "") + '" href="' + esc(it.url) + '" data-ds-appid="' + it.id + '">' +
            '<div class="sd-wl-card-in">' +
            '<div class="sd-wl-media">' +
            '<img src="' + esc(it.img) + '" alt="" loading="' + loadMode + '" decoding="async">' +
            '<span class="sd-wl-pick">' + (picked ? "✓" : "") + '</span>' +
            (badges ? '<div class="sd-wl-badges">' + badges + '</div>' : '') +
            renderSecondaryActsHtml(it, it.id, true) +
            '</div>' +
            '<div class="sd-wl-info">' +
            '<div class="sd-wl-info-top">' +
            '<div class="sd-wl-info-txt">' +
            '<h3 class="sd-wl-name" title="' + esc(it.name) + '">' + esc(it.name) + '</h3>' +
            '<div class="sd-wl-meta-row">' +
            '<div class="sd-wl-meta">' + esc(sub || "\u00a0") + '</div>' +
            renderBadgesHtml(en, it, 1, "tag") +
            (it.isEarlyAccess ? '<span class="sd-wl-ea-tag">' + esc(T.featEa) + '</span>' : '') +
            (showRelPill ? '<span class="sd-wl-meta-rel" title="' + esc(relInfo.tip) + '">' + esc(relInfo.txt) + '</span>' : '') +
            '</div>' +
            '</div>' +
            '</div>' +
            renderReviewBarHtml(it) +
            '<div class="sd-wl-foot">' +
            renderPriceHtml(it) +
            '<div class="sd-wl-actions">' + renderCartBtnHtml(it, it.id) + '</div>' +
            '</div>' +
            '</div>' +
            '</div></a>';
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

    function renderRowReviewBarHtml(it) {
        const s = steamScore(it);
        if (!s) return '<div class="sd-wl-row-rev is-empty"><span class="sd-wl-dash">—</span></div>';
        return (
            '<div class="sd-wl-row-rev' + (s.off ? " is-off" : "") + '" title="' + esc(s.tip) + '">' + (s.ring || s.face) +
              '<div class="sd-wl-row-rev-txt">' + (s.ring ? "" : '<span class="sd-wl-row-rev-pct">' + s.txt + "</span>") + '<span class="sd-wl-row-rev-cnt">' + esc(fmtShortRevCnt(it.reviewCount)) + '</span></div>' +
            '</div>'
        );
    }

    function renderRowPriceHtml(it) {
        if (!it) return '<span class="sd-wl-final is-muted">…</span>';
        const tip = priceTooltip(it);
        const tAttr = tip ? (' title="' + esc(tip) + '"') : '';
        const hitHtml = isTargetHit(it) ? '<span class="sd-wl-tgt-hit">' + esc(T.tgtHit) + '</span>' : '';
        if (it.pct > 0 && it.formattedFinal) {
            return '<div class="sd-wl-rprice discount_prices"' + tAttr + '>' +
                '<span class="sd-wl-rp-low">' + hitHtml + '</span>' +
                '<span class="sd-wl-rp-pct">' + renderDiscountPill(it) + '</span>' +
                '<span class="sd-wl-rp-val sd-wl-final discount_final_price">' + esc(it.formattedFinal) + '</span>' +
                '</div>';
        }
        if (it.formattedFinal) {
            return '<div class="sd-wl-rprice discount_prices"' + tAttr + '>' +
                '<span class="sd-wl-rp-low">' + hitHtml + '</span>' +
                '<span class="sd-wl-rp-pct"></span>' +
                '<span class="sd-wl-rp-val sd-wl-final discount_final_price">' + esc(it.formattedFinal) + '</span>' +
                '</div>';
        }
        if (it.isFree) {
            return '<div class="sd-wl-rprice"' + tAttr + '><span class="sd-wl-rp-low">' + hitHtml + '</span><span class="sd-wl-rp-pct"></span><span class="sd-wl-rp-val sd-wl-final">' + esc(T.badgeFree) + '</span></div>';
        }
        if (it.isComingSoon) {
            return '<div class="sd-wl-rprice"' + tAttr + '><span class="sd-wl-rp-low"></span><span class="sd-wl-rp-pct"></span><span class="sd-wl-rp-val sd-wl-final is-muted">' + esc(T.badgeTba) + '</span></div>';
        }
        return '<div class="sd-wl-rprice"' + tAttr + '><span class="sd-wl-rp-low"></span><span class="sd-wl-rp-pct"></span><span class="sd-wl-rp-val sd-wl-final is-muted">—</span></div>';
    }

    function renderRowHoverPriceHtml(it) {
        if (!it) return "";
        if (it.formattedFinal) {
            const tip = priceTooltip(it);
            return '<span class="sd-wl-rh-val discount_prices"' + (tip ? ' title="' + esc(tip) + '"' : "") + '><span class="sd-wl-final discount_final_price">' + esc(it.formattedFinal) + '</span></span>';
        }
        if (it.isFree) return '<span class="sd-wl-rh-val"><span class="sd-wl-final">' + esc(T.badgeFree) + '</span></span>';
        return "";
    }

    function renderListHeaderHtml() {
        return '<div class="sd-wl-list-hd" aria-hidden="true">' +
            '<span class="sd-wl-lh-game">' + esc(T.colGame) + '</span>' +
            '<span class="sd-wl-c-rel">' + esc(T.colRel) + '</span>' +
            '<span class="sd-wl-c-rev-h">' + esc(T.colSteam) + '</span>' +
            '<span class="sd-wl-c-crit-h">' + esc(T.colCrit) + '</span>' +
            '<span class="sd-wl-c-hltb-h">' + esc(T.colHltb) + '</span>' +
            '<span class="sd-wl-c-price-h">' + esc(T.colPrice) + '</span>' +
            '</div>';
    }

    function renderRowHtml(row, idx) {
        const en = row.entry, it = row.item;
        if (!it) return '<div class="sd-wl-row"><div class="sd-wl-row-l"><div class="sd-wl-row-img"></div><div class="sd-wl-row-txt"><div class="sd-wl-name">…</div></div></div></div>';
        const tags = itemTagLabels(it, 3).join(" · ");
        const relInfo = fmtCardRel(it);
        const subTxt = tags || (en.dateAdded ? T.addedOn(fmtDate(en.dateAdded)) : "");
        const badges = renderBadgesHtml(en, it, 2);
        const showRank = state.sort === "rank";
        const picked = state.planIds.has(it.id);
        const cachedMeta = hoverMetaMap.get(it.id);
        return '<a class="sd-wl-row' + (picked ? " is-picked" : "") + '" href="' + esc(it.url) + '" data-ds-appid="' + it.id + '">' +
            '<div class="sd-wl-row-l">' +
            '<span class="sd-wl-pick">' + (picked ? "✓" : "") + '</span>' +
            (showRank ? '<span class="sd-wl-rank">#' + (en.priority > 0 ? en.priority : (idx + 1)) + '</span>' : '') +
            '<div class="sd-wl-row-img"><img src="' + esc(it.img) + '" alt="" loading="lazy" decoding="async"></div>' +
            '<div class="sd-wl-row-txt">' +
            '<div class="sd-wl-row-top">' +
            '<h3 class="sd-wl-name" title="' + esc(it.name) + '">' + esc(it.name) + '</h3>' +
            badges +
            '</div>' +
            '<div class="sd-wl-row-sub"><span class="sd-wl-row-tags">' + esc(subTxt || "\u00a0") + '</span></div>' +
            '</div></div>' +
            '<div class="sd-wl-c-rel" title="' + esc(relInfo.tip) + '">' +
            '<span class="sd-wl-rel-dt">' + (relInfo.txt ? esc(relInfo.txt) : '<span class="sd-wl-dash">—</span>') + '</span>' +
            (it.isEarlyAccess ? '<span class="sd-wl-rel-ea"><i class="sd-wl-ea-dot"></i>' + esc(T.featEa) + '</span>' : '') +
            '</div>' +
            renderRowReviewBarHtml(it) +
            '<div class="sd-wl-c-crit">' + renderRowCritHtml(cachedMeta) + '</div>' +
            '<div class="sd-wl-c-hltb">' + renderRowHltbHtml(cachedMeta) + '</div>' +
            '<div class="sd-wl-c-price">' +
            renderRowPriceHtml(it) +
            '<div class="sd-wl-rhover">' + renderRowHoverPriceHtml(it) + '<div class="sd-wl-actions">' + renderCartBtnHtml(it, it.id) + renderSecondaryActsHtml(it, it.id, false) + '</div></div>' +
            '</div>' +
            '</a>';
    }

    let cachedFacets = null;

    function updateHeaderAndCats() {
        if (!rootEl) return;
        const f = cachedFacets || computeFacets();

        const totEl = rootEl.querySelector("#sd-wl-total");
        if (totEl) totEl.textContent = T.itemsCount(data.entries.length);

        updateWngBanner();

        const sSale = rootEl.querySelector("#sd-wl-s-sale");
        const sDeep = rootEl.querySelector("#sd-wl-s-deep");
        const sUp = rootEl.querySelector("#sd-wl-s-up");
        if (sSale) sSale.textContent = f.onSale;
        if (sDeep) sDeep.textContent = f.deep75;
        if (sUp) sUp.textContent = f.upcoming;

        const bSale = rootEl.querySelector('[data-stat="sale"]');
        const bDeep = rootEl.querySelector('[data-stat="deep"]');
        const bUp = rootEl.querySelector('[data-stat="upcoming"]');
        if (bSale) bSale.classList.toggle("is-on", state.tab === "sale" && state.discIdx === 0);
        if (bDeep) bDeep.classList.toggle("is-on", state.discIdx >= 3);
        if (bUp) bUp.classList.toggle("is-on", state.tab === "upcoming");

        const nAll = rootEl.querySelector("#sd-wl-tn-all");
        const nSale = rootEl.querySelector("#sd-wl-tn-sale");
        const nUp = rootEl.querySelector("#sd-wl-tn-up");
        const nDemo = rootEl.querySelector("#sd-wl-tn-demo");
        const tabDemo = rootEl.querySelector('[data-tab="demo"]');
        const nTgt = rootEl.querySelector("#sd-wl-tn-tgt");
        const tabTgt = rootEl.querySelector('[data-tab="target"]');
        if (nAll) nAll.textContent = data.entries.length;
        if (nSale) nSale.textContent = f.onSale;
        if (nUp) nUp.textContent = f.upcoming;
        if (nDemo) nDemo.textContent = f.withDemo;
        if (tabDemo) tabDemo.style.display = (f.withDemo > 0 || state.tab === "demo") ? "" : "none";
        if (nTgt) nTgt.textContent = f.targetHit;
        if (tabTgt) tabTgt.style.display = (f.targetHit > 0 || state.tab === "target") ? "" : "none";
        rootEl.querySelectorAll(".sd-wl-tab").forEach((b) => b.classList.toggle("is-on", b.dataset.tab === state.tab));

        const catsWrap = rootEl.querySelector("#sd-wl-cats");
        if (catsWrap) {
            if (!data.categories.length) {
                catsWrap.classList.remove("has-cats");
                catsWrap.innerHTML = "";
            } else {
                const counts = {};
                let uncat = 0;
                for (let i = 0; i < data.entries.length; i++) {
                    const cids = data.entries[i].catIds;
                    if (!cids || !cids.length) { uncat++; continue; }
                    for (let j = 0; j < cids.length; j++) counts[cids[j]] = (counts[cids[j]] || 0) + 1;
                }
                let h = '<span class="sd-wl-cats-lbl">' + esc(T.catsLbl) + '</span>';
                h += '<button type="button" class="sd-wl-catpill' + (state.cat === "all" ? " is-on" : "") + '" data-cat="all">' +
                    esc(T.catAll) + '<span>' + data.entries.length + '</span></button>';
                data.categories.forEach((c) => {
                    const cnt = counts[c.id] || 0;
                    if (cnt === 0 && state.cat !== c.id) return;
                    h += '<button type="button" class="sd-wl-catpill' + (state.cat === c.id ? " is-on" : "") + '" data-cat="' + esc(c.id) + '">' +
                        esc(c.name) + '<span>' + cnt + '</span></button>';
                });
                if (uncat > 0 && uncat < data.entries.length) {
                    h += '<button type="button" class="sd-wl-catpill' + (state.cat === "uncat" ? " is-on" : "") + '" data-cat="uncat">' +
                        esc(T.catUncat) + '<span>' + uncat + '</span></button>';
                }
                catsWrap.innerHTML = h;
                catsWrap.classList.add("has-cats");
            }
        }
    }

    function renderSliderHtml(kind, stops, curIdx, fmtVal) {
        const max = stops.length - 1;
        const pct = max > 0 ? Math.round((curIdx / max) * 100) : 0;
        const isOn = kind === "price" ? (curIdx < max) : (curIdx > 0);
        const curLbl = kind === "price"
            ? (curIdx === max ? T.priceAny : (curIdx === 0 ? T.priceFree : ("≤ " + fmtStopPrice(stops[curIdx]))))
            : (curIdx === 0 ? T.discAny : ("≥ " + stops[curIdx] + "%"));
        let dots = "", ticks = "";
        for (let i = 0; i <= max; i++) {
            const dotLeft = i <= 0 ? "7.5px" : (i >= max ? "calc(100% - 7.5px)" : ("calc(7.5px + (100% - 15px) * " + (i / max).toFixed(4) + ")"));
            const tickLeft = i <= 0 ? "0" : (i >= max ? "100%" : dotLeft);
            const filled = kind === "price" ? (i <= curIdx) : (i <= curIdx && curIdx > 0);
            dots += '<span class="sd-wl-sl-dot' + (filled ? " is-fill" : "") + '" style="left:' + dotLeft + '"></span>';
            const cls = "sd-wl-sl-tick" + (i === 0 ? " is-first" : "") + (i === max ? " is-last" : "") + (i === curIdx ? " is-cur" : "");
            ticks += '<button type="button" class="' + cls + '" data-sltick="' + kind + '" data-idx="' + i + '" style="left:' + tickLeft + '">' + esc(fmtVal(stops[i])) + '</button>';
        }
        return '<div class="sd-wl-sl-box" data-slbox="' + kind + '">' +
            '<div class="sd-wl-sl-head">' +
            '<div class="sd-wl-pop-sec">' + esc(kind === "price" ? T.secPrice : T.secDisc) + '</div>' +
            '<span class="sd-wl-sl-val' + (isOn ? " is-on" : "") + '">' + esc(curLbl) + '</span>' +
            '</div>' +
            '<div class="sd-wl-sl-trackwrap">' +
            '<div class="sd-wl-sl-rail" style="--sl-pct:' + pct + '%"></div>' +
            '<div class="sd-wl-sl-dots">' + dots + '</div>' +
            '<input type="range" class="sd-wl-range" data-sl="' + kind + '" min="0" max="' + max + '" step="1" value="' + curIdx + '">' +
            '</div>' +
            '<div class="sd-wl-sl-ticks">' + ticks + '</div>' +
            '</div>';
    }

    function updateSliderInPlace(kind) {
        if (!rootEl) return;
        const box = rootEl.querySelector('[data-slbox="' + kind + '"]');
        if (!box) return;
        const stops = kind === "price" ? priceStops : DISC_STOPS;
        const curIdx = kind === "price" ? state.priceIdx : state.discIdx;
        const max = stops.length - 1;
        const pct = max > 0 ? Math.round((curIdx / max) * 100) : 0;
        const isOn = kind === "price" ? (curIdx < max) : (curIdx > 0);
        const curLbl = kind === "price"
            ? (curIdx === max ? T.priceAny : (curIdx === 0 ? T.priceFree : ("≤ " + fmtStopPrice(stops[curIdx]))))
            : (curIdx === 0 ? T.discAny : ("≥ " + stops[curIdx] + "%"));

        const rail = box.querySelector(".sd-wl-sl-rail");
        if (rail) rail.style.setProperty("--sl-pct", pct + "%");
        const valEl = box.querySelector(".sd-wl-sl-val");
        if (valEl) { valEl.textContent = curLbl; valEl.classList.toggle("is-on", isOn); }
        const inp = box.querySelector(".sd-wl-range");
        if (inp && Number(inp.value) !== curIdx) inp.value = String(curIdx);
        box.querySelectorAll(".sd-wl-sl-dot").forEach((d, i) => {
            d.classList.toggle("is-fill", kind === "price" ? (i <= curIdx) : (i <= curIdx && curIdx > 0));
        });
        box.querySelectorAll(".sd-wl-sl-tick").forEach((t, i) => t.classList.toggle("is-cur", i === curIdx));
    }

    function ensureTagCatalog() {
        if (window.sdGameData && window.sdGameData.tagsSync && window.sdGameData.tagsSync()) return;
        gameData().then((g) => (g && g.tags ? g.tags() : null)).then((cat) => {
            if (cat && rootEl && state.openPop === "filter") renderTagPillsOnly();
        });
    }

    function renderTagPillsOnly() {
        if (!rootEl) return;
        const wrap = rootEl.querySelector("#sd-wl-tag-pills");
        if (!wrap) return;
        const f = cachedFacets || computeFacets();
        const cat = window.sdGameData && window.sdGameData.tagsSync && window.sdGameData.tagsSync();
        const fold = (cat && cat.fold) || ((s) => String(s || "").toLowerCase());
        const tq = fold(state.tagQuery.trim());
        if (tq && !cat) ensureTagCatalog();

        const selected = [];
        const rest = [];
        for (let i = 0; i < f.tags.length; i++) {
            const tg = f.tags[i];
            const isSel = state.fTags.has(tg.id);
            const meta = cat ? cat.byId.get(Number(tg.id)) : null;
            const mLoc = !tq || fold(tg.name).indexOf(tq) >= 0;
            const mEn = Boolean(tq && meta && meta.fEn.indexOf(tq) >= 0);
            if (tq && !mLoc && !mEn && !isSel) continue;
            const viaEn = Boolean(tq && !mLoc && mEn && meta && meta.en.toLowerCase() !== tg.name.toLowerCase());
            const entry = { tg, viaEn, en: meta ? meta.en : "" };
            if (isSel) selected.push(entry);
            else rest.push(entry);
        }
        const shown = selected.concat(rest.slice(0, Math.max(0, 14 - selected.length)));
        if (!shown.length) {
            wrap.innerHTML = '<span style="font-size:11.5px;color:var(--wl-muted)">' + esc(T.tagNone) + '</span>';
            return;
        }
        wrap.innerHTML = shown.map(({ tg, viaEn, en }) =>
            '<button type="button" class="sd-wl-fpill' + (state.fTags.has(tg.id) ? " is-on" : "") + '" data-ftag="' + esc(tg.id) + '">' +
            esc(tg.name) + (viaEn ? '<i class="sd-wl-tag-en">(' + esc(en) + ')</i>' : '') + '<em>' + tg.count + '</em></button>'
        ).join("");
    }

    function renderFilterPopover() {
        if (!rootEl) return;
        const pop = rootEl.querySelector("#sd-wl-fpop");
        if (!pop) return;
        const f = cachedFacets || computeFacets();
        const hasTags = f.tags.length > 0;
        const wide = window.innerWidth >= 740;
        pop.classList.toggle("is-wide", wide);

        const isDropDate = Boolean(state.fDate && !T.fDates[state.fDate]);
        const yOpen = state.openSub === "year";
        const qualAndDateHtml =
            '<div class="sd-wl-pop-div"></div>' +
            '<div class="sd-wl-qual-row">' +
              '<div class="sd-wl-qual-col">' +
                '<div class="sd-wl-pop-sec">' + esc(T.secScore) + '</div>' +
                '<div class="sd-wl-ftabs" style="grid-template-columns:repeat(' + MIN_SCORES.length + ',minmax(0,1fr))">' +
                  MIN_SCORES.map((v) => '<button type="button" class="sd-wl-ftab' + (state.fPct === v ? " is-on" : "") + '" data-fpct="' + v + '">' + esc(v ? (v / 10) + "+" : T.priceAny) + '</button>').join("") +
                '</div>' +
              '</div>' +
              '<div class="sd-wl-qual-col">' +
                '<div class="sd-wl-pop-sec">' + esc(T.secRev) + '</div>' +
                '<div class="sd-wl-ftabs" style="grid-template-columns:repeat(' + MIN_REVIEWS.length + ',minmax(0,1fr))">' +
                  MIN_REVIEWS.map((v) => '<button type="button" class="sd-wl-ftab' + (state.fRev === v ? " is-on" : "") + '" data-frev="' + v + '">' + esc(shortRevStep(v)) + '</button>').join("") +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="sd-wl-pop-sec">' + esc(T.secDate) + '</div>' +
            '<div class="sd-wl-date-row">' +
              Object.keys(T.fDates).map((k) => '<button type="button" class="sd-wl-fpill' + (state.fDate === k ? " is-on" : "") + '" data-fdate="' + k + '">' + esc(T.fDates[k]) + '</button>').join("") +
              '<div class="sd-wl-subpop-wrap">' +
                '<button type="button" class="sd-wl-langsel sd-wl-subbtn' + (isDropDate ? " is-on" : "") + (yOpen ? " is-open" : "") + '" data-subpop="year" aria-label="' + esc(T.secDate) + '"><span>' + esc(isDropDate ? dateLabel(state.fDate) : T.fYearPh) + '</span></button>' +
                '<div class="sd-wl-subpop sd-wl-year-pop' + (yOpen ? " is-open" : "") + '">' +
                  '<div class="sd-wl-subpop-hd">' +
                    '<span class="sd-wl-pop-sec">' + esc(T.fGrpYear) + '</span>' +
                    (isDropDate ? '<button type="button" class="sd-wl-pop-reset" data-clear-date="1">' + esc(T.filterReset) + '</button>' : '') +
                  '</div>' +
                  '<div class="sd-wl-year-grid">' +
                    DATE_YEARS.map((y) => '<button type="button" class="sd-wl-fpill' + (state.fDate === "y:" + y ? " is-on" : "") + '" data-fdate="y:' + y + '">' + y + '</button>').join("") +
                  '</div>' +
                  '<div class="sd-wl-pop-div"></div>' +
                  '<div class="sd-wl-pop-sec">' + esc(T.fGrpEra) + '</div>' +
                  '<div class="sd-wl-era-grid">' +
                    Object.keys(T.fEras).map((k) => '<button type="button" class="sd-wl-fpill' + (state.fDate === k ? " is-on" : "") + '" data-fdate="' + k + '">' + esc(T.fEras[k]) + '</button>').join("") +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>';

        const exclHtml = '<div class="sd-wl-pop-div"></div>' +
            '<div class="sd-wl-pop-sec">' + esc(T.secExcl) + '</div>' +
            '<div class="sd-wl-fpills">' +
            '<button type="button" class="sd-wl-fpill is-excl' + (state.fHideVr ? " is-on" : "") + '" data-fexcl="vr">' + esc(T.fHideVr) + (f.vrOnlyCount > 0 ? ('<em>' + f.vrOnlyCount + '</em>') : '') + '</button>' +
            '<button type="button" class="sd-wl-fpill is-excl' + (state.fHideIap ? " is-on" : "") + '" data-fexcl="iap" title="' + esc(T.iapTip) + '">' + esc(T.fHideIap) + (f.iapCount > 0 ? ('<em>' + f.iapCount + '</em>') : '') + '</button>' +
            '<button type="button" class="sd-wl-fpill is-excl' + (state.fHideEa ? " is-on" : "") + '" data-fexcl="ea">' + esc(T.fHideEa) + (f.eaCount > 0 ? ('<em>' + f.eaCount + '</em>') : '') + '</button>' +
            '<button type="button" class="sd-wl-fpill is-excl is-quiet' + (state.fHide18 ? " is-on" : "") + '" data-fexcl="adult" title="' + esc(T.tip18) + '">' + esc(T.fHide18) + '</button>' +
            '</div>';

        let typeHtml = "";
        if (f.types.length > 1) {
            typeHtml = '<div class="sd-wl-pop-div"></div>' +
                '<div class="sd-wl-pop-sec">' + esc(T.secType) + '</div>' +
                '<div class="sd-wl-fpills">' +
                '<button type="button" class="sd-wl-fpill' + (state.fType === "all" ? " is-on" : "") + '" data-ftype="all">' + esc(T.typeAll) + '</button>' +
                f.types.map((tp) =>
                    '<button type="button" class="sd-wl-fpill' + (state.fType === tp.key ? " is-on" : "") + '" data-ftype="' + esc(tp.key) + '">' +
                    esc(tp.label) + '<em>' + tp.count + '</em></button>'
                ).join("") +
                '</div>';
        }

        let featHtml = "";
        if (f.feats.length > 0) {
            featHtml = '<div class="sd-wl-pop-div"></div>' +
                '<div class="sd-wl-pop-sec">' + esc(T.secFeat) + '</div>' +
                '<div class="sd-wl-fpills">' +
                f.feats.map((ft) =>
                    '<button type="button" class="sd-wl-fpill' + (state.fFeats.has(ft.key) ? " is-on" : "") + '" data-ffeat="' + esc(ft.key) + '">' +
                    esc(ft.label) + '<em>' + ft.count + '</em></button>'
                ).join("") +
                '</div>';
        }

        const isMoreLang = state.fLang >= 0 && !LANG_QUICK.some((l) => l.id === state.fLang);
        const lOpen = state.openSub === "lang";
        const langHtml = (hasTags ? '<div class="sd-wl-pop-div"></div>' : '') +
            '<div class="sd-wl-pop-sec"' + (hasTags ? '' : ' style="margin-top:2px"') + '>' + esc(T.secLang) + '</div>' +
            '<div class="sd-wl-fpills">' +
            LANG_QUICK.map((l) =>
                '<button type="button" class="sd-wl-fpill' + (state.fLang === l.id ? " is-on" : "") + '" data-flang="' + l.id + '">' + esc(l.label) + '</button>'
            ).join("") +
            '<div class="sd-wl-subpop-wrap">' +
              '<button type="button" class="sd-wl-langsel sd-wl-subbtn' + (isMoreLang ? " is-on" : "") + (lOpen ? " is-open" : "") + '" data-subpop="lang" aria-label="' + esc(T.secLang) + '"><span>' + esc(isMoreLang ? (LANG_BY_ID.get(state.fLang) || T.langOther) : T.langOther) + '</span></button>' +
              '<div class="sd-wl-subpop sd-wl-lang-pop' + (lOpen ? " is-open" : "") + '">' +
                '<div class="sd-wl-lang-grid">' +
                  LANG_MORE.map((l) => '<button type="button" class="sd-wl-fpill' + (state.fLang === l.id ? " is-on" : "") + '" data-flang="' + l.id + '">' + esc(l.label) + '</button>').join("") +
                '</div>' +
              '</div>' +
            '</div>' +
            '</div>';

        const rightHtml = '<div class="sd-wl-pop-div sd-wl-fcol-div"></div>' +
            '<div class="sd-wl-fcol-r">' +
            (hasTags ? (
                '<div class="sd-wl-pop-sec" style="margin-top:2px">' + esc(T.secTags) + (state.fTags.size ? (" (" + state.fTags.size + ")") : "") + '</div>' +
                '<input type="search" class="sd-wl-tag-q" id="sd-wl-tag-q" value="' + esc(state.tagQuery) + '" placeholder="' + esc(T.tagSearchPh) + '" autocomplete="off">' +
                '<div class="sd-wl-fpills" id="sd-wl-tag-pills"></div>'
            ) : '') +
            langHtml +
            featHtml +
            '</div>';

        pop.innerHTML = '<div class="sd-wl-pop-head">' +
            '<span class="sd-wl-pop-title">' + esc(T.filterTitle) + '</span>' +
            '<button type="button" class="sd-wl-pop-reset" data-action="reset-filters">' + esc(T.filterReset) + '</button>' +
            '</div>' +
            '<div class="sd-wl-fcols">' +
            '<div class="sd-wl-fcol-l">' +
            renderSliderHtml("price", priceStops, state.priceIdx, fmtStopPrice) +
            renderSliderHtml("disc", DISC_STOPS, state.discIdx, (v) => v + "%") +
            qualAndDateHtml +
            exclHtml +
            typeHtml +
            '</div>' +
            rightHtml +
            '</div>';

        renderTagPillsOnly();
        const tInp = pop.querySelector("#sd-wl-tag-q");
        if (tInp) {
            tInp.addEventListener("input", (e) => {
                state.tagQuery = e.target.value;
                renderTagPillsOnly();
            });
            tInp.addEventListener("focus", () => ensureTagCatalog());
            tInp.addEventListener("click", (e) => e.stopPropagation());
        }
    }

    function renderSortPopover() {
        if (!rootEl) return;
        const pop = rootEl.querySelector("#sd-wl-spop");
        if (!pop) return;
        pop.innerHTML = SORT_DEFS.map((s) => {
            const on = state.sort === s.key;
            const arrow = on ? (state.sortDir === "asc" ? "↑" : "↓") : "";
            return '<button type="button" class="sd-wl-sopt' + (on ? " is-on" : "") + '" data-sort="' + s.key + '">' +
                '<span>' + esc(s.label) + '</span>' +
                (arrow ? '<span class="sd-wl-sdir">' + arrow + '</span>' : '') +
                '</button>';
        }).join("");
    }

    function syncControlUI() {
        if (!rootEl) return;
        const sBtn = rootEl.querySelector("#sd-wl-sbtn");
        const fBtn = rootEl.querySelector("#sd-wl-fbtn");
        const sPop = rootEl.querySelector("#sd-wl-spop");
        const fPop = rootEl.querySelector("#sd-wl-fpop");

        const curSort = SORT_DEFS.find((s) => s.key === state.sort) || SORT_DEFS[0];
        if (sBtn) {
            sBtn.classList.toggle("is-open", state.openPop === "sort");
            sBtn.innerHTML = ICO.sort + '<span>' + (state.sortDir === "asc" ? "↑ " : "↓ ") + esc(curSort.label) + '</span>';
        }
        const fCnt = activeFilterCount();
        if (fBtn) {
            fBtn.classList.toggle("is-open", state.openPop === "filter");
            fBtn.classList.toggle("has-val", fCnt > 0);
            fBtn.innerHTML = ICO.filter + '<span>' + esc(T.filterBtn) + '</span>' +
                (fCnt > 0 ? '<span class="sd-wl-mbtn-n">' + fCnt + '</span>' : '');
        }
        if (sPop) {
            sPop.classList.toggle("is-open", state.openPop === "sort");
            if (state.openPop === "sort") renderSortPopover();
        }
        if (fPop) {
            const wasOpen = fPop.classList.contains("is-open");
            fPop.classList.toggle("is-open", state.openPop === "filter");
            if (state.openPop === "filter" && !wasOpen) renderFilterPopover();
        }

        const vBtn = rootEl.querySelector("#sd-wl-vbtn"), vPop = rootEl.querySelector("#sd-wl-vpop");
        if (vBtn && vPop) {
            const open = state.openPop === "view";
            vBtn.innerHTML = state.view === "list" ? ICO.list : ICO.grid;
            vBtn.classList.toggle("is-open", open);
            vPop.classList.toggle("is-open", open);
            if (open && window.sdGameData) vPop.innerHTML = window.sdGameData.viewMenu(state.view, state.per);
        }

        const pBtn = rootEl.querySelector("#sd-wl-planbtn");
        if (pBtn) {
            pBtn.classList.toggle("is-open", state.planMode);
            pBtn.classList.toggle("has-val", state.planIds.size > 0);
            pBtn.innerHTML = ICO.plan + '<span>' + esc(T.planBtn) + '</span>' +
                (state.planIds.size > 0 ? '<span class="sd-wl-mbtn-n">' + state.planIds.size + '</span>' : '');
        }
        rootEl.classList.toggle("is-plan", state.planMode);
        renderPlanBar();

        const chipsEl = rootEl.querySelector("#sd-wl-achips");
        if (chipsEl) {
            const chips = [];
            if (state.cat === "uncat") chips.push({ k: "cat", lbl: T.catUncat });
            else if (state.cat !== "all") chips.push({ k: "cat", lbl: data.catMap.get(state.cat) || state.cat });
            if (state.priceIdx < priceStops.length - 1) {
                const v = priceStops[state.priceIdx];
                chips.push({ k: "price", lbl: v === 0 ? T.priceFree : ("≤ " + fmtStopPrice(v)) });
            }
            if (state.discIdx > 0) chips.push({ k: "disc", lbl: "≥ " + DISC_STOPS[state.discIdx] + "%" });
            if (state.fPct > 0) chips.push({ k: "score", lbl: T.pScore(state.fPct / 10) });
            if (state.fRev > 0) chips.push({ k: "reviews", lbl: T.pRev(shortRevStep(state.fRev)) });
            if (state.fDate) chips.push({ k: "date", lbl: dateLabel(state.fDate) });
            if (state.fHideVr) chips.push({ k: "hidevr", lbl: "− " + T.fHideVr, excl: true });
            if (state.fHideEa) chips.push({ k: "hideea", lbl: "− " + T.fHideEa, excl: true });
            if (state.fHideIap) chips.push({ k: "hideiap", lbl: "− " + T.fHideIap, excl: true });
            if (state.fLang >= 0) chips.push({ k: "lang", lbl: LANG_BY_ID.get(state.fLang) || String(state.fLang) });
            if (state.fType !== "all") chips.push({ k: "type", lbl: T.types[state.fType] || state.fType });
            const featLbl = { demo: T.featDemo, ea: T.featEa, sp: T.featSp, mp: T.featMp, coop: T.featCoop, ctrl: T.featCtrl, ach: T.featAch, cloud: T.featCloud, deck: T.featDeck, deckOk: T.featDeckOk, workshop: T.featWorkshop, remote: T.featRemote, cards: T.featCards };
            state.fFeats.forEach((fk) => chips.push({ k: "feat:" + fk, lbl: featLbl[fk] || fk }));
            state.fTags.forEach((tid) => chips.push({ k: "tag:" + tid, lbl: data.tagNames[tid] || ("#" + tid) }));
            if (state.query.trim()) chips.push({ k: "query", lbl: '“' + state.query.trim() + '”' });

            chipsEl.classList.toggle("has-any", chips.length > 0);
            chipsEl.innerHTML = chips.map((c) =>
                '<button type="button" class="sd-wl-achip' + (c.excl ? " is-excl" : "") + '" data-rmchip="' + esc(c.k) + '">' + esc(c.lbl) + '<span>×</span></button>'
            ).join("");
        }
    }

    function renderList() {
        if (!rootEl) return;
        stopHoverPreview();
        const list = getFilteredEntries();
        const slice = list.slice(0, state.shown);
        const body = rootEl.querySelector("#sd-wl-body");
        const meta = rootEl.querySelector("#sd-wl-meta");
        const moreWrap = rootEl.querySelector("#sd-wl-more-wrap");

        if (meta) {
            const leftTxt = list.length ? T.showing(slice.length, list.length) : T.itemsCount(0);
            const right = !data.allHydrated && data.entries.length > data.hydratedCount
                ? esc(T.hydrating(Math.min(data.hydratedCount, data.entries.length), data.entries.length))
                : totalHtml(list);
            meta.innerHTML = '<span>' + esc(leftTxt) + '</span><span class="sd-wl-sum discount_prices">' + right + '</span>';
        }

        if (!body) return;
        if (!list.length) {
            body.innerHTML = '<div class="sd-wl-empty">' + esc(T.empty) +
                ' <button type="button" class="sd-wl-pop-reset" data-action="clear-all" style="margin-left:8px">' + esc(T.clearFilters) + '</button></div>';
            if (moreWrap) moreWrap.innerHTML = "";
            return;
        }

        if (state.view === "list") {
            body.innerHTML = '<div class="sd-wl-list">' + renderListHeaderHtml() + slice.map((r, i) => renderRowHtml(r, i)).join("") + '</div>';
            observeListRows();
        } else {
            if (listRowObserver) { try { listRowObserver.disconnect(); } catch (e) {} listRowObserver = null; }
            listRowQueue.length = 0;
            listWarmSeq++;
            body.innerHTML = '<div class="sd-wl-grid">' + slice.map((r, i) => renderCardHtml(r, i)).join("") + '</div>';
        }

        if (moreWrap) {
            const rem = list.length - slice.length;
            moreWrap.innerHTML = rem > 0
                ? '<button type="button" class="sd-wl-more" data-action="show-more">' + esc(T.showMore(rem)) + '</button>'
                : '';
        }
    }

    function refreshAll(rebuildFilterPop) {
        cachedFacets = computeFacets();
        updateHeaderAndCats();
        syncControlUI();
        if (rebuildFilterPop && state.openPop === "filter") renderFilterPopover();
        renderList();
    }

    function openTargetPopover(appid, anchorEl) {
        if (!tgtPopEl) return;
        const it = data.items.get(appid);
        if (!it) return;
        state.tgtPopAppId = appid;
        const curTgt = Number(data.targets[String(appid)] || 0);
        const valStr = curTgt > 0 ? (curTgt / 100).toFixed(2) : "";
        const curPriceStr = it.formattedFinal || (it.finalCents >= 0 ? fmtMoney(it.finalCents) : "—");
        tgtPopEl.innerHTML =
            '<div class="sd-wl-tgtpop-t" title="' + esc(it.name) + '">' + esc(it.name) + '</div>' +
            '<div class="sd-wl-tgtpop-s">' + esc(T.tgtCur(curPriceStr)) + '</div>' +
            '<div class="sd-wl-setpop-row">' +
            '<input type="number" step="0.50" min="0.01" class="sd-wl-tgtinp" id="sd-wl-tgtinp" value="' + esc(valStr) + '" placeholder="' + esc(T.tgtPh) + '">' +
            '<button type="button" class="sd-wl-sbtn-pri" id="sd-wl-tgtsave">' + esc(T.tgtSave) + '</button>' +
            (curTgt > 0 ? '<button type="button" class="sd-wl-sbtn-sec" id="sd-wl-tgtclr">' + esc(T.tgtClear) + '</button>' : '') +
            '</div>';
        tgtPopEl.classList.add("is-open");

        const ar = anchorEl.getBoundingClientRect();
        const pr = tgtPopEl.getBoundingClientRect();
        let left = ar.right - pr.width;
        let top = ar.top - pr.height - 8;
        if (left < 12) left = 12;
        if (left + pr.width > window.innerWidth - 12) left = window.innerWidth - pr.width - 12;
        if (top < 12) top = ar.bottom + 8;
        tgtPopEl.style.left = Math.round(left) + "px";
        tgtPopEl.style.top = Math.round(top) + "px";

        const inp = tgtPopEl.querySelector("#sd-wl-tgtinp");
        const save = () => {
            const num = parseFloat(String(inp.value || "").replace(",", "."));
            if (!isNaN(num) && num > 0) data.targets[String(appid)] = Math.round(num * 100);
            else delete data.targets[String(appid)];
            saveTargets();
            closeTargetPopover();
            refreshAll(false);
        };
        const clr = tgtPopEl.querySelector("#sd-wl-tgtclr");
        if (clr) clr.addEventListener("click", () => {
            delete data.targets[String(appid)];
            saveTargets();
            closeTargetPopover();
            refreshAll(false);
        });
        tgtPopEl.querySelector("#sd-wl-tgtsave").addEventListener("click", save);
        inp.addEventListener("keydown", (ev) => {
            if (ev.key === "Enter") { ev.preventDefault(); save(); }
            else if (ev.key === "Escape") { ev.preventDefault(); closeTargetPopover(); }
        });
        inp.focus();
        inp.select();
    }

    function closeTargetPopover() {
        state.tgtPopAppId = 0;
        if (tgtPopEl) tgtPopEl.classList.remove("is-open");
    }

    function closeCatPopover() {
        state.catPopOpen = false;
        if (catPopEl) catPopEl.classList.remove("is-open");
        const btn = planBarEl && planBarEl.querySelector("#sd-wl-pb-cat");
        if (btn) btn.classList.remove("is-open");
    }

    function positionCatPopover() {
        if (!catPopEl || !state.catPopOpen) return;
        const anchor = planBarEl && planBarEl.querySelector("#sd-wl-pb-cat");
        if (!anchor) { closeCatPopover(); return; }
        const ar = anchor.getBoundingClientRect();
        const pr = catPopEl.getBoundingClientRect();
        let left = ar.right - pr.width;
        let top = ar.top - pr.height - 10;
        if (left < 12) left = 12;
        if (left + pr.width > window.innerWidth - 12) left = window.innerWidth - pr.width - 12;
        if (top < 12) top = 12;
        catPopEl.style.left = Math.round(left) + "px";
        catPopEl.style.top = Math.round(top) + "px";
    }

    async function handleBulkCategoryAction(catId, catName, remove, isNew) {
        if (state.catPopBusy || !state.planIds.size || !data.isOwnWishlist) return;
        const selectedIds = Array.from(state.planIds);
        let targetIds = selectedIds;
        if (catId && !isNew) {
            const byId = new Map();
            for (let i = 0; i < data.entries.length; i++) byId.set(data.entries[i].appid, data.entries[i]);
            targetIds = selectedIds.filter((id) => {
                const en = byId.get(id);
                const has = Boolean(en && en.catIds && en.catIds.indexOf(catId) >= 0);
                return remove ? has : !has;
            });
            if (!targetIds.length) return;
        }

        state.catPopBusy = true;
        renderCatPopover();
        try {
            const res = await applyBulkWishlistCategory({
                appids: targetIds,
                categoryId: isNew ? "" : catId,
                categoryName: isNew ? catName : "",
                remove: !!remove,
            });
            if (!res.ok) {
                showInfoToast(T.planCatErr, true);
                return;
            }
            const resolvedId = (res.category && res.category.id) || catId;
            const resolvedName = (res.category && res.category.name) || catName || data.catMap.get(resolvedId) || "";
            const updSet = new Set(res.updated);

            for (let i = 0; i < data.entries.length; i++) {
                const en = data.entries[i];
                if (!updSet.has(en.appid)) continue;
                if (!Array.isArray(en.catIds)) en.catIds = [];
                const idx = en.catIds.indexOf(resolvedId);
                if (remove) {
                    if (idx >= 0) en.catIds.splice(idx, 1);
                } else if (resolvedId && idx < 0) {
                    en.catIds.push(resolvedId);
                }
            }

            if (resolvedId) {
                let realCnt = 0;
                for (let i = 0; i < data.entries.length; i++) {
                    if (data.entries[i].catIds && data.entries[i].catIds.indexOf(resolvedId) >= 0) realCnt++;
                }
                const existIdx = data.categories.findIndex((c) => c.id === resolvedId);
                if (realCnt === 0 && remove) {
                    if (existIdx >= 0) data.categories.splice(existIdx, 1);
                    data.catMap.delete(resolvedId);
                    if (state.cat === resolvedId) state.cat = "all";
                } else if (existIdx >= 0) {
                    data.categories[existIdx].cItems = realCnt;
                    if (resolvedName) data.categories[existIdx].name = resolvedName;
                    data.catMap.set(resolvedId, data.categories[existIdx].name);
                } else if (resolvedName) {
                    data.categories.push({ id: resolvedId, name: resolvedName, cItems: realCnt });
                    data.catMap.set(resolvedId, resolvedName);
                }
                data.categories.sort((a, b) => (b.cItems - a.cItems) || a.name.localeCompare(b.name));
            }

            updateHeaderAndCats();
            syncControlUI();
            renderList();
            const nUpd = res.updated.length;
            if (isNew) showInfoToast(T.planCatCreated(resolvedName, nUpd), false);
            else if (remove) showInfoToast(T.planCatRemoved(nUpd, resolvedName), false);
            else showInfoToast(T.planCatAdded(nUpd, resolvedName), false);
        } finally {
            state.catPopBusy = false;
            if (state.catPopOpen) renderCatPopover();
        }
    }

    function renderCatPopover() {
        if (!catPopEl) return;
        const cnt = state.planIds.size;
        if (!state.catPopOpen || !cnt || !data.isOwnWishlist) {
            closeCatPopover();
            return;
        }

        const selEntries = [];
        for (let i = 0; i < data.entries.length; i++) {
            if (state.planIds.has(data.entries[i].appid)) selEntries.push(data.entries[i]);
        }
        const totalByCat = {};
        for (let i = 0; i < data.entries.length; i++) {
            const cids = data.entries[i].catIds;
            if (!cids) continue;
            for (let j = 0; j < cids.length; j++) totalByCat[cids[j]] = (totalByCat[cids[j]] || 0) + 1;
        }

        let rowsHtml = "";
        if (data.categories.length) {
            rowsHtml = '<div class="sd-wl-catpop-list">' + data.categories.map((c) => {
                let inCnt = 0;
                for (let i = 0; i < selEntries.length; i++) {
                    if (selEntries[i].catIds && selEntries[i].catIds.indexOf(c.id) >= 0) inCnt++;
                }
                const isAll = inCnt === selEntries.length && selEntries.length > 0;
                const isPart = inCnt > 0 && inCnt < selEntries.length;
                const boxCls = "sd-wl-catpop-chk" + (isAll ? " is-all" : (isPart ? " is-part" : ""));
                const boxTxt = isAll ? "✓" : (isPart ? "−" : "");
                const dis = state.catPopBusy ? " disabled" : "";
                return '<div class="sd-wl-catpop-row">' +
                    '<button type="button" class="sd-wl-catpop-item" data-cat-act="' + (isAll ? "rem" : "add") + '" data-cat-id="' + esc(c.id) + '"' + dis + '>' +
                    '<span class="' + boxCls + '">' + boxTxt + '</span>' +
                    '<span class="sd-wl-catpop-name">' + esc(c.name) + '</span>' +
                    (isPart ? '<span class="sd-wl-catpop-part">' + inCnt + '/' + selEntries.length + '</span>' : '') +
                    '<span class="sd-wl-catpop-cnt">' + (totalByCat[c.id] || 0) + '</span>' +
                    '</button>' +
                    (isPart ? '<button type="button" class="sd-wl-catpop-rm" data-cat-act="rem" data-cat-id="' + esc(c.id) + '" title="' + esc(T.planCatRemAll) + '"' + dis + '>×</button>' : '') +
                    '</div>';
            }).join("") + '</div>';
        } else {
            rowsHtml = '<div class="sd-wl-catpop-empty">' + esc(T.planCatEmpty) + '</div>';
        }

        catPopEl.innerHTML =
            '<div class="sd-wl-catpop-head">' +
            '<span class="sd-wl-catpop-t">' + esc(T.planCatTitle(cnt)) + '</span>' +
            (state.catPopBusy ? '<span class="sd-wl-catpop-busy">…</span>' : '') +
            '</div>' +
            rowsHtml +
            '<div class="sd-wl-catpop-new">' +
            '<input type="text" class="sd-wl-catpop-inp" id="sd-wl-catpop-inp" maxlength="64" placeholder="' + esc(T.planCatNewPh) + '" autocomplete="off"' + (state.catPopBusy ? ' disabled' : '') + '>' +
            '<button type="button" class="sd-wl-sbtn-pri" id="sd-wl-catpop-add"' + (state.catPopBusy ? ' disabled' : '') + '>' + esc(T.planCatCreate) + '</button>' +
            '</div>';

        catPopEl.classList.add("is-open");
        positionCatPopover();

        catPopEl.querySelectorAll("[data-cat-act]").forEach((b) => {
            b.addEventListener("click", (e) => {
                e.stopPropagation();
                const cid = b.dataset.catId;
                const rem = b.dataset.catAct === "rem";
                handleBulkCategoryAction(cid, data.catMap.get(cid) || "", rem, false);
            });
        });
        const inp = catPopEl.querySelector("#sd-wl-catpop-inp");
        const addBtn = catPopEl.querySelector("#sd-wl-catpop-add");
        const submitNew = () => {
            const nm = (inp && inp.value || "").trim();
            if (!nm || state.catPopBusy) return;
            const existing = data.categories.find((c) => c.name.toLowerCase() === nm.toLowerCase());
            if (existing) handleBulkCategoryAction(existing.id, existing.name, false, false);
            else handleBulkCategoryAction("", nm, false, true);
        };
        if (addBtn) addBtn.addEventListener("click", (e) => { e.stopPropagation(); submitNew(); });
        if (inp) {
            inp.addEventListener("keydown", (ev) => {
                if (ev.key === "Enter") { ev.preventDefault(); submitNew(); }
                else if (ev.key === "Escape") { ev.preventDefault(); closeCatPopover(); }
            });
        }
    }

    function renderPlanBar() {
        if (!planBarEl) return;
        const show = state.planMode || state.planIds.size > 0;
        planBarEl.classList.toggle("is-on", show);
        if (!show) { closeCatPopover(); return; }

        let cnt = 0, totalCents = 0, origCents = 0;
        state.planIds.forEach((id) => {
            const it = data.items.get(id);
            if (!it) return;
            cnt++;
            if (it.finalCents > 0) totalCents += it.finalCents;
            origCents += (it.origCents > it.finalCents ? it.origCents : (it.finalCents > 0 ? it.finalCents : 0));
        });
        const savePct = origCents > totalCents && origCents > 0 ? Math.round(((origCents - totalCents) / origCents) * 100) : 0;
        const bVal = state.planBudget > 0 ? String(Math.round(state.planBudget / 100)) : "";
        let remHtml = "";
        if (state.planBudget > 0 && cnt > 0) {
            const diff = state.planBudget - totalCents;
            remHtml = diff >= 0
                ? '<span class="sd-wl-pb-rem is-ok">' + esc(T.planLeft(fmtMoney(diff))) + '</span>'
                : '<span class="sd-wl-pb-rem is-over">' + esc(T.planOver(fmtMoney(-diff))) + '</span>';
        }

        const wasFocused = document.activeElement && document.activeElement.id === "sd-wl-pb-binp";
        if (!wasFocused) {
            planBarEl.innerHTML =
                '<span class="sd-wl-pb-cnt">' + esc(cnt > 0 ? T.planCount(cnt) : T.planHint) + '</span>' +
                (cnt > 0 ? (
                    '<div class="sd-wl-pb-sum discount_prices">' +
                    '<span class="sd-wl-pb-tot discount_final_price">' + esc(fmtMoney(totalCents)) + '</span>' +
                    (origCents > totalCents ? '<span class="sd-wl-pb-orig">' + esc(fmtMoney(origCents)) + '</span>' : '') +
                    (savePct > 0 ? '<span class="sd-wl-pb-save">' + esc(T.planSave(savePct)) + '</span>' : '') +
                    '</div>'
                ) : '') +
                '<div class="sd-wl-pb-bwrap">' +
                '<span>' + esc(T.planBudget) + ' (' + esc(data.priceLike.replace(PRICE_NUM, "").trim()) + ')</span>' +
                '<input type="number" min="1" step="5" class="sd-wl-pb-binp" id="sd-wl-pb-binp" value="' + esc(bVal) + '" placeholder="30">' +
                '<span id="sd-wl-pb-rem-slot">' + remHtml + '</span>' +
                '</div>' +
                '<div class="sd-wl-pb-acts">' +
                (cnt > 0 ? '<button type="button" class="sd-wl-sbtn-sec" id="sd-wl-pb-clr">' + esc(T.planClear) + '</button>' : '') +
                (cnt > 0 && data.isOwnWishlist
                    ? '<button type="button" class="sd-wl-sbtn-sec sd-wl-pb-cat' + (state.catPopOpen ? " is-open" : "") + '" id="sd-wl-pb-cat">' + ICO.tag + '<span>' + esc(T.planCatBtn) + '</span></button>'
                    : '') +
                (state.planDone
                    ? '<button type="button" class="sd-wl-sbtn-pri" id="sd-wl-pb-open">' + esc(T.planOpenCart) + '</button>'
                    : (cnt > 0 ? '<button type="button" class="sd-wl-sbtn-pri" id="sd-wl-pb-add"' + (state.planBusy ? ' disabled' : '') + '>' + esc(T.planAddAll(cnt)) + '</button>' : '')
                ) +
                '</div>';
            const bInp = planBarEl.querySelector("#sd-wl-pb-binp");
            if (bInp) {
                bInp.addEventListener("input", (e) => {
                    const v = parseFloat(String(e.target.value || "").replace(",", "."));
                    state.planBudget = (!isNaN(v) && v > 0) ? Math.round(v * 100) : 0;
                    try { localStorage.setItem(LS_BUDGET, String(state.planBudget)); } catch (er) {}
                    const slot = planBarEl.querySelector("#sd-wl-pb-rem-slot");
                    if (slot) {
                        if (state.planBudget > 0 && cnt > 0) {
                            const diff = state.planBudget - totalCents;
                            slot.innerHTML = diff >= 0
                                ? '<span class="sd-wl-pb-rem is-ok">' + esc(T.planLeft(fmtMoney(diff))) + '</span>'
                                : '<span class="sd-wl-pb-rem is-over">' + esc(T.planOver(fmtMoney(-diff))) + '</span>';
                        } else slot.innerHTML = "";
                    }
                });
            }
            const clrBtn = planBarEl.querySelector("#sd-wl-pb-clr");
            if (clrBtn) clrBtn.addEventListener("click", () => {
                state.planIds.clear();
                state.planDone = false;
                closeCatPopover();
                syncControlUI();
                renderList();
            });
            const catBtn = planBarEl.querySelector("#sd-wl-pb-cat");
            if (catBtn) catBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                state.catPopOpen = !state.catPopOpen;
                catBtn.classList.toggle("is-open", state.catPopOpen);
                if (state.catPopOpen) renderCatPopover();
                else closeCatPopover();
            });
            const openBtn = planBarEl.querySelector("#sd-wl-pb-open");
            if (openBtn) openBtn.addEventListener("click", () => { window.location.href = "https://store.steampowered.com/cart/"; });
            const addBtn = planBarEl.querySelector("#sd-wl-pb-add");
            if (addBtn) addBtn.addEventListener("click", addAllPlannedToCart);
            if (state.catPopOpen) renderCatPopover();
        } else {
            const slot = planBarEl.querySelector("#sd-wl-pb-rem-slot");
            if (slot) slot.innerHTML = remHtml;
        }
    }

    async function addAllPlannedToCart() {
        if (state.planBusy || !state.planIds.size) return;
        const sid = getCookie("sessionid");
        if (!sid) { window.location.href = "https://store.steampowered.com/cart/"; return; }
        const todo = [], failed = [];
        state.planIds.forEach((id) => {
            const it = data.items.get(id);
            if (!it || isInCart(it)) return;
            if (it.packageid || it.bundleid) todo.push(it); else failed.push(it);
        });
        if (todo.length && !window.sdCart) { window.location.href = todo[0].url; return; }
        state.planBusy = true;
        const btn = planBarEl && planBarEl.querySelector("#sd-wl-pb-add");
        let ok = 0;
        for (let i = 0; i < todo.length; i++) {
            const it = todo[i];
            if (btn) { btn.disabled = true; btn.textContent = T.planAdding(i + 1, todo.length); }
            if (await window.sdCart.add(it)) {
                ok++;
                if (it.packageid) data.inCartPkgs.add(it.packageid);
                if (it.bundleid) data.inCartBundles.add(it.bundleid);
                data.inCartApps.add(it.id);
            } else failed.push(it);
        }
        state.planBusy = false;
        state.planDone = !failed.length;
        if (failed.length) {
            state.planIds.clear();
            failed.forEach((it) => state.planIds.add(it.id));
            if (window.sdCart) cartToast(failed, ok);
        }
        renderList();
        renderPlanBar();
    }

    function isReactHydrated() {
        const keys = Object.keys(document);
        for (let i = 0; i < keys.length; i++) {
            if (keys[i].indexOf("__reactContainer$") === 0) return true;
        }
        return false;
    }

    function markNative(hide) {
        if (!document.body) return;
        const kids = document.body.children;
        for (let i = 0; i < kids.length; i++) {
            const el = kids[i];
            if (!el || el === rootEl || el === restoreBtn || el === toastEl || el === tgtPopEl || el === planBarEl || el === catPopEl) continue;
            if (el.id === "sd-dn-sky" || el.classList.contains("sd-cartbtn") || el.classList.contains("sd-try-tip")) continue;
            if (el.tagName === "STYLE" || el.tagName === "SCRIPT" || el.tagName === "LINK") continue;
            if (hide) {
                if (el.getAttribute("data-sd-wl-native") !== "1") el.setAttribute("data-sd-wl-native", "1");
            } else {
                if (el.hasAttribute("data-sd-wl-native")) el.removeAttribute("data-sd-wl-native");
            }
        }
    }

    function setClassicMode(on) {
        state.classic = Boolean(on);
        try { localStorage.setItem(LS_CLASSIC, state.classic ? "1" : "0"); } catch (e) {}
        const cl = document.documentElement.classList;
        if (state.classic) {
            stopHoverPreview();
            closeTargetPopover();
            closeCatPopover();
            if (cl.contains("sd-wl")) cl.remove("sd-wl");
            if (!cl.contains("sd-wl-classic")) cl.add("sd-wl-classic");
            markNative(false);
            if (rootEl) rootEl.style.display = "none";
            if (planBarEl) planBarEl.style.display = "none";
        } else {
            if (cl.contains("sd-wl-classic")) cl.remove("sd-wl-classic");
            if (!cl.contains("sd-wl")) cl.add("sd-wl");
            markNative(true);
            if (rootEl) rootEl.style.display = "";
            if (planBarEl) planBarEl.style.display = "";
        }
    }

    function ensureAttached() {
        if (inAttach || !rootEl || !document.body) return;
        inAttach = true;
        try {
            if (!document.body.contains(rootEl)) document.body.appendChild(rootEl);
            if (restoreBtn && !document.body.contains(restoreBtn)) document.body.appendChild(restoreBtn);
            if (toastEl && !document.body.contains(toastEl)) document.body.appendChild(toastEl);
            if (tgtPopEl && !document.body.contains(tgtPopEl)) document.body.appendChild(tgtPopEl);
            if (planBarEl && !document.body.contains(planBarEl)) document.body.appendChild(planBarEl);
            if (catPopEl && !document.body.contains(catPopEl)) document.body.appendChild(catPopEl);
            const cl = document.documentElement.classList;
            const wantWl = !state.classic;
            const wantCls = Boolean(state.classic);
            if (cl.contains("sd-wl") !== wantWl) cl.toggle("sd-wl", wantWl);
            if (cl.contains("sd-wl-classic") !== wantCls) cl.toggle("sd-wl-classic", wantCls);
            if (wantWl) markNative(true);
        } finally {
            inAttach = false;
        }
    }

    function mount() {
        if (!parseSSR()) return false;
        trySessionTop100();
        parseUrlParams(INITIAL_SEARCH, INITIAL_HASH);

        rootEl = document.createElement("div");
        rootEl.id = "sd-wl-root";

        const titleTxt = data.isOwnWishlist || !data.ownerName ? T.titleOwn : T.titleOther(data.ownerName);
        const subTxt = data.isOwnWishlist ? T.subOwn : T.subOther;

        rootEl.innerHTML =
            '<header class="sd-wl-head">' +
            '<div class="sd-wl-head-l">' +
            (data.ownerAvatar ? '<img class="sd-wl-av" src="' + esc(data.ownerAvatar) + '" alt="">' : '') +
            '<div>' +
            '<div class="sd-wl-title-row"><h1 class="sd-wl-title">' + esc(titleTxt) + '</h1><span class="sd-wl-total" id="sd-wl-total"></span></div>' +
            '<p class="sd-wl-sub">' + esc(subTxt) + '</p>' +
            '</div>' +
            '</div>' +
            '<div class="sd-wl-head-r">' +
            '<div class="sd-wl-stats">' +
            '<button type="button" class="sd-wl-stat" data-stat="sale"><div class="sd-wl-stat-k">' + esc(T.statSale) + '</div><div class="sd-wl-stat-v is-sale" id="sd-wl-s-sale">0</div></button>' +
            '<button type="button" class="sd-wl-stat" data-stat="deep"><div class="sd-wl-stat-k">' + esc(T.statDeep) + '</div><div class="sd-wl-stat-v is-mix" id="sd-wl-s-deep">0</div></button>' +
            '<button type="button" class="sd-wl-stat" data-stat="upcoming"><div class="sd-wl-stat-k">' + esc(T.statUp) + '</div><div class="sd-wl-stat-v is-wish" id="sd-wl-s-up">0</div></button>' +
            '</div>' +
            '<span class="sd-wl-head-sep" aria-hidden="true"></span>' +
            '<button type="button" class="sd-wl-classic" id="sd-wl-classic">' + esc(T.steamClassic) + '</button>' +
            '</div>' +
            '</div>' +
            '</header>' +
            '<div class="sd-wl-wng" id="sd-wl-wng"></div>' +
            '<div class="sd-wl-cats" id="sd-wl-cats"></div>' +
            '<div class="sd-wl-bar">' +
            '<div class="sd-wl-tabs">' +
            '<button type="button" class="sd-wl-tab" data-tab="all">' + esc(T.tabAll) + '<span class="sd-wl-tab-n" id="sd-wl-tn-all">0</span></button>' +
            '<button type="button" class="sd-wl-tab" data-tab="sale">' + esc(T.tabSale) + '<span class="sd-wl-tab-n" id="sd-wl-tn-sale">0</span></button>' +
            '<button type="button" class="sd-wl-tab" data-tab="upcoming">' + esc(T.tabUp) + '<span class="sd-wl-tab-n" id="sd-wl-tn-up">0</span></button>' +
            '<button type="button" class="sd-wl-tab" data-tab="demo">' + esc(T.tabDemo) + '<span class="sd-wl-tab-n" id="sd-wl-tn-demo">0</span></button>' +
            '<button type="button" class="sd-wl-tab" data-tab="target" style="display:none">' + esc(T.tabTarget) + '<span class="sd-wl-tab-n" id="sd-wl-tn-tgt">0</span></button>' +
            '</div>' +
            '<div class="sd-wl-ctrls">' +
            '<div class="sd-wl-swrap">' + ICO.search + '<input type="text" class="sd-wl-sinp" id="sd-wl-q" placeholder="' + esc(T.searchPh) + '" autocomplete="off"></div>' +
            '<button type="button" class="sd-wl-mbtn" id="sd-wl-planbtn" title="' + esc(T.planBtnTitle) + '"></button>' +
            '<div class="sd-wl-mwrap">' +
            '<button type="button" class="sd-wl-mbtn" id="sd-wl-sbtn" data-pop="sort"></button>' +
            '<div class="sd-wl-pop is-sort" id="sd-wl-spop"></div>' +
            '</div>' +
            '<div class="sd-wl-mwrap">' +
            '<button type="button" class="sd-wl-mbtn" id="sd-wl-fbtn" data-pop="filter"></button>' +
            '<div class="sd-wl-pop" id="sd-wl-fpop"></div>' +
            '</div>' +
            '<div class="sd-wl-mwrap">' +
            '<button type="button" class="sd-wl-mbtn sd-vm-btn" id="sd-wl-vbtn" data-pop="view" title="' + esc(T.view) + '" aria-label="' + esc(T.view) + '"></button>' +
            '<div class="sd-wl-pop sd-vm-pop" id="sd-wl-vpop"></div>' +
            '</div>' +
            '</div>' +
            '</div>' +
            '<div class="sd-wl-achips" id="sd-wl-achips"></div>' +
            '<div class="sd-wl-meta-bar" id="sd-wl-meta"></div>' +
            '<div id="sd-wl-body"></div>' +
            '<div class="sd-wl-more-wrap" id="sd-wl-more-wrap"></div>';

        restoreBtn = document.createElement("button");
        restoreBtn.id = "sd-wl-restore";
        restoreBtn.type = "button";
        restoreBtn.textContent = T.backBahadex;
        restoreBtn.addEventListener("click", () => setClassicMode(false));

        toastEl = document.createElement("div");
        toastEl.id = "sd-wl-toast";

        tgtPopEl = document.createElement("div");
        tgtPopEl.id = "sd-wl-tgtpop";
        tgtPopEl.addEventListener("click", (e) => e.stopPropagation());

        planBarEl = document.createElement("div");
        planBarEl.id = "sd-wl-planbar";

        catPopEl = document.createElement("div");
        catPopEl.id = "sd-wl-catpop";
        catPopEl.addEventListener("click", (e) => e.stopPropagation());

        document.body.appendChild(rootEl);
        document.body.appendChild(restoreBtn);
        document.body.appendChild(toastEl);
        document.body.appendChild(tgtPopEl);
        document.body.appendChild(planBarEl);
        document.body.appendChild(catPopEl);

        const planBtn = rootEl.querySelector("#sd-wl-planbtn");
        if (planBtn) planBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            state.planMode = !state.planMode;
            state.planDone = false;
            syncControlUI();
        });

        rootEl.addEventListener("click", (e) => {
            const tBtn = e.target.closest("[data-tgt]");
            if (tBtn) {
                e.preventDefault();
                e.stopPropagation();
                const id = Number(tBtn.dataset.tgt);
                if (state.tgtPopAppId === id) closeTargetPopover();
                else openTargetPopover(id, tBtn);
                return;
            }
            const cBtn = e.target.closest("[data-cart]");
            if (cBtn) {
                e.preventDefault();
                e.stopPropagation();
                handleAddToCart(Number(cBtn.dataset.cart), cBtn);
                return;
            }
            const rBtn = e.target.closest("[data-rem]");
            if (rBtn) {
                e.preventDefault();
                e.stopPropagation();
                handleRemove(Number(rBtn.dataset.rem));
                return;
            }
            if (state.planMode) {
                const cardOrRow = e.target.closest(".sd-wl-card, .sd-wl-row");
                if (cardOrRow) {
                    e.preventDefault();
                    e.stopPropagation();
                    const id = Number(cardOrRow.dataset.dsAppid);
                    if (id) {
                        if (state.planIds.has(id)) state.planIds.delete(id);
                        else state.planIds.add(id);
                        state.planDone = false;
                        const on = state.planIds.has(id);
                        cardOrRow.classList.toggle("is-picked", on);
                        const pk = cardOrRow.querySelector(".sd-wl-pick");
                        if (pk) pk.textContent = on ? "✓" : "";
                        syncControlUI();
                    }
                    return;
                }
            }

            const statBtn = e.target.closest("[data-stat]");
            if (statBtn) {
                const k = statBtn.dataset.stat;
                if (state.wngIds.size > 0) clearWngFilter();
                state.shown = state.per;
                if (k === "sale") {
                    state.tab = (state.tab === "sale" && state.discIdx === 0) ? "all" : "sale";
                    state.discIdx = 0;
                } else if (k === "deep") {
                    const already = state.discIdx === 3;
                    state.discIdx = already ? 0 : 3;
                    state.tab = already ? "all" : "sale";
                } else if (k === "upcoming") {
                    state.tab = state.tab === "upcoming" ? "all" : "upcoming";
                    state.discIdx = 0;
                }
                refreshAll(true);
                return;
            }

            const catBtn = e.target.closest("[data-cat]");
            if (catBtn) {
                state.cat = catBtn.dataset.cat;
                state.shown = state.per;
                refreshAll(false);
                return;
            }

            const tabBtn = e.target.closest("[data-tab]");
            if (tabBtn) {
                state.tab = tabBtn.dataset.tab;
                state.shown = state.per;
                state.openPop = "";
                refreshAll(false);
                return;
            }

            const popBtn = e.target.closest("[data-pop]");
            if (popBtn) {
                e.stopPropagation();
                state.openPop = state.openPop === popBtn.dataset.pop ? "" : popBtn.dataset.pop;
                syncControlUI();
                return;
            }

            const viewBtn = e.target.closest(".sd-vm [data-view], .sd-vm [data-per]");
            if (viewBtn) {
                e.stopPropagation();
                const d = viewBtn.dataset;
                if (d.view) state.view = d.view; else state.per = state.shown = Number(d.per);
                try { localStorage.setItem(LS_VIEW, state.view); localStorage.setItem(LS_PER, String(state.per)); } catch (er) {}
                syncControlUI();
                renderList();
                return;
            }

            const sortBtn = e.target.closest("[data-sort]");
            if (sortBtn) {
                e.stopPropagation();
                const k = sortBtn.dataset.sort;
                if (state.sort === k) {
                    state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
                } else {
                    state.sort = k;
                    const def = SORT_DEFS.find((s) => s.key === k);
                    state.sortDir = def ? def.defDir : "desc";
                }
                state.openPop = "";
                state.shown = state.per;
                syncControlUI();
                renderList();
                return;
            }

            const slTick = e.target.closest("[data-sltick]");
            if (slTick) {
                e.stopPropagation();
                const kind = slTick.dataset.sltick;
                const idx = Number(slTick.dataset.idx);
                if (kind === "price") state.priceIdx = idx;
                else state.discIdx = idx;
                state.shown = state.per;
                updateSliderInPlace(kind);
                updateHeaderAndCats();
                syncControlUI();
                renderList();
                return;
            }

            const subPop = e.target.closest("[data-subpop]");
            if (subPop) {
                e.stopPropagation();
                state.openSub = state.openSub === subPop.dataset.subpop ? "" : subPop.dataset.subpop;
                renderFilterPopover();
                return;
            }

            const clrDate = e.target.closest("[data-clear-date]");
            if (clrDate) {
                e.stopPropagation();
                state.fDate = "";
                state.openSub = "";
                state.shown = state.per;
                refreshAll(true);
                return;
            }

            const fStep = e.target.closest("[data-fpct], [data-frev]");
            if (fStep) {
                e.stopPropagation();
                if (fStep.dataset.fpct != null) state.fPct = Number(fStep.dataset.fpct);
                else state.fRev = Number(fStep.dataset.frev);
                state.shown = state.per;
                refreshAll(true);
                return;
            }

            const fDate = e.target.closest("[data-fdate]");
            if (fDate) {
                e.stopPropagation();
                const v = fDate.dataset.fdate;
                state.fDate = state.fDate === v ? "" : v;
                state.openSub = "";
                state.shown = state.per;
                refreshAll(true);
                return;
            }

            const fExcl = e.target.closest("[data-fexcl]");
            if (fExcl) {
                e.stopPropagation();
                const k = fExcl.dataset.fexcl;
                if (k === "vr") {
                    state.fHideVr = !state.fHideVr;
                    setSavedHideVr(state.fHideVr);
                } else if (k === "iap") {
                    setHideIap(!state.fHideIap);
                } else if (k === "adult") {
                    setSavedHide18(!state.fHide18);
                } else if (k === "ea") {
                    state.fHideEa = !state.fHideEa;
                    if (state.fHideEa) state.fFeats.delete("ea");
                }
                state.shown = state.per;
                refreshAll(true);
                return;
            }

            const fLang = e.target.closest("[data-flang]");
            if (fLang) {
                e.stopPropagation();
                const lv = Number(fLang.dataset.flang);
                state.fLang = state.fLang === lv ? -1 : lv;
                state.openSub = "";
                state.shown = state.per;
                refreshAll(true);
                return;
            }

            const fType = e.target.closest("[data-ftype]");
            if (fType) {
                e.stopPropagation();
                const v = fType.dataset.ftype;
                state.fType = (state.fType === v && v !== "all") ? "all" : v;
                state.shown = state.per;
                refreshAll(true);
                return;
            }

            const fFeat = e.target.closest("[data-ffeat]");
            if (fFeat) {
                e.stopPropagation();
                const k = fFeat.dataset.ffeat;
                if (state.fFeats.has(k)) state.fFeats.delete(k);
                else {
                    state.fFeats.add(k);
                    if (k === "ea") state.fHideEa = false;
                }
                state.shown = state.per;
                refreshAll(true);
                return;
            }

            const fTag = e.target.closest("[data-ftag]");
            if (fTag) {
                e.stopPropagation();
                const tid = fTag.dataset.ftag;
                if (state.fTags.has(tid)) state.fTags.delete(tid);
                else state.fTags.add(tid);
                if (state.tagQuery) {
                    state.tagQuery = "";
                    const ti = rootEl.querySelector("#sd-wl-tag-q");
                    if (ti) { ti.value = ""; ti.focus(); }
                }
                state.shown = state.per;
                renderTagPillsOnly();
                syncControlUI();
                renderList();
                return;
            }

            const rmChip = e.target.closest("[data-rmchip]");
            if (rmChip) {
                const k = rmChip.dataset.rmchip;
                if (k === "cat") state.cat = "all";
                else if (k === "price") state.priceIdx = priceStops.length - 1;
                else if (k === "disc") state.discIdx = 0;
                else if (k === "score") state.fPct = 0;
                else if (k === "reviews") state.fRev = 0;
                else if (k === "date") state.fDate = "";
                else if (k === "hidevr") { state.fHideVr = false; setSavedHideVr(false); }
                else if (k === "hideea") state.fHideEa = false;
                else if (k === "hideiap") setHideIap(false);
                else if (k === "lang") state.fLang = -1;
                else if (k === "type") state.fType = "all";
                else if (k.indexOf("feat:") === 0) state.fFeats.delete(k.slice(5));
                else if (k.indexOf("tag:") === 0) state.fTags.delete(k.slice(4));
                else if (k === "query") {
                    state.query = "";
                    const qi = rootEl.querySelector("#sd-wl-q");
                    if (qi) qi.value = "";
                }
                state.shown = state.per;
                refreshAll(true);
                return;
            }

            const act = e.target.closest("[data-action]");
            if (act) {
                e.stopPropagation();
                const a = act.dataset.action;
                if (a === "clear-wng") {
                    clearWngFilter();
                    refreshAll(true);
                } else if (a === "wng-more") {
                    state.wngMissExp = !state.wngMissExp;
                    updateWngBanner();
                } else if (a === "reset-filters" || a === "clear-all") {
                    state.priceIdx = priceStops.length - 1;
                    state.discIdx = 0;
                    state.fPct = 0;
                    state.fRev = 0;
                    state.fDate = "";
                    state.fHideVr = false;
                    setSavedHideVr(false);
                    state.fHideEa = false;
                    setHideIap(false);
                    setSavedHide18(true);
                    state.fLang = -1;
                    state.fType = "all";
                    state.fFeats.clear();
                    state.fTags.clear();
                    state.tagQuery = "";
                    state.openSub = "";
                    if (a === "clear-all") {
                        if (state.wngIds.size > 0) clearWngFilter();
                        state.cat = "all";
                        state.tab = "all";
                        state.query = "";
                        const qi = rootEl.querySelector("#sd-wl-q");
                        if (qi) qi.value = "";
                    }
                    state.shown = state.per;
                    refreshAll(true);
                } else if (a === "show-more") {
                    state.shown += state.per;
                    renderList();
                }
                return;
            }

            if (state.openSub && !e.target.closest(".sd-wl-subpop-wrap")) {
                state.openSub = "";
                renderFilterPopover();
            }
            if (e.target.closest(".sd-wl-pop")) e.stopPropagation();
        });

        rootEl.addEventListener("input", (e) => {
            const sl = e.target.closest(".sd-wl-range");
            if (!sl) return;
            const kind = sl.dataset.sl;
            const idx = Number(sl.value);
            if (kind === "price") state.priceIdx = idx;
            else state.discIdx = idx;
            state.shown = state.per;
            updateSliderInPlace(kind);
            updateHeaderAndCats();
            syncControlUI();
            renderList();
        });

        const qInp = rootEl.querySelector("#sd-wl-q");
        if (qInp && state.query) qInp.value = state.query;
        let qTimer = 0;
        qInp.addEventListener("input", (e) => {
            state.query = e.target.value;
            state.shown = state.per;
            clearTimeout(qTimer);
            qTimer = setTimeout(() => { syncControlUI(); renderList(); }, 110);
        });

        rootEl.querySelector("#sd-wl-classic").addEventListener("click", () => setClassicMode(true));

        document.addEventListener("click", (e) => {
            if (state.openPop && !e.target.closest(".sd-wl-mwrap")) {
                state.openPop = "";
                state.openSub = "";
                syncControlUI();
            }
            if (state.tgtPopAppId && !e.target.closest("#sd-wl-tgtpop") && !e.target.closest("[data-tgt]")) {
                closeTargetPopover();
            }
            if (state.catPopOpen && !e.target.closest("#sd-wl-catpop") && !e.target.closest("#sd-wl-pb-cat")) {
                closeCatPopover();
            }
        });
        window.addEventListener("resize", () => {
            if (state.openPop === "filter") renderFilterPopover();
            if (state.tgtPopAppId) closeTargetPopover();
            if (state.catPopOpen) positionCatPopover();
        }, { passive: true });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                if (state.catPopOpen) closeCatPopover();
                else if (state.tgtPopAppId) closeTargetPopover();
                else if (state.openSub) { state.openSub = ""; renderFilterPopover(); }
                else if (state.openPop) { state.openPop = ""; syncControlUI(); }
                else if (state.planMode) { state.planMode = false; syncControlUI(); }
            } else if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey &&
                !/INPUT|TEXTAREA|SELECT/i.test((document.activeElement && document.activeElement.tagName) || "")) {
                e.preventDefault();
                if (qInp) qInp.focus();
            }
        });

        rootEl.addEventListener("pointerover", (e) => {
            const rowEl = e.target.closest(".sd-wl-row");
            if (rowEl && (!e.relatedTarget || !rowEl.contains(e.relatedTarget))) {
                const aid = Number(rowEl.dataset.dsAppid);
                if (aid && !(hoverMetaMap.get(aid) || {}).ht) {
                    fetchHoverMeta(aid).then((m) => { if (m) updateRowExtDom(aid, m); });
                }
                return;
            }
            const card = e.target.closest(".sd-wl-card");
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
            const card = e.target.closest(".sd-wl-card");
            if (!card) return;
            if (e.relatedTarget && card.contains(e.relatedTarget)) return;
            clearTimeout(hoverTimer);
            hoverTimer = 0;
            clearTimeout(prefetchTimer);
            prefetchTimer = 0;
            if (activeCard === card) stopHoverPreview();
        });
        window.addEventListener("scroll", () => { if (activeCard || hoverTimer) stopHoverPreview(); }, { passive: true });
        document.addEventListener("visibilitychange", () => { if (document.hidden) stopHoverPreview(); });
        const onUrlNav = () => {
            parseUrlParams(window.location.search || "", window.location.hash || "");
            if (qInp) qInp.value = state.query || "";
            refreshAll(true);
        };
        window.addEventListener("popstate", onUrlNav);
        window.addEventListener("hashchange", onUrlNav);

        setClassicMode(state.classic);
        refreshAll(false);

        gameData().then((g) => (g ? g.all() : [])).then((rows) => {
            rows.forEach((r) => hoverMetaMap.set(r.k, r));
            if (rows.length && state.view === "list" && rootEl) renderList();
        });
        setTimeout(() => {
            loadRegionalPriceStops();
            loadTop100Map();
            loadPopularTagNames();
            hydrateAllWishlist();
        }, 80);

        new MutationObserver(() => { ensureAttached(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
        new MutationObserver(() => { ensureAttached(); }).observe(document.body, { childList: true });

        const settle = () => setTimeout(() => document.documentElement.setAttribute("data-sd-wl-settled", ""), 4000);
        if (document.readyState === "complete") settle(); else window.addEventListener("load", settle, { once: true });
        return true;
    }

    /* Wait until React has taken the page, or it wipes the theme's changes */
    ["sd-rating", "sd-rating-face"].forEach((ev) => document.addEventListener(ev, () => { if (rootEl && !state.classic) renderList(); }));

    let tries = 0, mounted = false;
    function boot() {
        if (mounted) return;
        const hasSSR = !!(document.body && window.SSR && window.SSR.renderContext && window.SSR.renderContext.queryData);
        if (hasSSR && (isReactHydrated() || tries >= 40)) {
            mounted = true;
            setTimeout(() => {
                if (!mount()) document.documentElement.classList.add("sd-wl-classic");
            }, 0);
            return;
        }
        if (tries++ < 160) setTimeout(boot, 25);
        else document.documentElement.classList.add("sd-wl-classic");
    }
    if (state.classic) {
        document.documentElement.classList.add("sd-wl-classic");
    } else if (document.head && !document.getElementById("sd-wl-prehide")) {
        const st = document.createElement("style");
        st.id = "sd-wl-prehide";
        st.textContent = "html:not(.sd-wl-classic):not([data-sd-wl-settled]) #StoreTemplate{visibility:hidden!important;opacity:0!important;position:fixed!important;inset:0!important;height:100vh!important;overflow:hidden!important;pointer-events:none!important;z-index:-1!important}" +
            "html[data-sd-wl-settled]:not(.sd-wl-classic) #StoreTemplate{display:none!important}";
        document.head.appendChild(st);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
    else boot();
})();
