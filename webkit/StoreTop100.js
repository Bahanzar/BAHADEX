/* Top 100: ranked Steam charts by year, era and tags with library ownership tracking and local IndexedDB storage. */
(function () {
    "use strict";
    if (window.__sdStoreTop100) return;
    if (!/^\/specials\/?$/i.test(location.pathname || "") || !/[?&]sd=top100(&|$)/.test(location.search || "")) return;
    window.__sdStoreTop100 = true;

    const API = "https://api.steampowered.com/";
    const ASSET_BASE = "https://shared.akamai.steamstatic.com/store_item_assets/";
    const DB_NAME = "sd-top100", DB_VER = 1, MAX_LISTS = 80, GAME_STALE_MS = 30 * 86400e3;
    const TTL_PAST = 14 * 86400e3, TTL_LIVE = 12 * 3600e3;
    const LS_PREF = "sd-t100-pref-v1", LS_CUSTOM = "sd-t100-custom-tags-v1", SS_AT = "sd-t100-at-v1";
    const LS_HIDE_VR = "sd-store-hide-vr", LS_HIDE_IAP = "sd-store-hide-iap", LS_HIDE_18 = "sd-sp-free-adult";
    const ADULT = [3, 4], MIN_REVS = [100, 500, 1000, 5000, 10000], LIMIT = 100;
    const CUR_YEAR = Math.max(2026, new Date().getFullYear());
    const YEARS = Array.from({ length: 24 }, (_, i) => String(CUR_YEAR - i));
    const ERAS = ["all", "2020s", "2010s", "2000s"];

    const langCookie = (/\bSteam_Language=([^;]+)/i.exec(document.cookie || "") || [])[1] || "";
    const TR = /^tr\b|turkish/i.test(langCookie || document.documentElement.lang || navigator.language || "");
    const LOC = TR ? "tr-TR" : "en-US";
    const fmt = (n) => Number(n || 0).toLocaleString(LOC);
    const pctFmt = (p) => (TR ? "%" + p : p + "%");
    const shortRev = (n) => (n >= 1000 ? (n / 1000) + (TR ? " B" : "K") : String(n));

    const QUICK_TAGS = [
        [122, "RPG", "RYO"], [19, "Action", "Aksiyon"], [9, "Strategy", "Strateji"], [492, "Indie", "Bağımsız"],
        [21, "Adventure", "Macera"], [599, "Simulation", "Simülasyon"], [1716, "Roguelike", "Roguelike"], [29482, "Souls-like", "Souls-like"],
        [3916, "Old School", "Eski Usul"], [97376, "Cozy", "Rahatlatıcı"], [1667, "Horror", "Korku"], [1664, "Puzzle", "Bulmaca"],
        [1685, "Co-op", "Eşli"], [1695, "Open World", "Açık Dünya"], [1625, "Platformer", "Platform"], [1742, "Story Rich", "Zengin Hikâye"],
    ];
    const QUICK_EX_TAGS = [
        [3799, "Visual Novel", "Görsel Roman"], [4085, "Anime", "Anime"], [3859, "Multiplayer", "Çok Oyunculu"], [1685, "Co-op", "Eşli"],
        [128, "MMO", "Devasa Çok Oyunculu"], [1667, "Horror", "Korku"], [29482, "Souls-like", "Souls-like"], [9551, "Dating Sim", "Flört Simülasyonu"],
        [379975, "Clicker", "Tıklama"], [1666, "Card Game", "Kart Oyunu"], [3964, "Pixel Graphics", "Piksel Grafik"], [701, "Sports", "Spor"],
        [699, "Racing", "Yarış"], [21978, "VR", "VR"], [9, "Strategy", "Strateji"], [1664, "Puzzle", "Bulmaca"],
    ];
    const FALLBACK_GENRES = [
        [19, "Action", "Aksiyon"], [21, "Adventure", "Macera"], [122, "RPG", "RYO"], [9, "Strategy", "Strateji"],
        [599, "Simulation", "Simülasyon"], [1625, "Platformer", "Platform"], [1664, "Puzzle", "Bulmaca"],
        [699, "Racing", "Yarış"], [701, "Sports", "Spor"], [3799, "Visual Novel", "Görsel Roman"],
    ];
    const FALLBACK_THEMES = [
        [1684, "Fantasy", "Fantastik"], [3942, "Sci-fi", "Bilim Kurgu"], [4172, "Medieval", "Orta Çağ"],
        [1667, "Horror", "Korku"], [1654, "Relaxing", "Rahatlatıcı"], [5716, "Mystery", "Gizem"],
    ];

    const T = TR ? {
        title: "En İyi 100",
        leadBest: (r) => "Olumlu oranı ve inceleme hacmini dengeleyen BAHADEX Liste Sırası'na göre en iyi 100 oyun (en az " + fmt(r) + " inceleme).",
        leadReviewed: "Toplam Steam inceleme sayısına göre en çok konuşulan 100 oyun.",
        leadGems: "%90+ olumlu ve 100–2.500 inceleme arasındaki oyunlar, ağırlıklı Steam puanına göre sıralanır.",
        leadFree: (r) => "Olumlu oranı ve inceleme hacmine göre en iyi 100 ücretsiz Steam oyunu (en az " + fmt(r) + " inceleme).",
        leadWorst: (r) => "Olumsuz oran ve inceleme hacmine göre Steam'in en düşük puanlı 100 oyunu — utanç tablosu (en az " + fmt(r) + " inceleme).",
        leadTimeline: "2027'den 2004'e zaman tünelinde her yılın en iyilerini gez veya resmî Steam tür ve temalarındaki kapsamanı gör.",
        tabBest: "En İyiler", tabReviewed: "En Çok İncelenenler", tabGems: "Gizli Cevherler", tabFree: "Ücretsiz", tabWorst: "En Kötüler", tabTimeline: "Yıllara Göre",
        eraAll: "Tüm Zamanlar", era2020s: "2020'ler", era2010s: "2010'lar", era2000s: "2009 ve öncesi",
        yearBtn: "Yıl", tagsBtn: "Etiket", searchPh: "Liste içinde ara…", sortBtn: "Sırala", asc: "Artan", desc: "Azalan", filterBtn: "Filtre", filterTitle: "FİLTRELER",
        viewBtn: "Görünüm", toGrid: "Kart görünümüne geç", toList: "Liste görünümüne geç", reset: "Sıfırla", refresh: "Yenile",
        sRank: "Liste Sırası", sScore: "Steam Puanı", sPct: "Olumlu Oranı (%)", sReviews: "İnceleme Sayısı", sPrice: "Fiyat", sDiscount: "İndirim Oranı", sRelease: "Çıkış Tarihi",
        dRankBest: "Aktif listenin #1–#100 sırası: olumlu oranı⁴ × log₁₀(inceleme) dengesiyle hem çok sevilen hem geniş kitleye ulaşan oyunlar üstte.",
        dRankReviewed: "Aktif listenin #1–#100 sırası: toplam Steam inceleme sayısına göre.",
        dRankGems: "Aktif listenin #1–#100 sırası: %90+ olumlu ve 100–2.500 inceleme aralığında ağırlıklı Steam puanına göre.",
        dRankFree: "Aktif listenin #1–#100 sırası: ücretsiz oyunlarda olumlu oranı⁴ × log₁₀(inceleme) dengesine göre.",
        dRankWorst: "Aktif listenin #1–#100 sırası: olumsuz oranı³ × log₁₀(inceleme) dengesiyle hem en düşük puanlı hem en çok tepki toplayan oyunlar üstte.",
        dScore: "Kartlardaki 10 üzerinden ağırlıklı BAHADEX puanına göre. Aynı beğeni oranında daha çok incelenen oyun üste geçer.",
        dPct: "Ham olumlu inceleme yüzdesine (%) göre. Oran eşitse daha az bilinen oyun öne geçer.",
        dReviews: "Toplam Steam inceleme sayısına göre.",
        dPrice: "Güncel fiyata göre (indirim dahil; ücretsiz oyunlar 0 sayılır).",
        dDiscount: "Aktif indirim yüzdesine göre; en yüksek indirimler üstte.",
        dRelease: "Steam çıkış tarihine göre.",
        fRev: "EN AZ İNCELEME", fHide: "GİZLE", fTags: "ETİKET FİLTRESİ", fPopular: "SIK KULLANILANLAR", fPopEx: "SIK HARİÇ TUTULANLAR",
        tModeInc: "+ İçersin", tModeEx: "− Hariç Tut",
        tagExSearchPh: "Hariç tutulacak etiket ara… (Visual Novel, Anime…)",
        fEraSec: "DÖNEM", fYearSec: "YIL",
        gemRevNote: "Gizli Cevherler her zaman 100–2.500 inceleme aralığını kullanır.",
        tagSearchPh: "Etiket ara… (Old School, Cozy, RPG…)", tagNone: "Eşleşen etiket yok.",
        hAdult: "+18", hAdultTip: "Steam'in resmî yetişkin içerik işareti olan oyunlar (varsayılan sessiz)",
        hEa: "Erken Erişim", hEaTip: "Geliştirmesi süren oyunlar",
        hVr: "Yalnızca VR", hVrTip: "VR gözlüğü olmadan oynanmayan oyunlar",
        hIap: "Oyun İçi Satın Alım", hIapTip: "Yapımcısının Steam'de oyun içi satın alma var dediği oyunlar",
        hFree: "Ücretsiz", hFreeTip: "Ücretsiz oynanan oyunları listeden çıkarır",
        chipAll: "Tümü", chipOwned: "Sahip Olduklarım", chipUnplayed: "Hiç Oynamadıklarım", chipMissing: "Eksiklerim", chipWish: "İstek Listem", chipSale: "İndirimde",
        modTip: "1. tık: yalnızca bunları göster · 2. tık: gizle · 3. tık: kapat",
        inLibPct: (p) => "%" + p + " Kütüphanende",
        inLibSplit: (p, u) => fmt(p) + " Oynandı · " + fmt(u) + " Hiç Açılmadı",
        inLibEmpty: "Liste hazırlanıyor…",
        unplayedBadge: "○ Oynanmadı", playedTip: (s) => "Kütüphanede · " + s + " oynandı", unplayedTip: "Kütüphanede · Henüz hiç oynanmadı",
        yrSeeAll: "Tüm 100'ü Gör →", yrMissing: (n) => "Eksikler (" + fmt(n) + ")", yrLoading: "Yükleniyor…", yrEmpty: "Bu yıl için eşleşen oyun yok.", yrOwnEmpty: "Bu yılın Top 100'ünde henüz sahip olduğun oyun yok.",
        tlEyebrow: "ZAMAN TÜNELİ · TOP 10", tlEyebrowOwn: "ZAMAN TÜNELİ · SAHİP OLDUKLARIM",
        tlModeStage: "Zaman Tüneli", tlModeGenres: "Türler ve Temalar",
        tlOnlyOwned: "Yalnızca Sahip Olduklarım",
        tlHours: (s) => "Toplam " + s, tlKeysHint: "↑ / ↓ tuşları veya sol cetvelle gez",
        repNoGames: "Henüz oyun yok",
        repYears: "Yıllara Göre (2004–2027)", repGenres: "Resmî Steam Türleri ve Temaları",
        rgGenres: "Ana Türler", rgThemes: "Temalar", rgYours: "Senin Etiketlerin", rgCustom: "Özel",
        rgAddPh: "+ Etiket ekle… (Souls-like, Roguelike…)", rgCustomEmpty: "Henüz özel etiket eklemedin. Sağ üstteki arama kutusundan istediğin herhangi bir Steam etiketini ekleyebilirsin.", rgRemoveTip: "Özel listeden çıkar",
        repScanned: (a, b) => fmt(a) + " / " + fmt(b) + " tarandı",
        repScanHint: "Taranan listeler 14 gün boyunca yerel veritabanında saklanır; sonraki açılışlarda anında görünür.",
        repScanBtn: (n) => "Eksikleri Tara (" + fmt(n) + ")", repScanAllBtn: "Tümünü Yenile", repStopBtn: "Durdur",
        repScanning: (lbl, a, b) => "Taranıyor · " + lbl + " (" + fmt(a) + " / " + fmt(b) + ")",
        bgPill: (a, b) => "Yıllar yükleniyor · " + fmt(a) + "/" + fmt(b),
        bgPillTip: "Tüm yılların Top 100 listeleri arka planda yerel veritabanına kaydediliyor; bir sonraki açılışta anında açılır.",
        kpiTotal: "Toplam Kapsama", kpiStrong: "En Güçlü", kpiClose: "Tamamlanmaya En Yakın", kpiGap: "En Çok Eksiğin",
        kpiLeft: (n) => fmt(n) + " oyun kaldı", kpiWait: "Tarama bekleniyor",
        heroWishTip: (n) => "Bu Top 100'den " + fmt(n) + " oyun istek listende",
        heroTimeTip: (s, pl) => "Oynanan " + fmt(pl) + " Top 100 oyununda toplam " + s,
        lgPlayed: "Oynandı", lgUnplayed: "Hiç Açılmadı", lgOwned: "Kütüphanede", lgWish: "İstek Listesi",
        repNotScanned: "Taranmadı", repMissingBtn: "Eksikler →", repTopBtn: "Top 100 →",
        dbFresh: "Az önce güncellendi",
        dbAgo: (s) => "Veritabanından · " + s,
        agoMin: (m) => m + " dk önce", agoHr: (h) => h + " sa önce", agoDay: (d) => d + " gün önce",
        hintPool: (pool, n) => fmt(pool) + " aday içinden ilk " + fmt(n),
        hintFiltered: (shown, total) => fmt(total) + " oyundan " + fmt(shown) + " tanesi gösteriliyor",
        cRank: "#", cGame: "Oyun", cRelease: "Çıkış", cScore: "İncelemeler", cCrit: "Eleştirmenler", cHltb: "Süre", cPrice: "Fiyat",
        hltbMain: "Ana Hikâye", hltbExt: "Ekstralar", hltbComp: "Tamamlama",
        owned: "Kütüphanede", ownedShort: "✓ Var", ea: "Erken Erişim", free: "Ücretsiz",
        liked: (p) => "%" + p + " olumlu", reviews: (n) => fmt(n) + " inceleme",
        wishAdd: "İstek listesine ekle", wishRem: "İstek listesinden çıkar", onWish: "★ İstek",
        addCart: "+ Sepet", addLib: "+ Kütüphane", cartOn: "Sepette ✓",
        toCart: "Sepete Ekle", inCart: "Sepette ✓ · Sepeti aç", toLib: "Kütüphaneye Ekle", inLib: "Kütüphanede ✓", adding: "…",
        libFail: (n) => "Kütüphaneye eklenemedi: " + n, openPage: "Sayfasını aç",
        pRev: (n) => fmt(n) + "+ inceleme", pAdult: "+18 görünüyor", pQuery: (q) => "Arama: " + q,
        none: "Bu seçimlere uyan oyun bulunamadı.", noneHint: "Yıl, etiket ya da en az inceleme filtresini genişletmeyi dene.",
        clear: "Filtreleri temizle",
        fail: "Steam'e ulaşılamadı", failSub: "Top 100 listesi alınamadı. Biraz sonra yeniden dene.", retry: "Yeniden dene",
        loading: "Liste hazırlanıyor…",
    } : {
        title: "Top 100",
        leadBest: (r) => "Top 100 games ranked by BAHADEX Chart Rank balancing approval rate and review volume (at least " + fmt(r) + " reviews).",
        leadReviewed: "The 100 most reviewed Steam games by total review count.",
        leadGems: "Games with 90%+ positive reviews and 100–2,500 reviews, ranked by weighted Steam score.",
        leadFree: (r) => "Top 100 free-to-play Steam games by approval rate and review volume (at least " + fmt(r) + " reviews).",
        leadWorst: (r) => "Steam's 100 lowest-rated games by negative review ratio and volume — the Hall of Shame (at least " + fmt(r) + " reviews).",
        leadTimeline: "Explore every year from 2027 back to 2004 on the timeline or track your coverage across official Steam genres & themes.",
        tabBest: "Best", tabReviewed: "Most Reviewed", tabGems: "Hidden Gems", tabFree: "Free", tabWorst: "Worst", tabTimeline: "By Year",
        eraAll: "All-Time", era2020s: "2020s", era2010s: "2010s", era2000s: "2009 & earlier",
        yearBtn: "Year", tagsBtn: "Tags", searchPh: "Search in list…", sortBtn: "Sort", asc: "Asc", desc: "Desc", filterBtn: "Filter", filterTitle: "FILTERS",
        viewBtn: "View", toGrid: "Switch to Cards view", toList: "Switch to List view", reset: "Reset", refresh: "Refresh",
        sRank: "Chart Rank", sScore: "Steam Score", sPct: "Positive %", sReviews: "Reviews", sPrice: "Price", sDiscount: "Discount %", sRelease: "Release Date",
        dRankBest: "Default #1–#100 chart rank: approval⁴ × log₁₀(reviews), rewarding both high approval and massive player reach.",
        dRankReviewed: "Default #1–#100 chart rank: sorted by total Steam review count.",
        dRankGems: "Default #1–#100 chart rank: weighted Steam score among 90%+ positive games with 100–2,500 reviews.",
        dRankFree: "Default #1–#100 chart rank: approval⁴ × log₁₀(reviews) among free-to-play games.",
        dRankWorst: "Default #1–#100 chart rank: negative ratio³ × log₁₀(reviews), placing the most heavily panned games at the top.",
        dScore: "By the 10-point weighted BAHADEX score shown on cards. With equal approval %, more reviews score higher.",
        dPct: "By raw positive review percentage (%). On a tie, lesser-known games with fewer reviews come first.",
        dReviews: "By total number of Steam user reviews.",
        dPrice: "By current store price including active discounts (free games count as 0).",
        dDiscount: "By current discount percentage; biggest cuts come first.",
        dRelease: "By Steam release date.",
        fRev: "MIN REVIEWS", fHide: "EXCLUDE", fTags: "TAG FILTER", fPopular: "POPULAR", fPopEx: "COMMON EXCLUDES",
        tModeInc: "+ Include", tModeEx: "− Exclude",
        tagExSearchPh: "Search tag to exclude… (Visual Novel, Anime…)",
        fEraSec: "ERA", fYearSec: "YEAR",
        gemRevNote: "Hidden Gems always uses the 100–2,500 review range.",
        tagSearchPh: "Search tags… (Old School, Cozy, RPG…)", tagNone: "No matching tags.",
        hAdult: "18+", hAdultTip: "Games that Steam marks as adult content (quiet default)",
        hEa: "Early Access", hEaTip: "Games still in development",
        hVr: "VR Only", hVrTip: "Games that require a VR headset",
        hIap: "In-App Purchases", hIapTip: "Games with declared in-app purchases",
        hFree: "Free", hFreeTip: "Excludes free-to-play games from the list",
        chipAll: "All", chipOwned: "Owned", chipUnplayed: "Unplayed", chipMissing: "Missing", chipWish: "Wishlist", chipSale: "On Sale",
        modTip: "1st click: show only these · 2nd click: hide them · 3rd click: reset",
        inLibPct: (p) => p + "% In Library",
        inLibSplit: (p, u) => fmt(p) + " Played · " + fmt(u) + " Unplayed",
        inLibEmpty: "Preparing list…",
        unplayedBadge: "○ Unplayed", playedTip: (s) => "In Library · " + s + " played", unplayedTip: "In Library · Never played yet",
        yrSeeAll: "See All 100 →", yrMissing: (n) => "Missing (" + fmt(n) + ")", yrLoading: "Loading…", yrEmpty: "No matching games for this year.", yrOwnEmpty: "You don't own any games from this year's Top 100 yet.",
        tlEyebrow: "TIMELINE · TOP 10", tlEyebrowOwn: "TIMELINE · IN YOUR LIBRARY",
        tlModeStage: "Timeline", tlModeGenres: "Genres & Themes",
        tlOnlyOwned: "Owned Only",
        tlHours: (s) => s + " played", tlKeysHint: "Use ↑ / ↓ keys or scrub the left ruler",
        repNoGames: "No games yet",
        repYears: "By Year (2004–2027)", repGenres: "Official Steam Genres & Themes",
        rgGenres: "Main Genres", rgThemes: "Themes", rgYours: "Your Top Tags", rgCustom: "Custom",
        rgAddPh: "+ Add tag… (Souls-like, Roguelike…)", rgCustomEmpty: "No custom tags yet. Use the search box on the right to add any Steam tag or sub-genre.", rgRemoveTip: "Remove from custom list",
        repScanned: (a, b) => fmt(a) + " / " + fmt(b) + " scanned",
        repScanHint: "Scanned charts stay in the local database for 14 days and open instantly next time.",
        repScanBtn: (n) => "Scan Remaining (" + fmt(n) + ")", repScanAllBtn: "Refresh All", repStopBtn: "Stop",
        repScanning: (lbl, a, b) => "Scanning · " + lbl + " (" + fmt(a) + " / " + fmt(b) + ")",
        bgPill: (a, b) => "Loading years · " + fmt(a) + "/" + fmt(b),
        bgPillTip: "Caching every year's Top 100 list locally in the background so it opens instantly next time.",
        kpiTotal: "Total Coverage", kpiStrong: "Strongest", kpiClose: "Closest to 100", kpiGap: "Biggest Gap",
        kpiLeft: (n) => (n === 1 ? "1 game left" : fmt(n) + " games left"), kpiWait: "Waiting for scan",
        heroWishTip: (n) => fmt(n) + " " + (n === 1 ? "game" : "games") + " from this Top 100 on your wishlist",
        heroTimeTip: (s, pl) => s + " total playtime across " + fmt(pl) + " played Top 100 " + (pl === 1 ? "game" : "games"),
        lgPlayed: "Played", lgUnplayed: "Unplayed", lgOwned: "In Library", lgWish: "Wishlist",
        repNotScanned: "Not scanned", repMissingBtn: "Missing →", repTopBtn: "Top 100 →",
        dbFresh: "Just updated",
        dbAgo: (s) => "From database · " + s,
        agoMin: (m) => m + "m ago", agoHr: (h) => h + "h ago", agoDay: (d) => d + "d ago",
        hintPool: (pool, n) => "Top " + fmt(n) + " from " + fmt(pool) + " candidates",
        hintFiltered: (shown, total) => "Showing " + fmt(shown) + " of " + fmt(total) + " games",
        cRank: "#", cGame: "Game", cRelease: "Release", cScore: "Reviews", cCrit: "Critics", cHltb: "Length", cPrice: "Price",
        hltbMain: "Main Story", hltbExt: "Main + Sides", hltbComp: "Completionist",
        owned: "In Library", ownedShort: "✓ Owned", ea: "Early Access", free: "Free",
        liked: (p) => p + "% positive", reviews: (n) => fmt(n) + " reviews",
        wishAdd: "Add to wishlist", wishRem: "Remove from wishlist", onWish: "★ Wishlist",
        addCart: "+ Cart", addLib: "+ Library", cartOn: "In Cart ✓",
        toCart: "Add to Cart", inCart: "In Cart ✓ · Open cart", toLib: "Add to Library", inLib: "In Library ✓", adding: "…",
        libFail: (n) => "Couldn't add to your library: " + n, openPage: "Open page",
        pRev: (n) => fmt(n) + "+ reviews", pAdult: "18+ shown", pQuery: (q) => "Search: " + q,
        none: "No games match these selections.", noneHint: "Try widening the year, tags, or minimum review filter.",
        clear: "Clear filters",
        fail: "Could not reach Steam", failSub: "Could not load the Top 100 list. Try again in a moment.", retry: "Try again",
        loading: "Preparing list…",
    };

    const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const fold = (s) => String(s || "").replace(/\u0130/g, "i").replace(/I/g, "i").toLowerCase()
        .replace(/\u0131/g, "i").replace(/\u011f/g, "g").replace(/\u00fc/g, "u").replace(/\u015f/g, "s").replace(/\u00f6/g, "o").replace(/\u00e7/g, "c");
    const ic = (p, w) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>";
    const TILES = ic('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>');
    const ROWS = ic('<path d="M4 6h16M4 12h16M4 18h16"/>');
    const CLOCK = ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>');
    const REF_ICO = ic('<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/>');
    const CAL_ICO = ic('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M8 3.5v3M16 3.5v3"/>');
    const TAG_ICO = ic('<path d="M4 11.5V5.5A1.5 1.5 0 0 1 5.5 4h6l8.2 8.2a1.8 1.8 0 0 1 0 2.5l-5 5a1.8 1.8 0 0 1-2.5 0z"/><circle cx="8.5" cy="8.5" r="1.1" fill="currentColor" stroke="none"/>');
    const CHEV = '<svg class="sd-sp-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    const cookie = (n) => { const m = new RegExp("(?:^|;\\s*)" + n + "=([^;]+)").exec(document.cookie || ""); return m ? decodeURIComponent(m[1]) : ""; };
    const readSt = (st, k) => { try { return JSON.parse(st.getItem(k) || "null"); } catch (e) { return null; } };
    const writeSt = (st, k, v) => { try { st.setItem(k, JSON.stringify(v)); } catch (e) {} };
    const flagOn = (k, def) => { try { const v = localStorage.getItem(k); return v == null ? !!def : v === "1"; } catch (e) { return !!def; } };
    const decode = (s) => { if (!s) return ""; const t = document.createElement("textarea"); t.innerHTML = s; return t.value; };

    /* Normalized 2-store IndexedDB: games (by appid) + lists (by query key, LRU capped). */
    let dbP = null;
    function openDb() {
        return dbP || (dbP = new Promise((res) => {
            try {
                const req = indexedDB.open(DB_NAME, DB_VER);
                req.onupgradeneeded = () => {
                    const d = req.result;
                    if (!d.objectStoreNames.contains("games")) d.createObjectStore("games", { keyPath: "id" });
                    if (!d.objectStoreNames.contains("lists")) d.createObjectStore("lists", { keyPath: "k" });
                };
                req.onsuccess = () => {
                    const d = req.result;
                    d.onversionchange = () => { try { d.close(); } catch (e) {} dbP = null; };
                    res(d);
                };
                req.onerror = () => res(null);
            } catch (e) { res(null); }
        }));
    }
    async function dbGetList(key) {
        const d = await openDb();
        if (!d) return null;
        return new Promise((res) => {
            try {
                const q = d.transaction("lists", "readonly").objectStore("lists").get(key);
                q.onsuccess = () => res(q.result || null);
                q.onerror = () => res(null);
            } catch (e) { res(null); }
        });
    }
    async function dbTouchList(rec) {
        const d = await openDb();
        if (!d || !rec) return;
        try { d.transaction("lists", "readwrite").objectStore("lists").put(Object.assign({}, rec, { used: Date.now() })); } catch (e) {}
    }
    async function dbGetGames(ids) {
        const d = await openDb(), map = new Map();
        if (!d || !ids.length) return map;
        return new Promise((res) => {
            try {
                const tx = d.transaction("games", "readonly"), st = tx.objectStore("games");
                ids.forEach((id) => {
                    const q = st.get(id);
                    q.onsuccess = () => { if (q.result) map.set(id, q.result); };
                });
                tx.oncomplete = () => res(map);
                tx.onerror = () => res(map);
                tx.onabort = () => res(map);
            } catch (e) { res(map); }
        });
    }
    let dbSaves = 0;
    async function dbSaveBatch(listRec, gameList) {
        const d = await openDb();
        if (!d) return;
        await new Promise((res) => {
            try {
                const tx = d.transaction(["games", "lists"], "readwrite");
                const gs = tx.objectStore("games"), ls = tx.objectStore("lists");
                gameList.forEach((g) => gs.put(g));
                ls.put(listRec);
                tx.oncomplete = () => res();
                tx.onerror = () => res();
                tx.onabort = () => res();
            } catch (e) { res(); }
        });
        if (++dbSaves % 10 === 0) dbPrune();
    }
    async function dbPatchGames(patches) {
        const d = await openDb();
        if (!d || !patches.length) return;
        try {
            const tx = d.transaction("games", "readwrite"), gs = tx.objectStore("games");
            patches.forEach((p) => {
                const q = gs.get(p.id);
                q.onsuccess = () => {
                    const cur = q.result;
                    if (cur) gs.put(Object.assign({}, cur, p));
                };
            });
        } catch (e) {}
    }
    async function dbPrune() {
        const d = await openDb();
        if (!d) return;
        try {
            const allLists = await new Promise((res) => {
                const q = d.transaction("lists", "readonly").objectStore("lists").getAll();
                q.onsuccess = () => res(q.result || []);
                q.onerror = () => res([]);
            });
            if (allLists.length <= MAX_LISTS) return;
            allLists.sort((a, b) => (b.used || b.at || 0) - (a.used || a.at || 0));
            const keep = allLists.slice(0, MAX_LISTS), drop = allLists.slice(MAX_LISTS);
            const liveIds = new Set();
            keep.forEach((l) => (l.ids || []).forEach((id) => liveIds.add(id)));
            const tx = d.transaction(["lists", "games"], "readwrite");
            const ls = tx.objectStore("lists"), gs = tx.objectStore("games");
            drop.forEach((l) => ls.delete(l.k));
            const cutoff = Date.now() - GAME_STALE_MS;
            const curReq = gs.openCursor();
            curReq.onsuccess = () => {
                const c = curReq.result;
                if (!c) return;
                if (!liveIds.has(c.key) && (c.value.atTs || 0) < cutoff) c.delete();
                c.continue();
            };
        } catch (e) {}
    }

    /* Account data embedded by Steam SSR on /specials + local playtime from Steam desktop via __sdBV */
    const me = { cc: "US", lang: TR ? "turkish" : "english", owned: new Set(), wish: new Set(), ignored: new Set(), noDesc: new Set(), tags: {}, cart: new Set(), pt: new Map(), ptReady: false, tax: { genres: [], themes: [], yours: [] } };
    function bvBus() {
        if (window.__sdBV) return window.__sdBV;
        const bv = window.SteamClient && window.SteamClient.BrowserView;
        if (!bv || typeof bv.PostMessageToParent !== "function" || typeof bv.RegisterForMessageFromParent !== "function") return null;
        const subs = new Set();
        bv.RegisterForMessageFromParent((m, d) => subs.forEach((f) => { try { f(m, d); } catch (e) {} }));
        return (window.__sdBV = { on(f) { subs.add(f); return () => subs.delete(f); }, post(m, d) { bv.PostMessageToParent(m, d); } });
    }
    function requestPlaytime() {
        const bus = bvBus();
        if (!bus) return;
        const reqId = "t100-pt-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
        let done = false;
        const off = bus.on((msg, raw) => {
            if (done || msg !== "sd-sf-res") return;
            let j = null;
            try { j = JSON.parse(raw); } catch (e) { return; }
            if (!j || j.reqId !== reqId) return;
            done = true; off();
            if (j.ok && j.pt && typeof j.pt === "object") {
                me.pt.clear();
                Object.keys(j.pt).forEach((k) => { const m = Number(j.pt[k]); if (m > 0) me.pt.set(Number(k), m); });
                me.ptReady = true;
                if (!body || S.loading) return;
                if (S.tab !== "timeline" && S.chip !== "unplayed" && body.querySelector(".sd-t100-it")) {
                    body.querySelectorAll(".sd-t100-it.is-owned[data-ds-appid]").forEach((row) => {
                        const old = row.querySelector(".sd-t100-own-chk");
                        if (old) old.outerHTML = ownedPill(Number(row.dataset.dsAppid));
                    });
                    paint(true);
                } else {
                    body.sdHtml = null; lastKey = ""; paint();
                }
            }
        });
        setTimeout(() => { if (!done) { done = true; off(); } }, 3500);
        try { bus.post("sd-sf-req", JSON.stringify({ reqId, op: "playtime" })); } catch (e) { done = true; off(); }
    }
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
        /* Official Steam Genres (100), Themes (101) and user's Personal Top Tags (1000000000) from /specials SSR */
        try {
            const l1 = JSON.parse(ssr.loaderData[1]);
            const ev = l1 && l1.body && l1.body.strEventModelJSON ? JSON.parse(l1.body.strEventModelJSON) : null;
            const secs = (ev && ev.jsondata && ev.jsondata.sale_sections) || [];
            let tabs = null;
            secs.forEach((s) => { if (s.section_type === "tabs" && Array.isArray(s.tabs)) tabs = s.tabs; });
            if (Array.isArray(tabs)) {
                const mapList = (tb) => ((tb.tab_tag_filter && tb.tab_tag_filter.rgNodes) || [])
                    .filter((n) => n && n.nTagID && !n.eContentDescriptor)
                    .map((n) => ({ id: Number(n.nTagID), name: me.tags[n.nTagID] || "" }))
                    .filter((x) => x.id > 0);
                tabs.forEach((tb) => {
                    if (tb.unique_id === 100) me.tax.genres = mapList(tb);
                    else if (tb.unique_id === 101) me.tax.themes = mapList(tb);
                    else if (tb.unique_id === 1000000000) me.tax.yours = mapList(tb);
                });
            }
        } catch (e) {}
    }
    async function readIgnored() {
        try {
            const r = await fetch("/dynamicstore/userdata/", { credentials: "same-origin", signal: AbortSignal.timeout(12000) });
            if (!r.ok) return;
            const j = await r.json();
            const ids = Object.keys(j.rgIgnoredApps || {});
            if (ids.length) me.ignored = new Set(ids.map(Number));
            if (Array.isArray(j.rgOwnedApps) && j.rgOwnedApps.length > me.owned.size) {
                me.owned = new Set(j.rgOwnedApps.map(Number));
                paint();
            }
        } catch (e) {}
    }

    const P0 = readSt(localStorage, LS_PREF) || {};
    const S = {
        tab: "best",
        year: "all",
        tags: [],
        exTags: [],
        tagMode: "inc",
        tagQ: "",
        chip: "all",
        modWish: 0,
        modSale: 0,
        sort: "rank",
        dir: "asc",
        q: "",
        pop: "",
        view: P0.view === "grid" ? "grid" : "list",
        rev: MIN_REVS.includes(P0.rev) ? P0.rev : 100,
        hide: {
            adult: flagOn(LS_HIDE_18, P0.adult !== false),
            ea: P0.ea === true,
            vr: flagOn(LS_HIDE_VR, false),
            iap: flagOn(LS_HIDE_IAP, false),
            free: P0.free === true,
        },
        loading: true,
        refreshing: false,
        failed: false,
        fromDb: false,
        updatedAt: 0,
        poolTotal: 0,
        tlMode: "timeline",
        tlYear: String(CUR_YEAR - 1),
        tlDir: "down",
        tlOwnedOnly: false,
        repGroup: "genres",
        customTags: (Array.isArray(readSt(localStorage, LS_CUSTOM)) ? readSt(localStorage, LS_CUSTOM) : []).map(Number).filter(Boolean),
        gAddQ: "",
        scan: null,
    };
    function saveCustomTags() { writeSt(localStorage, LS_CUSTOM, S.customTags); }
    function savePref() {
        writeSt(localStorage, LS_PREF, { view: S.view, rev: S.rev, adult: S.hide.adult, ea: S.hide.ea, free: S.hide.free });
        try {
            localStorage.setItem(LS_HIDE_VR, S.hide.vr ? "1" : "0");
            localStorage.setItem(LS_HIDE_IAP, S.hide.iap ? "1" : "0");
            localStorage.setItem(LS_HIDE_18, S.hide.adult ? "1" : "0");
        } catch (e) {}
    }

    /* Tag display helpers */
    const GENRES = new Set([9, 19, 21, 122, 597, 599, 699, 701, 128, 1625, 1628, 1645, 1662, 1663, 1664, 1666, 1667, 1670, 1676, 1687, 1698, 1716, 1720, 1741, 1752, 1754, 1773, 1774, 3799, 3810, 3813, 3814, 3959, 4106, 4158, 4231, 4328, 4364, 4434, 4474, 4736, 5379, 5395, 5900, 6506, 7178, 9551, 10235, 10695, 11014, 21725, 1100687, 1100688, 1100689, 17305, 220585, 791774, 87918, 12472, 1695, 5613]);
    const DULL = new Set([492, 493, 113, 4182]);
    const QUICK_MAP = new Map(QUICK_TAGS.concat(QUICK_EX_TAGS, FALLBACK_GENRES, FALLBACK_THEMES).map((x) => [x[0], TR ? x[2] : x[1]]));
    function tagPick(ids) {
        const l = ids.filter((t) => !DULL.has(t)), g = l.filter((t) => GENRES.has(t)).slice(0, 2);
        return [g.length ? g : l.slice(0, 1), l.filter((t) => !g.includes(t) && (g.length || t !== l[0])).slice(0, 4)];
    }
    function tagName(id) {
        const cat = window.sdGameData && window.sdGameData.tagsSync && window.sdGameData.tagsSync();
        if (cat && cat.byId && cat.byId.has(id)) return cat.byId.get(id).name;
        return me.tags[id] || QUICK_MAP.get(id) || "";
    }
    function ensureTags() {
        if (window.sdGameData && window.sdGameData.tagsSync && window.sdGameData.tagsSync()) return;
        const go = () => window.sdGameData && window.sdGameData.tags && window.sdGameData.tags().then((c) => {
            if (c) {
                if (S.pop === "tags") paintTagPop();
                paint(true);
            }
        });
        if (window.sdGameData) go();
        else document.addEventListener("sd-gamedata", go, { once: true });
    }
    const genreOf = (r) => ((r.g && r.g[0]) || []).map(tagName).filter(Boolean).join(" · ");
    const tagChips = (r) => ((r.g && r.g[1]) || []).map(tagName).filter(Boolean).map((n) => "<span>" + esc(n) + "</span>").join("");

    /* Weighted BAHADEX score & unbounded quality-volume chart rankers */
    const weightedScore = (p, c) => (window.sdRating ? window.sdRating.steam(p, c) : (p > 0 && c > 0 ? p - (p - 50) * Math.pow(2, -Math.log10(c + 1)) : 0));
    const chartScore = (p, c) => (p > 0 && c > 0 ? Math.pow(p / 100, 4) * Math.log10(c + 1) : 0);
    const worstScore = (p, c) => (c > 0 ? Math.pow((100 - p) / 100, 3) * Math.log10(c + 1) : 0);

    function rankDesc() {
        if (S.tab === "reviewed") return T.dRankReviewed;
        if (S.tab === "gems") return T.dRankGems;
        if (S.tab === "free") return T.dRankFree;
        if (S.tab === "worst") return T.dRankWorst;
        return T.dRankBest;
    }
    const SORTS = {
        rank: [() => T.sRank, (x) => x.rank, rankDesc, "asc"],
        score: [() => T.sScore, (x) => weightedScore(x.r.p, x.r.c), () => T.dScore, "desc"],
        pct: [() => T.sPct, (x) => x.r.p * 1e7 - x.r.c, () => T.dPct, "desc"],
        reviews: [() => T.sReviews, (x) => x.r.c, () => T.dReviews, "desc"],
        price: [() => T.sPrice, (x) => (x.r.f ? 0 : (x.r.$ || 1e9)), () => T.dPrice, "asc"],
        discount: [() => T.sDiscount, (x) => x.r.o * 1e6 - (x.r.f ? 0 : (x.r.$ || 0)) / 1e4, () => T.dDiscount, "desc"],
        release: [() => T.sRelease, (x) => x.r.t, () => T.dRelease, "desc"],
    };

    function yearLabel(y) {
        if (y === "all") return T.eraAll;
        if (y === "2020s") return T.era2020s;
        if (y === "2010s") return T.era2010s;
        if (y === "2000s") return T.era2000s;
        return String(y);
    }
    function yearSpan(y) {
        if (y === "all") return null;
        if (y === "2020s") return [Math.floor(Date.UTC(2020, 0, 1) / 1000), Math.floor(Date.now() / 1000)];
        if (y === "2010s") return [Math.floor(Date.UTC(2010, 0, 1) / 1000), Math.floor(Date.UTC(2020, 0, 1) / 1000) - 1];
        if (y === "2000s") return [Math.floor(Date.UTC(1990, 0, 1) / 1000), Math.floor(Date.UTC(2010, 0, 1) / 1000) - 1];
        const yr = Number(y);
        if (yr >= 1995 && yr <= CUR_YEAR + 1) return [Math.floor(Date.UTC(yr, 0, 1) / 1000), Math.floor(Date.UTC(yr + 1, 0, 1) / 1000) - 1];
        return null;
    }
    function isPastScope(y) {
        if (y === "2010s" || y === "2000s") return true;
        const yr = Number(y);
        return yr > 0 && yr < CUR_YEAR;
    }
    function scopeKey(tab, year, tags) {
        const tg = (tags || []).slice().sort((a, b) => a - b).join(",");
        return ["v3", tab, year, tg, me.cc, me.lang].join("|");
    }

    /* Unified candidate store & multi-scope IndexedDB cache (shared by Best, By Year, and Report). */
    let candidates = [];
    const byId = new Map();
    const scopeMem = new Map();
    const scopePending = new Map();
    let activeCtl = null;
    let scanCtl = null;
    let tlWheelAt = 0;

    function toRecord(x) {
        const rv = (x.reviews && x.reviews.summary_filtered) || {}, rel = x.release || {}, o = x.best_purchase_option || {};
        if (!x.appid || !x.name || !rv.review_count) return null;
        const allTags = (x.tags || []).map((t) => Number(t.tagid)).filter(Boolean);
        const old = byId.get(x.appid);
        return {
            id: Number(x.appid),
            n: String(x.name),
            u: x.store_url_path || ("app/" + x.appid),
            t: Number(rel.steam_release_date || rel.original_release_date || 0),
            c: Number(rv.review_count || 0),
            p: Number(rv.percent_positive || 0),
            ea: x.is_early_access || rel.is_early_access ? 1 : 0,
            f: x.is_free ? 1 : 0,
            s: o.formatted_final_price || "",
            $: Number(o.final_price_in_cents || 0),
            o: Number(o.discount_pct || 0),
            od: o.formatted_original_price || "",
            k: Number(o.packageid || 0),
            b: Number(o.bundleid || 0),
            ds: x.content_descriptorids || [],
            vr: x.platforms && x.platforms.vr_support && x.platforms.vr_support.vrhmd_only ? 1 : 0,
            ia: x.categories && [].concat(x.categories.feature_categoryids || [], x.categories.supported_player_categoryids || []).includes(35) ? 1 : 0,
            g: tagPick(allTags),
            at: allTags,
            pl: (x.categories && x.categories.supported_player_categoryids) || [],
            img: (old && old.img) || "",
            about: (old && old.about) || "",
            atTs: Date.now(),
        };
    }

    async function storeQuery(query, signal) {
        const body = {
            query,
            context: { language: me.lang, country_code: me.cc },
            data_request: { include_release: true, include_reviews: true, include_platforms: true, include_tag_count: 20 },
        };
        const r = await fetch(API + "IStoreQueryService/Query/v1?input_json=" + encodeURIComponent(JSON.stringify(body)), { credentials: "omit", signal });
        if (!r.ok) throw new Error("http " + r.status);
        return (await r.json()).response || {};
    }

    function filtersFor(tab, year, tags) {
        const filters = { released_only: true, type_filters: { include_games: true } };
        const sp = yearSpan(year);
        if (sp) filters.release_date_filter = { release_date_type: 1, start_date: sp[0], end_date: sp[1] };
        if (tags && tags.length) filters.tagids_must_match = tags.map((id) => ({ tagids: [id] }));
        if (tab === "free") filters.price_filters = { only_free_items: true };
        return filters;
    }

    function rankPool(list, tab) {
        const arr = list.slice();
        if (tab === "reviewed") {
            arr.sort((a, b) => (b.c - a.c) || (chartScore(b.p, b.c) - chartScore(a.p, a.c)));
        } else if (tab === "gems") {
            arr.sort((a, b) => (weightedScore(b.p, b.c) - weightedScore(a.p, a.c)) || (b.p - a.p) || (a.c - b.c));
        } else if (tab === "worst") {
            arr.sort((a, b) => (worstScore(b.p, b.c) - worstScore(a.p, a.c)) || (b.c - a.c));
        } else {
            arr.sort((a, b) => (chartScore(b.p, b.c) - chartScore(a.p, a.c)) || (b.c - a.c));
        }
        return arr;
    }

    async function fetchScopeFromSteam(tab, year, tags, signal) {
        const found = new Map();
        const span = yearSpan(year);
        const addItems = (resp) => {
            const list = (resp && resp.store_items) || [];
            list.forEach((raw) => {
                const rec = toRecord(raw);
                if (!rec) return;
                if (span && (!rec.t || rec.t < span[0] || rec.t > span[1])) return;
                found.set(rec.id, rec);
            });
            return Number((resp && resp.metadata && resp.metadata.total_matching_records) || list.length);
        };
        const f0 = filtersFor(tab, year, tags);
        const hasTags = !!(tags && tags.length);
        let total = 0;

        if (tab === "reviewed") {
            const r1 = await storeQuery({ start: 0, count: 1000, sort: 10, filters: f0 }, signal);
            total = addItems(r1);
            if (total > 1000) {
                const [r2, r3] = await Promise.all([
                    storeQuery({ start: 0, count: 1000, sort: 20, filters: f0 }, signal).catch(() => null),
                    storeQuery({ start: 0, count: 500, sort: 30, filters: f0 }, signal).catch(() => null),
                ]);
                if (r2) addItems(r2);
                if (r3) addItems(r3);
            }
        } else if (tab === "free") {
            const r1 = await storeQuery({ start: 0, count: 1000, sort: 21, filters: f0 }, signal);
            total = addItems(r1);
            if (total > 1000) {
                const r2 = await storeQuery({ start: 0, count: 500, sort: 30, filters: f0 }, signal).catch(() => null);
                if (r2) addItems(r2);
            }
        } else if (tab === "worst") {
            const fw = Object.assign({}, f0, { review_score_filter: { min_score: 1, allow_unreviewed: false } });
            const r1 = await storeQuery({ start: 0, count: 1000, sort: 22, filters: fw }, signal);
            total = addItems(r1);
            if (!hasTags && year === "all") {
                const [r2, r3] = await Promise.all([
                    storeQuery({ start: 1000, count: 1000, sort: 22, filters: fw }, signal).catch(() => null),
                    storeQuery({ start: 2000, count: 1000, sort: 22, filters: fw }, signal).catch(() => null),
                ]);
                if (r2) addItems(r2);
                if (r3) addItems(r3);
            } else if (total > 1000) {
                const r2 = await storeQuery({ start: 1000, count: 1000, sort: 22, filters: fw }, signal).catch(() => null);
                if (r2) addItems(r2);
            }
        } else if (tab === "gems") {
            const fg = Object.assign({}, f0, hasTags ? {} : { review_score_filter: { min_score: 8, allow_unreviewed: false } });
            const r1 = await storeQuery({ start: 0, count: 1000, sort: 20, filters: fg }, signal);
            total = addItems(r1);
            const gemCount = () => Array.from(found.values()).filter((x) => x.p >= 90 && x.c >= 100 && x.c <= 2500).length;
            if (total > 1000 && gemCount() < 180) {
                const r2 = await storeQuery({ start: 1000, count: 1000, sort: 20, filters: fg }, signal).catch(() => null);
                if (r2) addItems(r2);
            }
            if (total > 2000 && gemCount() < 150) {
                const r3 = await storeQuery({ start: 2000, count: 1000, sort: 20, filters: fg }, signal).catch(() => null);
                if (r3) addItems(r3);
            }
        } else {
            const fb = hasTags ? f0 : Object.assign({}, f0, { review_score_filter: { min_score: 8, allow_unreviewed: false } });
            const r1 = await storeQuery({ start: 0, count: 1000, sort: 20, filters: fb }, signal);
            total = addItems(r1);
            if (!hasTags && year === "all") {
                const r2 = await storeQuery({ start: 0, count: 1000, sort: 21, filters: fb }, signal).catch(() => null);
                if (r2) addItems(r2);
            } else if (total > 1000) {
                const r2 = await storeQuery({ start: 1000, count: 1000, sort: 20, filters: fb }, signal).catch(() => null);
                if (r2) addItems(r2);
            } else if (!hasTags && found.size < 140) {
                const r2 = await storeQuery({ start: 0, count: 500, sort: 20, filters: f0 }, signal).catch(() => null);
                if (r2) total = Math.max(total, addItems(r2));
            }
        }

        const all = rankPool(Array.from(found.values()), tab);
        const cap = tab === "gems"
            ? all.filter((x) => x.p >= 90 && x.c >= 100 && x.c <= 2500).slice(0, 600)
            : all.slice(0, 600);
        return { items: cap, total: Math.max(total, found.size) };
    }

    async function readScopeCache(tab, year, tags) {
        const key = scopeKey(tab, year, tags);
        const ttl = isPastScope(year) ? TTL_PAST : TTL_LIVE;
        const mem = scopeMem.get(key);
        if (mem && Date.now() - mem.at < ttl) return mem;
        const cached = await dbGetList(key);
        if (!cached || !cached.ids || Date.now() - cached.at >= ttl) return null;
        const gmap = await dbGetGames(cached.ids);
        const list = cached.ids.map((id) => gmap.get(id)).filter(Boolean);
        if (list.length !== cached.ids.length) return null;
        list.forEach((g) => byId.set(g.id, g));
        const rec = { items: list, total: cached.total || list.length, at: cached.at, fromDb: true };
        scopeMem.set(key, rec);
        dbTouchList(cached);
        return rec;
    }

    async function getScope(tab, year, tags, opt) {
        const o = opt || {}, key = scopeKey(tab, year, tags);
        if (!o.force) {
            const c = await readScopeCache(tab, year, tags);
            if (c) return c;
        }
        if (!o.force && scopePending.has(key)) return scopePending.get(key);
        const sig = o.signal || AbortSignal.timeout(25000);
        const p = (async () => {
            const res = await fetchScopeFromSteam(tab, year, tags, sig);
            res.items.forEach((g) => byId.set(g.id, g));
            const now = Date.now();
            const rec = { items: res.items, total: res.total, at: now, fromDb: false };
            scopeMem.set(key, rec);
            dbSaveBatch({ k: key, ids: res.items.map((g) => g.id), total: res.total, at: now, used: now }, res.items);
            return rec;
        })();
        scopePending.set(key, p);
        try { return await p; } finally { if (scopePending.get(key) === p) scopePending.delete(key); }
    }

    let bgWarmCtl = null, bgWarm = null, bgWarmStarted = false, lastMeta = { text: "", spin: false };
    function paintMetaLine(metaText, spin) {
        if (metaText !== undefined) lastMeta = { text: metaText, spin: !!spin };
        const el = root && $("#sd-t100-meta");
        if (!el) return;
        put(el, bgWarm
            ? '<span class="sd-t100-bgpill" title="' + esc(T.bgPillTip) + '"><i></i><span>' + esc(T.bgPill(bgWarm.done, bgWarm.total)) + "</span></span>"
            : "<span>" + esc(lastMeta.text) + "</span>" +
              '<button type="button" class="sd-t100-ref' + (lastMeta.spin ? " is-spin" : "") + '" data-act="refresh" title="' + esc(T.refresh) + '">' + REF_ICO + "<span>" + esc(T.refresh) + "</span></button>");
    }
    function paintBgPill() { paintMetaLine(); }
    function stopBgWarm() {
        if (bgWarmCtl) { bgWarmCtl.abort(); bgWarmCtl = null; }
        if (bgWarm) { bgWarm = null; paintBgPill(); }
    }
    async function startBgYearWarm() {
        if (bgWarmStarted || bgWarmCtl || S.scan) return;
        bgWarmStarted = true;
        const specs = YEARS.map((y) => ({ id: "y:" + y, label: y, tab: "best", year: y, tags: [] }));
        await hydrateScopes(specs);
        const countReady = () => specs.filter((sp) => scopeMem.has(scopeKey(sp.tab, sp.year, sp.tags))).length;
        const todo = specs.filter((sp) => !scopeMem.has(scopeKey(sp.tab, sp.year, sp.tags)));
        if (!todo.length || S.scan) return;
        const ctl = bgWarmCtl = new AbortController();
        bgWarm = { done: countReady(), total: specs.length, label: todo[0].label };
        paintBgPill();
        if (S.tab === "timeline" && S.tlMode === "timeline" && !S.tags.length) paint(true);
        for (let i = 0; i < todo.length && !ctl.signal.aborted; i++) {
            const sp = todo[i];
            if (!scopeMem.has(scopeKey(sp.tab, sp.year, sp.tags))) {
                bgWarm = { done: countReady(), total: specs.length, label: sp.label };
                paintBgPill();
                try {
                    const sig = AbortSignal.any ? AbortSignal.any([ctl.signal, AbortSignal.timeout(25000)]) : ctl.signal;
                    await getScope(sp.tab, sp.year, sp.tags, { force: false, signal: sig });
                } catch (e) {
                    if (ctl.signal.aborted) return;
                    await new Promise((r) => setTimeout(r, 1200));
                }
                if (ctl.signal.aborted) return;
                bgWarm = { done: countReady(), total: specs.length, label: sp.label };
                paintBgPill();
                if (S.tab === "timeline" && S.tlMode === "timeline" && !S.tags.length) {
                    body.sdHtml = null; lastKey = ""; paint();
                }
                if (i + 1 < todo.length) await new Promise((r) => setTimeout(r, 320));
            }
        }
        if (bgWarmCtl === ctl) {
            bgWarmCtl = null; bgWarm = null; paintBgPill();
            if (S.tab === "timeline" && S.tlMode === "timeline" && !S.tags.length) {
                body.sdHtml = null; lastKey = ""; paint();
            }
        }
    }

    function stopMultiWork() {
        if (scanCtl) { scanCtl.abort(); scanCtl = null; S.scan = null; }
    }

    async function hydrateScopes(specs) {
        await Promise.all(specs.map((sp) => readScopeCache(sp.tab, sp.year, sp.tags).catch(() => null)));
    }

    function officialList(kind) {
        if (kind === "themes") {
            const list = me.tax.themes.length ? me.tax.themes : FALLBACK_THEMES.map((x) => ({ id: x[0], name: TR ? x[2] : x[1] }));
            return list.map((x) => ({ id: x.id, label: tagName(x.id) || x.name || ("#" + x.id) }));
        }
        if (kind === "yours") {
            return me.tax.yours.map((x) => ({ id: x.id, label: tagName(x.id) || x.name || ("#" + x.id) }));
        }
        if (kind === "custom") {
            return S.customTags.map((id) => ({ id, label: tagName(id) || ("#" + id), custom: true }));
        }
        const list = me.tax.genres.length ? me.tax.genres : FALLBACK_GENRES.map((x) => ({ id: x[0], name: TR ? x[2] : x[1] }));
        return list.map((x) => ({ id: x.id, label: tagName(x.id) || x.name || ("#" + x.id) }));
    }

    function reportSpecs() {
        if (S.tlMode === "genres") {
            return officialList(S.repGroup).map((g) => ({ id: "g:" + g.id, label: g.label, tab: "best", year: "all", tags: [g.id], custom: !!g.custom }));
        }
        return YEARS.map((y) => ({ id: "y:" + y, label: y, tab: "best", year: y, tags: S.tlMode === "timeline" ? S.tags.slice() : [] }));
    }

    async function startBatchScan(specs, forceAll) {
        stopBgWarm();
        if (scanCtl) scanCtl.abort();
        const ctl = scanCtl = new AbortController();
        const todo = forceAll ? specs.slice() : specs.filter((sp) => !scopeMem.has(scopeKey(sp.tab, sp.year, sp.tags)));
        if (!todo.length) { S.scan = null; paint(); return; }
        S.scan = { done: 0, total: todo.length, label: todo[0].label };
        paint();
        let i = 0;
        const worker = async () => {
            while (i < todo.length && !ctl.signal.aborted) {
                const sp = todo[i++];
                S.scan = { done: S.scan ? S.scan.done : 0, total: todo.length, label: sp.label };
                paint(true);
                try {
                    const sig = AbortSignal.any ? AbortSignal.any([ctl.signal, AbortSignal.timeout(25000)]) : ctl.signal;
                    await getScope(sp.tab, sp.year, sp.tags, { force: !!forceAll, signal: sig });
                } catch (e) { if (ctl.signal.aborted) return; }
                if (ctl.signal.aborted) return;
                S.scan = { done: Math.min(todo.length, (S.scan ? S.scan.done : 0) + 1), total: todo.length, label: sp.label };
                body.sdHtml = null; lastKey = ""; paint();
                if (i < todo.length) await new Promise((r) => setTimeout(r, 200));
            }
        };
        await Promise.all([worker(), worker()]);
        if (scanCtl === ctl) { scanCtl = null; S.scan = null; body.sdHtml = null; lastKey = ""; paint(); }
    }

    async function ensureTimelineYear(yr, force) {
        const key = scopeKey("best", yr, S.tags);
        if (!force && scopeMem.has(key)) {
            prefetchNeighborYear(yr);
            return;
        }
        try {
            await getScope("best", yr, S.tags, { force: !!force });
            if (S.tab === "timeline" && S.tlMode === "timeline") {
                body.sdHtml = null; lastKey = ""; paint();
            }
            prefetchNeighborYear(yr);
        } catch (e) {}
    }

    function prefetchNeighborYear(yr) {
        const idx = YEARS.indexOf(yr);
        if (idx < 0 || idx + 1 >= YEARS.length) return;
        const nextYr = YEARS[idx + 1];
        if (!scopeMem.has(scopeKey("best", nextYr, S.tags))) {
            getScope("best", nextYr, S.tags, {}).catch(() => {});
        }
    }

    function setTimelineYear(yr) {
        if (YEARS.indexOf(yr) < 0 || yr === S.tlYear) return;
        S.tlDir = Number(yr) < Number(S.tlYear) ? "down" : "up";
        S.tlYear = yr;
        body.sdHtml = null; lastKey = "";
        paint();
        ensureTimelineYear(yr, false);
    }

    function stepTimeline(delta) {
        const idx = YEARS.indexOf(S.tlYear);
        if (idx < 0) return;
        const next = idx + delta;
        if (next < 0 || next >= YEARS.length) return;
        setTimelineYear(YEARS[next]);
    }

    async function load(force) {
        stopMultiWork();
        if (S.tab === "timeline") {
            S.loading = false; S.failed = false; S.refreshing = false;
            const specs = reportSpecs();
            await hydrateScopes(specs);
            body.sdHtml = null; lastKey = "";
            paint();
            if (S.tlMode === "timeline") {
                ensureTimelineYear(S.tlYear, !!force);
            } else if (force) {
                startBatchScan(specs, true);
            }
            return;
        }
        if (activeCtl) activeCtl.abort();
        const ctl = activeCtl = new AbortController();
        const sig = AbortSignal.any ? AbortSignal.any([ctl.signal, AbortSignal.timeout(25000)]) : ctl.signal;

        S.failed = false;
        if (force) { S.refreshing = true; paint(); }
        else { S.loading = true; candidates = []; paint(); }

        try {
            const rec = await getScope(S.tab, S.year, S.tags, { force: !!force, signal: sig });
            if (ctl.signal.aborted) return;
            candidates = rec.items;
            S.poolTotal = rec.total;
            S.updatedAt = rec.at;
            S.fromDb = rec.fromDb;
            S.loading = false;
            S.refreshing = false;
            paint();
        } catch (e) {
            if (ctl.signal.aborted) return;
            S.loading = false;
            S.refreshing = false;
            if (!candidates.length) S.failed = true;
            paint();
        }
    }

    /* Filter & rank a candidate pool into a clean Top 100 list (used by all tabs, By Year, and Report). */
    function buildTop100From(pool, tab, year) {
        const H = S.hide;
        const minRev = tab === "gems" ? 100 : S.rev;
        const span = year ? yearSpan(year) : null;
        const exSet = S.exTags.length ? new Set(S.exTags) : null;
        const filtered = (pool || []).filter((r) => {
            if (me.ignored.has(r.id)) return false;
            if (span && (!r.t || r.t < span[0] || r.t > span[1])) return false;
            if (tab === "gems") {
                if (r.p < 90 || r.c < 100 || r.c > 2500) return false;
            } else {
                if (r.c < minRev) return false;
            }
            if (tab === "free" && !r.f) return false;
            if (tab !== "free" && H.free && r.f) return false;
            if (exSet && r.at && r.at.some((t) => exSet.has(t))) return false;
            if (H.adult && r.ds && r.ds.some((d) => ADULT.includes(d))) return false;
            if (H.ea && r.ea) return false;
            if (H.vr && r.vr) return false;
            if (H.iap && r.ia) return false;
            if (me.noDesc.size && r.ds && r.ds.some((d) => me.noDesc.has(d))) return false;
            return true;
        });
        return rankPool(filtered, tab).slice(0, LIMIT).map((r, i) => ({ r, rank: i + 1 }));
    }
    const buildTop100 = () => buildTop100From(candidates, S.tab, S.year);

    function applyOwnershipChip(top100) {
        if (S.chip === "owned") return top100.filter((x) => me.owned.has(x.r.id));
        if (S.chip === "unplayed") return top100.filter((x) => me.owned.has(x.r.id) && !(me.pt.get(x.r.id) > 0));
        if (S.chip === "missing") return top100.filter((x) => !me.owned.has(x.r.id));
        return top100;
    }

    function applyViewFilters(top100) {
        let out = applyOwnershipChip(top100);
        if (S.modWish === 1) out = out.filter((x) => !me.owned.has(x.r.id) && me.wish.has(x.r.id));
        else if (S.modWish === -1) out = out.filter((x) => !me.wish.has(x.r.id));
        if (S.tab !== "free") {
            if (S.modSale === 1) out = out.filter((x) => x.r.o > 0);
            else if (S.modSale === -1) out = out.filter((x) => !(x.r.o > 0));
        }
        const rawQ = S.q.trim(), q = fold(rawQ);
        if (q) {
            const cat = window.sdGameData && window.sdGameData.tagsSync && window.sdGameData.tagsSync();
            out = out.filter((x) => {
                const r = x.r;
                if (fold(r.n).includes(q)) return true;
                if (fold(genreOf(r)).includes(q)) return true;
                if (cat && cat.matchesQuery(r.at || [], rawQ)) return true;
                return false;
            });
        }
        const def = SORTS[S.sort] || SORTS.rank;
        const d = S.dir === "asc" ? 1 : -1;
        return out.slice().sort((a, b) => d * (def[1](a) - def[1](b)) || (a.rank - b.rank));
    }

    /* Formatting helpers */
    const dateOf = (t) => {
        if (!t) return "—";
        const d = new Date(t * 1000);
        return d.toLocaleDateString(LOC, { day: "numeric", month: "short", year: "numeric" });
    };
    const urlOf = (r) => "https://store.steampowered.com/" + r.u.replace(/^\/+/, "");
    const inCart = (r) => (r.k ? me.cart.has("s" + r.k) : !!r.b && me.cart.has("b" + r.b));
    const pic = (r) => (r.img ? '<img src="' + esc(r.img) + '" alt="" loading="lazy" decoding="async" />' : "");
    const priceHtml = (r) =>
        '<span class="sd-t100-price discount_prices"' + (r.o && r.od ? ' title="' + esc(r.od) + '"' : "") + '><span class="sd-t100-now discount_final_price' + (r.f ? " is-free" : "") + '">' + esc(r.f ? T.free : r.s || "—") + "</span></span>";
    const cutHtml = (r) => (r.o ? '<span class="sd-sp-pct">-' + r.o + "%</span>" : "");
    const getText = (r, on) => (r.f ? (on ? T.inLib : T.addLib) : on ? T.cartOn : T.addCart);
    function smallGet(r) {
        if (me.owned.has(r.id) || !(r.f || r.k || r.b)) return "";
        const on = !r.f && inCart(r);
        return '<button type="button" class="sd-sp-cart' + (on ? " is-in" : "") + '" data-get="' + r.id + '" title="' + esc(r.f ? T.toLib : on ? T.inCart : T.toCart) + '">' + esc(getText(r, on)) + "</button>";
    }
    function wishBtn(r) {
        if (me.owned.has(r.id)) return "";
        const on = me.wish.has(r.id);
        return '<button type="button" class="sd-t100-btn is-sq' + (on ? " is-on" : "") + '" data-wish="' + r.id + '" aria-pressed="' + on + '" title="' + esc(on ? T.wishRem : T.wishAdd) + '">' + (on ? "★" : "☆") + "</button>";
    }
    function rankCls(n) { return n === 1 ? " is-r1" : n === 2 ? " is-r2" : n === 3 ? " is-r3" : ""; }
    function playText(mins) {
        if (mins < 60) return Math.round(mins) + (TR ? " dk" : "m");
        if (mins < 600) return String(Math.round(mins / 6) / 10).replace(".", TR ? "," : ".") + (TR ? " sa" : "h");
        return fmt(Math.round(mins / 60)) + (TR ? " sa" : "h");
    }
    function ownedPill(id) {
        if (!me.ptReady) return '<span class="sd-t100-own-chk">' + esc(T.ownedShort) + "</span>";
        const mins = me.pt.get(id) || 0;
        if (mins > 0) {
            const s = playText(mins);
            return '<span class="sd-t100-own-chk" title="' + esc(T.playedTip(s)) + '">✓ ' + esc(s) + "</span>";
        }
        return '<span class="sd-t100-own-chk is-unplay" title="' + esc(T.unplayedTip) + '">' + esc(T.unplayedBadge) + "</span>";
    }
    function agoText(ts) {
        if (!ts) return "";
        const m = Math.max(0, Math.floor((Date.now() - ts) / 60e3));
        if (m < 2) return T.dbFresh;
        if (m < 60) return T.dbAgo(T.agoMin(m));
        const h = Math.floor(m / 60);
        if (h < 48) return T.dbAgo(T.agoHr(h));
        return T.dbAgo(T.agoDay(Math.floor(h / 24)));
    }

    function shortRevCnt(n) {
        if (!n) return "";
        if (n >= 1e6) {
            const s = (Math.round(n / 1e5) / 10).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, "");
            return TR ? (s.replace(".", ",") + " Mn") : (s + "M");
        }
        if (n >= 1e3) {
            const s = n >= 1e4 ? String(Math.round(n / 1e3)) : String(Math.round(n / 100) / 10);
            return TR ? (s.replace(".", ",") + " B") : (s + "K");
        }
        return fmt(n);
    }
    function yearOf(t) { return t ? String(new Date(t * 1000).getUTCFullYear()) : ""; }
    function rowMetaGenres(r) {
        const list = ((r.g && r.g[0]) || []).concat((r.g && r.g[1]) || []).map(tagName).filter(Boolean);
        return list.slice(0, 3).join(" · ");
    }
    function ringOf(r) {
        const R = window.sdRating, tip = T.liked(r.p) + " · " + T.reviews(r.c);
        if (!R) return '<div class="sd-sp-row-rev" title="' + esc(tip) + '"><span class="sd-sp-row-rev-cnt">' + esc(shortRevCnt(r.c)) + "</span></div>";
        const v = R.steam(r.p, r.c), ring = R.ring(v, false);
        return '<div class="sd-sp-row-rev" title="' + esc(tip) + '">' + (ring || R.face(R.level(v), false, true)) +
            '<div class="sd-sp-row-rev-txt">' + (ring ? "" : '<span class="sd-sp-row-rev-pct">' + R.num(v) + "</span>") + '<span class="sd-sp-row-rev-cnt">' + esc(shortRevCnt(r.c)) + "</span></div></div>";
    }
    function rowCritMarkup(m) {
        const R = window.sdRating;
        const slot = (v, k, name) => (v > 0 && R
            ? '<span class="sd-sp-dpill is-' + k + ' is-score" style="--sc:' + R.ink(R.level(v)) + '" title="' + esc(name + ": " + R.num(v)) + '">' + LOGO[k] + "<span>" + R.num(v) + "</span></span>"
            : '<span class="sd-sp-dash">—</span>');
        return '<span class="sd-sp-crit-slot">' + slot(m && m.mc, "mc", "Metacritic") + '</span><span class="sd-sp-crit-slot">' + slot(m && m.oc, "oc", "OpenCritic") + "</span>";
    }
    function rowHltbMarkup(m) {
        const h = m && m.hltb;
        if (!h) return '<span class="sd-sp-dash">—</span>';
        const a = h.story ? hm(h.story) : "", b = h.extras ? hm(h.extras) : "", c = h.complete ? hm(h.complete) : "";
        const txt = a && b && a !== b ? a.replace(/\s*(sa|h)$/, "") + "–" + b : a || b || c;
        if (!txt) return '<span class="sd-sp-dash">—</span>';
        const bits = [];
        if (a) bits.push(T.hltbMain + ": " + a);
        if (b) bits.push(T.hltbExt + ": " + b);
        if (c) bits.push(T.hltbComp + ": " + c);
        return '<span class="sd-sp-dpill is-hltb" title="' + esc("HowLongToBeat · " + bits.join(" · ")) + '">' + CLOCK + "<span>" + esc(txt) + "</span></span>";
    }
    function ratingBar(r) {
        const R = window.sdRating, tip = T.liked(r.p) + " · " + T.reviews(r.c);
        if (!R) return '<div class="sd-sp-rbar-wrap"><div class="sd-sp-rbar"></div></div>';
        const v = R.steam(r.p, r.c);
        return '<div class="sd-sp-rbar-wrap" style="--rb-c:' + R.tint(R.level(v), false) + '" title="' + esc(tip) + '"><div class="sd-sp-rbar"><span class="sd-sp-rbar-f" style="width:' + v.toFixed(1) + '%"></span></div>' +
            '<div class="sd-sp-rbar-sub"><span class="sd-sp-rbar-pct">' + R.mark(v, false) + '</span><span class="sd-sp-rbar-cnt">' + esc(T.reviews(r.c)) + "</span></div></div>";
    }

    const rowMeta = new Map();
    const rowElMap = new Map();
    let rowObs = null, rowSeq = 0, rowWorkers = 0;
    const rowQueue = [];
    function patchRowEl(row, m) {
        if (!row || !m) return;
        put(row.querySelector(".sd-sp-c-crit"), rowCritMarkup(m));
        put(row.querySelector(".sd-sp-c-hltb"), rowHltbMarkup(m));
    }
    function patchRowMeta(id, m) {
        if (!body || S.view !== "list" || !m) return;
        const row = rowElMap.get(id);
        if (row && row.isConnected) { patchRowEl(row, m); return; }
        body.querySelectorAll('.sd-sp-row[data-ds-appid="' + id + '"]').forEach((r) => patchRowEl(r, m));
    }
    let metaPreloaded = false;
    function preloadRowMeta() {
        if (metaPreloaded) return;
        const G = window.sdGameData;
        if (!G || !G.all) return;
        metaPreloaded = true;
        G.all().then((list) => {
            if (!Array.isArray(list)) return;
            list.forEach((m) => { if (m && m.k) rowMeta.set(Number(m.k), m); });
            if (body && S.view === "list" && rowElMap.size) {
                rowElMap.forEach((row, id) => {
                    if (!row.isConnected) return;
                    const m = rowMeta.get(id);
                    if (m) patchRowEl(row, m);
                });
            }
        }).catch(() => {});
    }
    function prefetchCritics(items) {
        if (!items || !items.length) return;
        const payload = items.map((x) => { const r = x && x.r ? x.r : x; return r && r.id ? { id: r.id, rel: r.t || 0 } : null; }).filter(Boolean);
        if (!payload.length) return;
        const run = () => {
            const G = window.sdGameData;
            if (!G || typeof G.prefetch !== "function") return;
            G.prefetch(payload, {
                onBatch: (map) => {
                    if (!map || !map.size) return;
                    map.forEach((m, id) => rowMeta.set(id, m));
                    if (body && S.view === "list" && rowElMap.size) {
                        requestAnimationFrame(() => {
                            map.forEach((m, id) => {
                                const row = rowElMap.get(id);
                                if (row && row.isConnected) patchRowEl(row, m);
                            });
                        });
                    }
                },
            });
        };
        if (window.sdGameData) run();
        else document.addEventListener("sd-gamedata", run, { once: true });
    }
    function enqueueRowMeta(id) {
        if (!id || rowQueue.indexOf(id) >= 0) return;
        const G = window.sdGameData;
        if (!G || !G.get) return;
        const cached = rowMeta.get(id);
        if (cached) {
            patchRowMeta(id, cached);
            if (cached.ht) return;
        }
        rowQueue.push(id);
        const seq = rowSeq;
        const run = async () => {
            rowWorkers++;
            try {
                while (rowQueue.length && seq === rowSeq && S.view === "list") {
                    const aid = rowQueue.shift();
                    const rec = byId.get(aid);
                    const wantSm = !(window.sdCritics && window.sdCritics.on());
                    const m = await G.get(aid, { rel: rec && rec.t, steamMc: wantSm, late: (lm) => { if (lm) { rowMeta.set(aid, lm); if (seq === rowSeq) patchRowMeta(aid, lm); } } });
                    if (m) { rowMeta.set(aid, m); if (seq === rowSeq) patchRowMeta(aid, m); }
                }
            } finally { rowWorkers--; }
        };
        while (rowWorkers < 3 && rowQueue.length) run();
    }
    function observeListRows() {
        rowSeq++; rowQueue.length = 0; rowElMap.clear();
        if (rowObs) { rowObs.disconnect(); rowObs = null; }
        if (!body || S.view !== "list" || !window.sdGameData) return;
        preloadRowMeta();
        const rows = body.querySelectorAll(".sd-sp-row[data-ds-appid]");
        if (!rows.length) return;
        rows.forEach((r) => rowElMap.set(Number(r.dataset.dsAppid), r));
        rowObs = new IntersectionObserver((ents) => {
            ents.forEach((en) => {
                if (!en.isIntersecting) return;
                rowObs.unobserve(en.target);
                enqueueRowMeta(Number(en.target.dataset.dsAppid));
            });
        }, { rootMargin: "240px 0px" });
        rows.forEach((r, idx) => {
            const aid = Number(r.dataset.dsAppid);
            if (idx < 16) enqueueRowMeta(aid);
            else rowObs.observe(r);
        });
    }

    function rowHtml(item) {
        const r = item.r, rk = item.rank, owned = me.owned.has(r.id), wished = !owned && me.wish.has(r.id);
        const thumbCls = "sd-sp-row-img" + (owned ? " is-own" : wished ? " is-wish" : "");
        const badge = owned ? '<span class="sd-sp-badge is-own">' + esc(T.owned) + "</span>" : wished ? '<span class="sd-sp-badge is-wish">' + esc(T.onWish) + "</span>" : "";
        const relYr = yearOf(r.t), relTip = dateOf(r.t), meta = rowMeta.get(r.id);
        const tip = r.o && r.od ? ' title="' + esc(r.od) + '"' : "";
        return '<a class="sd-sp-row sd-t100-it' + (owned ? " is-owned" : "") + (wished ? " is-wish" : "") + '" href="' + esc(urlOf(r)) + '" data-ds-appid="' + r.id + '">' +
            '<div><span class="sd-t100-rank' + rankCls(rk) + '">#' + rk + "</span></div>" +
            '<div class="sd-sp-row-left"><div class="' + thumbCls + '">' + pic(r) + '</div><div class="sd-sp-row-txt"><div class="sd-sp-row-top"><h3 class="sd-sp-name" title="' + esc(r.n) + '">' + esc(r.n) + "</h3>" + badge + '</div><div class="sd-sp-meta">' + esc(rowMetaGenres(r) || "\u00a0") + "</div></div></div>" +
            '<div class="sd-sp-c-rel" title="' + esc(relTip) + '"><span class="sd-sp-rel-dt">' + (relYr ? esc(relYr) : '<span class="sd-sp-dash">—</span>') + "</span>" + (r.ea ? '<span class="sd-sp-rel-ea"><i class="sd-sp-ea-dot"></i>' + esc(T.ea) + "</span>" : "") + "</div>" +
            ringOf(r) +
            '<div class="sd-sp-c-crit">' + rowCritMarkup(meta) + "</div>" +
            '<div class="sd-sp-c-hltb">' + rowHltbMarkup(meta) + "</div>" +
            '<div class="sd-sp-c-price">' +
              '<div class="sd-sp-rprice discount_prices"' + tip + '><span class="sd-sp-rp-low">' + (owned ? ownedPill(r.id) : "") + '</span><span class="sd-sp-rp-pct">' + cutHtml(r) + '</span><span class="sd-sp-rp-val sd-sp-final discount_final_price' + (r.f ? " is-free" : "") + '">' + esc(r.f ? T.free : r.s || "—") + "</span></div>" +
              (owned ? "" : '<div class="sd-sp-rhover"><span class="sd-sp-rh-val discount_prices"><span class="sd-sp-final discount_final_price' + (r.f ? " is-free" : "") + '">' + esc(r.f ? T.free : r.s || "—") + '</span></span><div class="sd-sp-acts">' + smallGet(r) + '<button type="button" class="sd-sp-wishbtn' + (wished ? " is-on" : "") + '" data-wish="' + r.id + '" aria-pressed="' + wished + '" title="' + esc(wished ? T.wishRem : T.wishAdd) + '">' + (wished ? "★" : "☆") + "</button></div></div>") +
            "</div></a>";
    }

    function cardHtml(item) {
        const r = item.r, rk = item.rank, owned = me.owned.has(r.id), wished = !owned && me.wish.has(r.id);
        const mine = owned ? '<span class="sd-sp-badge is-own">' + esc(T.owned) + "</span>" : wished ? '<span class="sd-sp-badge is-wish">' + esc(T.onWish) + "</span>" : "";
        return '<a class="sd-sp-card sd-t100-card sd-t100-it' + (owned ? " is-owned" : "") + (wished ? " is-wish" : "") + '" href="' + esc(urlOf(r)) + '" data-ds-appid="' + r.id + '"><div class="sd-sp-card-in">' +
            '<div class="sd-sp-media sd-t100-media"><span class="sd-t100-card-rank' + rankCls(rk) + '">#' + rk + "</span>" + pic(r) + '<div class="sd-sp-badges">' + mine + "</div></div>" +
            '<div class="sd-sp-info"><div class="sd-sp-info-top"><div class="sd-sp-info-txt"><h3 class="sd-sp-name" title="' + esc(r.n) + '">' + esc(r.n) + "</h3>" +
            '<div class="sd-sp-meta-row"><div class="sd-sp-meta">' + esc(genreOf(r) || "\u00a0") + "</div>" + (r.ea ? '<span class="sd-sp-ea-tag">' + esc(T.ea) + "</span>" : "") + '<span class="sd-sp-meta-rel">' + esc(dateOf(r.t)) + "</span></div></div></div>" +
            ratingBar(r) +
            '<div class="sd-sp-foot"><div class="sd-sp-price">' + priceHtml(r) + cutHtml(r) + '</div><div class="sd-sp-acts">' +
            (owned ? ownedPill(r.id) : smallGet(r) + '<button type="button" class="sd-sp-wishbtn' + (wished ? " is-on" : "") + '" data-wish="' + r.id + '" aria-pressed="' + wished + '" title="' + esc(wished ? T.wishRem : T.wishAdd) + '">' + (wished ? "★" : "☆") + "</button>") +
            "</div></div></div></div></a>";
    }

    function miniYearCardHtml(item, idx) {
        const r = item.r, rk = item.rank, owned = me.owned.has(r.id), wished = !owned && me.wish.has(r.id);
        const badge = owned
            ? '<span class="sd-sp-badge is-own">' + esc(me.ptReady ? (me.pt.get(r.id) > 0 ? "✓ " + playText(me.pt.get(r.id)) : T.unplayedBadge) : T.owned) + "</span>"
            : wished ? '<span class="sd-sp-badge is-wish">' + esc(T.onWish) + "</span>" : "";
        const stCls = owned ? " is-owned" : wished ? " is-wish" : " is-dim";
        return '<a class="sd-sp-card sd-t100-card sd-t100-yrcard sd-t100-it' + stCls + '" style="--i:' + (idx || 0) + '" href="' + esc(urlOf(r)) + '" data-ds-appid="' + r.id + '"><div class="sd-sp-card-in">' +
            '<div class="sd-sp-media sd-t100-media sd-t100-yrcard-pic"><span class="sd-t100-card-rank' + rankCls(rk) + '">#' + rk + "</span>" + pic(r) + '<div class="sd-sp-badges">' + badge + "</div></div>" +
            '<div class="sd-sp-info sd-t100-yrcard-b"><div class="sd-sp-info-top"><div class="sd-sp-info-txt"><h3 class="sd-sp-name" title="' + esc(r.n) + '">' + esc(r.n) + "</h3>" +
            '<div class="sd-sp-meta-row"><div class="sd-sp-meta">' + esc(genreOf(r) || "\u00a0") + "</div>" + (r.ea ? '<span class="sd-sp-ea-tag">' + esc(T.ea) + "</span>" : "") + '<span class="sd-sp-meta-rel">' + esc(dateOf(r.t)) + "</span></div></div></div>" +
            ratingBar(r) +
            '<div class="sd-sp-foot"><div class="sd-sp-price">' + priceHtml(r) + cutHtml(r) + '</div><div class="sd-sp-acts">' +
            (owned ? ownedPill(r.id) : smallGet(r) + '<button type="button" class="sd-sp-wishbtn' + (wished ? " is-on" : "") + '" data-wish="' + r.id + '" aria-pressed="' + wished + '" title="' + esc(wished ? T.wishRem : T.wishAdd) + '">' + (wished ? "★" : "☆") + "</button>") +
            "</div></div></div></div></a>";
    }

    /* Lazy-load cover art & short descriptions for the rendered Top 100 and store in IndexedDB */
    const askedDetail = new Set();
    async function loadDetails(items) {
        const missing = items.map((x) => x.r).filter((r) => !r.img && !askedDetail.has(r.id));
        if (!missing.length) return;
        missing.forEach((r) => askedDetail.add(r.id));
        const patches = [];
        for (let k = 0; k < missing.length; k += 50) {
            const chunk = missing.slice(k, k + 50);
            try {
                const r = await fetch(API + "IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(JSON.stringify({
                    ids: chunk.map((g) => ({ appid: g.id })),
                    context: { language: me.lang, country_code: me.cc },
                    data_request: { include_assets: true, include_basic_info: true },
                })), { credentials: "omit", signal: AbortSignal.timeout(15000) });
                if (!r.ok) throw new Error("http " + r.status);
                const updated = [];
                (((await r.json()).response || {}).store_items || []).forEach((x) => {
                    const g = byId.get(Number(x.appid));
                    if (!g) return;
                    const a = x.assets || {}, file = a.main_capsule || a.header || a.small_capsule;
                    g.img = file && a.asset_url_format
                        ? ASSET_BASE + a.asset_url_format.replace("${FILENAME}", file)
                        : "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/" + g.id + "/header.jpg";
                    g.about = decode((x.basic_info && x.basic_info.short_description) || "");
                    patches.push({ id: g.id, img: g.img, about: g.about });
                    updated.push(g);
                });
                if (updated.length) fillAssetsBatch(updated);
            } catch (e) { chunk.forEach((g) => askedDetail.delete(g.id)); }
        }
        if (patches.length) dbPatchGames(patches);
    }
    function fillAssetsBatch(games) {
        if (!body || !games.length) return;
        requestAnimationFrame(() => {
            if (!body) return;
            const byEl = new Map();
            body.querySelectorAll(".sd-t100-it[data-ds-appid]").forEach((e) => {
                const id = Number(e.dataset.dsAppid);
                let arr = byEl.get(id);
                if (!arr) { arr = []; byEl.set(id, arr); }
                arr.push(e);
            });
            games.forEach((g) => {
                const els = byEl.get(g.id);
                if (!els) return;
                els.forEach((e) => {
                    const m = e.querySelector(".sd-t100-media, .sd-sp-row-img, .sd-t100-deal-pic");
                    if (m && !m.querySelector("img")) m.insertAdjacentHTML("beforeend", pic(g));
                    const p = e.querySelector(".sd-t100-about");
                    if (p) p.textContent = g.about;
                });
            });
        });
    }

    /* Card hover preview (microtrailer / screenshots + GameData Metacritic/OpenCritic/HLTB) */
    const LOGO = {
        mc: '<svg class="sd-sp-dlogo" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#ffcc34"/><g transform="rotate(-14 12 12)"><path d="M5.4 16.3V8.4h2.3v1.2c.5-.9 1.3-1.4 2.3-1.4 1 0 1.8.5 2.2 1.4.6-.9 1.5-1.4 2.6-1.4 1.8 0 3 1.2 3 3.2v4.9h-2.4v-4.4c0-1-.5-1.6-1.4-1.6s-1.5.6-1.5 1.7v4.3h-2.4v-4.4c0-1-.5-1.6-1.4-1.6s-1.5.6-1.5 1.7v4.3H5.4z" fill="#141414"/></g></svg>',
        oc: '<svg class="sd-sp-dlogo" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#181920"/><circle cx="12" cy="12" r="9.4" fill="none" stroke="#fc430a" stroke-width="2.5"/><circle cx="12" cy="12" r="5.9" fill="#fc430a"/><path d="M6.8 6.8L17.2 17.2M17.2 6.8L6.8 17.2" stroke="#181920" stroke-width="2.5"/></svg>',
    };
    const hm = (m) => (m < 60 ? Math.round(m) + (TR ? " dk" : "m") : String(m < 600 ? Math.round(m / 30) / 2 : Math.round(m / 60)).replace(".", TR ? "," : ".") + (TR ? " sa" : "h"));
    let live = null, hoverT = 0, warmT = 0;
    const media = new Map();
    function mediaOf(id) {
        if (!media.has(id)) media.set(id, (async () => {
            const r = await fetch(API + "IStoreBrowseService/GetItems/v1?input_json=" + encodeURIComponent(JSON.stringify({ ids: [{ appid: id }], context: { language: me.lang, country_code: me.cc }, data_request: { include_trailers: true, include_screenshots: true } })), { credentials: "omit", signal: AbortSignal.timeout(12000) });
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
        const box = l.card.querySelector(".sd-t100-media");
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
    function openDrawer(l, id) {
        const r = byId.get(id), box = l.card.querySelector(".sd-sp-info"), G = window.sdGameData, R = window.sdRating;
        if (!r || !box) return;
        const d = document.createElement("div"), tags = tagChips(r);
        d.className = "sd-sp-drawer";
        d.innerHTML = (G && G.play ? G.play(r.pl) : "") + '<div class="sd-t100-facts"></div>' + (tags ? '<div class="sd-t100-tags">' + tags + "</div>" : "") + '<p class="sd-t100-about">' + esc(r.about || "") + "</p>";
        box.appendChild(d);
        l.box = d;
        if (!G) return;
        const facts = d.querySelector(".sd-t100-facts");
        const pill = (v, k, name) => (v > 0 && R ? '<span class="sd-sp-dpill is-score" style="--sc:' + R.ink(R.level(v)) + '" title="' + name + ": " + R.num(v) + '">' + LOGO[k] + "<span>" + R.num(v) + "</span></span>" : "");
        const show = (m) => {
            if (live !== l || !m) return;
            const h = m.hltb, a = h && h.story ? hm(h.story) : "", b = h && h.extras ? hm(h.extras) : "", c = h && h.complete ? hm(h.complete) : "";
            const t = a && b && a !== b ? a.replace(/\s*(sa|h)$/, "") + "–" + b : a || b || c, s = pill(m.mc, "mc", "Metacritic") + pill(m.oc, "oc", "OpenCritic");
            if (s || t) facts.innerHTML = '<div class="sd-sp-drow-ext"><div class="sd-sp-dscores">' + s + "</div>" + (t ? '<div class="sd-sp-dhltb"><span class="sd-sp-dpill is-hltb" title="HowLongToBeat">' + CLOCK + "<span>" + esc(t) + "</span></span></div>" : "") + "</div>";
        };
        G.get(id, { late: show }).then(show);
    }
    async function startPreview(card) {
        if (!body || !body.contains(card)) return;
        stopPreview();
        const l = live = { card, el: null, timer: 0 }, id = Number(card.dataset.dsAppid);
        card.style.height = Math.round(card.getBoundingClientRect().height) + "px";
        card.classList.add("is-preview", "is-loading-vid");
        openDrawer(l, id);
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
        card.querySelector(".sd-t100-media").appendChild(v);
        v.play().catch(() => {});
    }

    /* User actions (explicit clicks only) */
    async function toggleWish(id) {
        const sid = cookie("sessionid"), r = byId.get(id);
        if (!sid) { if (r) location.href = urlOf(r); return; }
        const was = me.wish.has(id);
        if (was) me.wish.delete(id); else me.wish.add(id);
        body.sdHtml = null; lastKey = ""; paint();
        try {
            const res = await fetch(was ? "/api/removefromwishlist" : "/api/addtowishlist", { method: "POST", credentials: "same-origin", body: new URLSearchParams({ sessionid: sid, appid: String(id) }), signal: AbortSignal.timeout(12000) });
            if (!res.ok) throw new Error("http " + res.status);
        } catch (e) {
            if (was) me.wish.add(id); else me.wish.delete(id);
            body.sdHtml = null; lastKey = ""; paint();
        }
    }
    async function toLibrary(r) {
        const sid = cookie("sessionid");
        try {
            const h = await fetch(urlOf(r), { credentials: "same-origin", signal: AbortSignal.timeout(15000) });
            const m = h.ok ? /AddFreeLicense\(\s*(\d+)/.exec(await h.text()) : null;
            if (!sid || !m) return null;
            const res = await fetch("https://store.steampowered.com/freelicense/addfreelicense/" + m[1], { method: "POST", credentials: "same-origin", body: new URLSearchParams({ ajax: "true", sessionid: sid }), signal: AbortSignal.timeout(15000) });
            if (res.ok) return true;
            const j = await res.json().catch(() => null);
            return !!j && j.purchaseresultdetail === 9;
        } catch (e) { return false; }
    }
    async function getGame(id) {
        const r = byId.get(id), btns = () => body.querySelectorAll('[data-get="' + id + '"]');
        if (!r) return;
        if (!r.f && inCart(r)) { location.href = "https://store.steampowered.com/cart/"; return; }
        if ([...btns()].some((b) => b.disabled)) return;
        btns().forEach((b) => { b.disabled = true; b.textContent = T.adding; });
        const ok = r.f ? await toLibrary(r) : !!window.sdCart && await window.sdCart.add({ id, packageid: r.k, bundleid: r.b });
        if (ok) { if (r.f) me.owned.add(id); else me.cart.add(r.k ? "s" + r.k : "b" + r.b); }
        if (ok === null) { location.href = urlOf(r); return; }
        if (!ok) {
            btns().forEach((b) => { b.disabled = false; b.textContent = getText(r, false); });
            say(r.f || !window.sdCart ? T.libFail(r.n) : window.sdCart.failed([r.n], 0), "open", id, T.openPage);
        } else {
            body.sdHtml = null; lastKey = ""; paint();
        }
    }

    let root = null, body = null, toast = null, toastTimer = 0, lastKey = "", back = null;
    const $ = (s) => root && root.querySelector(s);
    const put = (e, h) => { if (e && e.sdHtml !== h) e.innerHTML = e.sdHtml = h; };
    function say(text, act, val, label) {
        clearTimeout(toastTimer);
        toast.innerHTML = "<span>" + esc(text) + '</span><button type="button" class="sd-sp-toast-undo" data-' + act + '="' + val + '">' + esc(label) + "</button>";
        toast.classList.add("is-open");
        toastTimer = setTimeout(() => toast.classList.remove("is-open"), 6000);
    }

    const TABS = [
        ["best", T.tabBest],
        ["reviewed", T.tabReviewed],
        ["gems", T.tabGems],
        ["free", T.tabFree],
        ["worst", T.tabWorst],
        ["timeline", T.tabTimeline],
    ];

    function paintTagPop() {
        const box = $("#sd-t100-tag-box");
        if (!box) return;
        const q = S.tagQ.trim(), isEx = S.tagMode === "ex";
        const activeArr = isEx ? S.exTags : S.tags;
        const selPills = S.tags.map((tid) => '<button type="button" class="sd-sp-fpill is-on" data-ftag="' + tid + '" data-tact="inc">' + esc(tagName(tid) || ("#" + tid)) + "<span>×</span></button>")
            .concat(S.exTags.map((tid) => '<button type="button" class="sd-sp-fpill is-excl is-on" data-ftag="' + tid + '" data-tact="ex">− ' + esc(tagName(tid) || ("#" + tid)) + "<span>×</span></button>"));
        const selRow = selPills.length ? '<div class="sd-sp-fpills sd-sp-tag-sel">' + selPills.join("") + "</div>" : "";
        if (!q) {
            const quick = isEx ? QUICK_EX_TAGS : QUICK_TAGS;
            box.innerHTML = selRow + '<div class="sd-sp-pop-sec">' + esc(isEx ? T.fPopEx : T.fPopular) + '</div><div class="sd-sp-fpills">' +
                quick.map((qt) => '<button type="button" class="sd-sp-fpill' + (isEx ? " is-excl" : "") + (activeArr.indexOf(qt[0]) >= 0 ? " is-on" : "") + '" data-ftag="' + qt[0] + '">' + (isEx ? "− " : "") + esc(tagName(qt[0]) || (TR ? qt[2] : qt[1])) + "</button>").join("") + "</div>";
            return;
        }
        const cat = window.sdGameData && window.sdGameData.tagsSync && window.sdGameData.tagsSync();
        if (!cat) { ensureTags(); box.innerHTML = selRow + '<div class="sd-sp-tag-empty">' + esc(T.loading) + "</div>"; return; }
        const hits = cat.search(q, 14);
        box.innerHTML = selRow + (hits.length
            ? '<div class="sd-sp-fpills">' + hits.map((h) => '<button type="button" class="sd-sp-fpill' + (isEx ? " is-excl" : "") + (activeArr.indexOf(h.id) >= 0 ? " is-on" : "") + '" data-ftag="' + h.id + '">' + (isEx ? "− " : "") + esc(h.name) + (h.viaEn ? '<em class="sd-sp-tag-en">(' + esc(h.en) + ")</em>" : "") + "</button>").join("") + "</div>"
            : '<div class="sd-sp-tag-empty">' + esc(T.tagNone) + "</div>");
    }

    function explainSort(e) {
        const b = e.target.closest("[data-sort]"), w = root && root.querySelector(".sd-t100-why");
        if (w && e.target.closest("#sd-t100-spop")) w.textContent = (SORTS[b ? b.dataset.sort : S.sort] || SORTS.rank)[2]();
    }

    function scopeStats(specs) {
        let total = 0, owned = 0, played = 0, wish = 0, mins = 0, ready = 0;
        const rows = specs.map((sp) => {
            const rec = scopeMem.get(scopeKey(sp.tab, sp.year, sp.tags));
            if (!rec) return { sp, ready: false, total: 0, owned: 0, played: 0, unplayed: 0, wish: 0, mins: 0, top100: [] };
            const t100 = buildTop100From(rec.items, sp.tab, sp.year);
            const o = t100.filter((x) => me.owned.has(x.r.id));
            const pl = me.ptReady ? o.filter((x) => me.pt.get(x.r.id) > 0).length : o.length;
            const m = me.ptReady ? o.reduce((acc, x) => acc + (me.pt.get(x.r.id) || 0), 0) : 0;
            const w = t100.filter((x) => !me.owned.has(x.r.id) && me.wish.has(x.r.id)).length;
            ready++; total += t100.length; owned += o.length; played += pl; wish += w; mins += m;
            return { sp, ready: true, total: t100.length, owned: o.length, played: pl, unplayed: o.length - pl, wish: w, mins: m, top100: t100 };
        });
        return { rows, ready, total, owned, played, unplayed: owned - played, wish, mins };
    }

    function paintHeroOwn(ownedN, playedN, totalN, wishN, minsN, loading, metaText, spin) {
        const has = !loading && totalN > 0;
        const pct = has ? Math.round((ownedN * 100) / totalN) : 0;
        const unplayedN = Math.max(0, ownedN - playedN);
        const playW = has ? ((me.ptReady ? playedN : ownedN) * 100 / totalN).toFixed(2) : "0";
        const unpW = has && me.ptReady ? ((unplayedN * 100) / totalN).toFixed(2) : "0";
        const wishW = has ? (Math.min(wishN, Math.max(0, totalN - ownedN)) * 100 / totalN).toFixed(2) : "0";
        const ob = $("#sd-t100-ownbox");
        ob.classList.toggle("is-empty", !has);
        const leftParts = me.ptReady && has && ownedN > 0
            ? '<span class="sd-t100-own-grp"><span><b>' + fmt(playedN) + "</b> " + esc(T.lgPlayed) + "</span><span><em>" + fmt(unplayedN) + "</em> " + esc(T.lgUnplayed) + "</span></span>"
            : "";
        const rightItems = [];
        if (has && wishN > 0) rightItems.push('<span class="sd-t100-own-wish" title="' + esc(T.heroWishTip(wishN)) + '">★ ' + fmt(wishN) + "</span>");
        if (has && me.ptReady && minsN > 0) rightItems.push('<span class="sd-t100-own-time" title="' + esc(T.heroTimeTip(playText(minsN), playedN)) + '">' + esc(playText(minsN)) + "</span>");
        const rightParts = rightItems.length ? '<span class="sd-t100-own-grp">' + rightItems.join("") + "</span>" : "";
        put(ob,
            '<div class="sd-t100-own-top"><div class="sd-t100-own-num">' + (!has ? "—" : fmt(ownedN) + "<span> / " + fmt(totalN) + "</span>") + "</div>" +
            '<span class="sd-t100-own-pct">' + esc(!has ? T.inLibEmpty : T.inLibPct(pct)) + "</span></div>" +
            '<div class="sd-t100-prog">' +
              (has ? '<i style="width:' + playW + '%"></i>' + (me.ptReady ? '<i class="is-soft" style="width:' + unpW + '%"></i>' : "") + '<i class="is-wish" style="width:' + wishW + '%"></i>' : "") +
            "</div>" +
            (leftParts || rightParts ? '<div class="sd-t100-own-split">' + leftParts + rightParts + "</div>" : ""));
        paintMetaLine(metaText, spin);
    }

    function paint(soft) {
        if (!root) return;
        root.classList.toggle("sd-t100-is-worst", S.tab === "worst");
        const isTimeline = S.tab === "timeline", isStage = isTimeline && S.tlMode === "timeline", isReport = isTimeline && !isStage;
        const top100 = !isTimeline && !S.loading && !S.failed ? buildTop100() : [];
        const ownedArr = top100.filter((x) => me.owned.has(x.r.id));
        const ownedN = ownedArr.length;
        const playedN = me.ptReady ? ownedArr.filter((x) => me.pt.get(x.r.id) > 0).length : ownedN;
        const minsN = me.ptReady ? ownedArr.reduce((acc, x) => acc + (me.pt.get(x.r.id) || 0), 0) : 0;
        const unplayedN = ownedN - playedN;
        const missingN = top100.length - ownedN;
        const wishN = top100.filter((x) => !me.owned.has(x.r.id) && me.wish.has(x.r.id)).length;
        const ownBase = isTimeline ? [] : applyOwnershipChip(top100);
        const modWishN = ownBase.filter((x) => !me.owned.has(x.r.id) && me.wish.has(x.r.id)).length;
        const modSaleN = ownBase.filter((x) => x.r.o > 0).length;
        const totalN = top100.length;

        /* Context pill & subtitle in hero */
        const ctxParts = isTimeline
            ? (S.tlMode === "genres"
                ? [T.repGenres]
                : [S.tlYear].concat(S.tags.map((id) => tagName(id) || ("#" + id))))
            : [yearLabel(S.year)].concat(S.tags.map((id) => tagName(id) || ("#" + id)));
        put($("#sd-t100-ctx"), esc(ctxParts.join(" · ")));
        $("#sd-t100-lead").textContent = isTimeline ? T.leadTimeline : S.tab === "reviewed" ? T.leadReviewed : S.tab === "gems" ? T.leadGems : S.tab === "free" ? T.leadFree(S.rev) : S.tab === "worst" ? T.leadWorst(S.rev) : T.leadBest(S.rev);

        /* Hero owned box */
        const activeScan = S.scan || (bgWarm && S.tab === "timeline" && S.tlMode === "timeline" && !S.tags.length ? bgWarm : null);
        if (isTimeline) {
            const specs = reportSpecs();
            const st = scopeStats(specs);
            if (isStage) {
                const curRow = st.rows.find((r) => r.sp.year === S.tlYear);
                const meta = activeScan ? T.repScanning(activeScan.label, activeScan.done, activeScan.total) : T.repScanned(st.ready, specs.length);
                if (curRow && curRow.ready) paintHeroOwn(curRow.owned, curRow.played, curRow.total, curRow.wish, curRow.mins, false, meta, !!activeScan);
                else paintHeroOwn(st.owned, st.played, st.total, st.wish, st.mins, !st.ready, meta, true);
            } else {
                paintHeroOwn(st.owned, st.played, st.total, st.wish, st.mins, !st.ready, S.scan ? T.repScanning(S.scan.label, S.scan.done, S.scan.total) : T.repScanned(st.ready, specs.length), !!S.scan);
            }
        } else {
            paintHeroOwn(ownedN, playedN, totalN, wishN, minsN, S.loading, S.loading ? T.loading : agoText(S.updatedAt), S.refreshing || S.loading);
        }

        /* Mode tabs */
        put($("#sd-t100-tabs"), TABS.map((t) =>
            '<button type="button" class="sd-sp-tab' + (S.tab === t[0] ? " is-on" : "") + '" data-tab="' + t[0] + '" aria-pressed="' + (S.tab === t[0]) + '">' + esc(t[1]) + "</button>"
        ).join(""));

        /* Show/hide toolbar controls relevant to active tab */
        $("#sd-t100-ywrap").classList.toggle("sd-t100-hide", isTimeline);
        $("#sd-t100-twrap").classList.toggle("sd-t100-hide", isReport);
        $("#sd-t100-swrap").classList.toggle("sd-t100-hide", isTimeline);
        $("#sd-t100-sortwrap").classList.toggle("sd-t100-hide", isTimeline);
        $("#sd-t100-vbtn").classList.toggle("sd-t100-hide", isTimeline);

        /* Year button & popover */
        const yb = $("#sd-t100-ybtn"), yp = $("#sd-t100-ypop");
        yb.classList.toggle("is-open", S.pop === "year"); yb.classList.toggle("has-val", S.year !== "all"); yb.setAttribute("aria-expanded", String(S.pop === "year"));
        put(yb.querySelector(".sd-t100-yl"), esc(S.year === "all" ? T.yearBtn + ": " + T.eraAll : yearLabel(S.year)));
        yp.classList.toggle("is-open", S.pop === "year");
        if (S.pop === "year") {
            put(yp,
                '<div class="sd-sp-pop-sec">' + esc(T.fEraSec) + '</div><div class="sd-t100-eras">' +
                ERAS.map((e) => '<button type="button" class="sd-t100-ybtn' + (S.year === e ? " is-on" : "") + '" data-year="' + e + '" aria-pressed="' + (S.year === e) + '">' + esc(yearLabel(e)) + "</button>").join("") +
                '</div><div class="sd-sp-pop-sec">' + esc(T.fYearSec) + '</div><div class="sd-t100-ygrid">' +
                YEARS.map((y) => '<button type="button" class="sd-t100-ybtn' + (S.year === y ? " is-on" : "") + '" data-year="' + y + '" aria-pressed="' + (S.year === y) + '">' + y + "</button>").join("") + "</div>");
        }

        /* Tag button & popover */
        const tagCount = S.tags.length + S.exTags.length;
        const tb = $("#sd-t100-tbtn"), tp = $("#sd-t100-tpop");
        tb.classList.toggle("is-open", S.pop === "tags"); tb.classList.toggle("has-val", tagCount > 0); tb.setAttribute("aria-expanded", String(S.pop === "tags"));
        put(tb.querySelector(".sd-t100-tn"), tagCount ? '<span class="sd-sp-mbtn-n">' + tagCount + "</span>" : "");
        tp.classList.toggle("is-open", S.pop === "tags");
        if (S.pop === "tags") {
            const hadFocus = document.activeElement && document.activeElement.id === "sd-t100-tag-q";
            const isEx = S.tagMode === "ex";
            put(tp,
                '<div class="sd-sp-pop-head"><span class="sd-sp-pop-title">' + esc(T.fTags) + '</span>' + (tagCount ? '<button type="button" class="sd-sp-pop-reset" data-act="cleartags">' + esc(T.reset) + "</button>" : "") + "</div>" +
                '<div class="sd-t100-tmode" role="tablist">' +
                  '<button type="button" data-tmode="inc" class="' + (!isEx ? "is-on" : "") + '" aria-pressed="' + (!isEx) + '">' + esc(T.tModeInc) + "</button>" +
                  '<button type="button" data-tmode="ex" class="is-excl' + (isEx ? " is-on" : "") + '" aria-pressed="' + isEx + '">' + esc(T.tModeEx) + "</button>" +
                "</div>" +
                '<input type="search" class="sd-sp-tag-q" id="sd-t100-tag-q" value="' + esc(S.tagQ) + '" placeholder="' + esc(isEx ? T.tagExSearchPh : T.tagSearchPh) + '" autocomplete="off" />' +
                '<div id="sd-t100-tag-box"></div>');
            paintTagPop();
            if (hadFocus) { const ti = $("#sd-t100-tag-q"); if (ti) ti.focus(); }
        }

        /* Sort button & popover */
        const sb = $("#sd-t100-sbtn"), sp = $("#sd-t100-spop");
        const curSort = SORTS[S.sort] || SORTS.rank;
        sb.classList.toggle("is-open", S.pop === "sort"); sb.classList.toggle("has-val", S.sort !== "rank" || S.dir !== "asc"); sb.setAttribute("aria-expanded", String(S.pop === "sort"));
        put(sb.querySelector(".sd-t100-sl"), '<b class="sd-t100-dir">' + (S.dir === "asc" ? "↑" : "↓") + "</b><span>" + esc(curSort[0]()) + "</span>");
        sp.classList.toggle("is-open", S.pop === "sort");
        if (S.pop === "sort") {
            const keys = Object.keys(SORTS).filter((k) => S.tab !== "free" || (k !== "price" && k !== "discount"));
            put(sp,
                '<div class="sd-sp-pop-head"><span class="sd-sp-pop-title">' + esc(T.sortBtn) + '</span><div class="sd-sp-dir"><button type="button" data-dir="asc"' + (S.dir === "asc" ? ' class="is-on"' : "") + ">↑ " + esc(T.asc) + '</button><button type="button" data-dir="desc"' + (S.dir === "desc" ? ' class="is-on"' : "") + ">↓ " + esc(T.desc) + "</button></div></div>" +
                '<div class="sd-sp-sort-list">' + keys.map((k) => '<button type="button" class="sd-sp-sort-item' + (S.sort === k ? " is-on" : "") + '" data-sort="' + k + '"><span class="sd-sp-sort-l">' + esc(SORTS[k][0]()) + '</span><span class="sd-sp-sort-chk">✓</span></button>').join("") + "</div>" +
                '<p class="sd-t100-why">' + esc(curSort[2]()) + "</p>");
        }

        /* Filter button & popover */
        const H = S.hide;
        const fCount = (S.tab !== "gems" && S.rev !== 100 ? 1 : 0) + (!H.adult ? 1 : 0) + (H.ea ? 1 : 0) + (H.vr ? 1 : 0) + (H.iap ? 1 : 0) + (S.tab !== "free" && H.free ? 1 : 0);
        const fb = $("#sd-t100-fbtn"), fp = $("#sd-t100-fpop");
        fb.classList.toggle("is-open", S.pop === "filter"); fb.classList.toggle("has-val", fCount > 0); fb.setAttribute("aria-expanded", String(S.pop === "filter"));
        put(fb.querySelector(".sd-t100-fn"), fCount ? '<span class="sd-sp-mbtn-n">' + fCount + "</span>" : "");
        fp.classList.toggle("is-open", S.pop === "filter");
        if (S.pop === "filter") {
            const hp = (S.tab !== "free" ? [["free", T.hFree, T.hFreeTip, false]] : [])
                .concat([["vr", T.hVr, T.hVrTip, false], ["iap", T.hIap, T.hIapTip, false], ["ea", T.hEa, T.hEaTip, false], ["adult", T.hAdult, T.hAdultTip, true]]);
            put(fp,
                '<div class="sd-sp-pop-head"><span class="sd-sp-pop-title">' + esc(T.filterTitle) + '</span><button type="button" class="sd-sp-pop-reset" data-act="resetf">' + esc(T.reset) + "</button></div>" +
                '<div class="sd-sp-pop-sec">' + esc(T.fRev) + "</div>" +
                (S.tab === "gems"
                    ? '<p class="sd-t100-note">' + esc(T.gemRevNote) + "</p>"
                    : '<div class="sd-sp-ftabs" style="grid-template-columns:repeat(' + MIN_REVS.length + ',minmax(0,1fr))">' +
                      MIN_REVS.map((v) => '<button type="button" class="sd-sp-ftab' + (S.rev === v ? " is-on" : "") + '" data-rev="' + v + '" aria-pressed="' + (S.rev === v) + '">' + esc(shortRev(v)) + "</button>").join("") + "</div>") +
                '<div class="sd-sp-pop-div"></div>' +
                '<div class="sd-sp-pop-sec">' + esc(T.fHide) + '</div><div class="sd-sp-fpills">' +
                hp.map((h) => '<button type="button" class="sd-sp-fpill is-excl' + (h[3] ? " is-quiet" : "") + (H[h[0]] ? " is-on" : "") + '" data-hid="' + h[0] + '" aria-pressed="' + H[h[0]] + '" title="' + esc(h[2]) + '">' + esc(h[1]) + "</button>").join("") + "</div>");
        }

        /* Direct 1-click view toggle (List <-> Cards) */
        const vb = $("#sd-t100-vbtn");
        const vTip = S.view === "list" ? T.toGrid : T.toList;
        put(vb, S.view === "list" ? ROWS : TILES);
        vb.title = vTip;
        vb.setAttribute("aria-label", vTip);
        vb.setAttribute("aria-pressed", String(S.view === "grid"));

        /* Sub-bar chips & hints */
        if (isTimeline) {
            put($("#sd-t100-chips"), [
                ["timeline", T.tlModeStage],
                ["genres", T.tlModeGenres],
            ].map((m) => '<button type="button" class="sd-sp-chip' + (S.tlMode === m[0] ? " is-on" : "") + '" data-tlmode="' + m[0] + '" aria-pressed="' + (S.tlMode === m[0]) + '">' + esc(m[1]) + "</button>").join(""));
            put($("#sd-t100-hint"), esc(isStage ? T.tlKeysHint : T.repScanHint));
        } else {
            const ownList = [
                ["all", T.chipAll, totalN],
                ["owned", T.chipOwned, ownedN],
            ];
            if (me.ptReady) ownList.push(["unplayed", T.chipUnplayed, unplayedN]);
            ownList.push(["missing", T.chipMissing, missingN]);
            if (S.tab === "free" && S.modSale) S.modSale = 0;
            const modBtn = (key, label, cnt, st, dotCls) => {
                const cls = st === 1 ? " is-on" : st === -1 ? " is-excl" : "";
                const lead = st === 1 ? "<b>+</b>" : st === -1 ? "<b>−</b>" : '<i class="sd-t100-dot ' + dotCls + '" aria-hidden="true"></i>';
                return '<button type="button" class="sd-sp-chip' + cls + '" data-mod="' + key + '" aria-pressed="' + (st !== 0) + '" title="' + esc(T.modTip) + '">' +
                    lead + esc(label) + (!S.loading && !S.failed ? "<span>" + fmt(cnt) + "</span>" : "") + "</button>";
            };
            const modHtml = modBtn("wish", T.chipWish, modWishN, S.modWish, "is-wish") +
                (S.tab !== "free" ? modBtn("sale", T.chipSale, modSaleN, S.modSale, "is-sale") : "");
            put($("#sd-t100-chips"), ownList.map((c) =>
                '<button type="button" class="sd-sp-chip' + (S.chip === c[0] ? " is-on" : "") + '" data-chip="' + c[0] + '" aria-pressed="' + (S.chip === c[0]) + '">' +
                (c[0] === "owned" ? '<i class="sd-t100-dot" aria-hidden="true"></i>' : c[0] === "unplayed" ? '<i class="sd-t100-dot is-unplay" aria-hidden="true"></i>' : "") +
                esc(c[1]) + (!S.loading && !S.failed ? "<span>" + fmt(c[2]) + "</span>" : "") + "</button>"
            ).join("") + '<span class="sd-t100-chip-sep" aria-hidden="true"></span>' + modHtml);
        }

        const visible = isTimeline ? [] : applyViewFilters(top100);
        if (!isTimeline) put($("#sd-t100-hint"), S.loading || S.failed ? "" : esc(visible.length === totalN ? T.hintPool(S.poolTotal, totalN) : T.hintFiltered(visible.length, totalN)));

        /* Active removable pills */
        const pills = [];
        if (!isTimeline && S.year !== "all") pills.push(["year", yearLabel(S.year), false]);
        if (!isReport) S.tags.forEach((tid) => pills.push(["tag:" + tid, tagName(tid) || ("#" + tid), false]));
        if (!isReport) S.exTags.forEach((tid) => pills.push(["extag:" + tid, "− " + (tagName(tid) || ("#" + tid)), true]));
        if (!isTimeline && S.q.trim()) pills.push(["q", T.pQuery(S.q.trim()), false]);
        if (S.tab !== "gems" && S.rev !== 100) pills.push(["rev", T.pRev(S.rev), false]);
        [["vr", T.hVr], ["iap", T.hIap], ["ea", T.hEa]].forEach((h) => { if (H[h[0]]) pills.push([h[0], "− " + h[1], true]); });
        if (S.tab !== "free" && H.free) pills.push(["free", "− " + T.hFree, true]);
        if (!H.adult) pills.push(["adult", T.pAdult, false]);
        const pe = $("#sd-t100-pills");
        put(pe, pills.map((p) => '<button type="button" class="sd-sp-achip' + (p[2] ? " is-excl" : "") + '" data-rm="' + esc(p[0]) + '">' + esc(p[1]) + "<span>×</span></button>").join("") + (pills.length ? '<button type="button" class="sd-sp-pop-reset" data-act="resetall">' + esc(T.reset) + "</button>" : ""));
        pe.classList.toggle("has-any", !!pills.length);

        const bodyKey = isTimeline
            ? [S.tab, S.tlMode, S.repGroup, S.customTags.join(","), S.tlYear, S.tlDir, S.tlOwnedOnly ? 1 : 0, S.tags.join(","), S.exTags.join(","), S.rev, H.free ? 1 : 0, H.adult ? 1 : 0, H.ea ? 1 : 0, H.vr ? 1 : 0, H.iap ? 1 : 0, me.ptReady ? 1 : 0, S.scan ? S.scan.done : -1, scopeMem.size].join("|")
            : [S.tab, S.year, S.tags.join(","), S.exTags.join(","), S.chip, S.modWish, S.modSale, S.sort, S.dir, S.view, S.rev, H.free ? 1 : 0, S.chip === "unplayed" && me.ptReady ? 1 : 0, S.loading, S.failed, ownedN, wishN, visible.length].join("|") + "|" + visible.map((x) => x.r.id).join(",");
        if (soft && bodyKey === lastKey) return;
        lastKey = bodyKey;
        if (isStage) paintTimelineStage();
        else if (isReport) paintReport();
        else paintBody(visible, totalN, top100);
    }

    function buildKpisHtml(st) {
        const readyRows = st.rows.filter((r) => r.ready && r.total > 0);
        const substantial = readyRows.filter((r) => r.total >= 20);
        const pool = substantial.length ? substantial : readyRows;
        const pct = st.total ? Math.round((st.owned * 100) / st.total) : 0;
        const strongest = pool.slice().sort((a, b) => (b.owned / b.total) - (a.owned / a.total) || b.owned - a.owned)[0] || null;
        const closest = pool.filter((r) => r.owned < r.total).sort((a, b) => (b.owned / b.total) - (a.owned / a.total) || b.owned - a.owned)[0] || null;
        const gap = pool.slice().sort((a, b) => (a.owned / a.total) - (b.owned / b.total) || a.owned - b.owned)[0] || null;
        const jumpAttr = (row, chip) => (row.sp.tags.length
            ? ' data-jump-tag="' + row.sp.tags[0] + '" data-jump-chip="' + chip + '"'
            : ' data-jump-year="' + row.sp.year + '" data-jump-chip="' + chip + '"');
        const kpiCard = (label, row, chip, subFn) => row
            ? '<button type="button" class="sd-t100-kpi"' + jumpAttr(row, chip) + '><span class="sd-t100-kpi-l">' + esc(label) + '</span><span class="sd-t100-kpi-v">' + esc(row.sp.label) + '</span><span class="sd-t100-kpi-s">' + esc(subFn(row)) + "</span></button>"
            : '<div class="sd-t100-kpi"><span class="sd-t100-kpi-l">' + esc(label) + '</span><span class="sd-t100-kpi-v">—</span><span class="sd-t100-kpi-s">' + esc(T.kpiWait) + "</span></div>";
        return '<div class="sd-t100-kpis">' +
            '<div class="sd-t100-kpi"><span class="sd-t100-kpi-l">' + esc(T.kpiTotal) + '</span><span class="sd-t100-kpi-v is-own">' + (st.total ? fmt(st.owned) + " / " + fmt(st.total) : "—") + '</span><span class="sd-t100-kpi-s">' + esc(st.total ? (me.ptReady ? pctFmt(pct) + " · " + T.inLibSplit(st.played, st.unplayed) : T.inLibPct(pct)) : T.kpiWait) + "</span></div>" +
            kpiCard(T.kpiStrong, strongest, "all", (r) => fmt(r.owned) + " / " + fmt(r.total) + " (" + pctFmt(Math.round((r.owned * 100) / r.total)) + ")") +
            kpiCard(T.kpiClose, closest, "missing", (r) => fmt(r.owned) + " / " + fmt(r.total) + " · " + T.kpiLeft(r.total - r.owned)) +
            kpiCard(T.kpiGap, gap, "missing", (r) => fmt(r.owned) + " / " + fmt(r.total) + " (" + pctFmt(Math.round((r.owned * 100) / r.total)) + ")") +
            "</div>";
    }

    function paintTimelineStage() {
        stopPreview();
        if (rowObs) { rowObs.disconnect(); rowObs = null; }
        rowSeq++; rowQueue.length = 0;
        const specs = reportSpecs();
        const st = scopeStats(specs);
        const curRow = st.rows.find((r) => r.sp.year === S.tlYear) || st.rows[0];
        const yr = curRow.sp.year;
        const leftN = specs.length - st.ready;

        const rulerHtml = '<nav class="sd-t100-ruler" id="sd-t100-ruler" aria-label="' + esc(T.fYearSec) + '">' +
            st.rows.map((row) => {
                const y = row.sp.year, on = y === yr, t = row.total || 100;
                const hasGames = row.ready && row.total > 0;
                const playW = hasGames ? ((row.played * 100) / t).toFixed(2) : "0";
                const unpW = hasGames && me.ptReady ? ((row.unplayed * 100) / t).toFixed(2) : "0";
                const wishW = hasGames ? ((row.wish * 100) / t).toFixed(2) : "0";
                const tip = row.ready ? (y + " · " + fmt(row.owned) + "/" + fmt(row.total) + (row.wish ? " · ★ " + fmt(row.wish) : "")) : y;
                return '<button type="button" class="sd-t100-rtick' + (on ? " is-on" : "") + '" data-tlyear="' + y + '" aria-current="' + (on ? "step" : "false") + '" title="' + esc(tip) + '">' +
                    '<i class="sd-t100-rtick-line" aria-hidden="true"></i>' +
                    "<span>" + y + "</span>" +
                    '<span class="sd-t100-rtick-bar' + (row.ready ? "" : " is-wait") + '">' +
                      (hasGames ? '<span class="sd-t100-rtick-seg is-play" style="width:' + playW + '%"></span>' + (me.ptReady ? '<span class="sd-t100-rtick-seg is-unplay" style="width:' + unpW + '%"></span>' : "") + '<span class="sd-t100-rtick-seg is-wish" style="width:' + wishW + '%"></span>' : "") +
                    "</span></button>";
            }).join("") + "</nav>";

        const items = curRow.ready
            ? (S.tlOwnedOnly ? curRow.top100.filter((x) => me.owned.has(x.r.id)).slice(0, 10) : curRow.top100.slice(0, 10))
            : [];
        const miss = curRow.ready ? curRow.total - curRow.owned : 0;

        const stageHtml = '<section class="sd-t100-stage" id="sd-t100-stage">' +
            '<div class="sd-t100-bg-yr' + (S.tlDir === "up" ? " is-up" : "") + '" aria-hidden="true"><span>' + esc(yr) + "</span></div>" +
            '<div class="sd-t100-st-hd">' +
              '<div class="sd-t100-st-title"><span class="sd-t100-st-eyebrow">' + esc(S.tlOwnedOnly ? T.tlEyebrowOwn : T.tlEyebrow) + '</span>' +
              '<div class="sd-t100-st-row"><h2>' + esc(yr) + "</h2>" + (curRow.ready ? "" : '<div class="sd-t100-st-pills"><span class="sd-t100-st-pill">' + esc(T.yrLoading) + "</span></div>") + "</div></div>" +
              '<div class="sd-t100-st-acts">' +
                '<button type="button" class="sd-t100-btn' + (S.tlOwnedOnly ? " is-own-on" : "") + '" data-act="tlownonly" aria-pressed="' + S.tlOwnedOnly + '">' + esc(T.tlOnlyOwned) + "</button>" +
                (curRow.ready && miss > 0 ? '<button type="button" class="sd-t100-btn" data-jump-year="' + yr + '" data-jump-chip="missing">' + esc(T.yrMissing(miss)) + "</button>" : "") +
                '<button type="button" class="sd-t100-btn" data-jump-year="' + yr + '" data-jump-chip="all">' + esc(T.yrSeeAll) + "</button>" +
              "</div></div>" +
            '<div class="sd-t100-st-mid">' +
              (!curRow.ready
                  ? '<div class="sd-t100-yrgrid">' + '<div class="sd-t100-yrskel"></div>'.repeat(10) + "</div>"
                  : items.length
                      ? '<div class="sd-t100-yrgrid">' + items.map((x, i) => miniYearCardHtml(x, i)).join("") + "</div>"
                      : '<div class="sd-t100-blank"><h2>' + esc(yr) + "</h2><p>" + esc(S.tlOwnedOnly ? T.yrOwnEmpty : T.yrEmpty) + "</p></div>") +
            "</div></section>";

        const activeScan = S.scan || (bgWarm && !S.tags.length ? bgWarm : null);
        const scanNotice = (activeScan || leftN > 0)
            ? '<div class="sd-t100-scanbar"><div class="sd-t100-scan-l"><strong>' + esc(activeScan ? T.repScanning(activeScan.label, activeScan.done, activeScan.total) : T.repScanned(st.ready, specs.length)) + "</strong><span>" + esc(T.repScanHint) + "</span>" +
              (activeScan ? '<div class="sd-t100-scan-prog"><i style="transform:scaleX(' + (activeScan.total ? (activeScan.done / activeScan.total).toFixed(3) : 0) + ')"></i></div>' : "") +
              '</div><div class="sd-t100-scan-r">' +
              (activeScan
                  ? '<button type="button" class="sd-t100-btn" data-act="stopscan">' + esc(T.repStopBtn) + "</button>"
                  : '<button type="button" class="sd-t100-btn-ac" data-act="scanrep">' + esc(T.repScanBtn(leftN)) + "</button>") +
              "</div></div>"
            : "";

        put(body, scanNotice + '<div class="sd-t100-tl-shell">' + rulerHtml + stageHtml + '</div><div class="sd-t100-tl-kpis">' + buildKpisHtml(st) + "</div>");
        if (items.length) { loadDetails(items); prefetchCritics(items); }
        if (!curRow.ready) ensureTimelineYear(yr, false);
    }

    function buildReportHtml(specs, st) {
        const leftN = specs.length - st.ready;
        const jumpAttr = (row, chip) => (row.sp.tags.length
            ? ' data-jump-tag="' + row.sp.tags[0] + '" data-jump-chip="' + chip + '"'
            : ' data-jump-year="' + row.sp.year + '" data-jump-chip="' + chip + '"');

        const scanBar = '<div class="sd-t100-scanbar"><div class="sd-t100-scan-l">' +
            "<strong>" + esc(S.scan ? T.repScanning(S.scan.label, S.scan.done, S.scan.total) : T.repScanned(st.ready, specs.length)) + "</strong>" +
            "<span>" + esc(T.repScanHint) + "</span>" +
            (S.scan ? '<div class="sd-t100-scan-prog"><i style="transform:scaleX(' + (S.scan.total ? (S.scan.done / S.scan.total).toFixed(3) : 0) + ')"></i></div>' : "") +
            '</div><div class="sd-t100-scan-r">' +
            (S.scan
                ? '<button type="button" class="sd-t100-btn" data-act="stopscan">' + esc(T.repStopBtn) + "</button>"
                : leftN > 0
                    ? '<button type="button" class="sd-t100-btn-ac" data-act="scanrep">' + esc(T.repScanBtn(leftN)) + "</button>"
                    : '<button type="button" class="sd-t100-btn" data-act="scanrepall">' + esc(T.repScanAllBtn) + "</button>") +
            "</div></div>";

        const legend = '<div class="sd-t100-legend">' +
            (me.ptReady
                ? '<span><i class="sd-t100-lg-sq is-play"></i>' + esc(T.lgPlayed) + '</span><span><i class="sd-t100-lg-sq is-unplay"></i>' + esc(T.lgUnplayed) + "</span>"
                : '<span><i class="sd-t100-lg-sq is-play"></i>' + esc(T.lgOwned) + "</span>") +
            '<span><i class="sd-t100-lg-sq is-wish"></i>' + esc(T.lgWish) + "</span></div>";

        const rowsHtml = '<div class="sd-t100-replist">' + st.rows.map((row) => {
            const t = row.total || 100;
            const hasGames = row.ready && row.total > 0;
            const playW = hasGames ? ((row.played * 100) / t).toFixed(2) : "0";
            const unpW = hasGames && me.ptReady ? ((row.unplayed * 100) / t).toFixed(2) : "0";
            const wishW = hasGames ? ((row.wish * 100) / t).toFixed(2) : "0";
            const rpct = hasGames ? Math.round((row.owned * 100) / row.total) : 0;
            return '<div class="sd-t100-reprow">' +
                '<div class="sd-t100-rep-lbl" title="' + esc(row.sp.label) + '">' + esc(row.sp.label) + "</div>" +
                '<div class="sd-t100-rep-bar">' +
                  (hasGames ? '<span class="sd-t100-rep-seg is-play" style="width:' + playW + '%"></span>' + (me.ptReady ? '<span class="sd-t100-rep-seg is-unplay" style="width:' + unpW + '%"></span>' : "") + '<span class="sd-t100-rep-seg is-wish" style="width:' + wishW + '%"></span>' : "") +
                "</div>" +
                '<div class="sd-t100-rep-num' + (hasGames ? "" : " is-wait") + '">' + (hasGames ? fmt(row.owned) + " / " + fmt(row.total) + " <span>" + pctFmt(rpct) + "</span>" : esc(row.ready ? T.repNoGames : T.repNotScanned)) + "</div>" +
                '<div class="sd-t100-rep-wish">' + (hasGames && row.wish ? "★ " + fmt(row.wish) : "") + "</div>" +
                '<div class="sd-t100-rep-acts">' +
                  (row.sp.custom ? '<button type="button" class="sd-t100-rep-rm" data-rm-custom="' + row.sp.tags[0] + '" title="' + esc(T.rgRemoveTip) + '" aria-label="' + esc(T.rgRemoveTip) + '">×</button>' : "") +
                  '<button type="button" class="sd-t100-btn"' + jumpAttr(row, "missing") + ">" + esc(T.repMissingBtn) + "</button>" +
                  '<button type="button" class="sd-t100-btn"' + jumpAttr(row, "all") + ">" + esc(T.repTopBtn) + "</button>" +
                "</div></div>";
        }).join("") + "</div>";

        return scanBar + buildKpisHtml(st) + legend + rowsHtml;
    }

    function paintGenreAddBox() {
        const pop = $("#sd-t100-gadd-pop");
        if (!pop) return;
        const q = S.gAddQ.trim();
        if (!q) { pop.innerHTML = ""; return; }
        const cat = window.sdGameData && window.sdGameData.tagsSync && window.sdGameData.tagsSync();
        if (!cat) { ensureTags(); pop.innerHTML = '<div class="sd-sp-tag-empty">' + esc(T.loading) + "</div>"; return; }
        const hits = cat.search(q, 12);
        pop.innerHTML = hits.length
            ? '<div class="sd-sp-fpills">' + hits.map((h) => '<button type="button" class="sd-sp-fpill' + (S.customTags.includes(h.id) ? " is-on" : "") + '" data-add-custom="' + h.id + '">+ ' + esc(h.name) + (h.viaEn ? '<em class="sd-sp-tag-en">(' + esc(h.en) + ")</em>" : "") + "</button>").join("") + "</div>"
            : '<div class="sd-sp-tag-empty">' + esc(T.tagNone) + "</div>";
    }

    function paintReport() {
        stopPreview();
        if (rowObs) { rowObs.disconnect(); rowObs = null; }
        rowSeq++; rowQueue.length = 0;
        const specs = reportSpecs();
        const st = scopeStats(specs);
        let head = "";
        if (S.tlMode === "genres") {
            const yCnt = officialList("yours").length;
            const groups = [["genres", T.rgGenres], ["themes", T.rgThemes]];
            if (yCnt) groups.push(["yours", T.rgYours]);
            groups.push(["custom", T.rgCustom]);
            head = '<div class="sd-t100-ghead"><div class="sd-t100-gtabs">' +
                groups.map((g) => '<button type="button" class="sd-sp-chip' + (S.repGroup === g[0] ? " is-on" : "") + '" data-repgroup="' + g[0] + '" aria-pressed="' + (S.repGroup === g[0]) + '">' + esc(g[1]) + "</button>").join("") +
                '</div><div class="sd-t100-gadd"><input type="search" class="sd-sp-tag-q" id="sd-t100-gadd-q" value="' + esc(S.gAddQ) + '" placeholder="' + esc(T.rgAddPh) + '" autocomplete="off" /><div class="sd-t100-gadd-pop" id="sd-t100-gadd-pop"></div></div></div>';
        }
        const emptyCustom = S.tlMode === "genres" && S.repGroup === "custom" && !specs.length;
        const hadFocus = document.activeElement && document.activeElement.id === "sd-t100-gadd-q";
        put(body, head + (emptyCustom ? '<div class="sd-t100-blank"><h2>' + esc(T.rgCustom) + "</h2><p>" + esc(T.rgCustomEmpty) + "</p></div>" : buildReportHtml(specs, st)));
        if (S.tlMode === "genres") {
            paintGenreAddBox();
            if (hadFocus) { const gi = $("#sd-t100-gadd-q"); if (gi) gi.focus(); }
        }
    }

    function paintBody(visible, totalN, top100) {
        if (S.failed) {
            put(body, '<div class="sd-t100-blank"><h2>' + esc(T.fail) + "</h2><p>" + esc(T.failSub) + '</p><div><button type="button" class="sd-sp-more" data-act="retry">' + esc(T.retry) + "</button></div></div>");
            return;
        }
        if (S.loading) {
            if (S.view === "list") put(body, '<div class="sd-t100-list">' + '<div class="sd-t100-skel-row"></div>'.repeat(12) + "</div>");
            else put(body, '<div class="sd-sp-grid">' + '<div class="sd-sp-skel sd-t100-skel"></div>'.repeat(8) + "</div>");
            return;
        }
        if (!visible.length) {
            put(body, '<div class="sd-t100-blank"><h2>' + esc(T.none) + "</h2><p>" + esc(T.noneHint) + '</p><div><button type="button" class="sd-sp-more" data-act="resetall">' + esc(T.clear) + "</button></div></div>");
            return;
        }
        stopPreview();
        const h = S.view === "list"
            ? '<div class="sd-sp-list sd-t100-list"><div class="sd-sp-list-hd" aria-hidden="true"><span>' + esc(T.cRank) + "</span><span>" + esc(T.cGame) + '</span><span class="sd-sp-c-rel">' + esc(T.cRelease) + '</span><span class="sd-sp-c-rev-h">' + esc(T.cScore) + '</span><span class="sd-sp-c-crit-h">' + esc(T.cCrit) + '</span><span class="sd-sp-c-hltb-h">' + esc(T.cHltb) + '</span><span class="sd-sp-c-price-h">' + esc(T.cPrice) + "</span></div>" + visible.map(rowHtml).join("") + "</div>"
            : '<div class="sd-sp-grid">' + visible.map(cardHtml).join("") + "</div>";
        put(body, h + '<div class="sd-t100-foot"><span>' + esc(T.hintFiltered(visible.length, totalN)) + "</span></div>");
        loadDetails(visible);
        observeListRows();
        prefetchCritics(visible);
        if (back && body.querySelector(".sd-t100-it")) { const y = back.y; back = null; window.scrollTo(0, y); }
    }

    function onClick(e) {
        if (S.gAddQ && !e.target.closest(".sd-t100-gadd")) {
            S.gAddQ = "";
            const gi = $("#sd-t100-gadd-q"); if (gi) gi.value = "";
            paintGenreAddBox();
        }
        const b = e.target.closest("button"), d = b && b.dataset;
        if (!b) { if (S.pop && !e.target.closest(".sd-sp-pop")) { S.pop = ""; paint(true); } return; }
        e.preventDefault(); e.stopPropagation();
        if (d.pop) {
            S.pop = S.pop === d.pop ? "" : d.pop;
            if (S.pop === "tags") ensureTags();
            paint(true);
            if (S.pop === "tags") { const ti = $("#sd-t100-tag-q"); if (ti) ti.focus(); }
            return;
        }
        const inPop = !!b.closest(".sd-sp-pop");
        if (S.pop && !inPop) S.pop = "";
        if (d.wish) { toggleWish(Number(d.wish)); return; }
        if (d.get) { getGame(Number(d.get)); return; }
        if (d.open) { const r = byId.get(Number(d.open)); if (r) location.href = urlOf(r); return; }
        if (d.tab) {
            if (S.tab === d.tab) return;
            S.tab = d.tab; S.chip = "all"; S.modWish = 0; S.modSale = 0; S.pop = "";
            if (d.tab === "free" && (S.sort === "price" || S.sort === "discount")) { S.sort = "rank"; S.dir = "asc"; }
            load(false); return;
        }
        if (d.year) {
            S.year = d.year; S.pop = "";
            load(false); return;
        }
        if (d.tmode) {
            S.tagMode = d.tmode === "ex" ? "ex" : "inc";
            paint(true);
            const ti = $("#sd-t100-tag-q"); if (ti) ti.focus();
            return;
        }
        if (d.ftag) {
            const tid = Number(d.ftag);
            if (tid) {
                const mode = d.tact || S.tagMode;
                if (mode === "ex") {
                    const idx = S.exTags.indexOf(tid);
                    if (idx >= 0) S.exTags.splice(idx, 1);
                    else {
                        S.exTags.push(tid);
                        const hadInc = S.tags.indexOf(tid);
                        if (hadInc >= 0) { S.tags.splice(hadInc, 1); S.tagQ = ""; load(false); return; }
                    }
                    S.tagQ = "";
                    paint();
                } else {
                    const idx = S.tags.indexOf(tid);
                    if (idx >= 0) S.tags.splice(idx, 1);
                    else {
                        S.tags.push(tid);
                        S.exTags = S.exTags.filter((x) => x !== tid);
                    }
                    S.tagQ = "";
                    load(false);
                }
                const ti = $("#sd-t100-tag-q"); if (ti) { ti.value = ""; ti.focus(); }
                return;
            }
        }
        if (d.sort) {
            S.sort = SORTS[d.sort] ? d.sort : "rank";
            S.dir = SORTS[S.sort][3];
            S.pop = "";
            paint(); return;
        }
        if (d.dir) { S.dir = d.dir === "asc" ? "asc" : "desc"; paint(); return; }
        if (d.chip) {
            S.chip = d.chip;
            if (d.chip === "all") { S.modWish = 0; S.modSale = 0; }
            else if ((d.chip === "owned" || d.chip === "unplayed") && S.modWish === 1) S.modWish = 0;
            paint(); return;
        }
        if (d.mod) {
            const cycle = (v) => (v === 0 ? 1 : v === 1 ? -1 : 0);
            if (d.mod === "wish") {
                S.modWish = cycle(S.modWish);
                if (S.modWish === 1 && (S.chip === "owned" || S.chip === "unplayed")) S.chip = "all";
            } else if (d.mod === "sale") {
                S.modSale = cycle(S.modSale);
            }
            paint(); return;
        }
        if (d.rev) { S.rev = Number(d.rev); savePref(); paint(); return; }
        if (d.hid) {
            S.hide[d.hid] = !S.hide[d.hid];
            savePref(); paint(); return;
        }
        if (d.act === "toggleview") { S.view = S.view === "list" ? "grid" : "list"; S.pop = ""; savePref(); paint(); return; }
        if (d.view) { S.view = d.view; S.pop = ""; savePref(); paint(); return; }
        if (d.jumpYear || d.jumpTag) {
            stopMultiWork();
            S.tab = "best";
            S.year = d.jumpYear ? d.jumpYear : "all";
            S.tags = d.jumpTag ? [Number(d.jumpTag)] : (d.jumpYear ? S.tags : []);
            S.chip = ["all", "owned", "unplayed", "missing"].includes(d.jumpChip) ? d.jumpChip : "all";
            S.modWish = d.jumpChip === "wish" ? 1 : 0;
            S.modSale = d.jumpChip === "sale" || d.jumpChip === "missale" ? 1 : 0;
            if (d.jumpChip === "missale") S.chip = "missing";
            S.pop = "";
            window.scrollTo(0, 0);
            load(false);
            return;
        }
        if (d.tlyear) { setTimelineYear(d.tlyear); return; }
        if (d.tlmode) {
            if (S.tlMode === d.tlmode) return;
            stopMultiWork();
            S.tlMode = d.tlmode === "genres" ? "genres" : "timeline";
            load(false);
            return;
        }
        if (d.repgroup) {
            if (S.repGroup === d.repgroup) return;
            stopMultiWork();
            S.repGroup = d.repgroup;
            load(false);
            return;
        }
        if (d.addCustom) {
            const tid = Number(d.addCustom);
            if (tid) {
                if (S.customTags.indexOf(tid) < 0) { S.customTags.push(tid); saveCustomTags(); }
                S.gAddQ = "";
                S.repGroup = "custom";
                body.sdHtml = null; lastKey = "";
                paint();
                getScope("best", "all", [tid], {}).then(() => { if (S.tab === "timeline" && S.tlMode === "genres") { body.sdHtml = null; lastKey = ""; paint(); } }).catch(() => {});
            }
            return;
        }
        if (d.rmCustom) {
            const tid = Number(d.rmCustom);
            S.customTags = S.customTags.filter((x) => x !== tid);
            saveCustomTags();
            body.sdHtml = null; lastKey = ""; paint();
            return;
        }
        if (d.act === "tlownonly") { S.tlOwnedOnly = !S.tlOwnedOnly; paint(); return; }
        if (d.act === "scanrep") { startBatchScan(reportSpecs(), false); return; }
        if (d.act === "scanrepall") { startBatchScan(reportSpecs(), true); return; }
        if (d.act === "stopscan") { stopMultiWork(); stopBgWarm(); paint(); return; }
        if (d.rm) {
            if (d.rm === "q") { S.q = ""; $("#sd-t100-q").value = ""; $("#sd-t100-swrap").classList.remove("is-open"); paint(); return; }
            if (d.rm === "year") { S.year = "all"; load(false); return; }
            if (d.rm.indexOf("tag:") === 0) { const tid = Number(d.rm.slice(4)); S.tags = S.tags.filter((x) => x !== tid); load(false); return; }
            if (d.rm.indexOf("extag:") === 0) { const tid = Number(d.rm.slice(6)); S.exTags = S.exTags.filter((x) => x !== tid); paint(); return; }
            if (d.rm === "rev") { S.rev = 100; savePref(); paint(); return; }
            S.hide[d.rm] = d.rm === "adult"; savePref(); paint(); return;
        }
        if (d.act === "refresh" || d.act === "retry") { load(true); return; }
        if (d.act === "cleartags") {
            const needReload = S.tags.length > 0;
            S.tags = []; S.exTags = []; S.tagQ = "";
            if (needReload) load(false); else paint();
            return;
        }
        if (d.act === "resetf") { S.rev = 100; S.hide = { adult: true, ea: false, vr: false, iap: false, free: false }; savePref(); paint(); return; }
        if (d.act === "resetall") {
            const needReload = S.year !== "all" || S.tags.length > 0;
            S.year = "all"; S.tags = []; S.exTags = []; S.tagQ = ""; S.chip = "all"; S.modWish = 0; S.modSale = 0; S.sort = "rank"; S.dir = "asc"; S.q = ""; S.rev = 100;
            S.hide = { adult: true, ea: false, vr: false, iap: false, free: false };
            $("#sd-t100-q").value = ""; $("#sd-t100-swrap").classList.remove("is-open");
            savePref();
            if (needReload) load(false); else paint();
            return;
        }
        if (b.id === "sd-t100-qbtn") { $("#sd-t100-swrap").classList.add("is-open"); $("#sd-t100-q").focus(); return; }
        paint();
    }

    function keepUp() {
        const cl = document.documentElement.classList;
        if (!cl.contains("sd-sp") || cl.contains("sd-sp-classic")) { cl.add("sd-sp"); cl.remove("sd-sp-classic"); }
        if (!cl.contains("sd-t100")) cl.add("sd-t100");
        if (!document.body.contains(root)) document.body.prepend(root);
        if (!document.body.contains(toast)) document.body.appendChild(toast);
        Array.prototype.forEach.call(document.body.children, (c) => {
            if (c === root || c === toast || c.id === "sd-dn-sky" || c.classList.contains("sd-try-tip") || /^(SCRIPT|STYLE|LINK)$/i.test(c.tagName)) return;
            if (c.getAttribute("data-sd-sp-native") !== "1") c.setAttribute("data-sd-sp-native", "1");
        });
    }

    function mount() {
        readPage();
        root = document.createElement("div");
        root.id = "sd-sp-root";
        root.innerHTML =
            '<header class="sd-sp-hero sd-t100-hero"><div class="sd-sp-hero-glow"></div><div class="sd-sp-hero-main">' +
              '<div class="sd-sp-hero-left"><div class="sd-t100-hero-title"><h1>' + esc(T.title) + '</h1><span class="sd-t100-ctx" id="sd-t100-ctx"></span></div><p class="sd-sp-hero-sub" id="sd-t100-lead"></p></div>' +
              '<div class="sd-t100-side"><div class="sd-t100-ownbox is-empty" id="sd-t100-ownbox"></div><div class="sd-t100-meta-line" id="sd-t100-meta"></div></div>' +
            "</div></header>" +
            '<div class="sd-sp-bar"><div class="sd-sp-bar-top"><nav class="sd-sp-tabs" id="sd-t100-tabs"></nav><div class="sd-sp-controls">' +
              '<div class="sd-sp-menu-wrap" id="sd-t100-ywrap"><button type="button" class="sd-sp-mbtn" id="sd-t100-ybtn" data-pop="year">' + CAL_ICO + '<span class="sd-t100-yl"></span>' + CHEV + '</button><div class="sd-sp-pop sd-t100-ypop" id="sd-t100-ypop"></div></div>' +
              '<div class="sd-sp-menu-wrap" id="sd-t100-twrap"><button type="button" class="sd-sp-mbtn" id="sd-t100-tbtn" data-pop="tags">' + TAG_ICO + "<span>" + esc(T.tagsBtn) + '</span><span class="sd-t100-tn sd-t100-badge-n"></span>' + CHEV + '</button><div class="sd-sp-pop sd-t100-tpop" id="sd-t100-tpop"></div></div>' +
              '<div class="sd-sp-search-wrap" id="sd-t100-swrap"><button type="button" class="sd-sp-search-btn" id="sd-t100-qbtn" title="' + esc(T.searchPh) + '" aria-label="' + esc(T.searchPh) + '">' + ic('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>') + '</button><input type="search" class="sd-sp-search" id="sd-t100-q" placeholder="' + esc(T.searchPh) + '" /></div>' +
              '<div class="sd-sp-menu-wrap" id="sd-t100-sortwrap"><button type="button" class="sd-sp-mbtn" id="sd-t100-sbtn" data-pop="sort"><span class="sd-t100-sl"></span>' + CHEV + '</button><div class="sd-sp-pop" id="sd-t100-spop"></div></div>' +
              '<div class="sd-sp-menu-wrap"><button type="button" class="sd-sp-mbtn" id="sd-t100-fbtn" data-pop="filter">' + ic('<path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/>') + "<span>" + esc(T.filterBtn) + '</span><span class="sd-t100-fn sd-t100-badge-n"></span></button><div class="sd-sp-pop sd-t100-fpop" id="sd-t100-fpop"></div></div>' +
              '<button type="button" class="sd-sp-mbtn sd-vm-btn" id="sd-t100-vbtn" data-act="toggleview" title="' + esc(T.viewBtn) + '" aria-label="' + esc(T.viewBtn) + '"></button>' +
            "</div></div>" +
            '<div class="sd-t100-sub"><div class="sd-t100-chips" id="sd-t100-chips"></div><div class="sd-t100-hint" id="sd-t100-hint"></div></div>' +
            '<div class="sd-sp-active-chips" id="sd-t100-pills"></div></div>' +
            '<main class="sd-sp-body" id="sd-t100-body"></main>';
        toast = document.createElement("div");
        toast.id = "sd-sp-toast";
        body = $("#sd-t100-body");
        keepUp();
        try { document.title = T.title; } catch (e) {}

        root.addEventListener("click", onClick);
        toast.addEventListener("click", onClick);
        root.addEventListener("pointerover", explainSort);
        root.addEventListener("focusin", explainSort);
        root.addEventListener("pointerover", (e) => {
            const c = e.target.closest(".sd-t100-card");
            if (!c || (e.relatedTarget && c.contains(e.relatedTarget))) return;
            clearTimeout(hoverT); clearTimeout(warmT);
            warmT = setTimeout(() => mediaOf(Number(c.dataset.dsAppid)), 90);
            hoverT = setTimeout(() => startPreview(c), 300);
        });
        root.addEventListener("pointerout", (e) => {
            const c = e.target.closest(".sd-t100-card");
            if (c && !(e.relatedTarget && c.contains(e.relatedTarget))) stopPreview();
        });
        window.addEventListener("scroll", () => { if (live || hoverT) stopPreview(); }, { passive: true });
        document.addEventListener("visibilitychange", () => { if (document.hidden) stopPreview(); });
        ["sd-rating", "sd-rating-face"].forEach((ev) => document.addEventListener(ev, () => { body.sdHtml = null; lastKey = ""; paint(); }));
        document.addEventListener("click", (e) => {
            if (S.pop && !root.contains(e.target)) { S.pop = ""; paint(true); }
            if (S.gAddQ && !e.target.closest(".sd-t100-gadd")) {
                S.gAddQ = "";
                const gi = $("#sd-t100-gadd-q"); if (gi) gi.value = "";
                paintGenreAddBox();
            }
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                if (S.pop) { S.pop = ""; paint(true); return; }
                if (S.gAddQ) {
                    S.gAddQ = "";
                    const gi = $("#sd-t100-gadd-q"); if (gi) { gi.value = ""; gi.blur(); }
                    paintGenreAddBox();
                    return;
                }
            }
            if (S.tab === "timeline" && S.tlMode === "timeline" && !S.pop && !/^(INPUT|TEXTAREA|SELECT)$/i.test((e.target && e.target.tagName) || "")) {
                if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); stepTimeline(1); }
                else if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); stepTimeline(-1); }
            }
        });
        root.addEventListener("wheel", (e) => {
            if (S.tab !== "timeline" || S.tlMode !== "timeline" || !e.target.closest("#sd-t100-ruler")) return;
            e.preventDefault();
            const now = Date.now();
            if (now - tlWheelAt < 150) return;
            tlWheelAt = now;
            stepTimeline(e.deltaY > 0 ? 1 : -1);
        }, { passive: false });
        root.addEventListener("input", (e) => {
            if (e.target && e.target.id === "sd-t100-tag-q") {
                S.tagQ = e.target.value || "";
                ensureTags();
                paintTagPop();
            } else if (e.target && e.target.id === "sd-t100-gadd-q") {
                S.gAddQ = e.target.value || "";
                ensureTags();
                paintGenreAddBox();
            }
        });
        const q = $("#sd-t100-q");
        let qt = 0;
        q.addEventListener("input", () => { ensureTags(); clearTimeout(qt); qt = setTimeout(() => { S.q = q.value; paint(); }, 120); });
        q.addEventListener("blur", () => { if (!q.value.trim()) $("#sd-t100-swrap").classList.remove("is-open"); });
        window.addEventListener("pagehide", () => {
            stopBgWarm();
            writeSt(sessionStorage, SS_AT, { at: Date.now(), tab: S.tab, year: S.year, tags: S.tags, exTags: S.exTags, chip: S.chip, modWish: S.modWish, modSale: S.modSale, sort: S.sort, dir: S.dir, tlMode: S.tlMode, tlYear: S.tlYear, tlOwnedOnly: S.tlOwnedOnly, repGroup: S.repGroup, q: S.q, y: window.scrollY });
        });
        new MutationObserver(keepUp).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
        new MutationObserver(keepUp).observe(document.body, { childList: true });

        /* Restore state when returning from a game page */
        const nav = performance.getEntriesByType("navigation")[0];
        const at = nav && nav.type === "back_forward" ? readSt(sessionStorage, SS_AT) : null;
        if (at && Date.now() - at.at < 30 * 60e3) {
            if (["best", "reviewed", "gems", "free", "worst", "timeline"].includes(at.tab)) S.tab = at.tab;
            if (at.year) S.year = String(at.year);
            if (Array.isArray(at.tags)) S.tags = at.tags.map(Number).filter(Boolean);
            if (Array.isArray(at.exTags)) S.exTags = at.exTags.map(Number).filter(Boolean);
            if (["all", "owned", "unplayed", "missing"].includes(at.chip)) S.chip = at.chip;
            if (at.modWish === 1 || at.modWish === -1) S.modWish = at.modWish;
            if (at.modSale === 1 || at.modSale === -1) S.modSale = at.modSale;
            if (at.sort && SORTS[at.sort]) S.sort = at.sort;
            if (at.dir === "asc" || at.dir === "desc") S.dir = at.dir;
            if (at.tlMode === "timeline" || at.tlMode === "genres") S.tlMode = at.tlMode;
            if (at.tlYear && YEARS.includes(String(at.tlYear))) S.tlYear = String(at.tlYear);
            if (typeof at.tlOwnedOnly === "boolean") S.tlOwnedOnly = at.tlOwnedOnly;
            if (["genres", "themes", "yours", "custom"].includes(at.repGroup)) S.repGroup = at.repGroup;
            if (at.q) { S.q = String(at.q); q.value = S.q; $("#sd-t100-swrap").classList.add("is-open"); }
            back = at;
        }

        ensureTags();
        if (window.sdGameData) preloadRowMeta();
        else document.addEventListener("sd-gamedata", () => { preloadRowMeta(); observeListRows(); }, { once: true });
        readIgnored();
        requestPlaytime();
        load(false).finally(() => { setTimeout(() => { startBgYearWarm(); }, 700); });
    }

    /* Wait until Steam's /specials React tree has hydrated so it doesn't throw #418 or wipe our root */
    const taken = () => { try { return Object.keys(document).some((k) => k.indexOf("__reactContainer$") === 0); } catch (e) { return false; } };
    let bootTries = 0;
    function boot() {
        if (document.body && window.SSR && (taken() || bootTries >= 20)) { mount(); return; }
        if (bootTries++ < 50) setTimeout(boot, 100);
        else if (document.body) mount();
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
    else boot();
})();
