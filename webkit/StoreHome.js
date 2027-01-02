/* Store home, from Steam's own data for the page. */
(function () {
    "use strict";
    if (window.__sdStoreHome) return;
    if (!/^\/?$/i.test(location.pathname || "")) return;
    window.__sdStoreHome = true;

    const fetchT = (url, opts) => {
        const o = Object.assign({}, opts || {});
        if (!o.signal && typeof AbortSignal !== "undefined" && AbortSignal.timeout) o.signal = AbortSignal.timeout(o.method === "POST" ? 20000 : 12000);
        const list = o.method !== "POST" && String(url).indexOf("https://api.steampowered.com/") === 0;
        const p = fetch(url, o);
        if (list) p.then((r) => { if (r.ok) net.ok++; else net.bad++; syncDown(); }, () => { net.bad++; syncDown(); });
        return p;
    };
    const net = { ok: 0, bad: 0, slow: false };

    const ASSET_BASE = "https://shared.akamai.steamstatic.com/store_item_assets/";
    const TRAILER_BASE = "https://video.akamai.steamstatic.com/store_trailers/";
    const LS_CLASSIC = "sd-sh-classic";
    const LS_CH_CC = "sd-sh-charts-cc";
    const LS_HIDE_VR = "sd-store-hide-vr";
    const LS_HIDE_IAP = "sd-store-hide-iap";
    const LS_HIDE_18 = "sd-sp-free-adult";

    const PSTOPS_SS_PREFIX = "sd-store-pstops-v1:";
    const PSTOPS_TTL = 6 * 3600e3;
    const TOP100_SS_KEY = "sd-store-top100-v1";
    const TOP100_TTL = 15 * 60e3;
    const UPWISH_SS_KEY = "sd-sh-upwish-v1";
    const UPWISH_TTL = 15 * 60e3;

    const langCookie = (/\bSteam_Language=([^;]+)/i.exec(document.cookie || "") || [])[1] || "";
    const TR = /^tr\b|turkish/i.test(langCookie || document.documentElement.lang || navigator.language || "");
    const LOCALE = TR ? "tr-TR" : "en-US";
    const T = TR ? {
        saleBanner: "Steam Mevsimlik İndirimi",
        saleKicker: "Mevsimlik Etkinlik",
        saleWinter: (y) => "Steam Kış İndirimi " + y,
        saleSpring: (y) => "Steam İlkbahar İndirimi " + y,
        saleSummer: (y) => "Steam Yaz İndirimi " + y,
        saleAutumn: (y) => "Steam Sonbahar İndirimi " + y,
        saleSub: (w) => (w > 0 ? "İstek listendeki fırsatlar ve öne çıkan indirimler tek ekranda" : "Öne çıkan indirimler ve en iyi fırsatlar tek ekranda"),
        steamAwards: "Steam Ödülleri →",
        wishShortcut: (n) => "★ İstek Listem (" + n + ")",
        exploreSpecials: "Özel Tekliflere Git →",
        steamClassic: "Steam Klasik",
        backBahadex: "BAHADEX Görünümü",
        viewGame: "Oyuna Git",
        spotFeatured: "Öne Çıkanlar",
        spotWishlist: "★ İstek Listem",
        spotTopSellers: "Çok Satanlar",
        badgeFeatured: "Öne Çıkan",
        badgeDeal: (p) => "-" + p + "% Fırsat",
        tabForYou: "Senin İçin",
        tabTrending: "Yeni & Popüler",
        tabTopSellers: "Çok Satanlar",
        tabTopRated: "En Yüksek Puanlı",
        tabUpcoming: "Yakında Çıkacaklar",
        tabOnSale: "İndirimdekiler",
        allSpecials: "Tüm indirimler →",
        showMore: "Daha Fazla Göster",
        loading: "Yükleniyor…",
        becausePlayed: (n) => n + " Oynadığın İçin",
        becauseFallback: "Senin İçin Seçilenler",
        tabUnder10: (lbl) => lbl + " Altı Yüksek Puanlılar",
        tabUpcomingWish: "★ İstek Listenden Yakında",
        discoveryQueue: "Keşif Kuyruğu →",
        openWishlist: "İstek Listesi →",
        emptyUpcomingWish: "İstek listende yakında çıkacak oyun bulunamadı.",
        relToday: "Bugün",
        relTomorrow: "Yarın",
        relInDays: (d) => d + " gün",
        relInMos: (m) => m + " ay",
        relQuarter: (q, y) => q + ". Çeyrek " + y,
        browseGenre: "Türe Göre Göz At",
        subAll: "Tümü",
        badgeWish: "★ İstek",
        badgeTop: "Çok Satan",
        badgeNew: "Yeni",
        free: "Ücretsiz",
        comingSoon: "Yakında",
        wishAdd: "İstek listesine ekle",
        wishRem: "İstek listesinden çıkar",
        ignoreGame: "Yoksay",
        ignoredToast: (n) => "Yoksayıldı: " + n,
        undo: "Geri Al",
        addCart: "+ Sepet",
        inCart: "Sepette ✓",
        adding: "…",
        searchPh: "Oyun ara…",
        searchBtn: "Ara",
        filterBtn: "Filtre",
        filterTitle: "Filtreler",
        resetBtn: "Sıfırla",
        secPrice: "Fiyat",
        secDiscount: "En Az İndirim",
        secScore: "En Az Puan",
        secRev: "En Az İnceleme",
        secDate: "Çıkış Tarihi",
        secExclude: "Gizle",
        secFeatures: "Özellikler",
        secGenre: "Tür & Etiket",
        secTags: "Etiketler",
        secLang: "Dil",
        langOther: "Diğer…",
        tagSearchPh: "Etiket ara… (Cozy, Souls-like…)",
        tagNone: "Eşleşen etiket yok.",
        fDates: { month: "Bu Ay", three: "Son 3 Ay", year: "Son 1 Yıl" },
        fYearPh: "Yıl…",
        fGrpYear: "Belirli Yıl",
        fGrpEra: "Dönem",
        fEras: { "era:2020-2024": "2020–2024", "era:2015-2019": "2015–2019", "era:2010-2014": "2010–2014", "era:pre2010": "2010 öncesi" },
        pScore: (n) => "Puan " + n + "+",
        pRev: (s) => s + "+ inceleme",
        pAny: "Tümü",
        pFree: "Ücretsiz",
        fOnSale: "İndirimde",
        fHideWish: "İstek Listesi",
        fHideVr: "Yalnızca VR",
        fHideEa: "Erken Erişim",
        fHideIap: "Oyun İçi Satın Alım",
        fHide18: "+18",
        tip18: "Steam'in yetişkin içeriği olarak işaretlediği oyunlar (varsayılan sessiz)",
        fHideOwn: "Sahip Olduklarım",
        ownTip: "Varsayılan gizlidir; kapatarak sahip olduğun oyunları da görebilirsin",
        iapTip: "Yapımcısının Steam'de oyun içi satın alma var dediği oyunlar",
        fSP: "Tek Oyunculu",
        fMP: "Çok Oyunculu",
        fCoop: "Eşli (Co-op)",
        fCtrl: "Kontrolcü",
        fAch: "Başarımlar",
        fCloud: "Steam Cloud",
        fDeck: "Deck Onaylı",
        fWorkshop: "Atölye",
        fRemote: "Remote Play",
        fCards: "Kartlar",
        fEa: "Erken Erişim",
        prevPage: "Önceki sayfa",
        nextPage: "Sonraki sayfa",
        closeBtn: "Kapat ×",
        gamesCount: (n) => "· " + Number(n).toLocaleString("tr-TR") + " oyun",
        downTitle: "Steam yanıt vermedi",
        downText: "Oyun listeleri Steam'in sunucusundan gelmedi. Sorun genellikle Steam'dedir ve kısa sürer.",
        slowTitle: "Steam geç yanıt veriyor",
        slowText: "Liste gelince sayfa kendiliğinden açılır. Beklemek istemezsen Steam'in kendi sayfasını aç.",
        downRetry: "Yeniden dene",
        downClassic: "Steam'in sayfasını aç",
        shelfFail: "Bu oyunlar yüklenemedi.",
        emptyTitle: "Bu filtrelere uyan oyun bulunamadı. Filtreleri gevşetmeyi veya sıfırlamayı deneyin.",
        revTip: (lbl, n, pct) => (lbl ? lbl + " · " : "") + "%" + pct + " olumlu" + (n ? " · " + Number(n).toLocaleString("tr-TR") + " inceleme" : ""),
        revCnt: (n) => (n >= 1000 ? (n >= 10000 ? Math.round(n / 1000) : (Math.round(n / 100) / 10).toString().replace(".", ",")) + " B" : Number(n).toLocaleString("tr-TR")) + " inceleme",
        hltbMain: "Ana", hltbExt: "+Ekstra", hltbComp: "%100",
        mcTip: (v) => "Metacritic Eleştirmen: " + v,
        ocTip: (v, n) => "OpenCritic: " + v + (n ? " · " + n + " eleştirmen" : ""),
        chartsTabCcu: "Anlık En Çok Oynanan",
        chartsTabWeekly: "Haftalık Çok Satanlar",
        chartsTabDeck: "Steam Deck",
        chartsTabRel: "Ayın En İyileri",
        chartsAllLink: "Steam Grafikleri →",
        chartsTotalLive: (v) => "Top 100'de " + v + " aktif oyuncu",
        chartsDeckSub: "Son 30 gün · Top 100",
        chartsWeekOf: (d) => d + " haftası",
        chartsColRank: "#",
        chartsColGame: "OYUN",
        chartsColLive: "ANLIK OYUNCU",
        chartsColPlayers: "OYUNCU",
        chartsColStreak: "LİSTE SERİSİ",
        chartsColSteam: "İNCELEME",
        chartsColCrit: "ELEŞTİRMEN",
        chartsColRel: "ÇIKIŞ",
        chartsColPrice: "FİYAT",
        chartsPeak: (v) => "Zirve " + v,
        chartsWks: (n) => (n <= 1 ? "İlk hafta" : (n + " hafta")),
        chartsNew: "YENİ",
        chartsOwned: "Kütüphanede",
        chartsWish: "★ İstek Listesi",
        chartsDlc: "DLC",
        chartsHideF2p: "Ücretsizleri Gizle",
        chartsShowMore: (n) => "Daha Fazla Göster (+" + n + ")",
        chartsShowAll: (n) => "Tüm " + n + "'ü Göster",
        chartsCollapse: "İlk 10'a Daralt",
        chartsGlobal: "Küresel (Global)",
        chartsRegionTitle: "BÖLGE SEÇİN",
        chartsTier1: "Altın",
        chartsTier2: "Gümüş",
        chartsTier3: "Bronz",
        chartsTierDlc: "DLC",
        top100Badge: (r) => "#" + r + " Top 100",
        top100Tip: (r, ccu, pk) => "Steam Top 100 · #" + r + " Anlık · " + ccu + " oyuncu (24s zirve: " + pk + ")",
        ccuPillTip: (r, ccu, pk) => "Steam'de şu an #" + r + " · " + ccu + " aktif · 24s zirve: " + pk,
    } : {
        saleBanner: "Steam Seasonal Sale",
        saleKicker: "Seasonal Event",
        saleWinter: (y) => "Steam Winter Sale " + y,
        saleSpring: (y) => "Steam Spring Sale " + y,
        saleSummer: (y) => "Steam Summer Sale " + y,
        saleAutumn: (y) => "Steam Autumn Sale " + y,
        saleSub: (w) => (w > 0 ? "Your wishlist deals and curated highlights in one clean view" : "Curated highlights and top discounts in one clean view"),
        steamAwards: "Steam Awards →",
        wishShortcut: (n) => "★ Wishlist (" + n + ")",
        exploreSpecials: "Explore Specials →",
        steamClassic: "Steam Classic",
        backBahadex: "BAHADEX View",
        viewGame: "View Game",
        spotFeatured: "Featured",
        spotWishlist: "★ Wishlist",
        spotTopSellers: "Top Sellers",
        badgeFeatured: "Featured",
        badgeDeal: (p) => "-" + p + "% Deal",
        tabForYou: "For You",
        tabTrending: "New & Trending",
        tabTopSellers: "Top Sellers",
        tabTopRated: "Top Rated",
        tabUpcoming: "Popular Upcoming",
        tabOnSale: "On Sale",
        allSpecials: "All specials →",
        showMore: "Show More",
        loading: "Loading…",
        becausePlayed: (n) => "Because You Played " + n,
        becauseFallback: "Recommended For You",
        tabUnder10: (lbl) => "Under " + lbl + " Gems",
        tabUpcomingWish: "★ Upcoming Wishlist",
        discoveryQueue: "Discovery Queue →",
        openWishlist: "Wishlist →",
        emptyUpcomingWish: "No unreleased upcoming games found in your wishlist.",
        relToday: "Today",
        relTomorrow: "Tomorrow",
        relInDays: (d) => "In " + d + "d",
        relInMos: (m) => "In " + m + " mo",
        relQuarter: (q, y) => "Q" + q + " " + y,
        browseGenre: "Browse by Genre",
        subAll: "All",
        badgeWish: "★ Wishlist",
        badgeTop: "Top Seller",
        badgeNew: "New",
        free: "Free to Play",
        comingSoon: "Coming Soon",
        wishAdd: "Add to wishlist",
        wishRem: "Remove from wishlist",
        ignoreGame: "Ignore",
        ignoredToast: (n) => "Ignored: " + n,
        undo: "Undo",
        addCart: "+ Cart",
        inCart: "In Cart ✓",
        adding: "…",
        searchPh: "Search games…",
        searchBtn: "Search",
        filterBtn: "Filter",
        filterTitle: "Filters",
        resetBtn: "Reset",
        secPrice: "Price",
        secDiscount: "Min Discount",
        secScore: "Min Score",
        secRev: "Min Reviews",
        secDate: "Release Date",
        secExclude: "Exclude",
        secFeatures: "Features",
        secGenre: "Genre & Tags",
        secTags: "Tags",
        secLang: "Language",
        langOther: "Other…",
        tagSearchPh: "Search tags… (Cozy, Souls-like…)",
        tagNone: "No matching tags.",
        fDates: { month: "This Month", three: "Last 3M", year: "Past Year" },
        fYearPh: "Year…",
        fGrpYear: "Specific Year",
        fGrpEra: "Era",
        fEras: { "era:2020-2024": "2020–2024", "era:2015-2019": "2015–2019", "era:2010-2014": "2010–2014", "era:pre2010": "Before 2010" },
        pScore: (n) => "Score " + n + "+",
        pRev: (s) => s + "+ reviews",
        pAny: "Any",
        pFree: "Free",
        fOnSale: "On Sale",
        fHideWish: "Wishlist",
        fHideVr: "VR Only",
        fHideEa: "Early Access",
        fHideIap: "In-App Purchases",
        fHide18: "18+",
        tip18: "Games that Steam itself marks as adult content (quiet default)",
        fHideOwn: "Owned",
        ownTip: "Hidden by default; turn off to also browse games you own",
        iapTip: "Games whose maker says on Steam that they have in-app purchases",
        fSP: "Singleplayer",
        fMP: "Multiplayer",
        fCoop: "Co-op",
        fCtrl: "Controller",
        fAch: "Achievements",
        fCloud: "Steam Cloud",
        fDeck: "Deck Verified",
        fWorkshop: "Workshop",
        fRemote: "Remote Play",
        fCards: "Trading Cards",
        fEa: "Early Access",
        prevPage: "Previous page",
        nextPage: "Next page",
        closeBtn: "Close ×",
        gamesCount: (n) => "· " + Number(n).toLocaleString("en-US") + " games",
        downTitle: "Steam didn't answer",
        downText: "The game lists didn't arrive from Steam's server. It is usually on Steam's side and doesn't last long.",
        slowTitle: "Steam is slow to answer",
        slowText: "The page opens by itself when the lists arrive. If you don't want to wait, open Steam's own page.",
        downRetry: "Try again",
        downClassic: "Open Steam's page",
        shelfFail: "These games couldn't be loaded.",
        emptyTitle: "No games match these filters. Try clearing or adjusting your selection.",
        revTip: (lbl, n, pct) => (lbl ? lbl + " · " : "") + pct + "% positive" + (n ? " · " + Number(n).toLocaleString("en-US") + " reviews" : ""),
        revCnt: (n) => (n >= 1000 ? (n >= 10000 ? Math.round(n / 1000) : (Math.round(n / 100) / 10)) + "K" : Number(n).toLocaleString("en-US")) + " reviews",
        hltbMain: "Main", hltbExt: "+Extras", hltbComp: "100%",
        mcTip: (v) => "Metacritic Critic: " + v,
        ocTip: (v, n) => "OpenCritic: " + v + (n ? " · " + n + " critic reviews" : ""),
        chartsTabCcu: "Most Played",
        chartsTabWeekly: "Weekly Top Sellers",
        chartsTabDeck: "Steam Deck",
        chartsTabRel: "Top Releases",
        chartsAllLink: "Steam Charts →",
        chartsTotalLive: (v) => v + " playing in Top 100",
        chartsDeckSub: "Past month · Top 100",
        chartsWeekOf: (d) => "Week of " + d,
        chartsColRank: "#",
        chartsColGame: "GAME",
        chartsColLive: "IN-GAME NOW",
        chartsColPlayers: "PLAYERS",
        chartsColStreak: "STREAK",
        chartsColSteam: "REVIEWS",
        chartsColCrit: "CRITICS",
        chartsColRel: "RELEASE",
        chartsColPrice: "PRICE",
        chartsPeak: (v) => "Peak " + v,
        chartsWks: (n) => (n <= 1 ? "1st week" : (n + " wks")),
        chartsNew: "NEW",
        chartsOwned: "In Library",
        chartsWish: "★ Wishlist",
        chartsDlc: "DLC",
        chartsHideF2p: "Hide Free",
        chartsShowMore: (n) => "Show More (+" + n + ")",
        chartsShowAll: (n) => "Show All " + n,
        chartsCollapse: "Collapse to Top 10",
        chartsGlobal: "Global",
        chartsRegionTitle: "REGION",
        chartsTier1: "Gold",
        chartsTier2: "Silver",
        chartsTier3: "Bronze",
        chartsTierDlc: "DLC",
        top100Badge: (r) => "#" + r + " Top 100",
        top100Tip: (r, ccu, pk) => "Steam Top 100 · #" + r + " Most Played · " + ccu + " playing (24h peak: " + pk + ")",
        ccuPillTip: (r, ccu, pk) => "Live on Steam #" + r + " · " + ccu + " playing · 24h peak: " + pk,
    };

    const GENRE_CATALOG = [
        {
            key: "action", tagId: 19, tr: "Aksiyon", en: "Action", extra: false,
            icon: '<path d="M14.5 4.5l5 5-9.5 9.5H5v-5z"/>',
            subs: [4106, 4231, 1663, 1774, 3814, 1716, 3959, 1773, 4158, 1695],
        },
        {
            key: "rpg", tagId: 122, tr: "RYO", en: "RPG", extra: false,
            icon: '<path d="M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7z"/>',
            subs: [4231, 4434, 1741, 21725, 10695, 1720, 4474, 1695, 1716, 1754],
        },
        {
            key: "strategy", tagId: 9, tr: "Strateji", en: "Strategy", extra: false,
            icon: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
            subs: [1676, 1741, 4364, 4328, 1645, 1670, 791774, 17305, 1666, 3813],
        },
        {
            key: "adventure", tagId: 21, tr: "Macera", en: "Adventure", extra: false,
            icon: '<circle cx="12" cy="12" r="8.5"/><polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5"/>',
            subs: [4106, 1695, 1698, 5900, 11014, 1628, 1664, 1662, 5613, 3799],
        },
        {
            key: "indie", tagId: 492, tr: "Bağımsız", en: "Indie", extra: false,
            icon: '<path d="M12 3.5l2 4.5 5 .7-3.6 3.5.9 5L12 14.8 7.7 17.2l.9-5L5 8.7l5-.7z"/>',
            subs: [19, 21, 122, 9, 1625, 1716, 1664, 599, 1667, 597],
        },
        {
            key: "simulation", tagId: 599, tr: "Simülasyon", en: "Simulation", extra: false,
            icon: '<circle cx="12" cy="12" r="2.7"/><path d="M10 5.6L10.3 3.1L13.7 3.1L14 5.6A6.7 6.7 0 0 1 15.1 6.1L17.1 4.5L19.5 6.9L17.9 8.9A6.7 6.7 0 0 1 18.4 10L20.9 10.3L20.9 13.7L18.4 14A6.7 6.7 0 0 1 17.9 15.1L19.5 17.1L17.1 19.5L15.1 17.9A6.7 6.7 0 0 1 14 18.4L13.7 20.9L10.3 20.9L10 18.4A6.7 6.7 0 0 1 8.9 17.9L6.9 19.5L4.5 17.1L6.1 15.1A6.7 6.7 0 0 1 5.6 14L3.1 13.7L3.1 10.3L5.6 10A6.7 6.7 0 0 1 6.1 8.9L4.5 6.9L6.9 4.5L8.9 6.1A6.7 6.7 0 0 1 10 5.6z"/>',
            subs: [10235, 4328, 12472, 87918, 3810, 1662, 1100687, 1100688, 1100689, 220585],
        },
        {
            key: "horror", tagId: 1667, tr: "Korku", en: "Horror", extra: true,
            icon: '<path d="M12 3a7 7 0 0 0-7 7v9l2.5-2 2.2 2 2.3-2 2.3 2 2.2-2 2.5 2v-9a7 7 0 0 0-7-7z"/><circle cx="9.5" cy="10.5" r="1"/><circle cx="14.5" cy="10.5" r="1"/>',
            subs: [1662, 1721, 3978, 10808, 1659, 4342, 21, 19],
        },
        {
            key: "racing", tagId: 699, tr: "Yarış", en: "Racing", extra: true,
            icon: '<path d="M5.4 16.4h-.6a1.4 1.4 0 0 1-1.4-1.4v-1.9a1.8 1.8 0 0 1 1.4-1.8l2.3-.5 2-3a2.2 2.2 0 0 1 1.8-1h3.4a2.2 2.2 0 0 1 1.7.8l2.5 3.1.8.3a1.9 1.9 0 0 1 1.3 1.8V15a1.4 1.4 0 0 1-1.4 1.4h-.4M9.7 16.4h4.9"/><circle cx="7.5" cy="16.5" r="2.1"/><circle cx="16.7" cy="16.5" r="2.1"/>',
            subs: [1773, 599, 1100687, 701, 4102, 19],
        },
        {
            key: "sports", tagId: 701, tr: "Spor", en: "Sports", extra: true,
            icon: '<circle cx="12" cy="12" r="8.5"/><path d="M5.5 7.5c4 2 9 2 13 0M5.5 16.5c4-2 9-2 13 0M12 3.5v17"/>',
            subs: [12472, 1773, 599, 699, 1254546, 1746],
        },
        {
            key: "platformer", tagId: 1625, tr: "Platform", en: "Platformer", extra: true,
            icon: '<path d="M4 18h6v-4h5v-4h5"/><path d="M6 12l2-3 2 3"/>',
            subs: [5379, 5395, 1628, 3877, 1664, 19],
        },
        {
            key: "puzzle", tagId: 1664, tr: "Bulmaca", en: "Puzzle", extra: true,
            icon: '<path d="M10 4h4v3a2 2 0 1 0 3 2v5h-4v3a2 2 0 1 1-4 0v-3H5V9a2 2 0 1 0 3-2V4z"/>',
            subs: [1698, 5613, 1625, 1666, 9, 597],
        },
        {
            key: "visualnovel", tagId: 3799, tr: "Görsel Roman", en: "Visual Novel", extra: true,
            icon: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5zM20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5a2.5 2.5 0 0 1 2.5 2V5.5z"/>',
            subs: [11014, 9551, 5613, 21, 122, 597],
        },
    ];
    const GENRE_BY_KEY = new Map(GENRE_CATALOG.map((g) => [g.key, g]));
    const GENRE_BY_ID = new Map(GENRE_CATALOG.map((g) => [g.tagId, g]));

    const FEATURE_DEFS = [
        { key: "sp",       catId: 2,  tagId: 4182, label: T.fSP },
        { key: "mp",       catId: 1,  tagId: 3859, label: T.fMP },
        { key: "coop",     catId: 9,  tagId: 1685, label: T.fCoop },
        { key: "ctrl",     catId: 28, tagId: 7481, label: T.fCtrl },
        { key: "ach",      catId: 22, tagId: 0,    label: T.fAch },
        { key: "cloud",    catId: 23, tagId: 0,    label: T.fCloud },
        { key: "deck",     catId: 0,  tagId: 0, deck: true, label: T.fDeck },
        { key: "workshop", catId: 30, tagId: 0,    label: T.fWorkshop },
        { key: "remote",   catId: 44, tagId: 7368, label: T.fRemote },
        { key: "cards",    catId: 29, tagId: 0,    label: T.fCards },
        { key: "ea",       catId: 0,  tagId: 493,  label: T.fEa },
    ];
    const FEATURE_BY_KEY = new Map(FEATURE_DEFS.map((f) => [f.key, f]));
    const FEATURE_BY_ID = new Map(FEATURE_DEFS.filter((f) => f.tagId > 0).map((f) => [f.tagId, f.label]));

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
        state.mainF.hideIap = state.catF.hideIap = on;
        try { localStorage.setItem(LS_HIDE_IAP, on ? "1" : "0"); } catch (e) {}
    }
    function getSavedHide18() {
        try { const v = localStorage.getItem(LS_HIDE_18); return v == null ? true : v === "1"; } catch (e) { return true; }
    }
    function setSavedHide18(on) {
        state.mainF.hide18 = state.catF.hide18 = on;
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
    const shortRevStep = (v) => (!v ? T.pAny : v >= 1000 ? (v / 1000) + (TR ? " B" : "K") : String(v));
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

    const PRICE_MAX = 999999999;
    let priceStops = [0, 500, 1000, 2000, 3000, 5000, PRICE_MAX];
    const priceStopLabels = new Map([[500, "$5"], [1000, "$10"], [2000, "$20"], [3000, "$30"], [5000, "$50"]]);
    let priceStopsLoaded = false;
    const DISC_STOPS = [0, 25, 50, 75, 85, 90];
    const DISC_MAX = 90;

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

    function snapMaxPriceToStops(f) {
        if (!f || f.maxPrice <= 0 || f.maxPrice >= PRICE_MAX) return;
        let best = PRICE_MAX, bestDiff = Infinity;
        for (let i = 1; i < priceStops.length - 1; i++) {
            const df = Math.abs(priceStops[i] - f.maxPrice);
            if (df < bestDiff) { bestDiff = df; best = priceStops[i]; }
        }
        f.maxPrice = best;
    }

    function applyRegionalPriceStops(raw, saveCache) {
        const norm = normalizeRawPriceStops(raw);
        if (!norm.length) return false;
        const chosen = pickStopSubset(norm, 5);
        if (!chosen.length) return false;
        priceStopLabels.clear();
        const next = [0];
        chosen.forEach((s) => {
            next.push(s.cents);
            priceStopLabels.set(s.cents, s.label);
        });
        next.push(PRICE_MAX);
        priceStops = next;
        priceStopsLoaded = true;
        const uStop = chosen[1] || chosen[0];
        if (uStop) {
            data.underCapCents = uStop.cents;
            data.underCapLabel = uStop.label;
        }
        snapMaxPriceToStops(state.mainF);
        snapMaxPriceToStops(state.catF);
        if (saveCache && data.country) {
            try {
                sessionStorage.setItem(PSTOPS_SS_PREFIX + data.country.toUpperCase(), JSON.stringify({ at: Date.now(), stops: norm }));
            } catch (e) {}
        }
        if (rootEl) {
            const uBtn = rootEl.querySelector('[data-ptab="under10"]');
            if (uBtn) uBtn.textContent = T.tabUnder10(data.underCapLabel);
            if (state.openPop === "main") renderFilterPopover("main");
            if (state.openPop === "cat") renderFilterPopover("cat");
            renderActiveChips("main");
            if (state.catKey) renderActiveChips("cat");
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

    function priceIdxOf(v) {
        const idx = priceStops.indexOf(Number(v));
        return idx >= 0 ? idx : priceStops.length - 1;
    }
    function discIdxOf(v) {
        const idx = DISC_STOPS.indexOf(Number(v));
        return idx >= 0 ? idx : 0;
    }
    function fmtPriceTick(cents) {
        if (cents <= 0) return T.pFree;
        if (cents >= PRICE_MAX) return T.pAny;
        return priceStopLabels.get(cents) || ("$" + Math.round(cents / 100));
    }
    function fmtPriceSlider(v) {
        if (v >= PRICE_MAX) return T.pAny;
        if (v <= 0) return T.pFree;
        return "≤ " + fmtPriceTick(v);
    }
    function fmtDiscSlider(v) {
        if (v <= 0) return T.pAny;
        return TR ? ("%" + v + "+") : ("≥ " + v + "%");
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

    const GENRE_IDS = new Set([
        9, 19, 21, 122, 597, 599, 699, 701, 492, 1625, 1628, 1645, 1662, 1663, 1664, 1666, 1667,
        1670, 1676, 1687, 1698, 1716, 1720, 1741, 1752, 1754, 1773, 1774, 3799, 3810, 3813, 3814,
        3959, 4106, 4158, 4231, 4328, 4364, 4434, 4474, 4736, 5379, 5395, 5900, 6506, 7178, 9551,
        10235, 10695, 11014, 21725, 1100687, 1100688, 1100689, 17305, 220585, 791774, 87918, 12472,
        1695, 5613, 1721, 3978, 3877, 4102, 1254546, 1746,
    ]);
    const NON_GENRE_IDS = new Set([4182, 3859, 1685, 3843, 3841, 7368, 7481, 1742, 4166, 1756, 4085, 6426, 4191, 3871, 4305, 4726, 12095, 6650, 5611, 9130, 1684, 3942, 4172, 1654, 4345, 4667]);

    const SVG_SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
    const SVG_FILTER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/></svg>';
    const SVG_PREV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';
    const SVG_NEXT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>';

    const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const getCookie = (name) => {
        const m = new RegExp("(?:^|;\\s*)" + name + "=([^;]+)").exec(document.cookie || "");
        return m ? decodeURIComponent(m[1]) : "";
    };
    const genreLabel = (g) => (TR ? g.tr : g.en);
    const tagLabel = (tid) => {
        const g = GENRE_BY_ID.get(tid);
        if (g) return genreLabel(g);
        if (FEATURE_BY_ID.has(tid)) return FEATURE_BY_ID.get(tid);
        const cat = window.sdGameData && window.sdGameData.tagsSync && window.sdGameData.tagsSync();
        return data.tagNames.get(tid) || (cat && cat.label(tid)) || "";
    };

    const data = {
        country: "US",
        language: TR ? "turkish" : "english",
        owned: new Set(),
        ignored: new Set(),
        wishlist: new Set(),
        inCartApps: new Set(),
        inCartPkgs: new Set(),
        inCartBundles: new Set(),
        items: new Map(),
        tagNames: new Map(),
        isSeasonalSale: false,
        saleTitle: "",
        saleBgUrl: "",
        promoLabel: "",
        promoHref: "",
        spotPools: { featured: [], wishlist: [], topsellers: [] },
        spotLoading: { featured: false, wishlist: false, topsellers: false },
        forYouIds: [],
        deepFocusId: 0,
        deepIds: [],
        under10RawIds: [],
        under10Ids: [],
        underCapCents: 1000,
        underCapLabel: "$10",
        under10Loading: false,
        under10Ready: false,
        upcomingWishIds: [],
        upcomingWishLoading: false,
        upcomingWishReady: false,
        tabs: {
            foryou: { ids: [], start: 0, total: 0, loading: false, shown: 24 },
            trending: { ids: [], start: 0, total: 0, loading: false, shown: 24, fetched: false },
            topsellers: { ids: [], start: 0, total: 0, loading: false, shown: 24, fetched: false },
            upcoming: { ids: [], start: 0, total: 0, loading: false, shown: 24, fetched: false },
            deals: { ids: [], start: 0, total: 0, loading: false, shown: 24, fetched: false },
        },
        mainQuery: { key: "", ids: [], start: 0, total: 0, loading: false, shown: 24, reqSeq: 0 },
        catQuery: { key: "", ids: [], start: 0, total: 0, loading: false, shown: 24, reqSeq: 0 },
        wishHydrated: false,
        wishPromise: null,
        forYouWarmed: false,
        hydrating: new Set(),
        triedHydrate: new Set(),
        hydrateBad: new Set(),
        top100Map: new Map(),
        ccuCache: new Map(),
        ccuPending: new Set(),
        charts: {
            ccu: { rows: [], rollup: 0, loading: false, loaded: false },
            weekly: { byCountry: new Map(), countries: [], countriesLoaded: false, loading: false },
            deck: { rows: [], loading: false, loaded: false },
            releases: { months: [], byTs: new Map(), monthIdx: 0, loading: false, initDone: false },
            failed: {},
        },
    };

    function makeFilters(keepPrefs) {
        return {
            maxPrice: PRICE_MAX,
            minDiscount: 0,
            minScore: 0,
            minReviews: 0,
            releaseDate: "",
            onSale: false,
            hideWishlist: false,
            hideVr: keepPrefs ? getSavedHideVr() : false,
            hideEa: false,
            hideIap: keepPrefs ? getSavedHideIap() : false,
            hide18: keepPrefs ? getSavedHide18() : true,
            hideOwned: true,
            features: [],
            genreTag: 0,
            subTags: [],
            extraTags: [],
            tagQuery: "",
            lang: -1,
            search: "",
        };
    }

    const state = {
        spotMode: "featured",
        spotIdx: 0,
        tab: "foryou",
        pTab: "because",
        pTabChosen: false,
        chartTab: "ccu",
        chartShown: 10,
        weeklyHideF2p: false,
        relTier: "1",
        relSort: "players",
        relSortDir: "desc",
        chartCountry: (function () { try { const s = localStorage.getItem(LS_CH_CC); return s != null ? s : ""; } catch (e) { return ""; } })(),
        chartCcOpen: false,
        openPop: "",
        openSub: "",
        mainF: makeFilters(true),
        catKey: "",
        catTab: "topsellers",
        catF: makeFilters(true),
        mainSlide: "",
        catSlide: "",
        classic: (function () { try { return localStorage.getItem(LS_CLASSIC) === "1"; } catch (e) { return false; } })(),
    };

    const isUpcomingScope = (scope) => (scope === "cat" ? state.catTab === "upcoming" : state.tab === "upcoming");

    function countPopoverFilters(f, scope) {
        const up = scope ? isUpcomingScope(scope) : false;
        let n = 0;
        if (f.maxPrice < PRICE_MAX) n++;
        if (f.minDiscount > 0) n++;
        if (!up && f.minScore > 0) n++;
        if (!up && f.minReviews > 0) n++;
        if (!up && f.releaseDate) n++;
        if (f.onSale) n++;
        if (f.hideWishlist) n++;
        if (f.hideVr) n++;
        if (f.hideEa) n++;
        if (f.hideIap) n++;
        n += f.features.length + f.extraTags.length;
        if (f.genreTag) n++;
        if (f.lang >= 0) n++;
        return n;
    }

    function hasMainActiveFilters() {
        const f = state.mainF;
        const up = state.tab === "upcoming";
        if (f.search.trim()) return true;
        if (!f.hideOwned) return true;
        if (!up && (f.minScore > 0 || f.minReviews > 0 || !!f.releaseDate)) return true;
        if (f.maxPrice < PRICE_MAX || f.minDiscount > 0 || f.onSale || f.hideWishlist || f.hideEa || f.features.length > 0 || f.extraTags.length > 0 || f.genreTag > 0 || f.lang >= 0) return true;
        return false;
    }

    function assetUrl(assets, mode) {
        if (!assets || !assets.asset_url_format) return "";
        const file = mode === "portrait"
            ? (assets.library_capsule_2x || assets.library_capsule)
            : (mode
                ? (assets.library_hero_2x || assets.library_hero || assets.raw_page_background || assets.main_capsule_2x || assets.main_capsule || assets.header_2x || assets.header)
                : (assets.main_capsule || assets.header || assets.main_capsule_2x || assets.header_2x || assets.small_capsule));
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
        const rev = raw.reviews ? (raw.reviews.summary_filtered || raw.reviews.summary_unfiltered || null) : null;
        const tagIds = Array.isArray(raw.tagids) ? raw.tagids : (Array.isArray(raw.tags) ? raw.tags.map((t) => t.tagid) : []);
        const prev = data.items.get(id);
        const tUrl = trailerUrl(raw.trailers);
        const hasTr = raw.trailers != null;
        const ssUrls = screenshotUrls(raw.screenshots);
        const hasSs = raw.screenshots != null;
        const rel = raw.release || {};
        const cats = raw.categories || null;
        const catIds = [];
        if (cats) {
            ["supported_player_categoryids", "feature_categoryids", "controller_categoryids"].forEach((k) => {
                if (Array.isArray(cats[k])) cats[k].forEach((c) => { const n = Number(c); if (n && catIds.indexOf(n) < 0) catIds.push(n); });
            });
        }
        const plats = raw.platforms || null;
        const isVrOnly = plats && plats.vr_support
            ? Boolean(plats.vr_support.vrhmd_only)
            : (catIds.indexOf(54) >= 0 || Boolean(prev && prev.isVrOnly));
        const deckVerified = plats && plats.steam_deck_compat_category != null
            ? Number(plats.steam_deck_compat_category) === 3
            : Boolean(prev && prev.deckVerified);
        const hasEaField = raw.is_early_access !== undefined || Boolean(raw.release);
        const isEarlyAccess = hasEaField
            ? Boolean(raw.is_early_access || rel.is_early_access)
            : Boolean(prev && prev.isEarlyAccess);
        let langIds = prev && prev.langIds ? prev.langIds : null;
        if (Array.isArray(raw.supported_languages) && raw.supported_languages.length) {
            langIds = [];
            for (let i = 0; i < raw.supported_languages.length; i++) {
                const l = raw.supported_languages[i];
                if (l && l.elanguage != null && (l.supported || l.subtitles || l.full_audio)) {
                    langIds.push(Number(l.elanguage));
                }
            }
        }
        const item = {
            id: id,
            name: raw.name,
            desc: (raw.basic_info && raw.basic_info.short_description) || (prev && prev.desc) || "",
            url: raw.store_url_path ? ("https://store.steampowered.com/" + raw.store_url_path.replace(/^\/+/, "")) : ("https://store.steampowered.com/app/" + id + "/"),
            img: assetUrl(raw.assets, false) || (prev && prev.img) || ("https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/" + id + "/header.jpg"),
            hero: assetUrl(raw.assets, true) || (prev && prev.hero) || ("https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/" + id + "/library_hero.jpg"),
            portrait: assetUrl(raw.assets, "portrait") || (prev && prev.portrait) || ("https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/" + id + "/library_600x900.jpg"),
            pct: pct,
            isFree: !!raw.is_free,
            isDlc: raw.type != null ? Number(raw.type) === 4 : !!(prev && prev.isDlc),
            isComingSoon: !!rel.is_coming_soon,
            comingSoonDisplay: rel.coming_soon_display || (prev && prev.comingSoonDisplay) || "",
            isEarlyAccess: isEarlyAccess,
            isVrOnly: isVrOnly,
            hasIap: cats ? catIds.includes(35) : Boolean(prev && prev.hasIap),
            deckVerified: deckVerified,
            catIds: catIds.length ? catIds : ((prev && prev.catIds) || []),
            langIds: langIds,
            releaseText: rel.custom_release_date_message || (prev && prev.releaseText) || "",
            releaseTs: Number(rel.steam_release_date || rel.original_release_date || (prev && prev.releaseTs) || 0),
            finalCents: finalCents,
            origCents: origCents,
            packageid: Number(opt.packageid || (prev && prev.packageid) || 0),
            bundleid: Number(opt.bundleid || (prev && prev.bundleid) || 0),
            finalStr: opt.formatted_final_price || (prev && prev.finalStr) || (raw.is_free ? T.free : (rel.is_coming_soon ? (rel.custom_release_date_message || T.comingSoon) : "")),
            origStr: opt.formatted_original_price || (prev && prev.origStr) || "",
            tagIds: tagIds.length >= ((prev && prev.tagIds && prev.tagIds.length) || 0) ? tagIds : prev.tagIds,
            revPct: rev && rev.review_count >= 5 ? Number(rev.percent_positive || 0) : ((prev && prev.revPct) || 0),
            revCount: rev ? Number(rev.review_count || 0) : ((prev && prev.revCount) || 0),
            revLabel: (rev && rev.review_score_label) || (prev && prev.revLabel) || "",
            marks: raw.content_descriptorids || (prev && prev.marks) || [],
            trailer: tUrl || (prev && prev.trailer) || "",
            trailerChecked: hasTr || !!(prev && prev.trailerChecked),
            screenshots: ssUrls.length ? ssUrls : ((prev && prev.screenshots) || []),
            ssChecked: hasSs || !!(prev && prev.ssChecked),
        };
        data.items.set(id, item);
        return item;
    }

    function extractIds(list) {
        if (!Array.isArray(list)) return [];
        const out = [];
        for (let i = 0; i < list.length; i++) {
            const x = list[i];
            const id = Number(x && (typeof x === "object" ? (x.appid || x.id) : x));
            if (id && out.indexOf(id) < 0) out.push(id);
        }
        return out;
    }

    function filterFresh(ids, excludeSet) {
        const out = [], seen = new Set();
        for (let i = 0; i < ids.length; i++) {
            const id = Number(ids[i]);
            if (!id || seen.has(id)) continue;
            if (data.owned.has(id) || data.ignored.has(id)) continue;
            if (excludeSet && excludeSet.has(id)) continue;
            seen.add(id);
            out.push(id);
        }
        return out;
    }

    function syncDynamicStore() {
        const gds = window.GDynamicStore || {};
        const prevOwned = data.owned.size;
        const prevWish = data.wishlist.size;
        const prevIgn = data.ignored.size;
        if (gds.s_rgOwnedApps) Object.keys(gds.s_rgOwnedApps).forEach((k) => data.owned.add(Number(k)));
        if (gds.s_rgWishlist) Object.keys(gds.s_rgWishlist).forEach((k) => data.wishlist.add(Number(k)));
        if (gds.s_rgIgnoredApps) Object.keys(gds.s_rgIgnoredApps).forEach((k) => data.ignored.add(Number(k)));
        if (gds.s_rgCartApps) Object.keys(gds.s_rgCartApps).forEach((k) => data.inCartApps.add(Number(k)));
        return data.owned.size !== prevOwned || data.wishlist.size !== prevWish || data.ignored.size !== prevIgn;
    }

    function pruneOwnedAndIgnored() {
        const keep = (arr) => arr.filter((id) => !data.owned.has(id) && !data.ignored.has(id));
        data.spotPools.featured = keep(data.spotPools.featured);
        data.spotPools.wishlist = keep(data.spotPools.wishlist);
        data.spotPools.topsellers = keep(data.spotPools.topsellers);
        data.forYouIds = keep(data.forYouIds);
        data.deepIds = keep(data.deepIds);
        data.under10RawIds = keep(data.under10RawIds);
        data.under10Ids = keep(data.under10Ids);
        data.upcomingWishIds = keep(data.upcomingWishIds);
        Object.keys(data.tabs).forEach((k) => { data.tabs[k].ids = keep(data.tabs[k].ids); });
        data.mainQuery.ids = keep(data.mainQuery.ids);
        data.catQuery.ids = keep(data.catQuery.ids);
    }

    function guessSeasonalTitle() {
        const now = new Date();
        const m = now.getMonth() + 1;
        const y = now.getFullYear();
        if (m === 12 || m === 1) return T.saleWinter(m === 1 ? y - 1 : y);
        if (m >= 3 && m <= 4) return T.saleSpring(y);
        if (m >= 6 && m <= 7) return T.saleSummer(y);
        if (m >= 9 && m <= 11) return T.saleAutumn(y);
        return T.saleBanner;
    }

    function extractBgUrl(el) {
        if (!el) return "";
        try {
            const bg = getComputedStyle(el).backgroundImage || el.style.backgroundImage || "";
            const m = /url\(\s*["']?([^"')]+)["']?\s*\)/i.exec(bg);
            return m ? m[1] : "";
        } catch (e) { return ""; }
    }

    function readSteamContext() {
        try {
            const cfg = document.getElementById("application_config");
            const dc = cfg ? JSON.parse(cfg.getAttribute("data-config") || "{}") : {};
            if (dc.COUNTRY) data.country = dc.COUNTRY;
            if (dc.LANGUAGE) data.language = dc.LANGUAGE;
        } catch (e) {}
        trySessionPriceStops();

        syncDynamicStore();

        const ghp = window.GHomepage || {};
        const dl = ghp.oDisplayLists || {};

        const ph = document.querySelector(".page_background_holder");
        const phBg = extractBgUrl(ph);
        const saleLink = document.querySelector('a[href*="seasonalsale"], a[href*="/sale/special_deals"]');
        data.isSeasonalSale = !!(saleLink || /seasonalsale|winter|summer|autumn|spring/i.test(phBg) || (Array.isArray(dl.sale_tier1) && dl.sale_tier1.length > 0));
        if (phBg && !data.saleBgUrl) data.saleBgUrl = phBg;
        data.saleTitle = guessSeasonalTitle();
        try {
            const h1 = document.querySelector(".home_page_takeover_link img, .sale_page_background img");
            const alt = h1 && h1.alt ? h1.alt.trim() : "";
            if (alt && /sale|indirim/i.test(alt)) data.saleTitle = alt;
        } catch (e) {}

        try {
            const sa = document.querySelector(".home_seasonal_banner, .steamawards_banner");
            const saA = sa ? (sa.closest("a") || sa.querySelector("a")) : document.querySelector('a[href*="/steamawards"]');
            if (saA && saA.href) {
                data.promoHref = saA.href;
                data.promoLabel = /steamawards/i.test(saA.href) ? T.steamAwards : (saA.textContent || "").trim().slice(0, 32);
            }
        } catch (e) {}

        const capsuleHeroIds = [];
        document.querySelectorAll(".hero_capsule_img").forEach((img) => {
            const host = img.closest("[data-ds-appid]");
            const id = Number(host && host.getAttribute("data-ds-appid"));
            if (id && capsuleHeroIds.indexOf(id) < 0) capsuleHeroIds.push(id);
        });

        const featuredPool = filterFresh(
            capsuleHeroIds.concat(extractIds(dl.heros), extractIds(dl.main_cluster), extractIds(dl.top_sellers))
        );
        if (featuredPool.length) {
            data.spotPools.featured = featuredPool.slice(0, 12);
        }

        const topPool = filterFresh(extractIds(dl.top_sellers));
        if (topPool.length) {
            data.spotPools.topsellers = topPool.slice(0, 12);
            data.tabs.topsellers.ids = topPool.slice();
        }

        const spotUsed = new Set(data.spotPools.featured.slice(0, 4));
        const forYouPool = filterFresh(
            extractIds(ghp.rgRecommendedBySteamLabsApps)
                .concat(extractIds(dl.special_deals), extractIds(dl.sale_tier1), extractIds(dl.heros), capsuleHeroIds),
            spotUsed
        );
        if (forYouPool.length) {
            data.forYouIds = forYouPool;
            data.tabs.foryou.ids = forYouPool.slice();
        }

        data.deepFocusId = Number(ghp.recommendedByDeepDiveFocusedApp || 0);
        const deepPool = filterFresh(extractIds(ghp.rgRecommendedByDeepDiveApps), spotUsed);
        if (deepPool.length) data.deepIds = deepPool;

        const dealsPool = filterFresh(extractIds(dl.special_deals).concat(extractIds(dl.sale_tier1)));
        if (dealsPool.length && !data.tabs.deals.fetched) data.tabs.deals.ids = dealsPool;
        const u10Pool = filterFresh(extractIds(dl.under10), spotUsed);
        if (u10Pool.length) data.under10RawIds = u10Pool;
    }

    async function fetchTagNames() {
        try {
            const inp = JSON.stringify({ language: data.language });
            const r = await fetchT("https://api.steampowered.com/IStoreService/GetMostPopularTags/v1?input_json=" + encodeURIComponent(inp));
            if (!r.ok) return;
            const j = await r.json();
            const tags = (j && j.response && j.response.tags) || [];
            tags.forEach((t) => { if (t && t.tagid && t.name) data.tagNames.set(Number(t.tagid), String(t.name)); });
        } catch (e) {}
    }

    async function hydrateIds(ids, wantBasic) {
        const todo = [];
        for (let i = 0; i < ids.length; i++) {
            const id = Number(ids[i]);
            if (!id || data.hydrating.has(id)) continue;
            const cur = data.items.get(id);
            if (cur && (!wantBasic || cur.desc)) continue;
            if (!wantBasic && data.triedHydrate.has(id)) continue;
            todo.push(id);
            if (todo.length >= 60) break;
        }
        if (!todo.length) return 0;
        todo.forEach((id) => { data.hydrating.add(id); if (!wantBasic) data.triedHydrate.add(id); });
        try {
            const inp = JSON.stringify({
                ids: todo.map((id) => ({ appid: id })),
                context: { language: data.language, country_code: data.country },
                data_request: {
                    include_assets: true,
                    include_basic_info: !!wantBasic,
                    include_reviews: true,
                    include_release: true,
                    include_platforms: true,
                    include_supported_languages: true,
                    include_trailers: true,
                    include_tag_count: 20,
                },
            });
            const r = await fetchT("https://api.steampowered.com/IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(inp));
            if (!r.ok) throw new Error("http " + r.status);
            const j = await r.json();
            todo.forEach((id) => data.hydrateBad.delete(id));
            const list = (j && j.response && j.response.store_items) || [];
            let added = 0;
            list.forEach((raw) => { if (normalizeApiItem(raw)) added++; });
            return added;
        } catch (e) {
            todo.forEach((id) => { data.hydrateBad.add(id); data.triedHydrate.delete(id); });
            return 0;
        } finally {
            todo.forEach((id) => data.hydrating.delete(id));
        }
    }

    function idsState(ids) {
        let bad = false;
        for (let i = 0; i < ids.length; i++) {
            const id = Number(ids[i]);
            if (data.hydrating.has(id)) return "wait";
            if (data.hydrateBad.has(id)) bad = true;
        }
        return bad ? "fail" : "";
    }

    async function hydrateWishlistPool() {
        syncDynamicStore();
        if (data.wishHydrated && data.wishlist.size > 0) return;
        if (data.wishPromise) return data.wishPromise;
        const wIds = Array.from(data.wishlist).filter((id) => !data.owned.has(id) && !data.ignored.has(id));
        if (!wIds.length) return;
        data.wishPromise = (async () => {
            const chunks = [];
            for (let i = 0; i < wIds.length && chunks.length < 4; i += 60) {
                chunks.push(wIds.slice(i, i + 60));
            }
            await Promise.all(chunks.map((c) => hydrateIds(c, false)));
            data.wishHydrated = true;
            data.wishPromise = null;
        })();
        return data.wishPromise;
    }

    async function hydrateFullWishlistUpcoming() {
        syncDynamicStore();
        const wIds = Array.from(data.wishlist).filter((id) => !data.owned.has(id) && !data.ignored.has(id));
        if (!wIds.length) return [];

        try {
            const raw = JSON.parse(sessionStorage.getItem(UPWISH_SS_KEY) || "null");
            if (raw && raw.n === wIds.length && raw.cc === data.country && (Date.now() - (raw.at || 0)) < UPWISH_TTL && Array.isArray(raw.items)) {
                const ids = [];
                raw.items.forEach((c) => {
                    if (!c || !c.id) return;
                    const prev = data.items.get(c.id);
                    if (!prev) {
                        data.items.set(c.id, Object.assign({
                            desc: "", hero: c.img, isFree: false, isDlc: false, isComingSoon: true,
                            isEarlyAccess: false, isVrOnly: false, deckVerified: false, catIds: [], langIds: null,
                            origCents: c.finalCents || 0, packageid: 0, bundleid: 0, origStr: "",
                            revPct: 0, revCount: 0, revLabel: "", trailer: "", trailerChecked: false, screenshots: [], ssChecked: false,
                        }, c));
                    } else if (c.portrait && !prev.portrait) {
                        prev.portrait = c.portrait;
                    }
                    ids.push(c.id);
                });
                return ids;
            }
        } catch (e) {}

        const chunks = [];
        for (let i = 0; i < wIds.length; i += 200) chunks.push(wIds.slice(i, i + 200));
        let idx = 0, missed = 0;
        const worker = async () => {
            while (idx < chunks.length) {
                const batch = chunks[idx++];
                try {
                    const inp = JSON.stringify({
                        ids: batch.map((id) => ({ appid: id })),
                        context: { language: data.language, country_code: data.country },
                        data_request: { include_assets: true, include_release: true, include_platforms: true, include_tag_count: 6 },
                    });
                    const r = await fetchT("https://api.steampowered.com/IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(inp));
                    if (!r.ok) { missed++; continue; }
                    const j = await r.json();
                    ((j && j.response && j.response.store_items) || []).forEach((raw) => normalizeApiItem(raw));
                } catch (e) { missed++; }
            }
        };
        await Promise.all([worker(), worker(), worker(), worker()]);
        data.upcomingWishFailed = missed > 0;

        const now = new Date();
        const todayStart = Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 1000);
        const dated = [];
        const fallbackTba = [];
        wIds.forEach((id) => {
            const it = data.items.get(id);
            if (!it || !it.isComingSoon) return;
            const d = it.comingSoonDisplay || "";
            if (it.releaseTs >= todayStart && d !== "text_tba" && d !== "text_comingsoon" && d !== "date_year" && d !== "date_month" && d !== "date_quarter") {
                dated.push({ tier: 0, ts: it.releaseTs, it: it });
            } else if (d === "date_month" && it.releaseTs >= todayStart - 31 * 86400) {
                dated.push({ tier: 1, ts: it.releaseTs, it: it });
            } else if (d === "date_quarter" && it.releaseTs >= todayStart - 92 * 86400) {
                dated.push({ tier: 2, ts: it.releaseTs, it: it });
            } else {
                fallbackTba.push(it);
            }
        });
        dated.sort((a, b) => (a.tier - b.tier) || (a.ts - b.ts) || a.it.name.localeCompare(b.it.name));
        let ordered = dated.map((x) => x.it);
        if (ordered.length < 12) {
            fallbackTba.sort((a, b) => a.name.localeCompare(b.name));
            ordered = ordered.concat(fallbackTba);
        }
        const top = ordered.slice(0, 36);
        if (missed) return top.map((it) => it.id);
        try {
            const slim = top.map((it) => ({
                id: it.id, name: it.name, url: it.url, img: it.img, portrait: it.portrait,
                pct: it.pct, finalCents: it.finalCents, finalStr: it.finalStr, isFree: it.isFree,
                isComingSoon: it.isComingSoon, comingSoonDisplay: it.comingSoonDisplay,
                isEarlyAccess: it.isEarlyAccess, isVrOnly: it.isVrOnly, hasIap: it.hasIap,
                releaseTs: it.releaseTs, releaseText: it.releaseText, tagIds: it.tagIds,
            }));
            sessionStorage.setItem(UPWISH_SS_KEY, JSON.stringify({ at: Date.now(), n: wIds.length, cc: data.country, items: slim }));
        } catch (e) {}
        return top.map((it) => it.id);
    }

    function sortIdsByDiscount(ids) {
        const order = new Map();
        ids.forEach((id, idx) => order.set(id, idx));
        ids.sort((a, b) => {
            const ia = data.items.get(a), ib = data.items.get(b);
            const pa = ia ? ia.pct : 0, pb = ib ? ib.pct : 0;
            if (pb !== pa) return pb - pa;
            const ra = sortScore(ia), rb = sortScore(ib);
            if (rb !== ra) return rb - ra;
            return (order.get(a) || 0) - (order.get(b) || 0);
        });
    }

    function buildSteamQueryParams(tabKey, f, baseTagId) {
        let apiSort = 10;
        const filters = { type_filters: { include_games: true } };
        if (tabKey === "trending") {
            apiSort = 11;
            filters.released_only = true;
        } else if (tabKey === "toprated") {
            apiSort = 20;
            filters.released_only = true;
        } else if (tabKey === "upcoming") {
            apiSort = 10;
            filters.coming_soon_only = true;
        } else {
            apiSort = 10;
            filters.released_only = true;
        }

        const pf = {};
        const wantSale = f.onSale || tabKey === "deals" || f.minDiscount > 0;
        if (f.maxPrice <= 0) {
            pf.only_free_items = true;
        } else {
            if (wantSale) {
                pf.only_discounts = true;
                pf.exclude_free_items = true;
            } else if (tabKey === "topsellers" && !baseTagId && f.maxPrice >= PRICE_MAX) {
                pf.exclude_free_items = true;
            }
            if (f.maxPrice < PRICE_MAX) {
                pf.exclude_free_items = true;
                pf.max_price_in_cents = f.maxPrice;
            }
        }
        if (Object.keys(pf).length) filters.price_filters = pf;
        if (f.hide18) filters.content_descriptors_excluded = ADULT.slice();
        if (tabKey !== "upcoming" && f.releaseDate) {
            const [from, to] = dateSpan(f.releaseDate);
            if (isFinite(to)) filters.release_date_filter = { release_date_type: 1, start_date: from, end_date: to - 1 };
        }

        const tags = [];
        const cats = [];
        if (baseTagId) tags.push({ tagids: [baseTagId] });
        if (f.genreTag && f.genreTag !== baseTagId) tags.push({ tagids: [f.genreTag] });
        f.subTags.forEach((tid) => tags.push({ tagids: [tid] }));
        f.extraTags.forEach((tid) => tags.push({ tagids: [tid] }));
        f.features.forEach((fk) => {
            const def = FEATURE_BY_KEY.get(fk);
            if (!def) return;
            if (def.deck) filters.compatibility_filter = { device: 1, categories: [3] };
            else if (def.catId) cats.push({ categoryids: [def.catId] });
            else if (def.tagId) tags.push({ tagids: [def.tagId] });
        });
        if (tags.length) filters.tagids_must_match = tags;
        if (cats.length) filters.categoryids_must_match = cats;

        return { sort: apiSort, filters: filters };
    }

    function querySignature(scope, tabKey, f, baseTagId) {
        return [
            scope,
            tabKey,
            baseTagId || 0,
            f.maxPrice,
            f.minDiscount,
            tabKey === "upcoming" ? 0 : f.minScore,
            tabKey === "upcoming" ? 0 : f.minReviews,
            tabKey === "upcoming" ? "" : f.releaseDate,
            f.onSale ? 1 : 0,
            f.hideWishlist ? 1 : 0,
            f.hideVr ? 1 : 0,
            f.hideEa ? 1 : 0,
            f.hideIap ? 1 : 0,
            f.hide18 ? 1 : 0,
            f.hideOwned ? 1 : 0,
            f.lang,
            f.genreTag || 0,
            f.subTags.slice().sort((a, b) => a - b).join(","),
            f.extraTags.slice().sort((a, b) => a - b).join(","),
            f.features.slice().sort().join(","),
            (f.search || "").trim().toLowerCase(),
        ].join("|");
    }

    async function runCatalogQuery(slot, scope, tabKey, f, baseTagId, more, onRender) {
        syncDynamicStore();
        const sig = querySignature(scope, tabKey, f, baseTagId);
        const pageSize = 24;
        if (slot.key !== sig) {
            slot.key = sig;
            slot.ids = [];
            slot.start = 0;
            slot.total = 0;
            slot.shown = pageSize;
        } else if (!more && slot.ids.length >= 8 && !slot.loading) {
            onRender();
            return;
        }
        const reqSeq = ++slot.reqSeq;
        let missed = false;
        slot.loading = true;
        slot.failed = false;
        onRender();

        try {
            const qTerm = (f.search || "").trim();
            const wantSale = f.onSale || tabKey === "deals" || f.minDiscount > 0;
            const maxCents = (f.maxPrice > 0 && f.maxPrice < PRICE_MAX) ? f.maxPrice : 0;

            const qp = buildSteamQueryParams(tabKey, f, baseTagId);
            const dataReq = { include_assets: true, include_reviews: true, include_release: true, include_platforms: true, include_supported_languages: true, include_trailers: true, include_tag_count: 20 };

            if (qTerm) {
                const req = JSON.stringify({
                    search_term: qTerm,
                    max_results: 40,
                    context: { language: data.language, country_code: data.country },
                    filters: qp.filters,
                    data_request: dataReq,
                });
                const r = await fetchT("https://api.steampowered.com/IStoreQueryService/SearchSuggestions/v1?input_json=" + encodeURIComponent(req));
                if (reqSeq !== slot.reqSeq) return;
                if (r.ok) {
                    const j = await r.json();
                    const list = (j && j.response && j.response.store_items) || [];
                    const found = [];
                    list.forEach((raw) => {
                        const it = normalizeApiItem(raw);
                        if (!it) return;
                        if ((f.hideOwned && data.owned.has(it.id)) || data.ignored.has(it.id)) return;
                        if (f.hide18 && isAdult(it.marks)) return;
                        if (f.hideWishlist && data.wishlist.has(it.id)) return;
                        if (f.hideVr && it.isVrOnly) return;
                        if (f.hideEa && it.isEarlyAccess) return;
                        if (f.hideIap && it.hasIap) return;
                        if (f.features.indexOf("ea") >= 0 && !it.isEarlyAccess) return;
                        if (f.lang >= 0 && (!it.langIds || it.langIds.indexOf(f.lang) < 0)) return;
                        if (tabKey !== "upcoming" && f.minScore && sortScore(it) < f.minScore) return;
                        if (tabKey !== "upcoming" && f.minReviews && it.revCount < f.minReviews) return;
                        if (tabKey !== "upcoming" && f.releaseDate && !inDates(it.releaseTs, f.releaseDate)) return;
                        if (f.extraTags.length && !f.extraTags.every((tid) => it.tagIds.indexOf(tid) >= 0)) return;
                        if (wantSale && it.pct <= 0) return;
                        if (f.minDiscount > 0 && it.pct < f.minDiscount) return;
                        if (f.maxPrice <= 0 && !it.isFree) return;
                        if (maxCents > 0 && (it.isFree || !it.finalCents || it.finalCents > maxCents)) return;
                        if (found.indexOf(it.id) < 0) found.push(it.id);
                    });
                    if (wantSale) sortIdsByDiscount(found);
                    slot.ids = found;
                    slot.total = found.length;
                    slot.start = found.length;
                } else missed = true;
                return;
            }

            const wantEaOnly = f.features.indexOf("ea") >= 0;
            const strictQuality = tabKey !== "upcoming" && (f.minScore > 0 || f.minReviews > 0 || !!f.releaseDate);
            const batchSize = strictQuality ? 100 : (wantSale || f.lang >= 0 || f.hideWishlist || f.hideEa || f.hideIap || wantEaOnly) ? 80 : 48;
            const pullAt = async (startOffset, sortOverride) => {
                const req = JSON.stringify({
                    query: { start: startOffset, count: batchSize, sort: sortOverride != null ? sortOverride : qp.sort, filters: qp.filters },
                    context: { language: data.language, country_code: data.country },
                    data_request: dataReq,
                });
                const r = await fetchT("https://api.steampowered.com/IStoreQueryService/Query/v1?input_json=" + encodeURIComponent(req));
                if (!r.ok) missed = true;
                if (reqSeq !== slot.reqSeq || !r.ok) return { got: 0, total: 0, items: [] };
                const j = await r.json();
                if (reqSeq !== slot.reqSeq) return { got: 0, total: 0, items: [] };
                const list = (j && j.response && j.response.store_items) || [];
                const total = Number((j && j.response && j.response.metadata && j.response.metadata.total_matching_records) || 0);
                return { got: list.length, total: total, items: list };
            };
            const ingest = (res, minReviews) => {
                if (res.total && !minReviews) slot.total = res.total;
                if (!minReviews) slot.start += res.got;
                res.items.forEach((raw) => {
                    const it = normalizeApiItem(raw);
                    if (!it) return;
                    if ((f.hideOwned && data.owned.has(it.id)) || data.ignored.has(it.id)) return;
                    if (f.hide18 && isAdult(it.marks)) return;
                    if (f.hideWishlist && data.wishlist.has(it.id)) return;
                    if (f.hideVr && it.isVrOnly) return;
                    if (f.hideEa && it.isEarlyAccess) return;
                    if (f.hideIap && it.hasIap) return;
                    if (wantEaOnly && !it.isEarlyAccess) return;
                    if (f.lang >= 0 && (!it.langIds || it.langIds.indexOf(f.lang) < 0)) return;
                    if (tabKey !== "upcoming" && f.minScore && sortScore(it) < f.minScore) return;
                    if (tabKey !== "upcoming" && f.minReviews && it.revCount < f.minReviews) return;
                    if (tabKey !== "upcoming" && f.releaseDate && !inDates(it.releaseTs, f.releaseDate)) return;
                    if (wantSale && it.pct <= 0) return;
                    if (f.minDiscount > 0 && it.pct < f.minDiscount) return;
                    if (f.maxPrice <= 0 && !it.isFree) return;
                    if (maxCents > 0 && (it.isFree || !it.finalCents || it.finalCents > maxCents)) return;
                    if (minReviews && it.revCount < minReviews) return;
                    if (slot.ids.indexOf(it.id) < 0) slot.ids.push(it.id);
                });
            };
            const strictFilter = maxCents > 0 || f.minDiscount > 0 || f.lang >= 0 || strictQuality;
            const minPool = Math.max(slot.shown, 16);
            if (strictFilter && slot.start === 0) {
                const bursts = await Promise.all([
                    pullAt(0), pullAt(batchSize), pullAt(batchSize * 2), pullAt(batchSize * 3), pullAt(batchSize * 4),
                ]);
                if (reqSeq === slot.reqSeq) bursts.forEach((b) => ingest(b, 0));
            } else {
                const first = await pullAt(slot.start);
                if (reqSeq === slot.reqSeq) ingest(first, 0);
            }
            if (reqSeq === slot.reqSeq && f.minDiscount >= 50 && slot.ids.length < 8) {
                const deepBursts = await Promise.all([pullAt(0, 8), pullAt(batchSize, 8)]);
                if (reqSeq === slot.reqSeq) {
                    deepBursts.forEach((b) => ingest(b, 50));
                    if (slot.ids.length < 8) deepBursts.forEach((b) => ingest(b, 0));
                }
            } else {
                let extraPulls = 0;
                while (extraPulls < 2 && reqSeq === slot.reqSeq && slot.ids.length < minPool && slot.start < slot.total) {
                    const res = await pullAt(slot.start);
                    if (reqSeq !== slot.reqSeq || res.got <= 0) break;
                    ingest(res, 0);
                    extraPulls++;
                }
            }
            if (wantSale && reqSeq === slot.reqSeq) sortIdsByDiscount(slot.ids);
        } catch (e) { missed = true; } finally {
            if (reqSeq === slot.reqSeq) {
                slot.loading = false;
                slot.failed = missed;
                onRender();
            }
        }
    }

    async function fetchTabQuery(tabKey, more) {
        syncDynamicStore();
        const slot = data.tabs[tabKey];
        if (!slot || slot.loading) return;
        if (!more && slot.fetched && slot.ids.length >= slot.shown) return;
        slot.loading = true;
        slot.failed = false;
        renderChartGrid();
        try {
            const isDeals = tabKey === "deals";
            const qp = buildSteamQueryParams(tabKey, makeFilters(), 0);
            const pullOnce = async () => {
                const req = JSON.stringify({
                    query: { start: slot.start, count: isDeals ? 80 : 48, sort: qp.sort, filters: qp.filters },
                    context: { language: data.language, country_code: data.country },
                    data_request: { include_assets: true, include_reviews: true, include_release: true, include_platforms: true, include_supported_languages: true, include_trailers: true, include_tag_count: 20 },
                });
                const r = await fetchT("https://api.steampowered.com/IStoreQueryService/Query/v1?input_json=" + encodeURIComponent(req));
                if (!r.ok) throw new Error("http " + r.status);
                const j = await r.json();
                const list = (j && j.response && j.response.store_items) || [];
                slot.total = Number((j && j.response && j.response.metadata && j.response.metadata.total_matching_records) || 0);
                slot.start += list.length;
                list.forEach((raw) => {
                    const it = normalizeApiItem(raw);
                    if (!it) return;
                    if (data.owned.has(it.id) || data.ignored.has(it.id)) return;
                    if (isDeals && it.pct <= 0) return;
                    if (slot.ids.indexOf(it.id) < 0) slot.ids.push(it.id);
                });
                return list.length;
            };
            const got = await pullOnce();
            if (got > 0 && slot.ids.length < (isDeals ? 24 : slot.shown) && slot.start < slot.total) await pullOnce();
            if (isDeals) sortIdsByDiscount(slot.ids);
            slot.fetched = true;
        } catch (e) { slot.failed = true; } finally {
            slot.loading = false;
            renderChartGrid();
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
        try {
            const url = wasOn ? "/api/removefromwishlist" : "/api/addtowishlist";
            const body = new URLSearchParams({ sessionid: sid, appid: String(appid) });
            const r = await fetchT(url, { method: "POST", body: body, credentials: "same-origin" });
            if (!r.ok) throw new Error("http " + r.status);
        } catch (e) {
            if (wasOn) data.wishlist.add(appid); else data.wishlist.delete(appid);
            renderAll();
        }
    }

    function genresFor(it, maxN) {
        const picked = [];
        for (let i = 0; i < it.tagIds.length && picked.length < maxN; i++) {
            const tid = Number(it.tagIds[i]);
            if (!GENRE_IDS.has(tid)) continue;
            const lbl = data.tagNames.get(tid);
            if (lbl && picked.indexOf(lbl) < 0) picked.push(lbl);
        }
        if (!picked.length) {
            for (let i = 0; i < it.tagIds.length && picked.length < maxN; i++) {
                const tid = Number(it.tagIds[i]);
                if (NON_GENRE_IDS.has(tid)) continue;
                const lbl = data.tagNames.get(tid);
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
    const sourced = (say) => (say ? " · " + say : "");
    const scoreInk = (v) => (window.sdRating ? ' style="--sc:' + window.sdRating.ink(window.sdRating.level(v)) + '"' : "");

    function priceHtmlFor(it) {
        const hasDisc = it.pct > 0 && it.finalStr;
        const tip = (hasDisc && it.origStr && it.origCents > it.finalCents)
            ? (' title="' + esc((TR ? "Normal: " : "Regular: ") + it.origStr) + '"') : "";
        return hasDisc
            ? '<div class="sd-sh-price discount_prices"' + tip + '><span class="sd-sh-final discount_final_price">' + esc(it.finalStr) + '</span><span class="sd-sh-pct">-' + it.pct + "%</span></div>"
            : '<div class="sd-sh-price"><span class="sd-sh-final' + (it.isComingSoon && !it.finalCents ? " is-muted" : "") + '">' + esc(it.finalStr || (it.isFree ? T.free : T.comingSoon)) + "</span></div>";
    }

    const SH_ICO = {
        clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
        ignore: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>',
        mc: '<svg class="sd-sh-dlogo" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#ffcc34"/><g transform="rotate(-14 12 12)"><path d="M5.4 16.3V8.4h2.3v1.2c.5-.9 1.3-1.4 2.3-1.4 1 0 1.8.5 2.2 1.4.6-.9 1.5-1.4 2.6-1.4 1.8 0 3 1.2 3 3.2v4.9h-2.4v-4.4c0-1-.5-1.6-1.4-1.6s-1.5.6-1.5 1.7v4.3h-2.4v-4.4c0-1-.5-1.6-1.4-1.6s-1.5.6-1.5 1.7v4.3H5.4z" fill="#141414"/></g></svg>',
        oc: '<svg class="sd-sh-dlogo" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#181920"/><circle cx="12" cy="12" r="9.4" fill="none" stroke="#fc430a" stroke-width="2.5"/><circle cx="12" cy="12" r="5.9" fill="#fc430a"/><path d="M6.8 6.8L17.2 17.2M17.2 6.8L6.8 17.2" stroke="#181920" stroke-width="2.5"/></svg>',
    };

    function fmtCardRel(it) {
        if (!it) return { txt: "", tip: "" };
        if (it.isComingSoon) {
            const full = it.releaseText || (it.releaseTs > 0 ? new Date(it.releaseTs * 1000).toLocaleDateString(LOCALE, { year: "numeric", month: "short", day: "numeric" }) : T.comingSoon);
            return { txt: full, tip: full };
        }
        if (it.releaseTs > 0) {
            try {
                const d = new Date(it.releaseTs * 1000);
                if (!isNaN(d.getTime())) {
                    const full = d.toLocaleDateString(LOCALE, { year: "numeric", month: "short", day: "numeric" });
                    const yr = d.getFullYear();
                    const curYr = new Date().getFullYear();
                    if (yr && yr < curYr) return { txt: String(yr), tip: full };
                    return { txt: full, tip: full };
                }
            } catch (e) {}
        }
        if (it.releaseText) return { txt: it.releaseText, tip: it.releaseText };
        return { txt: "", tip: "" };
    }

    function reviewBarMarkup(it) {
        const s = steamScore(it);
        if (!s) return '<div class="sd-sh-rbar-wrap"><div class="sd-sh-rbar"></div></div>';
        return (
            '<div class="sd-sh-rbar-wrap' + (s.off ? " is-off" : "") + '" style="--rb-c:' + s.tint + '" title="' + esc(s.tip) + '">' +
              '<div class="sd-sh-rbar"><span class="sd-sh-rbar-f" style="width:' + s.v.toFixed(1) + '%"></span></div>' +
              '<div class="sd-sh-rbar-sub"><span class="sd-sh-rbar-pct">' + s.mark + '</span><span class="sd-sh-rbar-cnt">' + esc(T.revCnt(it.revCount)) + '</span></div>' +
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
        return '<button type="button" class="sd-sh-cart' + (inC ? " is-in" : "") + '" data-cart="' + it.id + '">' + esc(inC ? T.inCart : T.addCart) + "</button>";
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
                await hydrateIds([appid], false);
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
        toastEl.innerHTML = '<span class="sd-sh-toast-msg">' + esc(window.sdCart.failed([it.name], 0)) + '</span><button type="button" class="sd-sh-toast-undo" data-open="' + esc(it.url) + '">' + esc(window.sdCart.open) + "</button>";
        toastEl.classList.add("is-open");
        toastTimer = setTimeout(() => { if (toastEl) toastEl.classList.remove("is-open"); }, 9000);
    }

    let toastEl = null, toastTimer = 0;
    function showIgnoreToast(appid, name) {
        if (!toastEl) return;
        clearTimeout(toastTimer);
        toastEl.innerHTML = '<span class="sd-sh-toast-msg">' + esc(T.ignoredToast(name)) + '</span><button type="button" class="sd-sh-toast-undo" data-undo-ign="' + appid + '">' + esc(T.undo) + "</button>";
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
        renderAll();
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
            renderAll();
            return false;
        }
    }

    function cardMarkup(it, extraBadge) {
        const onW = data.wishlist.has(it.id);
        const owned = data.owned.has(it.id);
        const genres = genresFor(it, 2);
        const sub = genres || (it.releaseText || "\u00a0");
        const rel = fmtCardRel(it);
        const showRel = Boolean(rel.txt && rel.txt !== sub);
        const badges = [];
        if (extraBadge) badges.push('<span class="sd-sh-badge ' + extraBadge.cls + '">' + esc(extraBadge.txt) + "</span>");
        const t100 = data.top100Map.get(it.id);
        if (t100 && badges.length < 2) {
            badges.push(
                '<span class="sd-sh-badge is-top100" title="' + esc(T.top100Tip(t100.rank, fmtNum(t100.ccu), fmtNum(t100.peak))) + '">' +
                '<i class="sd-sh-live-dot"></i>' + esc(T.top100Badge(t100.rank)) + "</span>"
            );
        }

        return (
            '<a class="sd-sh-card" href="' + esc(it.url) + '" data-ds-appid="' + it.id + '">' +
              '<div class="sd-sh-card-in">' +
                '<div class="sd-sh-media">' +
                  '<img src="' + esc(it.img) + '" alt="" loading="lazy" />' +
                  '<div class="sd-sh-badges">' + badges.slice(0, 2).join("") + "</div>" +
                  (!owned ? '<button type="button" class="sd-sh-ign-cov" data-ignore="' + it.id + '" title="' + esc(T.ignoreGame) + '">' + SH_ICO.ignore + "</button>" : "") +
                "</div>" +
                '<div class="sd-sh-info">' +
                  '<div class="sd-sh-info-top">' +
                    '<div class="sd-sh-info-txt">' +
                      '<h3 class="sd-sh-name" title="' + esc(it.name) + '">' + esc(it.name) + "</h3>" +
                      '<div class="sd-sh-meta-row">' +
                        '<div class="sd-sh-meta">' + esc(sub) + "</div>" +
                        (owned ? '<span class="sd-sh-badge is-own">' + esc(T.chartsOwned) + "</span>" : (onW ? '<span class="sd-sh-badge is-wish">' + esc(T.badgeWish) + "</span>" : "")) +
                        (it.isEarlyAccess ? '<span class="sd-sh-ea-tag">' + esc(T.fEa) + "</span>" : "") +
                        (showRel ? '<span class="sd-sh-meta-rel" title="' + esc(rel.tip) + '">' + esc(rel.txt) + "</span>" : "") +
                      "</div>" +
                    "</div>" +
                  "</div>" +
                  reviewBarMarkup(it) +
                  '<div class="sd-sh-foot">' +
                    priceHtmlFor(it) +
                    '<div class="sd-sh-acts">' +
                      cartBtnMarkup(it) +
                      '<button type="button" class="sd-sh-wishbtn' + (onW ? " is-on" : "") + '" data-wish="' + it.id + '" title="' + esc(onW ? T.wishRem : T.wishAdd) + '">' + (onW ? "★" : "☆") + "</button>" +
                    "</div>" +
                  "</div>" +
                "</div>" +
              "</div>" +
            "</a>"
        );
    }

    function controlsMarkup(scope, includeSpecialsLink) {
        const idPfx = "sd-sh-" + scope;
        return (
            '<div class="sd-sh-ctrls">' +
              (includeSpecialsLink ? '<a class="sd-sh-link" id="sd-sh-tab-specials" href="https://store.steampowered.com/specials" style="display:none;white-space:nowrap">' + esc(T.allSpecials) + "</a>" : "") +
              '<div class="sd-sh-swrap" id="' + idPfx + '-swrap">' +
                '<button type="button" class="sd-sh-sbtn" data-sopen="' + scope + '" title="' + esc(T.searchBtn) + '">' + SVG_SEARCH + "</button>" +
                '<input type="search" class="sd-sh-sinp" id="' + idPfx + '-sinp" data-sinp="' + scope + '" placeholder="' + esc(T.searchPh) + '" autocomplete="off" />' +
              "</div>" +
              '<div class="sd-sh-pager" id="' + idPfx + '-pager">' +
                '<button type="button" class="sd-sh-pbtn" data-scroll-dir="' + scope + '" data-dir="-1" title="' + esc(T.prevPage) + '" disabled>' + SVG_PREV + "</button>" +
                '<button type="button" class="sd-sh-pbtn" data-scroll-dir="' + scope + '" data-dir="1" title="' + esc(T.nextPage) + '" disabled>' + SVG_NEXT + "</button>" +
              "</div>" +
              '<div class="sd-sh-mwrap">' +
                '<button type="button" class="sd-sh-mbtn" id="' + idPfx + '-fbtn" data-ftoggle="' + scope + '">' +
                  SVG_FILTER + "<span>" + esc(T.filterBtn) + "</span>" +
                  '<span class="sd-sh-mbtn-n" id="' + idPfx + '-fnum" style="display:none">0</span>' +
                "</button>" +
                '<div class="sd-sh-pop" id="' + idPfx + '-fpop" data-pop="' + scope + '"></div>' +
              "</div>" +
            "</div>"
        );
    }

    let hoverTimer = 0, prefetchTimer = 0, ssTimer = 0, activeCard = null, activeShelf = null, activeVid = null, activeSs = null, activeDrawer = null, activeSeq = 0;
    const hoverMetaMap = new Map();
    const hoverMetaPending = new Map();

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
        const it = data.items.get(appid);
        const p = gameData().then((g) => g && g.get(appid, { rel: it && it.releaseTs, late: (row) => {
            hoverMetaMap.set(appid, row);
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
            scores.push('<span class="sd-sh-dpill is-mc is-score"' + scoreInk(meta.mc) + ' title="' + esc(T.mcTip(outOf10(meta.mc)) + sourced(meta.mcSay)) + '">' + SH_ICO.mc + '<span>' + outOf10(meta.mc) + '</span></span>');
        }
        if (meta && meta.oc > 0) {
            scores.push('<span class="sd-sh-dpill is-oc is-score"' + scoreInk(meta.oc) + ' title="' + esc(T.ocTip(outOf10(meta.oc), meta.ocCnt) + sourced(meta.ocSay)) + '">' + SH_ICO.oc + '<span>' + outOf10(meta.oc) + '</span></span>');
        }
        const rightPills = [];
        if (t100 && t100.ccu > 0) {
            rightPills.push(
                '<span class="sd-sh-dpill is-ccu" title="' + esc(T.ccuPillTip(t100.rank, fmtNum(t100.ccu), fmtNum(t100.peak))) + '">' +
                '<i class="sd-sh-live-dot"></i><span>' + esc(fmtCompactNum(t100.ccu)) + '</span></span>'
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
                rightPills.push('<span class="sd-sh-dpill is-hltb" title="HowLongToBeat · ' + esc(tipBits.join(" · ")) + '">' + SH_ICO.clock + '<span>' + esc(mainTxt) + '</span></span>');
            }
        }
        if (!scores.length && !rightPills.length) return "";
        return '<div class="sd-sh-drow-ext"><div class="sd-sh-dscores">' + scores.join("") + '</div>' + (rightPills.length ? '<div class="sd-sh-dhltb">' + rightPills.join("") + '</div>' : '') + '</div>';
    }

    const playHtml = (ids) => (window.sdGameData && window.sdGameData.play ? window.sdGameData.play(ids) : "");

    function mountHoverDrawer(card, appid, seq) {
        if (!card || !appid || seq !== activeSeq || activeCard !== card) return;
        const info = card.querySelector(".sd-sh-info");
        if (!info) return;
        let last = null;
        const attach = (meta) => {
            if (seq !== activeSeq || activeCard !== card) return;
            last = meta || last;
            const extHtml = playHtml((data.items.get(appid) || {}).catIds) + renderDrawerExtrasHtml(last, appid);
            if (!extHtml || (activeDrawer && activeDrawer.sdHtml === extHtml)) return;
            if (activeDrawer && activeDrawer.sdHtml && extHtml.startsWith(activeDrawer.sdHtml)) {
                activeDrawer.insertAdjacentHTML("beforeend", extHtml.slice(activeDrawer.sdHtml.length));
                activeDrawer.sdHtml = extHtml;
                return;
            }
            if (activeDrawer) { activeDrawer.innerHTML = activeDrawer.sdHtml = extHtml; return; }
            const dr = document.createElement("div");
            dr.className = "sd-sh-drawer";
            dr.innerHTML = dr.sdHtml = extHtml;
            activeDrawer = dr;
            info.appendChild(dr);
        };
        const cached = hoverMetaMap.get(appid);
        lateDrawer = { id: appid, attach };
        attach(cached || null);
        fetchHoverMeta(appid).then(attach);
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
        if (activeShelf) {
            activeShelf.classList.remove("has-preview");
            activeShelf = null;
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
                if (!(it.catIds || []).length && raw && raw.categories) {
                    it.catIds = raw.categories.supported_player_categoryids || [];
                    if (lateDrawer && lateDrawer.id === appid) lateDrawer.attach(null);
                }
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
        wrap.className = "sd-sh-ss";
        const imgA = document.createElement("img");
        const imgB = document.createElement("img");
        wrap.appendChild(imgA);
        wrap.appendChild(imgB);
        let dots = null;
        if (shots.length > 1) {
            dots = document.createElement("div");
            dots.className = "sd-sh-ss-dots";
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
            if (shots.length > 1) { const pre = new Image(); pre.src = shots[(n + 1) % shots.length]; }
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
        const shelf = card.closest(".sd-sh-shelf");
        if (shelf) { activeShelf = shelf; shelf.classList.add("has-preview"); }
        card.classList.add("is-preview");
        mountHoverDrawer(card, appid, seq);
        if (window.sdGameData && window.sdGameData.lift) window.sdGameData.lift(card);
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const media = card.querySelector(".sd-sh-media");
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
        if (!url) { startSlideshow(card, media, shots, seq); return; }
        card.classList.add("is-loading-vid");
        const vid = document.createElement("video");
        vid.className = "sd-sh-vid";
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

    let rootEl = null, restoreBtn = null, spotHover = false;

    function fitPopover(pop) {
        if (!pop || !pop.classList.contains("is-open")) return;
        const hasRight = !!pop.querySelector(".sd-sh-fcol-r");
        pop.classList.toggle("is-wide", hasRight && window.innerWidth >= 740);
    }

    function syncFilterBadge(scope) {
        if (!rootEl) return;
        const btn = rootEl.querySelector("#sd-sh-" + scope + "-fbtn");
        const num = rootEl.querySelector("#sd-sh-" + scope + "-fnum");
        const f = scope === "cat" ? state.catF : state.mainF;
        const n = countPopoverFilters(f, scope);
        if (btn) {
            btn.classList.toggle("is-open", state.openPop === scope);
            btn.classList.toggle("has-val", n > 0);
        }
        if (num) {
            num.style.display = n > 0 ? "" : "none";
            num.textContent = String(n);
        }
    }

    function ensureTagCatalog(scope) {
        if (window.sdGameData && window.sdGameData.tagsSync && window.sdGameData.tagsSync()) return;
        gameData().then((g) => (g && g.tags ? g.tags() : null)).then((cat) => {
            if (cat && rootEl && state.openPop === scope) renderTagBox(scope);
        });
    }

    function renderTagBox(scope) {
        if (!rootEl) return;
        const box = rootEl.querySelector("#sd-sh-" + scope + "-tag-box");
        if (!box) return;
        const f = scope === "cat" ? state.catF : state.mainF;
        const q = (f.tagQuery || "").trim();
        const selRow = f.extraTags.length
            ? '<div class="sd-sh-fpills sd-sh-tag-sel">' + f.extraTags.map((tid) =>
                '<button type="button" class="sd-sh-fpill is-on" data-fp="' + scope + '" data-kind="extratag" data-val="' + tid + '">' + esc(tagLabel(tid) || ("#" + tid)) + "<span>×</span></button>"
              ).join("") + "</div>"
            : "";
        if (q) {
            const cat = window.sdGameData && window.sdGameData.tagsSync && window.sdGameData.tagsSync();
            if (!cat) {
                ensureTagCatalog(scope);
                box.innerHTML = selRow + '<div class="sd-sh-tag-empty">' + esc(T.loading) + "</div>";
                return;
            }
            const hits = cat.search(q, 14);
            box.innerHTML = selRow + (hits.length
                ? '<div class="sd-sh-fpills">' + hits.map((h) => {
                    const on = f.extraTags.indexOf(h.id) >= 0;
                    const alias = h.viaEn ? '<em class="sd-sh-tag-en">(' + esc(h.en) + ")</em>" : "";
                    return '<button type="button" class="sd-sh-fpill' + (on ? " is-on" : "") + '" data-fp="' + scope + '" data-kind="extratag" data-val="' + h.id + '">' + esc(h.name) + alias + "</button>";
                }).join("") + "</div>"
                : '<div class="sd-sh-tag-empty">' + esc(T.tagNone) + "</div>");
            return;
        }
        if (scope === "main") {
            const gPills = GENRE_CATALOG.map((g) =>
                '<button type="button" class="sd-sh-fpill' + (f.genreTag === g.tagId ? " is-on" : "") + '" data-fp="main" data-kind="genre" data-val="' + g.tagId + '">' + esc(genreLabel(g)) + "</button>"
            ).join("");
            box.innerHTML = selRow + '<div class="sd-sh-fpills">' + gPills + "</div>";
        } else {
            box.innerHTML = selRow;
        }
    }

    function renderFilterPopover(scope, skipRebuild) {
        if (!rootEl) return;
        const pop = rootEl.querySelector("#sd-sh-" + scope + "-fpop");
        if (!pop) return;
        syncFilterBadge(scope);

        const f = scope === "cat" ? state.catF : state.mainF;
        const isOpen = state.openPop === scope;
        pop.classList.toggle("is-open", isOpen);
        if (!isOpen || skipRebuild) return;

        const pIdx = priceIdxOf(f.maxPrice);
        const dIdx = discIdxOf(f.minDiscount);

        const buildStopSlider = (kind, stops, curIdx, labelFn, valueTxt, isOn) => {
            const maxI = stops.length - 1;
            const pct = Math.round((curIdx / maxI) * 100);
            const dots = stops.map((_, i) => {
                const filled = kind === "price" ? (i <= curIdx) : (i <= curIdx && curIdx > 0);
                return '<span class="sd-sh-sl-dot' + (filled ? " is-fill" : "") + '" style="left:' + stopLeftExpr(i, maxI) + '"></span>';
            }).join("");
            const ticks = stops.map((val, i) => {
                const posCls = i === 0 ? " is-first" : (i === maxI ? " is-last" : "");
                const curCls = i === curIdx ? " is-cur" : "";
                return '<button type="button" class="sd-sh-sl-tick' + posCls + curCls + '" data-slsnap="' + scope + '" data-slkind="' + kind + '" data-slidx="' + i + '" style="left:' + tickLeftExpr(i, maxI) + '">' + esc(labelFn(val)) + "</button>";
            }).join("");
            return (
                '<div class="sd-sh-sl-box" data-slbox="' + kind + '">' +
                  '<div class="sd-sh-sl-head">' +
                    '<div class="sd-sh-pop-sec">' + esc(kind === "price" ? T.secPrice : T.secDiscount) + "</div>" +
                    '<span class="sd-sh-sl-val' + (isOn ? " is-on" : "") + '" data-slval="' + kind + '">' + esc(valueTxt) + "</span>" +
                  "</div>" +
                  '<div class="sd-sh-sl-trackwrap">' +
                    '<div class="sd-sh-sl-rail" style="--sl-pct:' + pct + '%"></div>' +
                    '<div class="sd-sh-sl-dots">' + dots + "</div>" +
                    '<input type="range" class="sd-sh-range" data-sl="' + scope + '" data-slkind="' + kind + '" min="0" max="' + maxI + '" step="1" value="' + curIdx + '" />' +
                  "</div>" +
                  '<div class="sd-sh-sl-ticks">' + ticks + "</div>" +
                "</div>"
            );
        };

        const priceTickLbl = (v) => fmtPriceTick(v);
        const discTickLbl = (v) => (v <= 0 ? "0%" : (v + "%"));

        const up = isUpcomingScope(scope);
        const exclPills =
            '<button type="button" class="sd-sh-fpill is-excl' + (f.hideVr ? " is-on" : "") + '" data-fp="' + scope + '" data-kind="hidevr">' + esc(T.fHideVr) + "</button>" +
            '<button type="button" class="sd-sh-fpill is-excl' + (f.hideIap ? " is-on" : "") + '" data-fp="' + scope + '" data-kind="hideiap" title="' + esc(T.iapTip) + '">' + esc(T.fHideIap) + "</button>" +
            '<button type="button" class="sd-sh-fpill is-excl' + (f.hideEa ? " is-on" : "") + '" data-fp="' + scope + '" data-kind="hideea">' + esc(T.fHideEa) + "</button>" +
            '<button type="button" class="sd-sh-fpill is-excl is-quiet' + (f.hide18 ? " is-on" : "") + '" data-fp="' + scope + '" data-kind="hide18" title="' + esc(T.tip18) + '">' + esc(T.fHide18) + "</button>" +
            '<button type="button" class="sd-sh-fpill is-excl is-quiet' + (f.hideOwned ? " is-on" : "") + '" data-fp="' + scope + '" data-kind="hideown" title="' + esc(T.ownTip) + '">' + esc(T.fHideOwn) + "</button>" +
            '<button type="button" class="sd-sh-fpill is-excl' + (f.hideWishlist ? " is-on" : "") + '" data-fp="' + scope + '" data-kind="hidewish">' + esc(T.fHideWish) + "</button>";

        const isDropDate = Boolean(f.releaseDate && !T.fDates[f.releaseDate]);
        const yOpen = state.openSub === scope + ":year";
        const qualAndDateHtml = up ? "" : (
            '<div class="sd-sh-qual-row">' +
              '<div class="sd-sh-qual-col">' +
                '<div class="sd-sh-pop-sec">' + esc(T.secScore) + "</div>" +
                '<div class="sd-sh-ftabs" style="grid-template-columns:repeat(' + MIN_SCORES.length + ',minmax(0,1fr))">' +
                  MIN_SCORES.map((v) => '<button type="button" class="sd-sh-ftab' + (f.minScore === v ? " is-on" : "") + '" data-fp="' + scope + '" data-kind="score" data-val="' + v + '">' + esc(v ? (v / 10) + "+" : T.pAny) + "</button>").join("") +
                "</div>" +
              "</div>" +
              '<div class="sd-sh-qual-col">' +
                '<div class="sd-sh-pop-sec">' + esc(T.secRev) + "</div>" +
                '<div class="sd-sh-ftabs" style="grid-template-columns:repeat(' + MIN_REVIEWS.length + ',minmax(0,1fr))">' +
                  MIN_REVIEWS.map((v) => '<button type="button" class="sd-sh-ftab' + (f.minReviews === v ? " is-on" : "") + '" data-fp="' + scope + '" data-kind="reviews" data-val="' + v + '">' + esc(shortRevStep(v)) + "</button>").join("") +
                "</div>" +
              "</div>" +
            "</div>" +
            '<div class="sd-sh-pop-sec">' + esc(T.secDate) + "</div>" +
            '<div class="sd-sh-date-row">' +
              Object.keys(T.fDates).map((k) => '<button type="button" class="sd-sh-fpill' + (f.releaseDate === k ? " is-on" : "") + '" data-fp="' + scope + '" data-kind="date" data-val="' + k + '">' + esc(T.fDates[k]) + "</button>").join("") +
              '<div class="sd-sh-subpop-wrap">' +
                '<button type="button" class="sd-sh-langsel sd-sh-subbtn' + (isDropDate ? " is-on" : "") + (yOpen ? " is-open" : "") + '" data-subpop="' + scope + ':year" aria-label="' + esc(T.secDate) + '"><span>' + esc(isDropDate ? dateLabel(f.releaseDate) : T.fYearPh) + "</span></button>" +
                '<div class="sd-sh-subpop sd-sh-year-pop' + (yOpen ? " is-open" : "") + '">' +
                  '<div class="sd-sh-subpop-hd">' +
                    '<span class="sd-sh-pop-sec">' + esc(T.fGrpYear) + "</span>" +
                    (isDropDate ? '<button type="button" class="sd-sh-pop-reset" data-fp="' + scope + '" data-kind="dateclear">' + esc(T.resetBtn) + "</button>" : "") +
                  "</div>" +
                  '<div class="sd-sh-year-grid">' +
                    DATE_YEARS.map((y) => '<button type="button" class="sd-sh-fpill' + (f.releaseDate === "y:" + y ? " is-on" : "") + '" data-fp="' + scope + '" data-kind="date" data-val="y:' + y + '">' + y + "</button>").join("") +
                  "</div>" +
                  '<div class="sd-sh-pop-div"></div>' +
                  '<div class="sd-sh-pop-sec">' + esc(T.fGrpEra) + "</div>" +
                  '<div class="sd-sh-era-grid">' +
                    Object.keys(T.fEras).map((k) => '<button type="button" class="sd-sh-fpill' + (f.releaseDate === k ? " is-on" : "") + '" data-fp="' + scope + '" data-kind="date" data-val="' + k + '">' + esc(T.fEras[k]) + "</button>").join("") +
                  "</div>" +
                "</div>" +
              "</div>" +
            "</div>" +
            '<div class="sd-sh-pop-div"></div>'
        );

        const featPills =
            '<button type="button" class="sd-sh-fpill' + (f.onSale ? " is-on" : "") + '" data-fp="' + scope + '" data-kind="sale">' + esc(T.fOnSale) + "</button>" +
            FEATURE_DEFS.map((ft) =>
                '<button type="button" class="sd-sh-fpill' + (f.features.indexOf(ft.key) >= 0 ? " is-on" : "") + '" data-fp="' + scope + '" data-kind="feat" data-val="' + ft.key + '">' + esc(ft.label) + "</button>"
            ).join("");

        const isMoreLang = f.lang >= 0 && !LANG_QUICK.some((l) => l.id === f.lang);
        const lOpen = state.openSub === scope + ":lang";
        const langSec =
            '<div class="sd-sh-pop-div"></div>' +
            '<div class="sd-sh-pop-sec">' + esc(T.secLang) + "</div>" +
            '<div class="sd-sh-fpills">' +
              LANG_QUICK.map((l) =>
                  '<button type="button" class="sd-sh-fpill' + (f.lang === l.id ? " is-on" : "") + '" data-fp="' + scope + '" data-kind="lang" data-val="' + l.id + '">' + esc(l.label) + "</button>"
              ).join("") +
              '<div class="sd-sh-subpop-wrap">' +
                '<button type="button" class="sd-sh-langsel sd-sh-subbtn' + (isMoreLang ? " is-on" : "") + (lOpen ? " is-open" : "") + '" data-subpop="' + scope + ':lang" aria-label="' + esc(T.secLang) + '"><span>' + esc(isMoreLang ? (LANG_BY_ID.get(f.lang) || T.langOther) : T.langOther) + "</span></button>" +
                '<div class="sd-sh-subpop sd-sh-lang-pop' + (lOpen ? " is-open" : "") + '">' +
                  '<div class="sd-sh-lang-grid">' +
                    LANG_MORE.map((l) => '<button type="button" class="sd-sh-fpill' + (f.lang === l.id ? " is-on" : "") + '" data-fp="' + scope + '" data-kind="lang" data-val="' + l.id + '">' + esc(l.label) + "</button>").join("") +
                  "</div>" +
                "</div>" +
              "</div>" +
            "</div>";

        const leftBody =
            buildStopSlider("price", priceStops, pIdx, priceTickLbl, fmtPriceSlider(f.maxPrice), f.maxPrice < PRICE_MAX) +
            buildStopSlider("disc", DISC_STOPS, dIdx, discTickLbl, fmtDiscSlider(f.minDiscount), f.minDiscount > 0) +
            '<div class="sd-sh-pop-div"></div>' +
            qualAndDateHtml +
            '<div class="sd-sh-pop-sec">' + esc(T.secExclude) + "</div>" +
            '<div class="sd-sh-fpills">' + exclPills + "</div>";

        const rightSec =
            '<div class="sd-sh-pop-div sd-sh-fcol-div"></div>' +
            '<div class="sd-sh-fcol-r">' +
              '<div class="sd-sh-pop-sec">' + esc(scope === "main" ? T.secGenre : T.secTags) + "</div>" +
              '<input type="search" class="sd-sh-tag-q" id="sd-sh-' + scope + '-tag-q" data-tagq="' + scope + '" value="' + esc(f.tagQuery || "") + '" placeholder="' + esc(T.tagSearchPh) + '" autocomplete="off" />' +
              '<div id="sd-sh-' + scope + '-tag-box"></div>' +
              langSec +
              '<div class="sd-sh-pop-div"></div>' +
              '<div class="sd-sh-pop-sec">' + esc(T.secFeatures) + "</div>" +
              '<div class="sd-sh-fpills">' + featPills + "</div>" +
            "</div>";

        pop.innerHTML =
            '<div class="sd-sh-pop-head">' +
              '<span class="sd-sh-pop-title">' + esc(T.filterTitle) + "</span>" +
              '<button type="button" class="sd-sh-pop-reset" data-freset="' + scope + '">' + esc(T.resetBtn) + "</button>" +
            "</div>" +
            '<div class="sd-sh-fcols">' +
              '<div class="sd-sh-fcol-l">' + leftBody + "</div>" +
              rightSec +
            "</div>";

        renderTagBox(scope);
        fitPopover(pop);
    }

    function renderActiveChips(scope) {
        if (!rootEl) return;
        const wrap = rootEl.querySelector("#sd-sh-" + scope + "-chips");
        if (!wrap) return;
        const f = scope === "cat" ? state.catF : state.mainF;
        const up = isUpcomingScope(scope);
        const chips = [];
        if (f.search.trim()) chips.push({ k: "search", v: "", lbl: '"' + f.search.trim() + '"' });
        if (f.maxPrice < PRICE_MAX) chips.push({ k: "price", v: String(PRICE_MAX), lbl: fmtPriceSlider(f.maxPrice) });
        if (f.minDiscount > 0) chips.push({ k: "disc", v: "0", lbl: fmtDiscSlider(f.minDiscount) });
        if (!up && f.minScore > 0) chips.push({ k: "score", v: "0", lbl: T.pScore(f.minScore / 10) });
        if (!up && f.minReviews > 0) chips.push({ k: "reviews", v: "0", lbl: T.pRev(shortRevStep(f.minReviews)) });
        if (!up && f.releaseDate) chips.push({ k: "dateclear", v: "", lbl: dateLabel(f.releaseDate) });
        if (f.onSale) chips.push({ k: "sale", v: "", lbl: T.fOnSale });
        if (f.hideWishlist) chips.push({ k: "hidewish", v: "", lbl: "− " + T.fHideWish, excl: true });
        if (f.hideVr) chips.push({ k: "hidevr", v: "", lbl: "− " + T.fHideVr, excl: true });
        if (f.hideEa) chips.push({ k: "hideea", v: "", lbl: "− " + T.fHideEa, excl: true });
        if (f.hideIap) chips.push({ k: "hideiap", v: "", lbl: "− " + T.fHideIap, excl: true });
        if (f.lang >= 0) chips.push({ k: "lang", v: "-1", lbl: LANG_BY_ID.get(f.lang) || String(f.lang) });
        if (f.genreTag) {
            const g = GENRE_BY_ID.get(f.genreTag);
            chips.push({ k: "genre", v: String(f.genreTag), lbl: g ? genreLabel(g) : String(f.genreTag) });
        }
        f.extraTags.forEach((tid) => {
            chips.push({ k: "extratag", v: String(tid), lbl: tagLabel(tid) || ("#" + tid) });
        });
        f.features.forEach((fk) => {
            const def = FEATURE_BY_KEY.get(fk);
            chips.push({ k: "feat", v: fk, lbl: def ? def.label : fk });
        });

        wrap.classList.toggle("has-any", chips.length > 0);
        wrap.innerHTML = chips.map((c) =>
            '<button type="button" class="sd-sh-achip' + (c.excl ? " is-excl" : "") + '" data-rmchip="' + scope + '" data-kind="' + c.k + '" data-val="' + esc(c.v) + '">' + esc(c.lbl) + " <span>×</span></button>"
        ).join("");
    }

    function renderTopBanner() {
        const host = rootEl && rootEl.querySelector("#sd-sh-top-host");
        if (!host) return;
        const wCount = data.wishlist.size;
        if (data.isSeasonalSale) {
            host.innerHTML =
                '<header class="sd-sh-sale-hero">' +
                  (data.saleBgUrl ? '<img class="sd-sh-sale-hero-bg" src="' + esc(data.saleBgUrl) + '" alt="" />' : "") +
                  '<div class="sd-sh-sale-hero-scrim"></div>' +
                  '<div class="sd-sh-sale-hero-l">' +
                    '<div class="sd-sh-sale-kicker"><span class="sd-sh-dot"></span><span>' + esc(T.saleKicker) + "</span></div>" +
                    '<h2 class="sd-sh-sale-hero-title">' + esc(data.saleTitle) + "</h2>" +
                    '<p class="sd-sh-sale-hero-sub">' + esc(T.saleSub(wCount)) + "</p>" +
                  "</div>" +
                  '<div class="sd-sh-sale-hero-r">' +
                    '<button type="button" class="sd-sh-classic-btn" data-action="classic">' + esc(T.steamClassic) + "</button>" +
                    '<div class="sd-sh-sale-hero-btns">' +
                      (data.promoHref && data.promoLabel ? '<a class="sd-sh-hero-sec" href="' + esc(data.promoHref) + '">' + esc(data.promoLabel) + "</a>" : "") +
                      (wCount > 0 ? '<button type="button" class="sd-sh-hero-sec is-wish" data-smode="wishlist">' + esc(T.wishShortcut(wCount)) + "</button>" : "") +
                      '<a class="sd-sh-cta" href="https://store.steampowered.com/specials">' + esc(T.exploreSpecials) + "</a>" +
                    "</div>" +
                  "</div>" +
                "</header>";
        } else {
            host.innerHTML =
                '<div class="sd-sh-topstrip">' +
                  '<div class="sd-sh-sale-r">' +
                    '<a class="sd-sh-link" href="https://store.steampowered.com/specials">' + esc(T.exploreSpecials) + "</a>" +
                    '<button type="button" class="sd-sh-classic-btn" data-action="classic">' + esc(T.steamClassic) + "</button>" +
                  "</div>" +
                "</div>";
        }
    }

    function getSpotlightItems() {
        const pool = data.spotPools[state.spotMode] || [];
        const out = [];
        for (let i = 0; i < pool.length && out.length < 4; i++) {
            const id = pool[i];
            if (data.ignored.has(id)) continue;
            const it = data.items.get(id);
            if (it) out.push(it);
        }
        return out;
    }

    async function ensureSpotlightMode(mode) {
        syncDynamicStore();
        if (data.spotLoading[mode]) return;
        if (mode === "wishlist") {
            if (data.spotPools.wishlist.length >= 4) {
                const top4 = data.spotPools.wishlist.slice(0, 4);
                const needDesc = top4.some((id) => { const it = data.items.get(id); return !it || !it.desc; });
                if (!needDesc) { renderSpotlight(); return; }
                data.spotLoading.wishlist = true;
                await hydrateIds(top4, true);
                data.spotLoading.wishlist = false;
                renderSpotlight();
                return;
            }
            data.spotLoading.wishlist = true;
            renderSpotlight();
            try {
                await hydrateWishlistPool();
                const allW = [];
                data.wishlist.forEach((id) => {
                    const it = data.items.get(id);
                    if (it && !data.owned.has(id) && !data.ignored.has(id)) allW.push(it);
                });
                const onSale = allW.filter((it) => it.pct > 0).sort((a, b) => (b.pct - a.pct) || (sortScore(b) - sortScore(a)) || (b.revCount - a.revCount));
                const rest = allW.filter((it) => it.pct <= 0).sort((a, b) => (sortScore(b) - sortScore(a)) || (b.revCount - a.revCount));
                const picked = onSale.concat(rest).slice(0, 12).map((it) => it.id);
                data.spotPools.wishlist = picked;
                if (picked.length) await hydrateIds(picked.slice(0, 4), true);
            } catch (e) {} finally {
                data.spotLoading.wishlist = false;
                renderSpotlight();
            }
            return;
        }
        if (mode === "topsellers") {
            if (data.spotPools.topsellers.length < 4) {
                data.spotLoading.topsellers = true;
                renderSpotlight();
                try {
                    const qp = buildSteamQueryParams("topsellers", makeFilters(), 0);
                    const req = JSON.stringify({
                        query: { start: 0, count: 32, sort: qp.sort, filters: qp.filters },
                        context: { language: data.language, country_code: data.country },
                        data_request: { include_assets: true, include_basic_info: true, include_reviews: true, include_release: true, include_tag_count: 10 },
                    });
                    const r = await fetchT("https://api.steampowered.com/IStoreQueryService/Query/v1?input_json=" + encodeURIComponent(req));
                    if (r.ok) {
                        const j = await r.json();
                        const list = (j && j.response && j.response.store_items) || [];
                        list.forEach((raw) => {
                            const it = normalizeApiItem(raw);
                            if (it && !data.owned.has(it.id) && !data.ignored.has(it.id) && data.spotPools.topsellers.indexOf(it.id) < 0) {
                                data.spotPools.topsellers.push(it.id);
                            }
                        });
                    }
                } catch (e) {} finally {
                    data.spotLoading.topsellers = false;
                }
            } else {
                const top4 = data.spotPools.topsellers.slice(0, 4);
                const needDesc = top4.some((id) => { const it = data.items.get(id); return !it || !it.desc; });
                if (needDesc) {
                    data.spotLoading.topsellers = true;
                    await hydrateIds(top4, true);
                    data.spotLoading.topsellers = false;
                }
            }
            renderSpotlight();
            return;
        }
        const top4 = data.spotPools.featured.slice(0, 4);
        if (top4.length) {
            const needDesc = top4.some((id) => { const it = data.items.get(id); return !it || !it.desc; });
            if (needDesc) {
                data.spotLoading.featured = true;
                await hydrateIds(top4, true);
                data.spotLoading.featured = false;
            }
        }
        renderSpotlight();
    }

    function spotReasonFor(it) {
        const onW = data.wishlist.has(it.id);
        if (state.spotMode === "wishlist" || onW) return { cls: "is-wish", txt: T.badgeWish };
        if (state.spotMode === "topsellers") return { cls: "is-top", txt: T.badgeTop };
        if (it.pct >= 40) return { cls: "is-top", txt: T.badgeDeal(it.pct) };
        return { cls: "is-top", txt: T.badgeFeatured };
    }

    function spotRevPill(it) {
        const s = steamScore(it);
        if (!s) return "";
        return '<span class="sd-sh-spot-rev" style="--sc-c:' + s.tint + '" title="' + esc(s.tip) + '">' + s.mark + "<span>" + (it.revLabel ? "· " + esc(it.revLabel) : "") + "</span></span>";
    }

    function renderSpotlight() {
        const el = rootEl && rootEl.querySelector("#sd-sh-spot");
        if (!el) return;
        const hasWish = data.wishlist.size > 0;
        if (state.spotMode === "wishlist" && !hasWish) state.spotMode = "featured";

        const railTabsHtml =
            '<div class="sd-sh-rail-tabs">' +
              '<button type="button" class="sd-sh-rail-tab' + (state.spotMode === "featured" ? " is-on" : "") + '" data-smode="featured">' + esc(T.spotFeatured) + "</button>" +
              (hasWish ? '<button type="button" class="sd-sh-rail-tab' + (state.spotMode === "wishlist" ? " is-on" : "") + '" data-smode="wishlist">' + esc(T.spotWishlist) + "</button>" : "") +
              '<button type="button" class="sd-sh-rail-tab' + (state.spotMode === "topsellers" ? " is-on" : "") + '" data-smode="topsellers">' + esc(T.spotTopSellers) + "</button>" +
            "</div>";

        const list = getSpotlightItems();
        if (!list.length) {
            const lost = idsState((data.spotPools[state.spotMode] || []).slice(0, 6)) === "fail";
            el.innerHTML =
                '<div class="sd-sh-skel-spot' + (lost ? " is-fail" : "") + '">' + (lost ? failMarkup("spot") : "") + "</div>" +
                '<div class="sd-sh-rail-wrap">' +
                  railTabsHtml +
                  '<div class="sd-sh-rail">' + '<div class="sd-sh-rail-item" style="min-height:78px"></div>'.repeat(4) + "</div>" +
                "</div>";
            return;
        }
        if (state.spotIdx >= list.length) state.spotIdx = 0;
        const s = list[state.spotIdx];
        const onW = data.wishlist.has(s.id);
        const genre = genresFor(s, 2);
        const reason = spotReasonFor(s);
        const hasDisc = s.pct > 0 && s.origStr && s.origCents > s.finalCents;
        const priceHtml = hasDisc
            ? '<div class="sd-sh-spot-price discount_prices"><span class="sd-sh-spot-pct">-' + s.pct + '%</span><span class="sd-sh-spot-orig discount_original_price">' + esc(s.origStr) + '</span><span class="sd-sh-spot-final discount_final_price">' + esc(s.finalStr) + "</span></div>"
            : '<div class="sd-sh-spot-price"><span class="sd-sh-spot-final">' + esc(s.finalStr || (s.isFree ? T.free : T.comingSoon)) + "</span></div>";

        el.innerHTML =
            '<div class="sd-sh-spot-main" data-spot-url="' + esc(s.url) + '">' +
              '<img class="sd-sh-spot-bg" src="' + esc(s.hero) + '" data-fb-src="' + esc(s.img) + '" alt="" />' +
              '<div class="sd-sh-spot-scrim"></div>' +
              '<div class="sd-sh-spot-body">' +
                '<div class="sd-sh-spot-left">' +
                  '<div class="sd-sh-spot-kicker">' +
                    '<span class="sd-sh-badge ' + reason.cls + '">' + esc(reason.txt) + "</span>" +
                    (s.isEarlyAccess ? '<span class="sd-sh-badge is-ea">' + esc(T.fEa) + "</span>" : "") +
                    spotRevPill(s) +
                    (genre ? '<span class="sd-sh-spot-genre">' + esc(genre) + "</span>" : "") +
                  "</div>" +
                  '<h1 class="sd-sh-spot-title">' + esc(s.name) + "</h1>" +
                  (s.desc ? '<p class="sd-sh-spot-desc">' + esc(s.desc) + "</p>" : "") +
                "</div>" +
                '<div class="sd-sh-spot-right">' +
                  priceHtml +
                  '<div class="sd-sh-spot-actions">' +
                    '<a class="sd-sh-cta" href="' + esc(s.url) + '">' + esc(T.viewGame) + "</a>" +
                    '<button type="button" class="sd-sh-spot-wish' + (onW ? " is-on" : "") + '" data-wish="' + s.id + '" title="' + esc(onW ? T.wishRem : T.wishAdd) + '">' + (onW ? "★" : "☆") + "</button>" +
                    (!data.owned.has(s.id) ? '<button type="button" class="sd-sh-spot-ign" data-ignore="' + s.id + '" title="' + esc(T.ignoreGame) + '">' + SH_ICO.ignore + "</button>" : "") +
                  "</div>" +
                "</div>" +
              "</div>" +
            "</div>" +
            '<div class="sd-sh-rail-wrap">' +
              railTabsHtml +
              '<div class="sd-sh-rail">' +
                list.map((it, i) => {
                    const r = spotReasonFor(it);
                    const sc = steamScore(it);
                    return (
                        '<button type="button" class="sd-sh-rail-item' + (i === state.spotIdx ? " is-on" : "") + '" data-spot="' + i + '">' +
                          '<img class="sd-sh-rail-thumb" src="' + esc(it.img) + '" alt="" loading="lazy" />' +
                          '<div class="sd-sh-rail-txt">' +
                            '<div class="sd-sh-rail-name">' + esc(it.name) + "</div>" +
                            '<div class="sd-sh-rail-meta">' +
                              '<span class="sd-sh-rail-tag ' + r.cls + '">' + esc(r.txt) + "</span>" +
                              (sc ? '<span class="sd-sh-rail-score' + (sc.off ? " is-off" : "") + '" title="' + esc(sc.tip) + '">' + sc.mark + "</span>" : "") +
                            "</div>" +
                            '<div class="sd-sh-rail-meta">' +
                              '<span class="sd-sh-rail-sub">' +
                                (it.pct > 0 ? '<span class="sd-sh-rail-pct">-' + it.pct + "%</span>" : "") +
                                "<span>" + esc(it.finalStr || (it.isFree ? T.free : T.comingSoon)) + "</span>" +
                              "</span>" +
                            "</div>" +
                          "</div>" +
                        "</button>"
                    );
                }).join("") +
              "</div>" +
            "</div>";
    }

    function syncShelfChrome(scope) {
        if (!rootEl) return;
        const gridId = scope === "cat" ? "#sd-sh-cat-grid" : (scope === "pers" ? "#sd-sh-pers-grid" : "#sd-sh-chart-grid");
        const progId = scope === "cat" ? "#sd-sh-cat-more" : (scope === "pers" ? "#sd-sh-pers-more" : "#sd-sh-chart-more");
        const shelf = rootEl.querySelector(gridId);
        const bar = rootEl.querySelector("#sd-sh-" + scope + "-pager");
        const progWrap = rootEl.querySelector(progId);
        if (!shelf) return;
        const isShelf = shelf.classList.contains("sd-sh-shelf");
        const maxScroll = isShelf ? Math.max(0, shelf.scrollWidth - shelf.clientWidth) : 0;
        const canScroll = maxScroll > 6;
        if (shelf.classList.contains("is-skel") || (data.gridOpening && scope !== "cat")) {
            if (bar) {
                bar.style.display = "";
                bar.querySelectorAll("button").forEach((b) => { b.disabled = true; });
            }
            if (progWrap) progWrap.innerHTML = '<div class="sd-sh-sprog" style="visibility:hidden"><div class="sd-sh-sprog-track"></div></div>';
            return;
        }
        if (bar) {
            bar.style.display = canScroll ? "" : "none";
            const prevB = bar.querySelector('[data-dir="-1"]');
            const nextB = bar.querySelector('[data-dir="1"]');
            if (prevB) prevB.disabled = shelf.scrollLeft <= 4;
            if (nextB) nextB.disabled = shelf.scrollLeft >= maxScroll - 4;
        }
        if (progWrap) {
            if (!canScroll) {
                progWrap.innerHTML = "";
                return;
            }
            const ratio = shelf.clientWidth / Math.max(1, shelf.scrollWidth);
            const pctW = Math.max(18, Math.round(ratio * 100));
            const pctX = Math.round((shelf.scrollLeft / maxScroll) * (100 - pctW));
            const barEl = progWrap.querySelector(".sd-sh-sprog-bar");
            if (barEl) {
                barEl.style.width = pctW + "%";
                barEl.style.transform = "translateX(" + Math.round((pctX / pctW) * 100) + "%)";
            } else {
                progWrap.innerHTML =
                    '<div class="sd-sh-sprog">' +
                      '<div class="sd-sh-sprog-track"><div class="sd-sh-sprog-bar" style="width:' + pctW + '%;transform:translateX(' + Math.round((pctX / pctW) * 100) + '%)"></div></div>' +
                    "</div>";
            }
        }
    }

    function fmtUpcomingDateInfo(it) {
        const now = new Date();
        const todayStart = Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 1000);
        const curY = now.getFullYear();
        const d = it.comingSoonDisplay || "";
        if (it.releaseTs > 0 && d !== "text_tba" && d !== "text_comingsoon" && d !== "date_year") {
            const dt = new Date(it.releaseTs * 1000);
            if (d === "date_month") {
                const lbl = dt.toLocaleDateString(LOCALE, { month: "short", year: "numeric", timeZone: "UTC" });
                return { dateLbl: lbl, pill: lbl, tone: "" };
            }
            if (d === "date_quarter") {
                const q = Math.floor(dt.getUTCMonth() / 3) + 1;
                const lbl = T.relQuarter(q, dt.getUTCFullYear());
                return { dateLbl: lbl, pill: lbl, tone: "" };
            }
            const opts = dt.getFullYear() === curY
                ? { month: "short", day: "numeric" }
                : { month: "short", day: "numeric", year: "numeric" };
            const dateLbl = dt.toLocaleDateString(LOCALE, opts);
            const diffDays = Math.floor((Math.floor(new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()).getTime() / 1000) - todayStart) / 86400);
            if (diffDays <= 0) return { dateLbl: dateLbl, pill: T.relToday, tone: "is-today" };
            if (diffDays === 1) return { dateLbl: dateLbl, pill: T.relTomorrow, tone: "is-soon" };
            if (diffDays <= 14) return { dateLbl: dateLbl, pill: T.relInDays(diffDays), tone: "is-soon" };
            if (diffDays <= 60) return { dateLbl: dateLbl, pill: T.relInDays(diffDays), tone: "" };
            return { dateLbl: dateLbl, pill: T.relInMos(Math.round(diffDays / 30)), tone: "" };
        }
        return { dateLbl: it.releaseText || T.comingSoon, pill: "", tone: "" };
    }

    function posterCardMarkup(it) {
        const info = fmtUpcomingDateInfo(it);
        const genres = genresFor(it, 2);
        const hasBuy = it.isFree || (it.finalCents > 0 && it.finalStr);
        let priceBadge = "";
        if (hasBuy) {
            if (it.pct > 0) {
                priceBadge = '<span class="sd-sh-pprice is-sale"><i>-' + it.pct + '%</i><b>' + esc(it.finalStr) + "</b></span>";
            } else if (it.isFree) {
                priceBadge = '<span class="sd-sh-pprice"><b>' + esc(T.pFree) + "</b></span>";
            } else {
                priceBadge = '<span class="sd-sh-pprice"><b>' + esc(it.finalStr) + "</b></span>";
            }
        }
        return (
            '<a class="sd-sh-pcard" href="' + esc(it.url) + '" data-ds-appid="' + it.id + '">' +
              '<div class="sd-sh-pmedia">' +
                '<img src="' + esc(it.portrait || it.img) + '" data-fb-src="' + esc(it.img) + '" alt="" loading="lazy" decoding="async" />' +
                (info.pill ? '<span class="sd-sh-pcd ' + info.tone + '">' + esc(info.pill) + "</span>" : "") +
                priceBadge +
              "</div>" +
              '<div class="sd-sh-pinfo">' +
                '<div class="sd-sh-pdate">' + esc(info.dateLbl) + "</div>" +
                '<h3 class="sd-sh-pname" title="' + esc(it.name) + '">' + esc(it.name) + "</h3>" +
                '<div class="sd-sh-pmeta">' + esc(genres || (it.isEarlyAccess ? T.fEa : "\u00a0")) + "</div>" +
              "</div>" +
            "</a>"
        );
    }

    function failMarkup(scope) {
        return '<div class="sd-sh-empty is-fail" role="status"><span>' + esc(T.shelfFail) + "</span>" +
            '<button type="button" class="sd-sh-retry" data-action="retry" data-scope="' + scope + '">' + esc(T.downRetry) + "</button></div>";
    }
    function syncDown() {
        if (!rootEl) return;
        const down = !net.ok && (net.bad >= 2 || net.slow);
        const kind = !down ? "" : net.bad >= 2 ? "down" : "slow";
        if ((rootEl.dataset.down || "") === kind) return;
        const old = rootEl.querySelector("#sd-sh-down");
        if (old) old.remove();
        if (!kind) { delete rootEl.dataset.down; return; }
        rootEl.dataset.down = kind;
        const el = document.createElement("div");
        el.id = "sd-sh-down";
        el.setAttribute("role", "status");
        el.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              (kind === "slow" ? '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
                : '<path d="M17.5 19a4.5 4.5 0 0 0 2.6-8.2M8.6 5.1A7 7 0 0 1 16.7 10h.8M6 7.8A6 6 0 0 0 7 19h9M3 3l18 18"/>') +
            "</svg>" +
            '<div class="sd-sh-down-t">' + esc(kind === "slow" ? T.slowTitle : T.downTitle) + "</div>" +
            '<div class="sd-sh-down-s">' + esc(kind === "slow" ? T.slowText : T.downText) + "</div>" +
            '<div class="sd-sh-down-b">' +
              '<button type="button" class="sd-sh-cta" data-action="retry" data-scope="page">' + esc(T.downRetry) + "</button>" +
              '<button type="button" class="sd-sh-more" data-action="classic">' + esc(T.downClassic) + "</button>" +
            "</div>";
        const top = rootEl.querySelector("#sd-sh-top-host");
        if (top) top.after(el); else rootEl.prepend(el);
    }
    function retry(scope) {
        if (scope === "page") { location.reload(); return; }
        if (scope === "spot") {
            hydrateIds((data.spotPools[state.spotMode] || []).slice(0, 6), true).then(renderSpotlight);
            renderSpotlight();
        } else if (scope === "main") {
            if (hasMainActiveFilters()) { data.mainQuery.key = ""; triggerMainUpdate(false); }
            else if (state.tab !== "foryou") { data.tabs[state.tab].fetched = false; fetchTabQuery(state.tab, false); }
            else { hydrateIds(data.tabs.foryou.ids.slice(0, 24), false).then(renderChartGrid); renderChartGrid(); }
        } else if (scope === "cat") {
            data.catQuery.key = "";
            triggerCatUpdate(false);
        } else if (scope === "pers") {
            if (state.pTab === "under10") { data.under10Ready = false; ensurePersonalTab("under10"); }
            else if (state.pTab === "upcoming_wish") { data.upcomingWishReady = false; ensurePersonalTab("upcoming_wish"); }
            else { hydrateIds(data.deepIds.slice(0, 20), false).then(renderPersonalAndBottom); renderPersonalAndBottom(); }
        } else if (scope === "charts") {
            data.charts.failed[state.chartTab] = false;
            ensureChartTab(state.chartTab);
        }
    }

    function renderPosterShelfInto(el, items, loading, scope, emptyMsg, failed) {
        if (loading && !items.length) {
            el.className = "sd-sh-pgrid-skel";
            el.innerHTML = '<div class="sd-sh-pskel"></div>'.repeat(Number(getComputedStyle(document.documentElement).getPropertyValue("--sd-store-posters")) || 6);
            syncShelfChrome(scope);
            return;
        }
        if (!items.length) {
            el.className = "";
            el.innerHTML = failed ? failMarkup(scope) : '<div class="sd-sh-empty">' + esc(emptyMsg || T.emptyTitle) + "</div>";
            syncShelfChrome(scope);
            return;
        }
        el.className = "sd-sh-shelf is-one-row is-poster";
        el.innerHTML = items.map((it) => posterCardMarkup(it)).join("");
        el.scrollLeft = 0;
        requestAnimationFrame(() => syncShelfChrome(scope));
    }

    function renderShelfInto(el, items, loading, skelCount, scope, forceOneRow, emptyMsg, failed) {
        if (loading && !items.length) {
            el.className = "sd-sh-shelf is-skel" + ((forceOneRow || skelCount <= 4) ? " is-one-row" : "");
            el.innerHTML = '<div class="sd-sh-skel"></div>'.repeat(skelCount);
            syncShelfChrome(scope);
            return;
        }
        if (!items.length) {
            el.className = "";
            el.innerHTML = failed ? failMarkup(scope) : '<div class="sd-sh-empty">' + esc(emptyMsg || T.emptyTitle) + "</div>";
            syncShelfChrome(scope);
            return;
        }
        el.className = "sd-sh-shelf" + ((forceOneRow || items.length <= 4) ? " is-one-row" : "");
        el.innerHTML = items.map((it) => cardMarkup(it, null)).join("");
        el.scrollLeft = 0;
        requestAnimationFrame(() => syncShelfChrome(scope));
        const bulk = items.filter((it) => it && it.id && !it.isComingSoon).map((it) => ({ id: it.id, rel: it.releaseTs }));
        if (bulk.length) {
            gameData().then((g) => g && g.prefetch && g.prefetch(bulk, {
                onBatch: (map) => { if (map) map.forEach((row, id) => hoverMetaMap.set(id, row)); },
            }));
        }
    }

    function renderChartGrid() {
        const grid = rootEl && rootEl.querySelector("#sd-sh-chart-grid");
        const specialsLink = rootEl && rootEl.querySelector("#sd-sh-tab-specials");
        if (!grid) return;
        stopHoverPreview();
        rootEl.querySelectorAll('#sd-sh-main-tabs .sd-sh-tab').forEach((b) => b.classList.toggle("is-on", b.dataset.tab === state.tab));
        if (specialsLink) specialsLink.style.display = state.tab === "deals" ? "" : "none";
        renderFilterPopover("main", sliderDragging === "main");
        renderActiveChips("main");

        const filtered = hasMainActiveFilters();
        const slot = filtered ? data.mainQuery : data.tabs[state.tab];
        const cap = Math.min(32, Math.max(slot.shown, 24));
        let items = [];
        for (let i = 0; i < slot.ids.length && items.length < cap; i++) {
            const it = data.items.get(slot.ids[i]);
            if (!it || data.ignored.has(it.id)) continue;
            if (!filtered && ((state.mainF.hideVr && it.isVrOnly) || (state.mainF.hideIap && it.hasIap) || (state.mainF.hide18 && isAdult(it.marks)))) continue;
            items.push(it);
        }
        const st = items.length ? "" : idsState(slot.ids.slice(0, cap));
        const opening = data.gridOpening && !filtered && state.tab === "foryou" && st !== "fail" && items.length < 8;
        if (opening) items = [];
        renderShelfInto(grid, items, slot.loading || st === "wait" || opening, 8, "main", false, "", slot.failed || st === "fail");

        if (!filtered && state.tab === "foryou" && !data.forYouWarmed && slot.ids.length > items.length && items.length < 24) {
            const moreIds = slot.ids.slice(0, 24).filter((id) => !data.items.get(id) && !data.triedHydrate.has(id));
            if (moreIds.length) {
                data.forYouWarmed = true;
                hydrateIds(moreIds, false).then((added) => { if (added > 0 && !hasMainActiveFilters() && state.tab === "foryou") renderChartGrid(); });
            }
        }
    }

    function renderCategoryDrawer() {
        const drawer = rootEl && rootEl.querySelector("#sd-sh-cat-drawer");
        if (!drawer) return;
        rootEl.querySelectorAll(".sd-sh-gtile[data-genre]").forEach((b) => {
            b.classList.toggle("is-on", b.dataset.genre === state.catKey);
        });
        const g = GENRE_BY_KEY.get(state.catKey);
        if (!g) {
            drawer.style.display = "none";
            if (state.openPop === "cat") state.openPop = "";
            return;
        }
        drawer.style.display = "";
        const titleEl = drawer.querySelector("#sd-sh-cat-title");
        if (titleEl) {
            const countStr = data.catQuery.total > 0 ? T.gamesCount(data.catQuery.total) : "";
            titleEl.innerHTML = esc(genreLabel(g)) + (countStr ? " <span>" + esc(countStr) + "</span>" : "");
        }
        const subBar = drawer.querySelector("#sd-sh-cat-subbar");
        if (subBar) {
            const subPills = g.subs.map((tid) => {
                const lbl = tagLabel(tid);
                if (!lbl) return "";
                const on = state.catF.subTags.indexOf(tid) >= 0;
                return '<button type="button" class="sd-sh-subpill' + (on ? " is-on" : "") + '" data-sub="' + tid + '">' + esc(lbl) + "</button>";
            }).join("");
            subBar.innerHTML =
                '<button type="button" class="sd-sh-subpill' + (state.catF.subTags.length === 0 ? " is-on" : "") + '" data-sub="0">' + esc(T.subAll) + "</button>" +
                subPills;
        }
        drawer.querySelectorAll('#sd-sh-cat-tabs .sd-sh-tab').forEach((b) => b.classList.toggle("is-on", b.dataset.ctab === state.catTab));
        renderFilterPopover("cat", sliderDragging === "cat");
        renderActiveChips("cat");

        const grid = drawer.querySelector("#sd-sh-cat-grid");
        const slot = data.catQuery;
        const cap = Math.min(36, Math.max(slot.shown, 24));
        const items = [];
        for (let i = 0; i < slot.ids.length && items.length < cap; i++) {
            const it = data.items.get(slot.ids[i]);
            if (!it || data.ignored.has(it.id)) continue;
            items.push(it);
        }
        renderShelfInto(grid, items, slot.loading, 8, "cat", false, "", slot.failed);
    }

    async function ensurePersonalTab(tabKey) {
        syncDynamicStore();
        if (tabKey === "under10") {
            if (data.under10Ready || data.under10Loading) return;
            data.under10Loading = true;
            data.under10Failed = false;
            renderPersonalAndBottom();
            try {
                if (data.under10RawIds.length) await hydrateIds(data.under10RawIds.slice(0, 30), false);
                const pickGems = (minScore) => {
                    const out = [];
                    const seen = new Set();
                    const addIf = (id) => {
                        if (seen.has(id) || data.owned.has(id) || data.ignored.has(id)) return;
                        const it = data.items.get(id);
                        if (!it || it.isFree || !it.finalCents || it.finalCents > data.underCapCents) return;
                        if (it.revPct < minScore) return;
                        seen.add(id);
                        out.push(it);
                    };
                    data.under10RawIds.forEach(addIf);
                    data.items.forEach((_, id) => addIf(id));
                    out.sort((a, b) => (sortScore(b) - sortScore(a)) || (b.revCount - a.revCount));
                    return out.slice(0, 20).map((it) => it.id);
                };
                let gems = pickGems(80);
                if (gems.length < 12) {
                    const req = JSON.stringify({
                        query: { start: 0, count: 80, sort: 20, filters: { type_filters: { include_games: true }, released_only: true, price_filters: { exclude_free_items: true } } },
                        context: { language: data.language, country_code: data.country },
                        data_request: { include_assets: true, include_reviews: true, include_release: true, include_trailers: true, include_tag_count: 10 },
                    });
                    const r = await fetchT("https://api.steampowered.com/IStoreQueryService/Query/v1?input_json=" + encodeURIComponent(req));
                    if (r.ok) {
                        const j = await r.json();
                        ((j && j.response && j.response.store_items) || []).forEach((raw) => normalizeApiItem(raw));
                    } else data.under10Failed = true;
                    gems = pickGems(80);
                    if (gems.length < 8) gems = pickGems(70);
                }
                data.under10Ids = gems;
            } catch (e) { data.under10Failed = true; } finally {
                data.under10Ready = true;
                data.under10Loading = false;
                renderPersonalAndBottom();
            }
            return;
        }
        if (tabKey === "upcoming_wish") {
            if (data.upcomingWishReady || data.upcomingWishLoading) return;
            data.upcomingWishLoading = true;
            renderPersonalAndBottom();
            try {
                data.upcomingWishIds = await hydrateFullWishlistUpcoming();
            } catch (e) {} finally {
                data.upcomingWishReady = true;
                data.upcomingWishLoading = false;
                renderPersonalAndBottom();
            }
            return;
        }
        const missing = data.deepIds.slice(0, 20).filter((id) => !data.items.get(id) && !data.triedHydrate.has(id));
        if (data.deepFocusId && !data.items.get(data.deepFocusId) && !data.triedHydrate.has(data.deepFocusId)) missing.unshift(data.deepFocusId);
        if (missing.length) hydrateIds(missing, false).then((added) => { if (added > 0) renderPersonalAndBottom(); });
    }

    function renderPersonalAndBottom() {
        const pSec = rootEl && rootEl.querySelector("#sd-sh-personal");
        if (!pSec) return;

        const hasBecause = data.deepIds.length >= 2;
        const hasWish = data.wishlist.size > 0;
        if (!state.pTabChosen && hasBecause) state.pTab = "because";
        if (state.pTab === "because" && !hasBecause) state.pTab = "under10";
        if (state.pTab === "upcoming_wish" && !hasWish) state.pTab = hasBecause ? "because" : "under10";
        if (state.pTab === "under10" && !data.under10Ready && !data.under10Loading) {
            ensurePersonalTab("under10");
            return;
        }

        const focusItem = data.deepFocusId ? data.items.get(data.deepFocusId) : null;
        const becauseBtn = pSec.querySelector('[data-ptab="because"]');
        const under10Btn = pSec.querySelector('[data-ptab="under10"]');
        const wishBtn = pSec.querySelector('[data-ptab="upcoming_wish"]');
        const ctxLink = pSec.querySelector("#sd-sh-pers-link");

        if (becauseBtn) {
            becauseBtn.style.display = hasBecause ? "" : "none";
            becauseBtn.textContent = focusItem ? T.becausePlayed(focusItem.name) : T.becauseFallback;
        }
        if (under10Btn) under10Btn.textContent = T.tabUnder10(data.underCapLabel);
        if (wishBtn) wishBtn.style.display = hasWish ? "" : "none";
        pSec.querySelectorAll('#sd-sh-pers-tabs .sd-sh-tab').forEach((b) => b.classList.toggle("is-on", b.dataset.ptab === state.pTab));

        if (ctxLink) {
            if (state.pTab === "because") { ctxLink.href = "https://store.steampowered.com/explore/"; ctxLink.textContent = T.discoveryQueue; }
            else if (state.pTab === "under10") { ctxLink.href = "https://store.steampowered.com/specials"; ctxLink.textContent = T.allSpecials; }
            else { ctxLink.href = "https://store.steampowered.com/wishlist/?sort=releasedate"; ctxLink.textContent = T.openWishlist; }
        }

        const grid = pSec.querySelector("#sd-sh-pers-grid");
        let items = [], loading = false, failed = false, emptyMsg = T.emptyTitle;
        if (state.pTab === "because") {
            const spotSet = new Set(getSpotlightItems().map((i) => i.id));
            for (let i = 0; i < data.deepIds.length && items.length < 20; i++) {
                const id = data.deepIds[i];
                if (spotSet.has(id) || data.ignored.has(id)) continue;
                const it = data.items.get(id);
                if (it) items.push(it);
            }
            if (!items.length && data.deepIds.length) {
                failed = idsState(data.deepIds.slice(0, 20)) === "fail";
                loading = !failed;
            }
        } else if (state.pTab === "under10") {
            loading = data.under10Loading;
            failed = !!data.under10Failed;
            for (let i = 0; i < data.under10Ids.length && items.length < 20; i++) {
                const id = data.under10Ids[i];
                if (data.ignored.has(id)) continue;
                const it = data.items.get(id);
                if (it) items.push(it);
            }
        } else {
            loading = data.upcomingWishLoading;
            failed = !!data.upcomingWishFailed;
            emptyMsg = T.emptyUpcomingWish;
            for (let i = 0; i < data.upcomingWishIds.length && items.length < 36; i++) {
                const id = data.upcomingWishIds[i];
                if (data.ignored.has(id)) continue;
                const it = data.items.get(id);
                if (!it) continue;
                if ((state.mainF.hideVr && it.isVrOnly) || (state.mainF.hideIap && it.hasIap)) continue;
                items.push(it);
            }
        }

        pSec.style.display = "";
        if (state.pTab === "upcoming_wish") {
            renderPosterShelfInto(grid, items, loading, "pers", emptyMsg, failed);
        } else {
            renderShelfInto(grid, items, loading, 4, "pers", true, emptyMsg, failed);
        }
    }

    function fmtNum(n) {
        return Number(n || 0).toLocaleString(LOCALE);
    }

    function fmtCompactNum(n) {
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
        return Number(n).toLocaleString(LOCALE);
    }

    function applyCcuRanks(ranks, rollup, saveCache) {
        if (!Array.isArray(ranks) || !ranks.length) return;
        const rows = [];
        data.top100Map.clear();
        for (let i = 0; i < ranks.length; i++) {
            const r = ranks[i];
            if (!r) continue;
            const id = Number(r.appid || r.id);
            const rk = Number(r.rank || (i + 1));
            const ccu = Number(r.concurrent_in_game != null ? r.concurrent_in_game : r.ccu) || 0;
            const pk = Number(r.peak_in_game != null ? r.peak_in_game : r.pk) || ccu;
            if (!id) continue;
            rows.push({ rank: rk, appid: id, ccu: ccu, peak: pk });
            data.top100Map.set(id, { rank: rk, ccu: ccu, peak: pk });
        }
        data.charts.ccu.rows = rows;
        data.charts.ccu.rollup = Number(rollup || 0);
        data.charts.ccu.loaded = true;
        if (saveCache) {
            try {
                const slim = rows.map((x) => ({ r: x.rank, id: x.appid, ccu: x.ccu, pk: x.peak }));
                sessionStorage.setItem(TOP100_SS_KEY, JSON.stringify({ at: Date.now(), rollup: data.charts.ccu.rollup, list: slim }));
            } catch (e) {}
        }
    }

    async function loadLiveChartsCcu() {
        const slot = data.charts.ccu;
        if (slot.loaded || slot.loading) return;
        try {
            const raw = JSON.parse(sessionStorage.getItem(TOP100_SS_KEY) || "null");
            if (raw && Array.isArray(raw.list) && raw.list.length && (Date.now() - (raw.at || 0)) < TOP100_TTL) {
                applyCcuRanks(raw.list, raw.rollup, false);
                await hydrateChartSlice("ccu", state.chartShown);
                renderLiveChartsSection();
                return;
            }
        } catch (e) {}
        slot.loading = true;
        renderLiveChartsSection();
        try {
            const inp = JSON.stringify({ context: { language: data.language, country_code: data.country } });
            const r = await fetchT("https://api.steampowered.com/ISteamChartsService/GetGamesByConcurrentPlayers/v1?input_json=" + encodeURIComponent(inp));
            if (r.ok) {
                const j = await r.json();
                const resp = j && j.response;
                if (resp && Array.isArray(resp.ranks) && resp.ranks.length) {
                    applyCcuRanks(resp.ranks, resp.last_update, true);
                    await hydrateChartSlice("ccu", state.chartShown);
                }
            }
            data.charts.failed.ccu = !r.ok;
        } catch (e) { data.charts.failed.ccu = true; } finally {
            slot.loading = false;
            renderLiveChartsSection();
            renderChartGrid();
            renderPersonalAndBottom();
        }
    }

    function buildRecentReleaseMonths() {
        const now = new Date();
        const out = [];
        for (let m = 1; m <= 4; m++) {
            const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - m, 1, 0, 0, 0));
            const ts = Math.floor(d.getTime() / 1000);
            const label = d.toLocaleDateString(LOCALE, { month: "long", year: "numeric", timeZone: "UTC" });
            out.push({ ts: ts, label: label });
        }
        return out;
    }

    async function loadTopSellerCountries() {
        const w = data.charts.weekly;
        if (w.countriesLoaded) return;
        w.countriesLoaded = true;
        try {
            const inp = JSON.stringify({ language: data.language });
            const r = await fetchT("https://api.steampowered.com/IStoreTopSellersService/GetCountryList/v1?input_json=" + encodeURIComponent(inp));
            if (!r.ok) return;
            const j = await r.json();
            const list = (j && j.response && j.response.countries) || [];
            w.countries = list
                .map((c) => ({ code: String(c.country_code || "").toUpperCase(), name: String(c.name || "") }))
                .filter((c) => c.code && c.name)
                .sort((a, b) => a.name.localeCompare(b.name, LOCALE));
            if (state.chartTab === "weekly") renderLiveChartsSection();
        } catch (e) {}
    }

    function chartCountryLabel(cc) {
        if (!cc) return T.chartsGlobal;
        const hit = data.charts.weekly.countries.find((c) => c.code === cc);
        return hit ? hit.name : cc;
    }

    function getLiveCcu(appid) {
        const t = data.top100Map.get(appid);
        if (t && t.ccu > 0) return t.ccu;
        return data.ccuCache.has(appid) ? data.ccuCache.get(appid) : -1;
    }

    async function fetchLiveCcuBatch(appids) {
        const todo = [];
        for (let i = 0; i < appids.length; i++) {
            const id = Number(appids[i]);
            if (!id || data.top100Map.has(id) || data.ccuCache.has(id) || data.ccuPending.has(id)) continue;
            todo.push(id);
            data.ccuPending.add(id);
        }
        if (!todo.length) return 0;
        let fetched = 0;
        let idx = 0;
        const worker = async () => {
            while (idx < todo.length) {
                const id = todo[idx++];
                try {
                    const r = await fetchT("https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1?appid=" + id + "&t=" + Date.now());
                    if (r.ok) {
                        const j = await r.json();
                        const cnt = (j && j.response && j.response.result === 1) ? Number(j.response.player_count || 0) : 0;
                        data.ccuCache.set(id, cnt);
                        fetched++;
                    } else {
                        data.ccuCache.set(id, 0);
                    }
                } catch (e) {
                    data.ccuCache.set(id, 0);
                } finally {
                    data.ccuPending.delete(id);
                }
            }
        };
        const workers = [];
        for (let w = 0; w < Math.min(6, todo.length); w++) workers.push(worker());
        await Promise.all(workers);
        return fetched;
    }

    function getActiveReleaseRows() {
        const slot = data.charts.releases;
        const mo = slot.months[slot.monthIdx];
        const entry = mo ? slot.byTs.get(mo.ts) : null;
        if (!entry) return [];
        const tierNum = Number(state.relTier) || 1;
        const list = (entry.games || []).filter((r) => r.tier === tierNum);
        return list.length ? list : (entry.games || []);
    }

    async function hydrateChartSlice(tabKey, count) {
        let ids = [];
        if (tabKey === "ccu") {
            ids = data.charts.ccu.rows.slice(0, count).map((r) => r.appid);
        } else if (tabKey === "releases") {
            const list = getActiveReleaseRows();
            ids = list.slice(0, Math.max(26, count)).map((r) => r.appid);
        } else {
            return;
        }
        const need = ids.filter((id) => !data.items.get(id));
        const tasks = [];
        if (need.length) {
            tasks.push((async () => {
                for (let i = 0; i < need.length; i += 50) await hydrateIds(need.slice(i, i + 50), false);
            })());
        }
        if (tabKey === "releases" && ids.length) {
            tasks.push(fetchLiveCcuBatch(ids));
        }
        if (tasks.length) await Promise.all(tasks);
    }

    async function ensureChartTab(tabKey) {
        if (tabKey === "ccu") {
            if (!data.charts.ccu.loaded) await loadLiveChartsCcu();
            else { await hydrateChartSlice("ccu", state.chartShown); renderLiveChartsSection(); }
            return;
        }
        if (tabKey === "weekly") {
            loadTopSellerCountries();
            const w = data.charts.weekly;
            const cc = (state.chartCountry || "").toUpperCase();
            if (w.byCountry.has(cc)) { renderLiveChartsSection(); return; }
            if (w.loading) return;
            w.loading = true;
            renderLiveChartsSection();
            try {
                const inp = JSON.stringify({
                    country_code: cc,
                    context: { language: data.language, country_code: data.country },
                    page_count: 100,
                    data_request: { include_assets: true, include_reviews: true, include_release: true, include_tag_count: 8 },
                });
                const r = await fetchT("https://api.steampowered.com/IStoreTopSellersService/GetWeeklyTopSellers/v1?input_json=" + encodeURIComponent(inp));
                if (r.ok) {
                    const j = await r.json();
                    const resp = j && j.response;
                    const startDate = Number((resp && resp.start_date) || 0);
                    const ranks = (resp && resp.ranks) || [];
                    const rows = ranks.map((x, idx) => {
                        if (x && x.item) normalizeApiItem(x.item);
                        const id = Number((x && x.appid) || (x && x.item && x.item.appid) || 0);
                        return {
                            rank: Number((x && x.rank) || (idx + 1)),
                            appid: id,
                            lastRank: Number((x && x.last_week_rank) || 0),
                            weeks: Number((x && x.consecutive_weeks) || 1),
                            isNew: Boolean(x && (x.first_top100 || !x.last_week_rank)),
                        };
                    }).filter((x) => x.appid > 0);
                    w.byCountry.set(cc, { rows: rows, startDate: startDate });
                }
                data.charts.failed.weekly = !r.ok;
            } catch (e) { data.charts.failed.weekly = true; } finally {
                w.loading = false;
                renderLiveChartsSection();
            }
            return;
        }
        if (tabKey === "deck") {
            const slot = data.charts.deck;
            if (slot.loaded) { await hydrateChartSlice("deck", state.chartShown); renderLiveChartsSection(); return; }
            if (slot.loading) return;
            slot.loading = true;
            renderLiveChartsSection();
            try {
                const inp = JSON.stringify({ top_played_period: 2, context: { language: data.language, country_code: data.country } });
                const r = await fetchT("https://api.steampowered.com/ISteamChartsService/GetMostPlayedSteamDeckGames/v1?input_json=" + encodeURIComponent(inp));
                if (r.ok) {
                    const j = await r.json();
                    const ranks = (j && j.response && j.response.ranks) || [];
                    slot.rows = ranks.map((x, idx) => ({
                        rank: Number((x && x.rank) || (idx + 1)),
                        appid: Number((x && x.appid) || 0),
                        lastRank: Number((x && x.last_period_rank) || 0),
                    })).filter((x) => x.appid > 0);
                    slot.loaded = true;
                    await hydrateChartSlice("deck", state.chartShown);
                }
            } catch (e) {} finally {
                slot.loading = false;
                renderLiveChartsSection();
            }
            return;
        }
        if (tabKey === "releases") {
            const slot = data.charts.releases;
            if (!slot.initDone) {
                slot.months = buildRecentReleaseMonths();
                slot.monthIdx = 0;
                slot.initDone = true;
            }
            const curMo = slot.months[slot.monthIdx];
            if (!curMo) return;
            if (slot.byTs.has(curMo.ts)) {
                await hydrateChartSlice("releases", state.chartShown);
                renderLiveChartsSection();
                return;
            }
            if (slot.loading) return;
            slot.loading = true;
            renderLiveChartsSection();
            try {
                const mapList = (raw) => (raw || []).map((x, idx) => ({
                    rank: idx + 1,
                    appid: Number(x && x.appid) || 0,
                    tier: Number(x && x.app_release_rank) || 3,
                    relTs: Number(x && x.rtime_release) || 0,
                })).filter((x) => x.appid > 0);
                const fetchMonth = async (ts) => {
                    const inp = JSON.stringify({ rtime_month: ts, include_dlc: false });
                    const r = await fetchT("https://api.steampowered.com/ISteamChartsService/GetMonthTopAppReleases/v1?input_json=" + encodeURIComponent(inp));
                    if (!r.ok) throw new Error("http " + r.status);
                    const j = await r.json();
                    const resp = (j && j.response) || {};
                    return {
                        games: mapList(resp.top_combined_app_and_dlc_releases),
                    };
                };
                let entry = await fetchMonth(curMo.ts);
                if (!entry.games.length && slot.monthIdx === 0 && slot.months.length > 1) {
                    slot.months.shift();
                    const nextMo = slot.months[0];
                    if (nextMo) entry = await fetchMonth(nextMo.ts);
                }
                const activeMo = slot.months[slot.monthIdx];
                if (activeMo) {
                    slot.byTs.set(activeMo.ts, entry);
                    if (slot.months.length > 3) slot.months = slot.months.slice(0, 3);
                }
                data.charts.failed.releases = false;
                await hydrateChartSlice("releases", state.chartShown);
            } catch (e) { data.charts.failed.releases = true; } finally {
                slot.loading = false;
                renderLiveChartsSection();
            }
        }
    }

    function chartDeltaHtml(rank, lastRank, isNew) {
        if (isNew || !lastRank) return '<span class="sd-sh-ch-d is-new">' + esc(T.chartsNew) + "</span>";
        const diff = lastRank - rank;
        if (diff > 0) return '<span class="sd-sh-ch-d is-up">▲ ' + diff + "</span>";
        if (diff < 0) return '<span class="sd-sh-ch-d is-dn">▼ ' + Math.abs(diff) + "</span>";
        return '<span class="sd-sh-ch-d is-eq">—</span>';
    }

    function chartReviewCellHtml(it) {
        const s = steamScore(it);
        if (!s) return '<div class="sd-sh-ch-rev is-empty"><span class="sd-sh-ch-dash">—</span></div>';
        return (
            '<div class="sd-sh-ch-rev' + (s.off ? " is-off" : "") + '" title="' + esc(s.tip) + '">' + (s.ring || s.face) +
              '<div class="sd-sh-ch-rev-txt">' + (s.ring ? "" : '<span class="sd-sh-ch-rev-pct">' + s.txt + "</span>") + '<span class="sd-sh-ch-rev-cnt">' + esc(fmtShortRevCnt(it.revCount)) + '</span></div>' +
            '</div>'
        );
    }

    const critMap = new Map(), critQueue = [];
    let critObserver = null, critWorkers = 0;
    function chartCritHtml(meta) {
        const dash = '<span class="sd-sh-ch-dash">—</span>';
        const pill = (v, isOc, tip) => (v > 0
            ? '<span class="sd-sh-dpill ' + (isOc ? "is-oc" : "is-mc") + ' is-score"' + scoreInk(v) + ' title="' + esc(tip) + '">' + (isOc ? SH_ICO.oc : SH_ICO.mc) + "<span>" + outOf10(v) + "</span></span>"
            : dash);
        if (!meta) return "<span>" + dash + "</span><span>" + dash + "</span>";
        return "<span>" + pill(meta.mc, false, T.mcTip(outOf10(meta.mc)) + sourced(meta.mcSay)) + "</span><span>" + pill(meta.oc, true, T.ocTip(outOf10(meta.oc), meta.ocCnt) + sourced(meta.ocSay)) + "</span>";
    }
    function observeChartRows(box) {
        if (critObserver) critObserver.disconnect();
        critObserver = null;
        critQueue.length = 0;
        if (!box || !window.IntersectionObserver) return;
        const run = async () => {
            critWorkers++;
            try {
                while (critQueue.length) {
                    const id = critQueue.shift();
                    const g = await gameData();
                    const meta = g ? await g.get(id, { times: false }) : null;
                    if (!meta) continue;
                    critMap.set(id, meta);
                    const cell = rootEl && rootEl.querySelector('.sd-sh-ch-row[data-ds-appid="' + id + '"] .sd-sh-ch-crit');
                    if (cell) cell.innerHTML = chartCritHtml(meta);
                }
            } catch (e) {} finally { critWorkers--; }
        };
        critObserver = new IntersectionObserver((entries) => {
            entries.forEach((en) => {
                if (!en.isIntersecting) return;
                critObserver.unobserve(en.target);
                critQueue.push(Number(en.target.dataset.dsAppid));
            });
            while (critWorkers < 3 && critQueue.length > critWorkers) run();
        }, { rootMargin: "120px 0px" });
        box.querySelectorAll(".sd-sh-ch-row").forEach((r) => { if (!critMap.has(Number(r.dataset.dsAppid))) critObserver.observe(r); });
    }

    function chartPriceCellHtml(it) {
        if (!it) return '<div class="sd-sh-ch-price"><span class="sd-sh-ch-dash">—</span></div>';
        const onW = data.wishlist.has(it.id);
        const owned = data.owned.has(it.id);
        const hasDisc = it.pct > 0 && it.finalStr;
        const tip = (hasDisc && it.origStr && it.origCents > it.finalCents)
            ? (' title="' + esc((TR ? "Normal: " : "Regular: ") + it.origStr) + '"') : "";
        const finalTxt = it.finalStr || (it.isFree ? T.free : T.comingSoon);
        const cartHtml = cartBtnMarkup(it);
        const isIgn = data.ignored.has(it.id);
        const wishHtml = owned ? "" : '<button type="button" class="sd-sh-wishbtn' + (onW ? " is-on" : "") + '" data-wish="' + it.id + '" title="' + esc(onW ? T.wishRem : T.wishAdd) + '">' + (onW ? "★" : "☆") + "</button>";
        const ignHtml = owned ? "" : '<button type="button" class="sd-sh-ignbtn' + (isIgn ? " is-on" : "") + '" data-ignore="' + it.id + '" title="' + esc(isIgn ? T.undo : T.ignoreGame) + '">' + SH_ICO.ignore + "</button>";
        const hasActs = Boolean(cartHtml || wishHtml || ignHtml);
        const mutedCls = (!it.finalCents && (it.isFree || it.isComingSoon)) ? " is-free" : "";
        return (
            '<div class="sd-sh-ch-price' + (hasActs ? " has-acts" : "") + '"' + tip + '>' +
              '<div class="sd-sh-ch-pstd">' +
                (hasDisc ? '<span class="sd-sh-pct">-' + it.pct + '%</span>' : '') +
                '<span class="sd-sh-ch-pfinal discount_final_price' + mutedCls + '">' + esc(finalTxt) + '</span>' +
              '</div>' +
              (hasActs ? (
                  '<div class="sd-sh-ch-pact">' +
                    '<span class="sd-sh-ch-pfinal discount_final_price' + mutedCls + '">' + esc(finalTxt) + '</span>' +
                    cartHtml + wishHtml + ignHtml +
                  '</div>'
              ) : '') +
            '</div>'
        );
    }

    function renderLiveChartsSection() {
        const sec = rootEl && rootEl.querySelector("#sd-sh-charts");
        if (!sec) return;

        const tab = state.chartTab;
        sec.querySelectorAll("#sd-sh-ch-tabs .sd-sh-tab").forEach((b) => b.classList.toggle("is-on", b.dataset.chtab === tab));

        const metaEl = sec.querySelector("#sd-sh-ch-meta");
        const monthsEl = sec.querySelector("#sd-sh-ch-months");
        const boxEl = sec.querySelector("#sd-sh-ch-box");
        const footEl = sec.querySelector("#sd-sh-ch-foot");
        if (!boxEl) return;

        const ccCur = (state.chartCountry || "").toUpperCase();
        const weeklyEntry = data.charts.weekly.byCountry.get(ccCur) || null;

        if (metaEl) {
            if (tab === "ccu" && data.charts.ccu.rows.length) {
                let sum = 0;
                data.charts.ccu.rows.forEach((r) => { sum += r.ccu; });
                metaEl.innerHTML = '<span class="sd-sh-ch-livepill"><i class="sd-sh-live-dot"></i>' + esc(T.chartsTotalLive(fmtCompactNum(sum))) + "</span>";
            } else if (tab === "weekly") {
                const dtHtml = (weeklyEntry && weeklyEntry.startDate)
                    ? '<span class="sd-sh-ch-subpill">' + esc(T.chartsWeekOf(new Date(weeklyEntry.startDate * 1000).toLocaleDateString(LOCALE, { month: "short", day: "numeric" }))) + "</span>"
                    : "";
                const userCc = (data.country || "US").toUpperCase();
                const allC = data.charts.weekly.countries;
                const pinned = [{ code: "", name: T.chartsGlobal }];
                const userHit = allC.find((c) => c.code === userCc);
                if (userHit) pinned.push(userHit);
                else if (userCc) pinned.push({ code: userCc, name: userCc });
                const rest = allC.filter((c) => c.code !== userCc);
                const opts = pinned.concat(rest);
                const popHtml = state.chartCcOpen ? (
                    '<div class="sd-sh-ch-ccpop is-open">' +
                      '<div class="sd-sh-pop-head"><span class="sd-sh-pop-title">' + esc(T.chartsRegionTitle) + '</span></div>' +
                      '<div class="sd-sh-ch-ccgrid">' +
                        opts.map((c) =>
                            '<button type="button" class="sd-sh-ch-ccopt' + (c.code === ccCur ? " is-on" : "") + '" data-chcc="' + esc(c.code) + '">' + esc(c.name) + "</button>"
                        ).join("") +
                      "</div>" +
                    "</div>"
                ) : "";
                const f2pBtnHtml =
                    '<button type="button" class="sd-sh-ch-f2p' + (state.weeklyHideF2p ? " is-on" : "") + '" data-chf2p="1">' +
                      '<span class="sd-sh-ch-f2p-chk">' + (state.weeklyHideF2p ? "✓" : "") + '</span>' +
                      '<span>' + esc(T.chartsHideF2p) + '</span>' +
                    "</button>";
                metaEl.innerHTML =
                    f2pBtnHtml +
                    dtHtml +
                    '<div class="sd-sh-mwrap">' +
                      '<button type="button" class="sd-sh-mbtn sd-sh-ch-ccbtn' + (state.chartCcOpen ? " is-open" : "") + '" data-chcctog="1">' +
                        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>' +
                        '<span>' + esc(chartCountryLabel(ccCur)) + '</span>' +
                        '<span class="sd-sh-ch-chev">▾</span>' +
                      "</button>" +
                      popHtml +
                    "</div>";
            } else {
                metaEl.innerHTML = "";
            }
        }

        if (monthsEl) {
            const relSlot = data.charts.releases;
            if (tab === "releases" && relSlot.months.length > 0) {
                const curMo = relSlot.months[relSlot.monthIdx];
                const moEntry = curMo ? relSlot.byTs.get(curMo.ts) : null;
                const allGames = moEntry ? (moEntry.games || []) : [];
                const tCnt = { 1: 0, 2: 0, 3: 0 };
                for (let i = 0; i < allGames.length; i++) {
                    const tr = allGames[i].tier;
                    if (tCnt[tr] != null) tCnt[tr]++;
                }
                const monthBtns = relSlot.months.slice(0, 3).map((m, i) =>
                    '<button type="button" class="sd-sh-subpill' + (i === relSlot.monthIdx ? " is-on" : "") + '" data-chmonth="' + i + '">' + esc(m.label) + "</button>"
                ).join("");
                const tiers = [
                    { k: "1", cls: "is-gold", lbl: T.chartsTier1, n: tCnt[1] },
                    { k: "2", cls: "is-silver", lbl: T.chartsTier2, n: tCnt[2] },
                    { k: "3", cls: "is-bronze", lbl: T.chartsTier3, n: tCnt[3] },
                ];
                const tierBtns = allGames.length ? (
                    '<div class="sd-sh-ch-tiers">' +
                      tiers.map((t) =>
                          '<button type="button" class="sd-sh-ch-tpill ' + t.cls + (state.relTier === t.k ? " is-on" : "") + '" data-chtier="' + t.k + '">' +
                            '<i class="sd-sh-ch-tdot"></i><span>' + esc(t.lbl) + '</span><em>' + t.n + '</em>' +
                          "</button>"
                      ).join("") +
                    "</div>"
                ) : "";
                monthsEl.style.display = "flex";
                monthsEl.innerHTML = '<div class="sd-sh-ch-mgrp">' + monthBtns + "</div>" + tierBtns;
            } else {
                monthsEl.style.display = "none";
                monthsEl.innerHTML = "";
            }
        }

        let rows = [], loading = false;
        if (tab === "ccu") {
            rows = data.charts.ccu.rows;
            loading = data.charts.ccu.loading;
        } else if (tab === "weekly") {
            const rawWk = weeklyEntry ? weeklyEntry.rows : [];
            rows = state.weeklyHideF2p
                ? rawWk.filter((r) => {
                    const it = data.items.get(r.appid);
                    if (!it) return true;
                    return !it.isFree && (it.finalCents > 0 || it.isComingSoon);
                })
                : rawWk;
            loading = data.charts.weekly.loading;
        } else {
            loading = data.charts.releases.loading;
            rows = getActiveReleaseRows().slice();
            const sk = state.relSort;
            const sdir = state.relSortDir === "asc" ? 1 : -1;
            rows.sort((a, b) => {
                const ia = data.items.get(a.appid), ib = data.items.get(b.appid);
                let d = 0;
                if (sk === "players") {
                    const ca = Math.max(0, getLiveCcu(a.appid)), cb = Math.max(0, getLiveCcu(b.appid));
                    d = (ca - cb) * sdir;
                    if (!d) d = ((ib ? ib.revCount : 0) - (ia ? ia.revCount : 0));
                } else if (sk === "release") {
                    const ra = (ia && ia.releaseTs) || a.relTs || 0;
                    const rb = (ib && ib.releaseTs) || b.relTs || 0;
                    d = (ra - rb) * sdir;
                } else if (sk === "reviews") {
                    const sa = sortScore(ia);
                    const sb = sortScore(ib);
                    if (!sa && sb) return 1;
                    if (!sb && sa) return -1;
                    d = (sa - sb) * sdir;
                    if (!d) d = ((ib ? ib.revCount : 0) - (ia ? ia.revCount : 0));
                } else if (sk === "price") {
                    const pa = ia ? (ia.isFree ? 0 : (ia.finalCents > 0 ? ia.finalCents : 9e9)) : 9e9;
                    const pb = ib ? (ib.isFree ? 0 : (ib.finalCents > 0 ? ib.finalCents : 9e9)) : 9e9;
                    if (pa === 9e9 && pb !== 9e9) return 1;
                    if (pb === 9e9 && pa !== 9e9) return -1;
                    d = (pa - pb) * sdir;
                }
                return d || (a.appid - b.appid);
            });
        }

        if (loading && !rows.length) {
            boxEl.innerHTML = '<div class="sd-sh-ch-tbl is-' + tab + '">' + '<div class="sd-sh-ch-skel"></div>'.repeat(10) + "</div>";
            if (footEl) footEl.innerHTML = "";
            return;
        }
        if (!rows.length && data.charts.failed[tab]) {
            boxEl.innerHTML = failMarkup("charts");
            boxEl.style.minHeight = "";
            if (footEl) footEl.innerHTML = "";
            return;
        }
        if (!rows.length) {
            boxEl.innerHTML = '<div class="sd-sh-ch-tbl is-' + tab + '">' + '<div class="sd-sh-ch-skel"></div>'.repeat(10) + "</div>";
            if (footEl) footEl.innerHTML = "";
            return;
        }
        boxEl.style.minHeight = "";

        const lim = (tab === "releases" && state.chartShown < 12) ? 12 : state.chartShown;
        const slice = rows.slice(0, lim);
        let maxPeak = 1;
        if (tab === "ccu") {
            for (let i = 0; i < rows.length; i++) {
                if (rows[i].peak > maxPeak) maxPeak = rows[i].peak;
                if (rows[i].ccu > maxPeak) maxPeak = rows[i].ccu;
            }
        }

        const sortBtn = (key, label, alignRight) => {
            const on = state.relSort === key;
            const arrow = on ? (state.relSortDir === "asc" ? " ↑" : " ↓") : "";
            return '<button type="button" class="sd-sh-ch-shdr' + (on ? " is-on" : "") + (alignRight ? " is-r" : "") + '" data-chsort="' + key + '">' + esc(label) + (arrow ? "<span>" + arrow + "</span>" : "") + "</button>";
        };

        let headHtml = "";
        if (tab === "releases") {
            headHtml =
                '<div class="sd-sh-ch-hd">' +
                  '<span>' + esc(T.chartsColGame) + '</span>' +
                  sortBtn("players", T.chartsColPlayers, false) +
                  sortBtn("release", T.chartsColRel, false) +
                  sortBtn("reviews", T.chartsColSteam, false) +
                  sortBtn("price", T.chartsColPrice, true) +
                '</div>';
        } else {
            const colMid = tab === "ccu" ? T.chartsColLive : T.chartsColStreak;
            headHtml =
                '<div class="sd-sh-ch-hd" aria-hidden="true">' +
                  '<span>' + esc(T.chartsColRank) + '</span>' +
                  '<span>' + esc(T.chartsColGame) + '</span>' +
                  '<span>' + esc(colMid) + '</span>' +
                  '<span>' + esc(T.chartsColSteam) + '</span>' +
                  '<span class="sd-sh-ch-crith">' + esc(T.chartsColCrit) + '</span>' +
                  '<span class="sd-sh-ch-prh">' + esc(T.chartsColPrice) + '</span>' +
                '</div>';
        }

        const rowsHtml = slice.map((r) => {
            const it = data.items.get(r.appid);
            const url = it ? it.url : ("https://store.steampowered.com/app/" + r.appid + "/");
            const img = it ? it.img : ("https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/" + r.appid + "/header.jpg");
            const name = it ? it.name : ("App " + r.appid);
            const sub = it ? genresFor(it, 2) : "";
            const owned = data.owned.has(r.appid);
            const onW = data.wishlist.has(r.appid);
            const isDlc = Boolean(it && it.isDlc);
            const rkCls = r.rank === 1 ? " is-r1" : (r.rank === 2 ? " is-r2" : (r.rank === 3 ? " is-r3" : ""));

            let rankCell = "";
            if (tab !== "releases") {
                rankCell = '<div class="sd-sh-ch-rk' + rkCls + '"><span class="sd-sh-ch-rnum">' + r.rank + '</span>';
                if (tab === "weekly") rankCell += chartDeltaHtml(r.rank, r.lastRank, r.isNew);
                rankCell += "</div>";
            }

            let midCell = "";
            if (tab === "ccu") {
                const pkPct = Math.max(4, Math.min(100, Math.round(Math.pow(r.peak / maxPeak, 0.5) * 100)));
                const livePct = Math.max(3, Math.min(pkPct, Math.round(Math.pow(r.ccu / maxPeak, 0.5) * 100)));
                midCell =
                    '<div class="sd-sh-ch-barcol">' +
                      '<div class="sd-sh-ch-bartop">' +
                        '<span class="sd-sh-ch-ccu"><i class="sd-sh-live-dot"></i>' + esc(fmtNum(r.ccu)) + '</span>' +
                        '<span class="sd-sh-ch-pk">' + esc(T.chartsPeak(fmtCompactNum(r.peak))) + '</span>' +
                      '</div>' +
                      '<div class="sd-sh-ch-track">' +
                        '<span class="sd-sh-ch-tpk" style="width:' + pkPct + '%"></span>' +
                        '<span class="sd-sh-ch-tlive" style="width:' + livePct + '%"></span>' +
                      '</div>' +
                    '</div>';
            } else if (tab === "weekly") {
                midCell = '<div class="sd-sh-ch-mid"><span class="sd-sh-ch-wk' + (r.weeks <= 1 ? " is-first" : "") + '">' + esc(T.chartsWks(r.weeks)) + '</span></div>';
            } else {
                const relTs = (it && it.releaseTs) || r.relTs || 0;
                const relTxt = relTs > 0
                    ? new Date(relTs * 1000).toLocaleDateString(LOCALE, { month: "short", day: "numeric" })
                    : (it ? fmtCardRel(it).txt : "—");
                const isEa = Boolean(it && it.isEarlyAccess);
                const ccu = getLiveCcu(r.appid);
                const ccuCell = ccu > 0
                    ? '<div class="sd-sh-ch-mid"><span class="sd-sh-ch-ccu"><i class="sd-sh-live-dot"></i>' + esc(fmtNum(ccu)) + '</span></div>'
                    : '<div class="sd-sh-ch-mid"><span class="sd-sh-ch-dash">—</span></div>';
                midCell = ccuCell +
                    '<div class="sd-sh-ch-mid"><div class="sd-sh-ch-rel-col">' +
                      '<span class="sd-sh-ch-rel">' + esc(relTxt || "—") + '</span>' +
                      (isEa ? '<span class="sd-sh-rel-ea"><i class="sd-sh-ea-dot"></i>' + esc(T.fEa) + '</span>' : '') +
                    '</div></div>';
            }

            const flagBits = [];
            if (isDlc) flagBits.push('<span class="sd-sh-ch-flag is-dlc">' + esc(T.chartsDlc) + '</span>');
            if (owned) flagBits.push('<span class="sd-sh-ch-flag is-own">' + esc(T.chartsOwned) + '</span>');
            else if (onW) flagBits.push('<span class="sd-sh-ch-flag is-wish">' + esc(T.chartsWish) + '</span>');
            const isIgn = data.ignored.has(r.appid);
            const showSubEa = tab !== "releases" && Boolean(it && it.isEarlyAccess);
            const subHtml = showSubEa
                ? '<span class="sd-sh-ch-ea"><i class="sd-sh-ea-dot"></i>' + esc(T.fEa) + '</span>' + (sub ? ' · ' + esc(sub) : '')
                : esc(sub);
            const thumbCls = "sd-sh-ch-thumb" + (owned ? " is-own" : (onW ? " is-wish" : ""));

            return (
                '<a class="sd-sh-ch-row' + (isIgn ? " is-ignored" : "") + '" href="' + esc(url) + '" data-ds-appid="' + r.appid + '">' +
                  rankCell +
                  '<div class="sd-sh-ch-game">' +
                    '<div class="' + thumbCls + '"><img src="' + esc(img) + '" alt="" loading="lazy" /></div>' +
                    '<div class="sd-sh-ch-gtxt">' +
                      '<div class="sd-sh-ch-gtop"><span class="sd-sh-ch-name" title="' + esc(name) + '">' + esc(name) + '</span>' + flagBits.join("") + '</div>' +
                      (subHtml ? '<div class="sd-sh-ch-sub">' + subHtml + '</div>' : '') +
                    '</div>' +
                  '</div>' +
                  midCell +
                  chartReviewCellHtml(it) +
                  (tab === "releases" ? "" : '<div class="sd-sh-ch-crit">' + chartCritHtml(critMap.get(r.appid)) + '</div>') +
                  chartPriceCellHtml(it) +
                '</a>'
            );
        }).join("");

        boxEl.innerHTML = '<div class="sd-sh-ch-tbl is-' + tab + '">' + headHtml + rowsHtml + "</div>";
        observeChartRows(tab === "releases" ? null : boxEl);

        if (footEl) {
            const rem = rows.length - slice.length;
            const btns = [];
            if (rem > 0) {
                const step = Math.min(25, rem);
                btns.push('<button type="button" class="sd-sh-more" data-chact="more">' + esc(T.chartsShowMore(step)) + "</button>");
                if (rem > 25) {
                    btns.push('<button type="button" class="sd-sh-more is-sec" data-chact="all">' + esc(T.chartsShowAll(rows.length)) + "</button>");
                }
            }
            const minShow = tab === "releases" ? 12 : 10;
            if (state.chartShown > minShow) {
                btns.push('<button type="button" class="sd-sh-more is-sec" data-chact="collapse">' + esc(T.chartsCollapse) + "</button>");
            }
            footEl.innerHTML = btns.join("");
        }
    }

    function renderAll() {
        renderTopBanner();
        renderSpotlight();
        renderChartGrid();
        renderPersonalAndBottom();
        renderLiveChartsSection();
        if (state.catKey) renderCategoryDrawer();
    }

    function triggerMainUpdate(more) {
        if (hasMainActiveFilters()) {
            runCatalogQuery(data.mainQuery, "main", state.tab, state.mainF, 0, !!more, renderChartGrid);
        } else {
            renderChartGrid();
            if (state.tab !== "foryou") fetchTabQuery(state.tab, !!more);
        }
    }

    function triggerCatUpdate(more) {
        const g = GENRE_BY_KEY.get(state.catKey);
        if (!g) { renderCategoryDrawer(); return; }
        runCatalogQuery(data.catQuery, "cat", state.catTab, state.catF, g.tagId, !!more, renderCategoryDrawer);
    }

    let sliderDragging = "";

    function applyFilterChange(scope, kind, val) {
        const f = scope === "cat" ? state.catF : state.mainF;
        if (kind === "price") {
            const nv = Number(val);
            f.maxPrice = isNaN(nv) ? PRICE_MAX : Math.max(0, Math.min(PRICE_MAX, nv));
            if (f.maxPrice <= 0) { f.onSale = false; f.minDiscount = 0; }
        } else if (kind === "disc") {
            const nv = Number(val);
            f.minDiscount = isNaN(nv) ? 0 : Math.max(0, Math.min(DISC_MAX, nv));
            if (f.minDiscount > 0 && f.maxPrice <= 0) f.maxPrice = PRICE_MAX;
        } else if (kind === "sale") {
            f.onSale = !f.onSale;
            if (f.onSale && f.maxPrice <= 0) f.maxPrice = PRICE_MAX;
        } else if (kind === "score") {
            f.minScore = Number(val) || 0;
        } else if (kind === "reviews") {
            f.minReviews = Number(val) || 0;
        } else if (kind === "date") {
            const v = String(val || "");
            f.releaseDate = f.releaseDate === v ? "" : v;
            state.openSub = "";
        } else if (kind === "dateclear") {
            f.releaseDate = "";
            state.openSub = "";
        } else if (kind === "hidewish") {
            f.hideWishlist = !f.hideWishlist;
        } else if (kind === "hidevr") {
            const nextVr = !f.hideVr;
            state.mainF.hideVr = nextVr;
            state.catF.hideVr = nextVr;
            setSavedHideVr(nextVr);
        } else if (kind === "hideiap") {
            setHideIap(!f.hideIap);
        } else if (kind === "hide18") {
            setSavedHide18(!f.hide18);
        } else if (kind === "hideown") {
            f.hideOwned = !f.hideOwned;
        } else if (kind === "hideea") {
            f.hideEa = !f.hideEa;
            if (f.hideEa) {
                const ei = f.features.indexOf("ea");
                if (ei >= 0) f.features.splice(ei, 1);
            }
        } else if (kind === "lang") {
            const nv = Number(val);
            f.lang = (isNaN(nv) || nv < 0 || f.lang === nv) ? -1 : nv;
            state.openSub = "";
        } else if (kind === "langset") {
            const nv = val === "" ? -1 : Number(val);
            f.lang = isNaN(nv) ? -1 : nv;
            state.openSub = "";
        } else if (kind === "extratag") {
            const tid = Number(val);
            if (tid) {
                const idx = f.extraTags.indexOf(tid);
                if (idx >= 0) f.extraTags.splice(idx, 1);
                else f.extraTags.push(tid);
                f.tagQuery = "";
            }
        } else if (kind === "feat") {
            const k = String(val || "");
            const idx = f.features.indexOf(k);
            if (idx >= 0) f.features.splice(idx, 1);
            else {
                f.features.push(k);
                if (k === "ea") f.hideEa = false;
            }
        } else if (kind === "genre") {
            const id = Number(val);
            f.genreTag = f.genreTag === id ? 0 : id;
        } else if (kind === "sub") {
            const id = Number(val);
            if (!id) {
                f.subTags = [];
            } else {
                const idx = f.subTags.indexOf(id);
                if (idx >= 0) f.subTags.splice(idx, 1); else f.subTags.push(id);
            }
        } else if (kind === "search") {
            f.search = "";
            const inp = rootEl && rootEl.querySelector("#sd-sh-" + scope + "-sinp");
            const wrap = rootEl && rootEl.querySelector("#sd-sh-" + scope + "-swrap");
            if (inp) inp.value = "";
            if (wrap) wrap.classList.remove("is-open");
        }
        if (scope === "cat") triggerCatUpdate(false);
        else triggerMainUpdate(false);
    }

    function resetFilters(scope) {
        if (scope === "cat") state.catF = makeFilters(false);
        else state.mainF = makeFilters(false);
        state.mainF.hideVr = false;
        state.catF.hideVr = false;
        setSavedHideVr(false);
        setHideIap(false);
        setSavedHide18(true);
        state.openSub = "";
        const inp = rootEl && rootEl.querySelector("#sd-sh-" + scope + "-sinp");
        const wrap = rootEl && rootEl.querySelector("#sd-sh-" + scope + "-swrap");
        if (inp) inp.value = "";
        if (wrap) wrap.classList.remove("is-open");
        if (scope === "cat") triggerCatUpdate(false);
        else triggerMainUpdate(false);
    }

    function setClassicMode(on) {
        state.classic = !!on;
        try { localStorage.setItem(LS_CLASSIC, state.classic ? "1" : "0"); } catch (e) {}
        document.documentElement.classList.toggle("sd-sh", !state.classic);
        document.documentElement.classList.toggle("sd-sh-classic", state.classic);
        if (rootEl) rootEl.style.display = state.classic ? "none" : "";
        /* Steam's hidden page always seems scrolled to its end and would go on loading games: its own switch stops that. */
        window.g_bDisableAutoloader = !state.classic;
        if (state.classic) { stopHoverPreview(); setTimeout(() => document.dispatchEvent(new Event("scroll")), 0); }
    }

    function markNativeNodes() {
        Array.prototype.forEach.call(document.body.children, (ch) => {
            if (!ch || ch.nodeType !== 1) return;
            if (ch.id === "sd-sh-root" || ch.id === "sd-sh-restore" || ch.id === "sd-sh-toast" || ch.id === "sd-dn-sky" || ch.classList.contains("sd-cartbtn") || ch.classList.contains("sd-try-tip")) return;
            if (/^(SCRIPT|STYLE|LINK)$/i.test(ch.tagName)) return;
            if (ch.getAttribute("data-sd-sh-native") !== "1") ch.setAttribute("data-sd-sh-native", "1");
        });
    }

    function mount() {
        readSteamContext();
        markNativeNodes();

        restoreBtn = document.createElement("button");
        restoreBtn.id = "sd-sh-restore";
        restoreBtn.type = "button";
        restoreBtn.textContent = T.backBahadex;
        restoreBtn.addEventListener("click", () => setClassicMode(false));
        document.body.appendChild(restoreBtn);

        toastEl = document.createElement("div");
        toastEl.id = "sd-sh-toast";
        toastEl.addEventListener("click", (e) => {
            const o = e.target.closest("[data-open]");
            if (o) { window.location.href = o.dataset.open; return; }
            const u = e.target.closest("[data-undo-ign]");
            if (u) setIgnoredApp(Number(u.dataset.undoIgn), true);
        });
        document.body.appendChild(toastEl);

        rootEl = document.createElement("div");
        rootEl.id = "sd-sh-root";

        const genreTiles = GENRE_CATALOG.map((g) =>
            '<button type="button" class="sd-sh-gtile" data-genre="' + g.key + '">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + g.icon + "</svg>" +
              esc(genreLabel(g)) +
            "</button>"
        ).join("");

        rootEl.innerHTML =
            '<div id="sd-sh-top-host"></div>' +
            '<section class="sd-sh-spot" id="sd-sh-spot"></section>' +
            "<section>" +
              '<div class="sd-sh-tabs-row">' +
                '<nav class="sd-sh-tabs" id="sd-sh-main-tabs">' +
                  '<button type="button" class="sd-sh-tab is-on" data-tab="foryou">' + esc(T.tabForYou) + "</button>" +
                  '<button type="button" class="sd-sh-tab" data-tab="trending">' + esc(T.tabTrending) + "</button>" +
                  '<button type="button" class="sd-sh-tab" data-tab="topsellers">' + esc(T.tabTopSellers) + "</button>" +
                  '<button type="button" class="sd-sh-tab" data-tab="upcoming">' + esc(T.tabUpcoming) + "</button>" +
                  '<button type="button" class="sd-sh-tab" data-tab="deals">' + esc(T.tabOnSale) + "</button>" +
                "</nav>" +
                controlsMarkup("main", true) +
              "</div>" +
              '<div class="sd-sh-achips" id="sd-sh-main-chips"></div>' +
              '<div class="sd-sh-grid" id="sd-sh-chart-grid"></div>' +
              '<div class="sd-sh-more-wrap" id="sd-sh-chart-more"></div>' +
            "</section>" +
            '<section id="sd-sh-personal" style="display:none">' +
              '<div class="sd-sh-tabs-row">' +
                '<nav class="sd-sh-tabs" id="sd-sh-pers-tabs">' +
                  '<button type="button" class="sd-sh-tab is-on" data-ptab="because">' + esc(T.becauseFallback) + "</button>" +
                  '<button type="button" class="sd-sh-tab" data-ptab="under10">' + esc(T.tabUnder10(data.underCapLabel)) + "</button>" +
                  '<button type="button" class="sd-sh-tab" data-ptab="upcoming_wish">' + esc(T.tabUpcomingWish) + "</button>" +
                "</nav>" +
                '<div class="sd-sh-ctrls">' +
                  '<a class="sd-sh-link" id="sd-sh-pers-link" href="https://store.steampowered.com/explore/" style="white-space:nowrap">' + esc(T.discoveryQueue) + "</a>" +
                  '<div class="sd-sh-pager" id="sd-sh-pers-pager">' +
                    '<button type="button" class="sd-sh-pbtn" data-scroll-dir="pers" data-dir="-1" title="' + esc(T.prevPage) + '" disabled>' + SVG_PREV + "</button>" +
                    '<button type="button" class="sd-sh-pbtn" data-scroll-dir="pers" data-dir="1" title="' + esc(T.nextPage) + '" disabled>' + SVG_NEXT + "</button>" +
                  "</div>" +
                "</div>" +
              "</div>" +
              '<div class="sd-sh-grid" id="sd-sh-pers-grid"></div>' +
              '<div class="sd-sh-more-wrap" id="sd-sh-pers-more"></div>' +
            "</section>" +
            '<section id="sd-sh-charts">' +
              '<div class="sd-sh-tabs-row">' +
                '<nav class="sd-sh-tabs" id="sd-sh-ch-tabs">' +
                  '<button type="button" class="sd-sh-tab is-on" data-chtab="ccu"><i class="sd-sh-live-dot"></i>' + esc(T.chartsTabCcu) + "</button>" +
                  '<button type="button" class="sd-sh-tab" data-chtab="weekly">' + esc(T.chartsTabWeekly) + "</button>" +
                  '<button type="button" class="sd-sh-tab" data-chtab="releases">' + esc(T.chartsTabRel) + "</button>" +
                "</nav>" +
                '<div class="sd-sh-ctrls">' +
                  '<span id="sd-sh-ch-meta"></span>' +
                  '<a class="sd-sh-link" href="https://store.steampowered.com/charts/" style="white-space:nowrap">' + esc(T.chartsAllLink) + "</a>" +
                "</div>" +
              "</div>" +
              '<div class="sd-sh-subbar" id="sd-sh-ch-months" style="display:none"></div>' +
              '<div id="sd-sh-ch-box"></div>' +
              '<div class="sd-sh-more-wrap sd-sh-ch-foot" id="sd-sh-ch-foot"></div>' +
            "</section>" +
            "<section>" +
              '<div class="sd-sh-sec-head">' +
                '<h2 class="sd-sh-sec-title">' + esc(T.browseGenre) + "</h2>" +
              "</div>" +
              '<div class="sd-sh-genres" id="sd-sh-genres">' + genreTiles + "</div>" +
              '<div class="sd-sh-cat-drawer" id="sd-sh-cat-drawer" style="display:none">' +
                '<div class="sd-sh-cat-top">' +
                  '<h3 class="sd-sh-cat-title" id="sd-sh-cat-title"></h3>' +
                  '<button type="button" class="sd-sh-close-btn" data-action="cat-close">' + esc(T.closeBtn) + "</button>" +
                "</div>" +
                '<div class="sd-sh-subbar" id="sd-sh-cat-subbar"></div>' +
                '<div class="sd-sh-tabs-row">' +
                  '<nav class="sd-sh-tabs" id="sd-sh-cat-tabs">' +
                    '<button type="button" class="sd-sh-tab is-on" data-ctab="topsellers">' + esc(T.tabTopSellers) + "</button>" +
                    '<button type="button" class="sd-sh-tab" data-ctab="trending">' + esc(T.tabTrending) + "</button>" +
                    '<button type="button" class="sd-sh-tab" data-ctab="toprated">' + esc(T.tabTopRated) + "</button>" +
                    '<button type="button" class="sd-sh-tab" data-ctab="upcoming">' + esc(T.tabUpcoming) + "</button>" +
                    '<button type="button" class="sd-sh-tab" data-ctab="deals">' + esc(T.tabOnSale) + "</button>" +
                  "</nav>" +
                  controlsMarkup("cat", false) +
                "</div>" +
                '<div class="sd-sh-achips" id="sd-sh-cat-chips"></div>' +
                '<div class="sd-sh-grid" id="sd-sh-cat-grid"></div>' +
                '<div class="sd-sh-more-wrap" id="sd-sh-cat-more"></div>' +
              "</div>" +
            "</section>";

        document.body.prepend(rootEl);

        rootEl.addEventListener("error", (e) => {
            const img = e.target;
            if (!img || img.tagName !== "IMG") return;
            const fb = img.dataset.fbSrc;
            if (!fb || img.dataset.fbDone) return;
            img.dataset.fbDone = "1";
            img.src = fb;
        }, true);

        rootEl.addEventListener("click", (e) => {
            const insidePop = e.target.closest(".sd-sh-pop");
            if (insidePop) e.stopPropagation();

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
                const aid = Number(ign.dataset.ignore);
                setIgnoredApp(aid, data.ignored.has(aid));
                return;
            }
            const smode = e.target.closest("[data-smode]");
            if (smode) {
                const m = smode.dataset.smode;
                if (m === "featured" || m === "wishlist" || m === "topsellers") {
                    state.spotMode = m;
                    state.spotIdx = 0;
                    renderSpotlight();
                    ensureSpotlightMode(m);
                }
                return;
            }
            const sp = e.target.closest("[data-spot]");
            if (sp) {
                state.spotIdx = Number(sp.dataset.spot) || 0;
                renderSpotlight();
                return;
            }
            const spMain = e.target.closest(".sd-sh-spot-main");
            if (spMain && !e.target.closest("a, button")) {
                const u = spMain.dataset.spotUrl;
                if (u) window.location.href = u;
                return;
            }
            const tab = e.target.closest("[data-tab]");
            if (tab) {
                state.tab = tab.dataset.tab;
                triggerMainUpdate(false);
                return;
            }
            const ptab = e.target.closest("[data-ptab]");
            if (ptab) {
                state.pTab = ptab.dataset.ptab;
                state.pTabChosen = true;
                renderPersonalAndBottom();
                ensurePersonalTab(state.pTab);
                return;
            }
            const chtab = e.target.closest("[data-chtab]");
            if (chtab) {
                const bx = rootEl.querySelector("#sd-sh-ch-box");
                if (bx) {
                    const h = Math.round(bx.getBoundingClientRect().height);
                    if (h > 200) bx.style.minHeight = h + "px";
                }
                const savedY = window.scrollY;
                state.chartTab = chtab.dataset.chtab;
                state.chartShown = 10;
                state.chartCcOpen = false;
                renderLiveChartsSection();
                if (Math.abs(window.scrollY - savedY) > 2) window.scrollTo(0, savedY);
                ensureChartTab(state.chartTab);
                return;
            }
            const chf2p = e.target.closest("[data-chf2p]");
            if (chf2p) {
                state.weeklyHideF2p = !state.weeklyHideF2p;
                state.chartShown = 10;
                renderLiveChartsSection();
                return;
            }
            const chcctog = e.target.closest("[data-chcctog]");
            if (chcctog) {
                e.stopPropagation();
                state.chartCcOpen = !state.chartCcOpen;
                renderLiveChartsSection();
                return;
            }
            const chcc = e.target.closest("[data-chcc]");
            if (chcc) {
                e.stopPropagation();
                state.chartCountry = chcc.dataset.chcc || "";
                state.chartCcOpen = false;
                state.chartShown = 10;
                try { localStorage.setItem(LS_CH_CC, state.chartCountry); } catch (er) {}
                renderLiveChartsSection();
                ensureChartTab("weekly");
                return;
            }
            const chmonth = e.target.closest("[data-chmonth]");
            if (chmonth) {
                const bx = rootEl.querySelector("#sd-sh-ch-box");
                if (bx) {
                    const h = Math.round(bx.getBoundingClientRect().height);
                    if (h > 200) bx.style.minHeight = h + "px";
                }
                data.charts.releases.monthIdx = Number(chmonth.dataset.chmonth) || 0;
                state.chartShown = 12;
                renderLiveChartsSection();
                ensureChartTab("releases");
                return;
            }
            const chtier = e.target.closest("[data-chtier]");
            if (chtier) {
                state.relTier = chtier.dataset.chtier || "1";
                state.chartShown = 12;
                renderLiveChartsSection();
                hydrateChartSlice("releases", 26).then(() => renderLiveChartsSection());
                return;
            }
            const chsort = e.target.closest("[data-chsort]");
            if (chsort) {
                const k = chsort.dataset.chsort;
                if (state.relSort === k) {
                    state.relSortDir = state.relSortDir === "desc" ? "asc" : "desc";
                } else {
                    state.relSort = k;
                    state.relSortDir = k === "price" ? "asc" : "desc";
                }
                renderLiveChartsSection();
                return;
            }
            const chact = e.target.closest("[data-chact]");
            if (chact) {
                const a = chact.dataset.chact;
                if (a === "more") state.chartShown += 25;
                else if (a === "all") state.chartShown = 100;
                else if (a === "collapse") {
                    state.chartShown = 10;
                    const sec = rootEl.querySelector("#sd-sh-charts");
                    if (sec) sec.scrollIntoView({ behavior: "smooth", block: "nearest" });
                }
                renderLiveChartsSection();
                hydrateChartSlice(state.chartTab, state.chartShown).then(() => renderLiveChartsSection());
                return;
            }
            const ctab = e.target.closest("[data-ctab]");
            if (ctab) {
                state.catTab = ctab.dataset.ctab;
                triggerCatUpdate(false);
                return;
            }
            const genreBtn = e.target.closest(".sd-sh-gtile[data-genre]");
            if (genreBtn) {
                const key = genreBtn.dataset.genre;
                if (state.catKey === key) {
                    state.catKey = "";
                    renderCategoryDrawer();
                } else {
                    state.catKey = key;
                    state.catTab = "topsellers";
                    state.catF = makeFilters(true);
                    const cInp = rootEl.querySelector("#sd-sh-cat-sinp");
                    const cWrap = rootEl.querySelector("#sd-sh-cat-swrap");
                    if (cInp) cInp.value = "";
                    if (cWrap) cWrap.classList.remove("is-open");
                    if (state.openPop) { state.openPop = ""; renderFilterPopover("main"); renderFilterPopover("cat"); }
                    triggerCatUpdate(false);
                    const dr = rootEl.querySelector("#sd-sh-cat-drawer");
                    if (dr) {
                        const rect = dr.getBoundingClientRect();
                        if (rect.top > window.innerHeight - 160 || rect.top < 0) {
                            dr.scrollIntoView({ behavior: "smooth", block: "nearest" });
                        }
                    }
                }
                return;
            }
            const sopen = e.target.closest("[data-sopen]");
            if (sopen) {
                const sc = sopen.dataset.sopen;
                const wrap = rootEl.querySelector("#sd-sh-" + sc + "-swrap");
                const inp = rootEl.querySelector("#sd-sh-" + sc + "-sinp");
                if (wrap) wrap.classList.add("is-open");
                if (inp) inp.focus();
                return;
            }
            const ftog = e.target.closest("[data-ftoggle]");
            if (ftog) {
                e.stopPropagation();
                const sc = ftog.dataset.ftoggle;
                state.openPop = state.openPop === sc ? "" : sc;
                state.openSub = "";
                renderFilterPopover("main");
                renderFilterPopover("cat");
                return;
            }
            const subPop = e.target.closest("[data-subpop]");
            if (subPop) {
                e.stopPropagation();
                const k = subPop.dataset.subpop;
                state.openSub = state.openSub === k ? "" : k;
                renderFilterPopover(k.split(":")[0]);
                return;
            }
            const fp = e.target.closest("[data-fp]");
            if (fp) {
                const sc = fp.dataset.fp, kd = fp.dataset.kind;
                applyFilterChange(sc, kd, fp.dataset.val || "");
                if (kd === "extratag") {
                    const ti = rootEl.querySelector("#sd-sh-" + sc + "-tag-q");
                    if (ti) ti.focus();
                }
                return;
            }
            const freset = e.target.closest("[data-freset]");
            if (freset) {
                resetFilters(freset.dataset.freset);
                return;
            }
            const subBtn = e.target.closest("[data-sub]");
            if (subBtn) {
                applyFilterChange("cat", "sub", subBtn.dataset.sub || "0");
                return;
            }
            const rm = e.target.closest("[data-rmchip]");
            if (rm) {
                const sc = rm.dataset.rmchip;
                const k = rm.dataset.kind;
                applyFilterChange(sc, k, rm.dataset.val || "");
                return;
            }
            const snapBtn = e.target.closest("[data-slsnap]");
            if (snapBtn) {
                const sc = snapBtn.dataset.slsnap;
                const kind = snapBtn.dataset.slkind;
                const idx = Number(snapBtn.dataset.slidx || 0);
                const val = kind === "price" ? priceStops[idx] : DISC_STOPS[idx];
                applyFilterChange(sc, kind, String(val != null ? val : (kind === "price" ? PRICE_MAX : 0)));
                return;
            }
            const sdir = e.target.closest("[data-scroll-dir]");
            if (sdir && !sdir.disabled) {
                const sc = sdir.dataset.scrollDir;
                const dir = Number(sdir.dataset.dir || 1);
                const gridId = sc === "cat" ? "#sd-sh-cat-grid" : (sc === "pers" ? "#sd-sh-pers-grid" : "#sd-sh-chart-grid");
                const shelf = rootEl.querySelector(gridId);
                if (shelf) {
                    const card = shelf.querySelector(".sd-sh-card, .sd-sh-pcard");
                    const colStep = card ? (card.offsetWidth + 14) : Math.round(shelf.clientWidth / 4);
                    shelf.scrollBy({ left: dir * colStep, behavior: "smooth" });
                }
                return;
            }
            const act = e.target.closest("[data-action]");
            if (act) {
                const a = act.dataset.action;
                if (a === "cat-close") {
                    state.catKey = "";
                    renderCategoryDrawer();
                } else if (a === "classic") {
                    setClassicMode(true);
                } else if (a === "retry") {
                    retry(act.dataset.scope);
                }
            }
        });

        let dragShelf = null, dragStartX = 0, dragStartLeft = 0, dragMoved = false, suppressClickUntil = 0;
        const wireShelf = (id, scope) => {
            const el = rootEl.querySelector(id);
            if (!el) return;
            let wheelTarget = 0, wheelRaf = 0;
            const cancelWheel = () => { if (wheelRaf) { cancelAnimationFrame(wheelRaf); wheelRaf = 0; } };
            const stepWheel = () => {
                const diff = wheelTarget - el.scrollLeft;
                if (Math.abs(diff) < 0.75) {
                    el.scrollLeft = wheelTarget;
                    wheelRaf = 0;
                    return;
                }
                el.scrollLeft += diff * 0.26;
                wheelRaf = requestAnimationFrame(stepWheel);
            };
            el.addEventListener("scroll", () => {
                if (activeCard || hoverTimer) stopHoverPreview();
                syncShelfChrome(scope);
            }, { passive: true });
            el.addEventListener("wheel", (e) => {
                if (!el.classList.contains("sd-sh-shelf")) return;
                if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
                const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
                if (maxScroll <= 6) return;
                const dir = e.deltaY > 0 ? 1 : -1;
                const cur = wheelRaf ? wheelTarget : el.scrollLeft;
                if ((dir > 0 && cur >= maxScroll - 2) || (dir < 0 && cur <= 2)) return;
                e.preventDefault();
                if (activeCard || hoverTimer) stopHoverPreview();
                const card = el.querySelector(".sd-sh-card, .sd-sh-pcard");
                const colStep = card ? (card.offsetWidth + 14) : Math.round(el.clientWidth / 4);
                const delta = Math.abs(e.deltaY) >= 45 ? (dir * colStep) : (e.deltaY * 1.8);
                wheelTarget = Math.max(0, Math.min(maxScroll, cur + delta));
                if (!wheelRaf) wheelRaf = requestAnimationFrame(stepWheel);
            }, { passive: false });
            el.addEventListener("pointerdown", (e) => {
                if (e.button !== 0 || !el.classList.contains("sd-sh-shelf")) return;
                if (e.target.closest("button")) return;
                cancelWheel();
                dragShelf = el;
                dragStartX = e.clientX;
                dragStartLeft = el.scrollLeft;
                dragMoved = false;
            });
        };
        wireShelf("#sd-sh-chart-grid", "main");
        wireShelf("#sd-sh-pers-grid", "pers");
        wireShelf("#sd-sh-cat-grid", "cat");
        window.addEventListener("pointermove", (e) => {
            if (!dragShelf) return;
            const dx = e.clientX - dragStartX;
            if (!dragMoved && Math.abs(dx) > 6) {
                dragMoved = true;
                dragShelf.classList.add("is-dragging");
                stopHoverPreview();
            }
            if (dragMoved) {
                dragShelf.scrollLeft = dragStartLeft - dx;
            }
        });
        const endDrag = () => {
            if (!dragShelf) return;
            dragShelf.classList.remove("is-dragging");
            if (dragMoved) suppressClickUntil = performance.now() + 200;
            dragShelf = null;
            dragMoved = false;
        };
        window.addEventListener("pointerup", endDrag);
        window.addEventListener("pointercancel", endDrag);
        rootEl.addEventListener("click", (e) => {
            if (performance.now() < suppressClickUntil && e.target.closest(".sd-sh-shelf")) {
                e.preventDefault();
                e.stopPropagation();
            }
        }, true);
        window.addEventListener("resize", () => {
            syncShelfChrome("main");
            syncShelfChrome("pers");
            if (state.catKey) syncShelfChrome("cat");
        }, { passive: true });

        const searchTimers = { main: 0, cat: 0 };
        const sliderTimers = { main: 0, cat: 0 };
        const syncSliderDom = (sc, pop, f) => {
            if (!pop) return;
            const updateBox = (kind, stops, curVal, fmtTxt, isOn) => {
                const box = pop.querySelector('[data-slbox="' + kind + '"]');
                if (!box) return;
                const idx = kind === "price" ? priceIdxOf(curVal) : discIdxOf(curVal);
                const maxI = stops.length - 1;
                const inp = box.querySelector('input[data-slkind="' + kind + '"]');
                const rail = box.querySelector(".sd-sh-sl-rail");
                const valEl = box.querySelector('[data-slval="' + kind + '"]');
                if (inp) inp.value = String(idx);
                if (rail) rail.style.setProperty("--sl-pct", Math.round((idx / maxI) * 100) + "%");
                if (valEl) { valEl.textContent = fmtTxt; valEl.classList.toggle("is-on", isOn); }
                box.querySelectorAll(".sd-sh-sl-dot").forEach((d, i) => d.classList.toggle("is-fill", kind === "price" ? (i <= idx) : (i <= idx && idx > 0)));
                box.querySelectorAll(".sd-sh-sl-tick").forEach((t, i) => t.classList.toggle("is-cur", i === idx));
            };
            updateBox("price", priceStops, f.maxPrice, fmtPriceSlider(f.maxPrice), f.maxPrice < PRICE_MAX);
            updateBox("disc", DISC_STOPS, f.minDiscount, fmtDiscSlider(f.minDiscount), f.minDiscount > 0);
            const sPill = pop.querySelector('[data-kind="sale"]');
            if (sPill) sPill.classList.toggle("is-on", !!f.onSale);
            syncFilterBadge(sc);
            renderActiveChips(sc);
        };
        rootEl.addEventListener("input", (e) => {
            const tq = e.target.closest("[data-tagq]");
            if (tq) {
                const sc = tq.dataset.tagq;
                const f = sc === "cat" ? state.catF : state.mainF;
                f.tagQuery = tq.value || "";
                ensureTagCatalog(sc);
                renderTagBox(sc);
                return;
            }
            const sl = e.target.closest("input[data-sl]");
            if (sl) {
                const sc = sl.dataset.sl;
                const kind = sl.dataset.slkind;
                const f = sc === "cat" ? state.catF : state.mainF;
                const idx = Number(sl.value);
                if (kind === "price") {
                    f.maxPrice = priceStops[Math.max(0, Math.min(priceStops.length - 1, idx))];
                    if (f.maxPrice <= 0) { f.onSale = false; f.minDiscount = 0; }
                } else {
                    f.minDiscount = DISC_STOPS[Math.max(0, Math.min(DISC_STOPS.length - 1, idx))];
                    if (f.minDiscount > 0 && f.maxPrice <= 0) f.maxPrice = PRICE_MAX;
                }
                sliderDragging = sc;
                syncSliderDom(sc, sl.closest(".sd-sh-pop"), f);
                clearTimeout(sliderTimers[sc]);
                sliderTimers[sc] = setTimeout(() => {
                    if (sc === "cat") triggerCatUpdate(false);
                    else triggerMainUpdate(false);
                }, 160);
                return;
            }
            const inp = e.target.closest("[data-sinp]");
            if (!inp) return;
            const sc = inp.dataset.sinp;
            clearTimeout(searchTimers[sc]);
            searchTimers[sc] = setTimeout(() => {
                const f = sc === "cat" ? state.catF : state.mainF;
                f.search = inp.value || "";
                if (sc === "cat") triggerCatUpdate(false);
                else triggerMainUpdate(false);
            }, 260);
        });
        rootEl.addEventListener("focusin", (e) => {
            const tq = e.target.closest("[data-tagq]");
            if (tq) ensureTagCatalog(tq.dataset.tagq);
        });
        rootEl.addEventListener("change", (e) => {
            const sl = e.target.closest("input[data-sl]");
            if (!sl) return;
            const sc = sl.dataset.sl;
            clearTimeout(sliderTimers[sc]);
            sliderDragging = sc;
            if (sc === "cat") triggerCatUpdate(false);
            else triggerMainUpdate(false);
            setTimeout(() => { if (sliderDragging === sc) sliderDragging = ""; }, 0);
        });
        rootEl.addEventListener("focusout", (e) => {
            const inp = e.target.closest("[data-sinp]");
            if (!inp || inp.value.trim()) return;
            const wrap = rootEl.querySelector("#sd-sh-" + inp.dataset.sinp + "-swrap");
            if (wrap) wrap.classList.remove("is-open");
        });

        document.addEventListener("click", (e) => {
            if (state.openSub && !e.target.closest(".sd-sh-subpop-wrap")) {
                const sc = state.openSub.split(":")[0];
                state.openSub = "";
                if (!e.target.closest(".sd-sh-mwrap")) state.openPop = "";
                renderFilterPopover(sc);
                if (!state.openPop) { renderFilterPopover("main"); renderFilterPopover("cat"); }
                return;
            }
            if (state.openPop && !e.target.closest(".sd-sh-mwrap")) {
                state.openPop = "";
                state.openSub = "";
                renderFilterPopover("main");
                renderFilterPopover("cat");
            }
            if (state.chartCcOpen && !e.target.closest(".sd-sh-mwrap")) {
                state.chartCcOpen = false;
                renderLiveChartsSection();
            }
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                if (state.chartCcOpen) { state.chartCcOpen = false; renderLiveChartsSection(); }
                else if (state.openSub) {
                    const sc = state.openSub.split(":")[0];
                    state.openSub = "";
                    renderFilterPopover(sc);
                }
                else if (state.openPop) {
                    state.openPop = "";
                    renderFilterPopover("main");
                    renderFilterPopover("cat");
                }
            }
        });

        const spotEl = rootEl.querySelector("#sd-sh-spot");
        spotEl.addEventListener("pointerenter", () => { spotHover = true; });
        spotEl.addEventListener("pointerleave", () => { spotHover = false; });
        setInterval(() => {
            if (state.classic || document.hidden || spotHover) return;
            const n = getSpotlightItems().length;
            if (n > 1) { state.spotIdx = (state.spotIdx + 1) % n; renderSpotlight(); }
        }, 9000);

        rootEl.addEventListener("pointerover", (e) => {
            const card = e.target.closest(".sd-sh-card");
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
            const card = e.target.closest(".sd-sh-card");
            if (!card) return;
            if (e.relatedTarget && card.contains(e.relatedTarget)) return;
            clearTimeout(hoverTimer);
            clearTimeout(prefetchTimer);
            hoverTimer = 0;
            prefetchTimer = 0;
            if (activeCard === card) stopHoverPreview();
        });
        window.addEventListener("scroll", () => { if (activeCard || hoverTimer) stopHoverPreview(); }, { passive: true });
        document.addEventListener("visibilitychange", () => { if (document.hidden) stopHoverPreview(); });

        data.gridOpening = true;
        setClassicMode(state.classic);
        renderAll();
        setTimeout(() => { net.slow = true; syncDown(); }, 6000);

        const spotBatch = data.spotPools.featured.slice(0, 6).concat(data.spotPools.topsellers.slice(0, 4), data.deepFocusId ? [data.deepFocusId] : []);
        const gridBatch = data.forYouIds.slice(0, 16).concat(data.deepIds.slice(0, 16));
        Promise.all([
            loadRegionalPriceStops(),
            loadLiveChartsCcu(),
            fetchTagNames(),
            hydrateIds(spotBatch, true),
            hydrateIds(gridBatch, false).then(() => {
                if (!data.tabs.foryou.ids.length) return;
                data.gridOpening = false;
                renderChartGrid();
                renderPersonalAndBottom();
            }),
        ]).then(() => {
            if (!data.spotPools.featured.length) {
                fetchTabQuery("topsellers", false).then(() => {
                    if (!data.spotPools.featured.length) {
                        data.spotPools.featured = data.tabs.topsellers.ids.slice(0, 6);
                    }
                    if (!data.spotPools.topsellers.length) {
                        data.spotPools.topsellers = data.tabs.topsellers.ids.slice(0, 6);
                    }
                    if (!data.tabs.foryou.ids.length) data.tabs.foryou.ids = data.tabs.topsellers.ids.slice(4);
                    hydrateIds(data.spotPools.featured.slice(0, 4), true).then(() => { data.gridOpening = false; renderAll(); });
                }).catch(() => { data.gridOpening = false; renderChartGrid(); });
            } else {
                data.gridOpening = false;
                renderAll();
            }
        });

        const onDynReady = () => {
            const prevHead = data.spotPools.featured.slice(0, 4).join(",");
            const prevFocus = data.deepFocusId;
            const hadBg = !!data.saleBgUrl;
            const dynChanged = syncDynamicStore();
            readSteamContext();
            pruneOwnedAndIgnored();
            const nextHead = data.spotPools.featured.slice(0, 4).join(",");
            const needFocus = !!(data.deepFocusId && !data.items.get(data.deepFocusId));
            if (!dynChanged && prevHead === nextHead && prevFocus === data.deepFocusId && !needFocus && hadBg === !!data.saleBgUrl) return;
            const extraSpot = data.spotPools.featured.slice(0, 6).concat(data.spotPools.topsellers.slice(0, 4), data.deepFocusId ? [data.deepFocusId] : []);
            const extraGrid = data.forYouIds.slice(0, 16).concat(data.deepIds.slice(0, 16));
            Promise.all([hydrateIds(extraSpot, true), hydrateIds(extraGrid, false)]).then(() => renderAll());
        };
        if (window.GDynamicStore && typeof window.GDynamicStore.OnReady === "function") {
            try { window.GDynamicStore.OnReady(onDynReady); } catch (e) {}
        }
        window.addEventListener("load", onDynReady, { once: true });
        setTimeout(onDynReady, 700);
        setTimeout(onDynReady, 2200);

        new MutationObserver(() => { if (!state.classic) markNativeNodes(); }).observe(document.body, { childList: true });
        return true;
    }

    ["sd-rating", "sd-rating-face"].forEach((ev) => document.addEventListener(ev, () => { if (rootEl && !state.classic) renderAll(); }));

    let tries = 0;
    function boot() {
        if (document.body && (window.GHomepage || window.GDynamicStore || tries >= 15)) {
            mount();
            return;
        }
        if (tries++ < 30) setTimeout(boot, 100);
        else document.documentElement.classList.add("sd-sh-classic");
    }
    if (state.classic) document.documentElement.classList.add("sd-sh-classic");
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
    else boot();
})();
