/* Feed, and the card on a person. Friend Activity runs this file too, started by webkit/FeedWeb.js (HOST). */
(function feed() {
    "use strict";
    if (window.__sdFeed) return;
    const HOST = window.__sdFeedHost || null;
    if (!HOST && location.hostname === "steamcommunity.com") { window.__sdFeedStart = feed; return; }

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const root = document.documentElement;
    const lang = (function () {
        if (HOST) return HOST.lang;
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
    const LANG = TR ? 21 : 0;
    const T = TR ? {
        title: "Akış", unread: (n) => n + " okunmamış", allRead: "Hepsi okundu",
        search: "Haber, oyun ya da arkadaş ara", markAll: "Hepsini okundu say", markAllTip: (n) => "Tüm günlerdeki " + n + " okunmamış haberi okundu say", close: "Kapat",
        tabs: { all: "Özet", games: "Oyunlar", friends: "Arkadaşlar", groups: "Gruplar ve Küratörler", steam: "Steam Haberleri" },
        gs: { all: "Tüm oyunlar", library: "Kütüphanem", following: "Takip ettiklerim" },
        nCards: (n, d) => (d === "today" ? "Bugün " : d === "week" ? "Bu hafta " : d === "month" ? "Son 30 günde " : "") + n + " gönderi", isNew: "Yeni", all: (n) => "Tümü (" + n + ")",
        ovSpanL: { "24h": "Son 24 saat", week: "Bu hafta" }, yourGames: "Oyunların", show: "Göster", everything: "Hepsi", hiddenKind: "Gizli",
        kindsNote: "Hiç istemediğin türleri gizlemek için:", kindsLink: "Akış ayarları", allFriends: (n) => "Tüm arkadaşlar (" + n + ")", allGames: (n) => "Tüm oyunlar (" + n + ")",
        cgActive: "En etkinler", cgAllLink: "Tüm küratörler ve gruplar", folManageLink: "Takip ettiğin oyunları yönet", newsHub: "Steam Haber Merkezi",
        partH: { ach: "Başarımlar", shot: "Ekran görüntüleri", buy: "Satın aldıkları", wish: "İstek listesine ekledikleri", first: "İlk kez oynadıkları", social: "Arkadaş, grup ve takip", workshop: "Atölye" },
        revOf: (g) => g + " için inceleme yazdı", postedQ: (t) => "paylaştı: “" + t + "”",
        cgLine: (v, rel) => (rel ? "yayınladı: " : v === 1 ? "önermiyor: " : v === 2 ? "yazdı: " : "öneriyor: "), andMoreG: (n) => " ve " + n + " oyun daha",
        gear: { title: "Akış ayarları", back: "Geri", shows: "Neler görünsün", kinds: "Gönderi türleri", nHidden: (n) => n + " gizli", none: "Yok", fav: "Yalnız favori arkadaşlar", installed: "Yalnız yüklü oyunlar", hidden: "Gizlenen kişi ve oyunlar",
            looks: "Görünüş", more: "Gönderi okuma", badge: "Yan menüdeki sayı", bLib: "Kütüphanemdeki oyun haberleri", bFol: "Takip ettiğim oyun haberleri", bSocial: "Arkadaşlar, gruplar ve küratörler", bSteam: "Steam haberleri", activity: "Arkadaş etkinliği sayfası", status: "Durum paylaş" },
        sk: { news: "Steam duyuruları", client: "İstemci güncellemeleri", os: "SteamOS ve donanım", vr: "SteamVR", dev: "Steamworks" },
        today: "Bugün", yesterday: "Dün", week: "Bu hafta", month: "Son 30 gün",
        filtersAll: "Hepsi", allOn: "Hepsini aç", fAll: "Hepsi", fNone: "Hiçbiri",
        fGroups: { news: "Oyun haberleri", steam: "Steam haberleri", friends: "Arkadaşlar", groups: "Küratörler ve gruplar", scope: "Kapsam" },
        news: { major: "Büyük güncellemeler", patch: "Yama notları", event: "Etkinlikler", sale: "İndirimler", news: "Duyurular" },
        fk: { ach: "Başarımlar", shot: "Ekran görüntüleri", review: "İncelemeler", buy: "Satın almalar", wish: "İstek listesi",
            first: "İlk kez oynananlar", social: "Arkadaş, grup ve takip", status: "Durum paylaşımları", workshop: "Atölye" },
        gk: { group: "Grup duyuruları", curator: "Küratör önerileri" },
        scope: { installed: "Yalnız yüklü oyunlar", fav: "Yalnız favori arkadaşlar", unread: "Yalnız okunmamış haberler" },
        offLine: (n) => n + " tür gizli",
        inLib: "Kütüphanede", follow: "Takipte",
        showLess: "Daha az göster", gamesH: "Akıştaki oyunlar",
        folH: "Takip ettiğin oyunlar", cgH: "Küratörler ve gruplar", lastNews: "Son haberler", curPage: "Küratör sayfası",
        none: "Bu filtrelere uyan bir şey yok", noneDay: "Bu gün için gönderi yok", noneSteamWeek: "Son 7 günde yeni Steam haberi yok", showWeek: (n) => "Bu haftayı göster (" + n + ")", showMonth: (n) => "Son 30 günü göster (" + n + ")", clear: "Filtreleri temizle", loading: "Akış alınıyor…", more: (n) => n + " kart daha",
        group: "Grup", curator: "Küratör", creator: "Yayıncı",
        sum: {
            ach: (n, g, one) => n + " başarım" + (one ? " · " + one : " · " + g + " oyunda"),
            shot: (n) => n + " ekran görüntüsü", buy: (n) => n + " yeni oyun", wish: (n) => n + " oyun istek listesinde",
            first: (n) => n + " oyunu ilk kez oynadı", social: (n) => n + " yeni arkadaş / takip", socF: (n) => n + " yeni arkadaş", socG: (n) => n + " gruba katıldı", socA: (n) => n + " oyunu takip etti",
            socA1: (g) => g + " takipte", socFH: "Yeni arkadaşlar", socGH: "Katıldığı gruplar", socAH: "Takip ettiği oyunlar", workshop: (n) => n + " Atölye ögesi",
        },
        wsFt: { 0: "Atölye ögesi", 2: "Koleksiyon", 3: "Çizim", 4: "Video", 5: "Ekran görüntüsü", 9: "Rehber", 10: "Rehber", 11: "Ürün", 12: "Kontrolcü düzeni", 14: "Video", 16: "Klip" },
        wsFtDef: "Atölye ögesi",
        wsAct: { 15: "Atölye ögesi yayınladı", 17: "koleksiyon yayınladı", 18: "oyun paylaştı", 19: "Atölye duyurusu paylaştı", 20: "rehber yayınladı", 21: "ekran görüntüsü paylaştı", 22: "çizim yayınladı", 23: "favorilerine ekledi" },
        wsOne: {
            15: (g) => g + " için Atölye ögesi yayınladı", 17: (g) => g + " için koleksiyon yayınladı",
            19: (g) => g + " için Atölye duyurusu paylaştı", 20: (g) => g + " için rehber yayınladı",
            21: (g) => g + " ekran görüntüsü paylaştı", 22: (g) => g + " için çizim yayınladı",
            23: (g) => g + " için bir ögeyi favorilerine ekledi",
        },
        wsMany: {
            15: (n) => n + " Atölye ögesi yayınladı", 17: (n) => n + " koleksiyon yayınladı",
            19: (n) => n + " Atölye duyurusu paylaştı", 20: (n) => n + " rehber yayınladı",
            21: (n) => n + " ekran görüntüsü paylaştı", 22: (n) => n + " çizim yayınladı",
            23: (n) => n + " ögeyi favorilerine ekledi",
        },
        wsBy: (n) => "Yapan: " + n,
        reviewed: "inceleme yazdı", rec: "Öneriyor", notRec: "Önermiyor", hrs: (h) => h + " sa kayıtlı",
        posted: "bir durum paylaştı", announced: "bir duyuru paylaştı", annOnCommunity: "Steam Topluluğu'nda aç",
        curRec: { 0: "Öneriyor", 1: "Önermiyor", 2: "Bilgilendirici" },
        onSteam: "Steam'de",
        refresh: "Yenile", updated: "Güncellendi",
        moreGames: (n) => n + " oyun daha",
        moreN: (n) => "+" + n + " daha", free: "Ücretsiz", onWish: "İstek listende",
        one: { wish: (g) => g + " istek listesinde", first: (g) => g + " oyununu ilk kez oynadı", buy: (g) => g + " satın aldı" },
        firstN: (g) => g + " oyunlarını ilk kez oynadı", andMore: (n) => " ve " + n + " tane daha",
        pack: "Paket", packN: (n) => n + " içerik", allNews: "Tüm haberler", buys: (n) => n + " satın alma",
       
        someone: "Biri", packIn: "Pakettekileri göster", details: "ayrıntılar", prev: "Önceki", next: "Sonraki", spoil: "Sürpriz bozan içerik, görmek için tıkla", like: "Beğen", liked: "Bunu beğendin", likeFail: "Steam beğeniyi kabul etmedi. Resmi Steam'de açıp oradan beğenebilirsin.", readMore: "Devamını oku", rateOn: "Steam Topluluğu'nda beğen ya da yorum yap", moreCm: (n) => n + " yorum daha", fewerCm: "Daha az yorum", cmLoading: "Yorumlar yükleniyor…", allCmOn: (n) => "Tüm yorumlar Steam Topluluğu'nda (" + n + ")",
        readReview: "İncelemeyi oku", recommendsN: (n) => n + " oyun önerdi",
        options: "Seçenekler", undo: "Geri al", hidden: (x) => x + " akıştan gizlendi.",
        muteAch: () => "Başarımlarını gizle", achOf: (n) => n + " · başarımlar", muteFriend: () => "Bu arkadaşı gizle",
        muteClan: () => "Akıştan gizle", muteGame: (n) => n + " haberlerini gizle", openProfile: "Profilini Steam Topluluğu'nda aç",
        openCommunity: "Steam'de aç", openStore: "Mağaza sayfası", openLib: "Kütüphanede aç",
        disp: { inline: "Gönderileri akış içinde oku", comments: "Gönderilerin altında yorumlar", shots: "Ekran görüntüsü resimleri", long: "Uzun gönderiler tam", rating: "Beğeni satırı", nick: "Önce takma ad" },
        notInStore: "Mağazada yok", soon: "Yakında", tba: "Tarih belli değil", quarter: (q, y) => y + " " + q + ". çeyrek", noBuy: "Tek başına satılmıyor", delisted: "Mağazadan kaldırıldı",
       
        unhide: "Göster", unhideAll: "Hepsini göster", noHidden: "Gizlenen bir şey yok. Bir kartın ⋯ menüsünden oyun, arkadaş ya da küratör gizleyebilirsin.",
        openStoreFol: "Mağaza sayfası: takibi oradan yönetebilirsin", openCuratorFol: "Steam'de aç: takibi oradan yönetebilirsin",
        backFeed: "Akışa dön", folSearch: "Oyun ara…", folEmpty: "Eşleşen oyun yok", folNone: "Henüz takip ettiğin oyun yok.",
        folFilter: { all: "Tümü", active: "Aktif", own: "Kütüphanede", wish: "İstek listesi", quiet: "Sessiz" },
        folScopeNone: "Seçili günde haber yok",
        folSort: { recent: "En yeni gönderi", quiet: "En sessiz", az: "A–Z" }, sortBy: "Sırala", folN: (n) => n + " oyun takip ediyorsun", cgN: (n) => n + " küratör ve grup",
        folQuiet: "Yakın zamanda haber yok", folLast: (t) => "Son haber " + t,
        folWeekMore: (n) => "Bu hafta takip ettiklerinden " + n + " haber daha var", showWeekBtn: "Bu haftayı göster",
        storeShort: "Mağaza", installed: "Yüklü", libShort: "Kütüphane", hideNews: "Haberleri gizle",
        hrsShort: (h) => h + " sa",
        steamTopics: "Konular",
        frNone: "Bu gün etkinlik yok", favs: "Favoriler", favNone: "Henüz favorin yok. Arkadaş listesinde birine sağ tıklayıp favorilere ekle; bu haftaki etkinliği hep burada, bir tık ötede durur.", openFriends: "Arkadaşlar ve Sohbet'i aç", viewProfile: "Profili aç", frQuiet: (n) => n + " bu hafta bir şey paylaşmadı", frNotFriend: "Arkadaşın değil; Steam yalnız arkadaşlarının etkinliğini gösterir", showPic: "Göster",
        hoverRevN: (n) => n + " inceleme", hoverNoRev: "Henüz yeterli inceleme yok", hoverOpenLib: "Kütüphanede aç", hoverOpenStore: "Mağazada aç",
        openInSteam: "Steam'de aç (yorumlar ve beğeniler)", collapsePost: "Daralt", loadingPost: "İçerik yükleniyor…",
        spoilerTip: "Spoiler'ı göster", bundle: "Paket", watchYT: "YouTube'da izle",
        cgScope: { group: "Gruplar", curator: "Küratörler" },
        cgSearch: "Küratör veya grup ara…", cgEmpty: "Eşleşen kaynak yok", cgNone: "Bu gün gönderi yok", cgTypeH: "Kaynak türü",
        cgFilter: { all: "Tümü", active: "Aktif", curator: "Küratörler", group: "Gruplar", dormant: "Sessiz", hidden: "Gizlenenler" },
        cgQuiet: "Son 7 günde paylaşım yok", cgDormant: "sessiz", cgNoPosts: "Paylaşım yok", cgPerMo: (n) => "ayda yaklaşık " + n, cgLtMo: "ayda birden az", cgHid: "akışta gizli", showAgain: "Yeniden göster",
        cgChecking: (a, b) => "Aktivite kontrol ediliyor " + a + "/" + b + "…",
        cgSparkTip: (n, rate, last) => "Son 6 ay: " + n + " paylaşım" + (rate ? " (" + rate + ")" : "") + (last ? " · Son: " + last : ""),
        cgRecentPosts: "Son paylaşımlar",
        cgLoadingHist: "Paylaşımlar alınıyor…", cgNoHist: "Bu kaynağın yakın zamanda paylaşımı bulunamadı.",
        ovEmpty: "Son 24 saatte öne çıkan yeni bir gelişme yok.",
        ovTryWeek: "Bu haftayı göster",
        uLvl: (n) => "Sv. " + n, uGames: "oyun", uPerfect: "tam oyun", uPlayed: "oynama",
        uHrsVal: (n) => n + " sa", uLately: (n) => "son günlerde " + n + " sa", uLatelyH: "Son günlerde",
        uAchs: "Başarımlar", uSharedN: (n) => n + " ortak oyun",
        fhTwo: "Son 2 hafta", fhWeek: "Bu hafta", fhGames: () => "oyun", fhAch: () => "başarım", fhDone: () => "tamamlanan oyun", fhBuys: () => "satın alma", fhFirst: () => "ilk kez oynanan oyun", fhMsg: "Mesaj", fhRare: "En nadirleri", fhTotal: "Toplam", fhToRare: "En nadirleri göster", fhNoName: "Başarım",
        fhRareN: (n) => n + " nadir", pctN: (p) => "%" + p, achHave: "oyuncularda var", achBand: ["Nadir", "Seyrek", "Yaygın", "Çok yaygın"], achHidden: "Gizli başarım",
        fhByDay: "Günlere göre başarımlar", fhBusy: "Başarımlar yükleniyor…", fhNoTime: "oynama süresi gizli", fhTimeOff: "Oynama süresi gizli", fhNoGames: "Hiç oyun oynamadı", fhNone: "Başarım, satın alma ya da ilk kez oynanan oyun yok", fhMore: (n) => n + " oyun daha göster",
        uTopH: "En çok oynadıkları", uPrivate: "Oyun ayrıntıları gizli", uPlaying: "Şu an oynuyor", nowH: "Şu an oynayanlar",
        uFavFriend: "Favori", uFriendLbl: "Arkadaşın",
        uVac: (n) => (n < 0 ? "Birden çok VAC yasağı" : n + " VAC yasağı"), uVacOld: "Eski VAC yasağı",
        uGameBan: (n) => (n < 0 ? "Birden çok oyun yasağı" : n + " oyun yasağı"), uCommBan: "Topluluk yasağı", uNoBans: "Yasak bilgisi alınamadı", uTradeBan: "Takas yasağı", uTradeProb: "Takas kısıtlaması",
        uBanDays: (n, many) => (many ? "sonuncusu " : "") + (n > 0 ? n.toLocaleString("tr-TR") + " gün önce" : "bugün"),
        uOpenProfile: "Profili aç", uFilterHint: "Akışta filtrele",
        uSince: (y, m) => y >= 1 ? "Steam'de " + y + " yıl" : "Steam'de " + Math.max(1, m) + " ay", uSinceTip: (d) => "Hesap açılışı: " + d,
    } : {
        title: "Feed", unread: (n) => n + " unread", allRead: "All read",
        search: "Search news, games, friends…", markAll: "Mark all as read", markAllTip: (n) => "Mark all " + n + " unread news items across all days as read", close: "Close",
        tabs: { all: "Overview", games: "Games", friends: "Friends", groups: "Groups & Curators", steam: "Steam News" },
        gs: { all: "All games", library: "My library", following: "Following" },
        nCards: (n, d) => n + (n === 1 ? " post" : " posts") + (d === "today" ? " today" : d === "week" ? " this week" : d === "month" ? " in the last 30 days" : ""), isNew: "New", all: (n) => "All " + n,
        ovSpanL: { "24h": "Last 24 hours", week: "This week" }, yourGames: "Your games", show: "Show", everything: "Everything", hiddenKind: "Hidden",
        kindsNote: "Kinds you never want can be hidden in", kindsLink: "Feed settings", allFriends: (n) => "All " + n + " friends", allGames: (n) => "All " + n + " games",
        cgActive: "Most active", cgAllLink: "All curators and groups", folManageLink: "Manage games you follow", newsHub: "Steam News Hub",
        partH: { ach: "Achievements", shot: "Screenshots", buy: "Bought", wish: "Wishlisted", first: "Played for the first time", social: "Friends, groups & follows", workshop: "Workshop" },
        revOf: (g) => "reviewed " + g, postedQ: (t) => "posted “" + t + "”",
        cgLine: (v, rel) => (rel ? "released " : v === 1 ? "does not recommend " : v === 2 ? "wrote about " : "recommends "), andMoreG: (n) => " and " + n + " more",
        gear: { title: "Feed settings", back: "Back", shows: "What shows", kinds: "Kinds of posts", nHidden: (n) => n + " hidden", none: "None", fav: "Only favorite friends", installed: "Only installed games", hidden: "Hidden people and games",
            looks: "How it looks", more: "Reading posts", badge: "Badge on the side menu", bLib: "Library game news", bFol: "Followed game news", bSocial: "Friends, groups and curators", bSteam: "Steam news", activity: "Friend activity page", status: "Post a status" },
        sk: { news: "Steam announcements", client: "Client updates", os: "SteamOS & hardware", vr: "SteamVR", dev: "Steamworks" },
        today: "Today", yesterday: "Yesterday", week: "This week", month: "Last 30 days",
        filtersAll: "All", allOn: "Turn all on", fAll: "All", fNone: "None",
        fGroups: { news: "Game news", steam: "Steam news", friends: "Friends", groups: "Curators & groups", scope: "Scope" },
        news: { major: "Major updates", patch: "Patch notes", event: "Events", sale: "Sales & free weekends", news: "Announcements" },
        fk: { ach: "Achievements", shot: "Screenshots", review: "Reviews", buy: "Purchases", wish: "Wishlist",
            first: "First played", social: "Friends, groups & follows", status: "Status posts", workshop: "Workshop" },
        gk: { group: "Group announcements", curator: "Curator recommendations" },
        scope: { installed: "Only installed games", fav: "Only favorite friends", unread: "Only unread news" },
        offLine: (n) => n + (n === 1 ? " kind hidden" : " kinds hidden"),
        inLib: "In library", follow: "Following",
        showLess: "Show less", gamesH: "Games in the feed",
        folH: "Games you follow", cgH: "Curators and groups", lastNews: "Latest news", curPage: "Curator page",
        none: "Nothing matches these filters", noneDay: "No posts for this day", noneSteamWeek: "No Steam news in the last 7 days", showWeek: (n) => "Show this week (" + n + ")", showMonth: (n) => "Show last 30 days (" + n + ")", clear: "Clear filters", loading: "Getting the feed…", more: (n) => n + " more",
        group: "Group", curator: "Curator", creator: "Creator",
        sum: {
            ach: (n, g, one) => n + (n === 1 ? " achievement" : " achievements") + (one ? " in " + one : " in " + g + (g === 1 ? " game" : " games")),
            shot: (n) => n + (n === 1 ? " screenshot" : " screenshots"), buy: (n) => n + (n === 1 ? " new game" : " new games"),
            wish: (n) => n + " wishlisted", first: (n) => "played " + n + (n === 1 ? " game" : " games") + " for the first time",
            social: (n) => n + (n === 1 ? " new friend or follow" : " new friends & follows"),
            socF: (n) => n + (n === 1 ? " new friend" : " new friends"), socG: (n) => "joined " + n + (n === 1 ? " group" : " groups"), socA: (n) => "followed " + n + (n === 1 ? " game" : " games"),
            socA1: (g) => "followed " + g, socFH: "New friends", socGH: "Groups joined", socAH: "Games followed", workshop: (n) => n + " Workshop " + (n === 1 ? "item" : "items"),
        },
        wsFt: { 0: "Workshop item", 2: "Collection", 3: "Artwork", 4: "Video", 5: "Screenshot", 9: "Guide", 10: "Guide", 11: "Merch", 12: "Controller layout", 14: "Video", 16: "Clip" },
        wsFtDef: "Workshop item",
        wsAct: { 15: "published a Workshop item", 17: "published a collection", 18: "posted a game", 19: "posted a Workshop announcement", 20: "published a guide", 21: "shared a tagged screenshot", 22: "published artwork", 23: "added to favorites" },
        wsOne: {
            15: (g) => "published a Workshop item for " + g, 17: (g) => "published a collection for " + g,
            19: (g) => "posted a Workshop announcement for " + g, 20: (g) => "published a guide for " + g,
            21: (g) => "shared a screenshot of " + g, 22: (g) => "published artwork for " + g,
            23: (g) => "favorited an item for " + g,
        },
        wsMany: {
            15: (n) => "published " + n + " Workshop items", 17: (n) => "published " + n + " collections",
            19: (n) => "posted " + n + " Workshop announcements", 20: (n) => "published " + n + " guides",
            21: (n) => "shared " + n + " tagged screenshots", 22: (n) => "published " + n + " artworks",
            23: (n) => "favorited " + n + " items",
        },
        wsBy: (n) => "By: " + n,
        reviewed: "wrote a review", rec: "Recommended", notRec: "Not recommended", hrs: (h) => h + " hrs on record",
        posted: "posted a status", announced: "posted an announcement", annOnCommunity: "Open on Steam Community",
        curRec: { 0: "Recommended", 1: "Not recommended", 2: "Informational" },
        onSteam: "On Steam",
        refresh: "Refresh", updated: "Updated",
        moreGames: (n) => n + " more games",
        moreN: (n) => "+" + n + " more", free: "Free", onWish: "On your wishlist",
        one: { wish: (g) => "wishlisted " + g, first: (g) => "played " + g + " for the first time", buy: (g) => "bought " + g },
        firstN: (g) => "played " + g + " for the first time", andMore: (n) => " and " + n + " more",
        allNews: "All news", pack: "Package", packN: (n) => n + (n === 1 ? " item" : " items"), buys: (n) => n + (n === 1 ? " purchase" : " purchases"),
       
        someone: "Someone", packIn: "Show the package", details: "details", prev: "Previous", next: "Next", spoil: "Spoiler, click to show", like: "Like", liked: "You liked this", likeFail: "Steam did not accept the like. You can open the picture on Steam and like it there.", readMore: "Read more", rateOn: "Rate up or comment on Steam Community", moreCm: (n) => n + " more " + (n === 1 ? "comment" : "comments"), fewerCm: "Fewer comments", cmLoading: "Loading comments…", allCmOn: (n) => "All " + n + " comments on Steam Community",
        readReview: "Read review", recommendsN: (n) => "recommended " + (n === 1 ? "a game" : n + " games"),
        options: "Options", undo: "Undo", hidden: (x) => x + " hidden from the feed.",
        muteAch: (n) => "Hide " + n + "'s achievements", achOf: (n) => n + " · achievements", muteFriend: (n) => "Hide " + n,
        muteClan: (n) => "Hide " + n, muteGame: (n) => "Hide news from " + n, openProfile: "Open profile on Steam Community",
        openCommunity: "Open on Steam", openStore: "Store page", openLib: "View in library",
        disp: { inline: "Read posts inside Feed", comments: "Comments under posts", shots: "Screenshot pictures", long: "Long posts in full", rating: "Rating row", nick: "Nickname first" },
        notInStore: "Not in the store", soon: "Coming soon", tba: "Date TBA", quarter: (q, y) => "Q" + q + " " + y, noBuy: "Not sold on its own", delisted: "Removed from the store",
       
        unhide: "Unhide", unhideAll: "Unhide all", noHidden: "Nothing hidden. Use ⋯ on a card to hide a game, a friend or a curator.",
        openStoreFol: "Store page: manage following there", openCuratorFol: "Open on Steam: manage following there",
        backFeed: "Back to feed", folSearch: "Find a game…", folEmpty: "No matching games", folNone: "You don't follow any games yet.",
        folFilter: { all: "All", active: "Active", own: "In library", wish: "Wishlist", quiet: "Quiet" },
        folScopeNone: "No news on this day",
        folSort: { recent: "Newest post", quiet: "Quietest", az: "A–Z" }, sortBy: "Sort by", folN: (n) => "You follow " + n + (n === "1" ? " game" : " games"), cgN: (n) => n + (n === "1" ? " curator or group" : " curators and groups"),
        folQuiet: "No recent news", folLast: (t) => "Last post " + t,
        folWeekMore: (n) => n + (n === "1" || n === 1 ? " more post" : " more posts") + " this week", showWeekBtn: "Show this week",
        storeShort: "Store", installed: "Installed", libShort: "Library", hideNews: "Hide news",
        hrsShort: (h) => h + " hrs",
        steamTopics: "Topics",
        frNone: "No activity on this day", favs: "Favorites", favNone: "No favorites yet. Right-click someone in the friends list and add them to your favorites; their week is then always one click away here.", openFriends: "Open Friends & Chat", viewProfile: "Open profile", frQuiet: (n) => "Nothing from " + n + " this week", frNotFriend: "Not your friend; Steam only shows the activity of friends", showPic: "Show",
        hoverRevN: (n) => n + " reviews", hoverNoRev: "Not enough user reviews", hoverOpenLib: "Open in library", hoverOpenStore: "Open store page",
        openInSteam: "Open on Steam (comments & likes)", collapsePost: "Collapse", loadingPost: "Loading article…",
        spoilerTip: "Show spoiler", bundle: "Bundle", watchYT: "Watch on YouTube",
        cgScope: { group: "Groups", curator: "Curators" },
        cgSearch: "Find a curator or group…", cgEmpty: "No matching sources", cgNone: "No posts on this day", cgTypeH: "Sources",
        cgFilter: { all: "All", active: "Active", curator: "Curators", group: "Groups", dormant: "Quiet", hidden: "Hidden" },
        cgQuiet: "No posts this week", cgDormant: "quiet", cgNoPosts: "No posts", cgPerMo: (n) => "about " + n + " a month", cgLtMo: "less than one a month", cgHid: "hidden from the feed", showAgain: "Show again",
        cgChecking: (a, b) => "Checking activity " + a + "/" + b + "…",
        cgSparkTip: (n, rate, last) => "Last 6 months: " + n + (n === 1 ? " post" : " posts") + (rate ? " (" + rate + ")" : "") + (last ? " · Last: " + last : ""),
        cgRecentPosts: "Recent posts",
        cgLoadingHist: "Loading recent posts…", cgNoHist: "No recent posts found for this source.",
        ovEmpty: "Nothing new in the last 24 hours.",
        ovTryWeek: "Show this week",
        uLvl: (n) => "Lv. " + n, uGames: "games", uPerfect: "perfect", uPlayed: "played",
        uHrsVal: (n) => n + "h", uLately: (n) => n + "h lately", uLatelyH: "Lately",
        uAchs: "Achievements", uSharedN: (n) => n + (n === "1" ? " game in common" : " games in common"),
        fhTwo: "Last 2 weeks", fhWeek: "This week", fhGames: (n) => (n === 1 ? "game" : "games"), fhAch: (n) => (n === 1 ? "achievement" : "achievements"), fhDone: (n) => (n === 1 ? "game completed" : "games completed"),
        fhBuys: (n) => (n === 1 ? "purchase" : "purchases"), fhFirst: () => "first played", fhMsg: "Message", fhRare: "Rarest", fhTotal: "In total", fhToRare: "Show rarest", fhNoName: "Achievement",
        fhRareN: (n) => n + " rare", pctN: (p) => p + "%", achHave: "of players have it", achBand: ["Rare", "Uncommon", "Common", "Very common"], achHidden: "Hidden achievement",
        fhByDay: "Achievements by day", fhBusy: "Loading achievements…", fhNoTime: "playtime is hidden", fhTimeOff: "Playtime is hidden", fhNoGames: "No games played", fhNone: "No achievements, purchases or new games", fhMore: (n) => "Show " + n + " more",
        uTopH: "Most played", uPrivate: "Game details private", uPlaying: "Playing now", nowH: "Playing now",
        uFavFriend: "Favorite", uFriendLbl: "Friend",
        uVac: (n) => (n < 0 ? "Multiple VAC bans" : n + (n === 1 ? " VAC ban" : " VAC bans")), uVacOld: "Old VAC ban",
        uGameBan: (n) => (n < 0 ? "Multiple game bans" : n + (n === 1 ? " game ban" : " game bans")), uCommBan: "Community ban", uNoBans: "Bans not checked", uTradeBan: "Trade ban", uTradeProb: "Trade probation",
        uBanDays: (n, many) => (many ? "last one " : "") + (n > 0 ? n.toLocaleString("en-US") + (n === 1 ? " day ago" : " days ago") : "today"),
        uOpenProfile: "Open profile", uFilterHint: "Click to filter",
        uSince: (y, m) => y >= 1 ? y + (y === 1 ? " year" : " years") + " on Steam" : Math.max(1, m) + (m > 1 ? " months" : " month") + " on Steam", uSinceTip: (d) => "Account created " + d,
    };

    if (HOST) T.title = HOST.title;
    const FEED_TABS = HOST ? HOST.tabs : ["all", "games", "friends", "groups", "steam"];
    const GSCOPE = ["all", "library", "following"];
    const STEAM_APPS = [593110, 1675200, 4165890, 250820, 766, 221410, 1675180];
    const STEAM_SET = new Set(STEAM_APPS);
    const STEAM_CLANS = [
        { acc: 4397053, clan: "103582791433918461", skind: "client", name: "Steam Client Beta", key: "c:4397053" },
        { acc: 4145017, clan: "103582791433666425", skind: "dev", name: "Steamworks Development", key: "c:4145017" },
    ];
    const STEAM_CLAN_MAP = {};
    STEAM_CLANS.forEach((c) => { STEAM_CLAN_MAP[c.key] = c; });
    const STEAM_PER = 8;
    function steamKind(n) {
        if (n.skind) return n.skind;
        if (n.appid === 250820) return "vr";
        if (/steam\s*(?:beta\s*)?client/i.test(n.name || "")) return "client";
        if (n.appid === 1675200 || n.appid === 4165890) return "os";
        return "news";
    }
    const STEAM_K = ["news", "client", "os", "vr", "dev"];
    const NEWS_K = ["major", "patch", "event", "sale", "news"];
    const FRIEND_K = ["buy", "wish", "review", "status", "first", "ach", "shot", "workshop", "social"];
    const GROUP_K = ["group", "curator"];
    const SUMMARY_K = ["ach", "shot", "buy", "wish", "first", "social", "workshop"];
    const ROW_K = ["ach", "buy", "wish", "first", "social", "shot", "workshop"];
    const PAGE_N = 60;
    function kindOf(t) {
        t = Number(t);
        if ([10, 14, 15, 29, 33].indexOf(t) >= 0) return "major";
        if ([12, 13, 30].indexOf(t) >= 0) return "patch";
        if ([20, 21, 31].indexOf(t) >= 0) return "sale";
        if ([16, 28, 34].indexOf(t) >= 0) return "news";
        return "event";
    }

    const KEY = "sd-nw-v1", FKEY = "sd-nw-follow-v1", RKEY = "sd-nw-read-v1", APPS_KEY = "sd-fnews-apps-v1";
    const SET_KEY = "sd-feed-v1";
    const TTL = 3 * 3600 * 1000, FTTL = 6 * 3600 * 1000, APPS_TTL = 7 * 24 * 3600 * 1000;
    const PER_APP = 5, MAX_AGE = 120 * 86400, MAX_ITEMS = 160, CONC = 4;
    const ASSET = "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/";
    const ICONS = "https://shared.fastly.steamstatic.com/community_assets/images/apps/";
    const OLD_ICONS = /^https:\/\/cdn\.(?:cloudflare|fastly|akamai)\.steamstatic\.com\/steamcommunity\/public\/images\/apps\//;

    const CS = () => (HOST ? HOST.store : window.sdCache) || { ready: Promise.resolve(), getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, removeItem: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };
    function lsGet(k) { try { return JSON.parse(CS().getItem(k) || "null"); } catch (e) { return null; } }
    function lsSet(k, v) { try { CS().setItem(k, JSON.stringify(v)); } catch (e) {} }
    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    function btn(cls, text, title, fn) {
        const b = el("button", cls, text);
        b.type = "button";
        if (title) { b.title = title; b.setAttribute("aria-label", title); }
        if (fn) b.addEventListener("click", fn);
        return b;
    }
    const SVG = {
        chevd: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
        grid: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
        arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>',
        search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
        check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12.5l4.5 4.5L15 8.5"/><path d="M10 15.5l1.5 1.5L22 6.5"/></svg>',
        ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
        sliders: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10"/><path d="M18 7h2"/><circle cx="16" cy="7" r="2"/><path d="M4 17h4"/><path d="M12 17h8"/><circle cx="10" cy="17" r="2"/></svg>',
        paper: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h13a3 3 0 0 1 3 3v11H7a3 3 0 0 1-3-3z"/><path d="M8 9h8"/><path d="M8 13h5"/></svg>',
        up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11v9H4v-9z"/><path d="M7 11l4-8a2 2 0 0 1 3 2v4h5a2 2 0 0 1 2 2.3l-1.2 6.5a2 2 0 0 1-2 1.7H7"/></svg>',
        down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 13V4H4v9z"/><path d="M7 13l4 8a2 2 0 0 0 3-2v-4h5a2 2 0 0 0 2-2.3l-1.2-6.5a2 2 0 0 0-2-1.7H7"/></svg>',
        k_buy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.3 8.6h11.4l1.1 9.7a2.1 2.1 0 0 1-2.1 2.3H7.3a2.1 2.1 0 0 1-2.1-2.3z"/><path d="M8.7 11.4V7a3.3 3.3 0 0 1 6.6 0v4.4"/></svg>',
        k_wish: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
        k_first: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 8.5l5 3.5-5 3.5z"/></svg>',
        k_ach: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.7 4.2h8.6v4.7a4.3 4.3 0 0 1-8.6 0z"/><path d="M7.7 6H5.1a2.8 2.8 0 0 0 3.2 4.3M16.3 6h2.6a2.8 2.8 0 0 1-3.2 4.3M12 13.2v3.3M8.6 19.8a3.4 3.4 0 0 1 6.8 0z"/></svg>',
        k_shot: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l1.5-3h5L16 7"/><circle cx="12" cy="13.5" r="3.5"/></svg>',
        k_workshop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5a4 4 0 0 0 4.8 4.8l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 0-1.8-1.8z"/></svg>',
        k_social: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9.2" cy="8.2" r="3.4"/><path d="M2.9 19.8v-.9a4.7 4.7 0 0 1 4.7-4.7h3.2a4.7 4.7 0 0 1 4.7 4.7v.9"/><path d="M18 8v6"/><path d="M15 11h6"/></svg>',
        k_review: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>',
        k_status: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>',
        chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>',
        ext: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>',
        eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12c1.6-3.6 5-6.5 9-6.5s7.4 2.9 9 6.5c-1.6 3.6-5 6.5-9 6.5S4.6 15.6 3 12z"/><circle cx="12" cy="12" r="2.8"/></svg>',
        plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
        eyeoff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16"/><path d="M9.5 5.4A9.4 9.4 0 0 1 12 5c5 0 8 4.500 9 7-.4 1.100-1.200 2.300-2.400 3.500M6.300 7.500C4.500 8.800 3.400 10.700 3 12c1 2.500 4 7 9 7 1.500 0 2.800-.4 4-1"/></svg>',
        back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/></svg>',
        x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>',
    };
    function icon(name, cls) { const s = el("span", "sd-fd-ic" + (cls ? " " + cls : "")); s.innerHTML = SVG[name]; return s; }
    let tmh = null;
    const tmHide = () => (tmh === null ? (tmh = (HOST ? HOST.css("--sd-tm") : getComputedStyle(root).getPropertyValue("--sd-tm")).trim() === "hide") : tmh);
    const clean = (s) => (tmHide() ? String(s).replace(/[™®©]/g, "").replace(/[ \t]{2,}/g, " ").trim() : String(s));
    const ini = (s) => String(s || "?").trim().slice(0, 2).toUpperCase();
    function steamURL(u) { if (HOST) { location.href = u; return; } try { (O.SteamClient || window.SteamClient).URL.ExecuteSteamURL(u); } catch (e) {} }
    function web(u) { const s = String(u || "").trim(); if (/^https?:\/\//i.test(s)) steamURL(HOST ? s : "steam://openurl/" + s); }
    function postStatus() { if (HOST) HOST.postStatus(); else web("https://steamcommunity.com/my/home/?status=1"); }
    function FD() { return window.__sdFeedData || null; }

    const DEF = {
        tab: "all", gs: "all", off: ["s:vr", "s:dev"], scope: { installed: false, fav: false, unread: false },
        badge: { on: true, src: { library: false, following: true, steam: false, groups: false, curators: false, friends: false } },
        seen: { groups: 0, curators: 0, friends: 0 },
        disp: { inline: true, comments: false, shots: false, long: false, rating: true, nick: false },
        muted: {}, side: "all",
    };
    const isPlainObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
    function acctKey() { return currentUid() || "_anon"; }
    function readScoped(key) {
        const raw = lsGet(key);
        if (!isPlainObj(raw)) return { data: null, migrated: false };
        const ak = acctKey();
        if (raw.v === 2 && isPlainObj(raw.byUid)) {
            const hit = raw.byUid[ak];
            return { data: isPlainObj(hit) ? hit : null, migrated: false };
        }
        return { data: raw, migrated: true };
    }
    function writeScoped(key, value) {
        const raw = lsGet(key);
        const byUid = (isPlainObj(raw) && raw.v === 2 && isPlainObj(raw.byUid)) ? Object.assign({}, raw.byUid) : {};
        byUid[acctKey()] = value;
        lsSet(key, { v: 2, byUid: byUid });
    }

    const cfg = (function () {
        const got = readScoped(SET_KEY);
        const s = got.data || {};
        const c = JSON.parse(JSON.stringify(DEF));
        if (FEED_TABS.indexOf(s.tab) >= 0) c.tab = s.tab;
        if (GSCOPE.indexOf(s.gs) >= 0) c.gs = s.gs;
        if (s.tab === "library" || s.tab === "following") { c.tab = "games"; c.gs = s.tab; }
        if (s.side === "favs") c.side = "favs";
        if (Array.isArray(s.off)) c.off = s.off.filter((k) => typeof k === "string");
        if (s.scope && typeof s.scope === "object") Object.keys(c.scope).forEach((k) => { c.scope[k] = !!s.scope[k]; });
        if (s.badge && typeof s.badge === "object") {
            c.badge.on = s.badge.on !== false;
            if (s.badge.src && typeof s.badge.src === "object") Object.keys(c.badge.src).forEach((k) => { if (typeof s.badge.src[k] === "boolean") c.badge.src[k] = s.badge.src[k]; });
        }
        if (s.seen && typeof s.seen === "object") Object.keys(c.seen).forEach((k) => { c.seen[k] = Number(s.seen[k]) || 0; });
        if (s.disp && typeof s.disp === "object") Object.keys(c.disp).forEach((k) => { if (typeof s.disp[k] === "boolean") c.disp[k] = s.disp[k]; });
        if (s.muted && typeof s.muted === "object" && !Array.isArray(s.muted)) Object.keys(s.muted).forEach((k) => { c.muted[k] = String(s.muted[k]); });
        const now = Math.floor(Date.now() / 1000);
        Object.keys(c.seen).forEach((k) => { if (!c.seen[k]) c.seen[k] = now - 86400; });
        if (got.migrated && currentUid()) writeScoped(SET_KEY, c);
        return c;
    })();
    if (HOST) cfg.tab = HOST.tabs[0];
    const off = new Set(cfg.off);
    function save() { cfg.off = Array.from(off); writeScoped(SET_KEY, cfg); }
    /* The same settings on both pages: read by, and written from, the Friend Activity page */
    function prefs(v) {
        if (!v) return { uid: currentUid(), lang: lang, key: SET_KEY, ls: { [SET_KEY]: { v: 2, byUid: { [acctKey()]: Object.assign({}, cfg, { off: Array.from(off) }) } }, [FKEY]: { t: fAt, uid: currentUid(), ids: followed || [] } } };
        if (Array.isArray(v.off)) { off.clear(); v.off.filter((k) => typeof k === "string").forEach((k) => off.add(k)); }
        [[cfg.scope, v.scope], [cfg.disp, v.disp], [cfg.badge.src, v.badge && v.badge.src]].forEach(([to, from]) => { if (isPlainObj(from)) Object.keys(to).forEach((k) => { if (typeof from[k] === "boolean") to[k] = from[k]; }); });
        if (v.badge && typeof v.badge.on === "boolean") cfg.badge.on = v.badge.on;
        if (isPlainObj(v.seen)) Object.keys(cfg.seen).forEach((k) => { cfg.seen[k] = Math.max(cfg.seen[k], Number(v.seen[k]) || 0); });
        if (isPlainObj(v.muted)) { cfg.muted = {}; Object.keys(v.muted).forEach((k) => { cfg.muted[k] = String(v.muted[k]); }); }
        cfg.side = v.side === "favs" ? "favs" : "all";
        save();
        badgeDirty();
        renderSoon();
        tell();
    }

    let folBv = null, folReady = null, folIdleT = 0, folSeq = 0;
    const folPending = new Map();
    function killFolBridge() {
        clearTimeout(folIdleT); folIdleT = 0;
        const bv = folBv;
        folBv = null; folReady = null;
        folPending.forEach((p) => { clearTimeout(p.t); p.res(false); });
        folPending.clear();
        if (bv) {
            try { bv.SetVisible(false); } catch (e) {}
            try { (O.SteamClient || window.SteamClient).BrowserView.Destroy(bv); } catch (e) {}
        }
    }
    function bumpFolIdle() {
        clearTimeout(folIdleT);
        folIdleT = setTimeout(killFolBridge, 120000);
    }
    function getFolBridge() {
        bumpFolIdle();
        if (folBv && folReady) return folReady.then((ok) => (ok ? folBv : null));
        const SC = O.SteamClient || window.SteamClient;
        const BR = window.SteamClient && window.SteamClient.Browser;
        if (!SC || !SC.BrowserView || !BR || typeof BR.GetBrowserID !== "function") return Promise.resolve(null);
        let bv = null;
        try {
            bv = SC.BrowserView.Create({
                parentPopupBrowserID: BR.GetBrowserID(),
                strUserAgentIdentifier: "Valve Steam Client",
                strInitialURL: "https://store.steampowered.com/legal/#sd-follow-bridge",
                strName: "sd-follow-bridge",
            });
            bv.SetVisible(false);
            try { bv.SetBounds(0, 0, 1, 1); } catch (e) {}
        } catch (e) { return Promise.resolve(null); }
        folBv = bv;
        folReady = new Promise((resolve) => {
            let done = false;
            const fin = (ok) => { if (!done) { done = true; clearTimeout(wt); resolve(ok); } };
            const wt = setTimeout(() => fin(false), 12000);
            bv.on("message", (msg, raw) => {
                if (msg === "sd-follow-ready") { fin(true); return; }
                if (msg === "sd-curator-recs-res") {
                    let p = null;
                    try { p = JSON.parse(raw); } catch (e) { return; }
                    const wait = p && folPending.get(p.reqId);
                    if (wait) { folPending.delete(p.reqId); clearTimeout(wait.t); wait.res(p); }
                }
            });
            bv.on("load-error", (err, url, isMain) => { if (isMain !== false && err !== -3) fin(false); });
        });
        return folReady.then((ok) => { if (!ok) killFolBridge(); return ok ? bv : null; });
    }

    const cgRecCache = new Map();
    async function fetchCuratorRecs(clanid, withItems) {
        const id = Number(clanid);
        if (!id || HOST) return null;
        const cKey = (withItems ? "i:" : "t:") + id;
        if (cgRecCache.has(cKey)) return cgRecCache.get(cKey);
        if (!withItems && cgRecCache.has("i:" + id)) return cgRecCache.get("i:" + id);
        const p = (async () => {
            const bv = await getFolBridge();
            if (!bv) return null;
            const reqId = "cr" + (++folSeq);
            return new Promise((res) => {
                const t = setTimeout(() => { folPending.delete(reqId); res(null); }, 12000);
                folPending.set(reqId, { res, t });
                try { bv.PostMessage("sd-curator-recs", JSON.stringify({ reqId, clanid: id, count: withItems ? 30 : 40, withItems: !!withItems })); }
                catch (e) { clearTimeout(t); folPending.delete(reqId); res(null); }
            });
        })().then((r) => (r && r.ok ? r : null));
        cgRecCache.set(cKey, p);
        p.then((r) => { if (!r) cgRecCache.delete(cKey); });
        return p;
    }
    function currentUid() {
        if (HOST) return HOST.uid;
        try {
            const u = (O.App && O.App.m_CurrentUser) || (window.App && window.App.m_CurrentUser);
            if (u && u.strSteamID) return String(u.strSteamID);
        } catch (e) {}
        return String(window.__sdMyAccountId || "");
    }
    let followed = null, fAt = 0, eAt = 0, fEvents = {}, loading = null, failed = false;
    (function () {
        const uid = currentUid();
        const f = lsGet(FKEY);
        if (f && Array.isArray(f.ids) && (!f.uid || !uid || f.uid === uid)) { followed = f.ids; fAt = f.t || 0; }
        readEvents(uid);
    })();
    function readEvents(uid) {
        const e = lsGet(KEY);
        if (e && e.by && (!e.uid || !uid || e.uid === uid)) {
            fEvents = e.by; eAt = e.t || 0;
            if (e.lang !== LANG) { eAt = 1; Object.keys(fEvents).forEach((k) => { if (fEvents[k]) fEvents[k].t = 1; }); }
        }
    }
    CS().ready.then(() => { if (!eAt) readEvents(currentUid()); appsC = null; gmemo.clear(); });
    function overview(id) { if (HOST) return HOST.overview(id); try { return O.appStore.GetAppOverviewByAppID(Number(id)) || null; } catch (e) { return null; } }
    function owned(id) { const o = overview(id); return !!(o && Number(id) < 2147483648); }
    function installed(id) { const o = overview(id); return !!(o && o.installed); }
    function strip(s) {
        return String(s || "")
            .replace(/\[(img|previewyoutube|video|roomeffect|dynamiclink)[^\]]*\][\s\S]*?\[\/\1\]/gi, " ")
            .replace(/\[\/?[a-z0-9*_-]+(?:\s+[^\]]*|=[^\]]*)?\]/gi, " ")
            .replace(/<[^>]+>/g, " ")
            .replace(/https?:\/\/\S+/g, "")
            .replace(/\s+/g, " ")
            .trim();
    }
    function plain(e) {
        let name = "", sum = "", img = "", tl = "", t = 0;
        try { name = e.GetNameWithFallback(LANG) || ""; } catch (x) {}
        try { sum = e.GetSummaryWithFallback(LANG, 220) || ""; } catch (x) {}
        try { img = e.GetImageURL("capsule", LANG) || e.GetImageURL("capsule", 0) || ""; } catch (x) {}
        if (!img) { try { img = e.GetImageFromBeginningOfDescription(LANG, 4000) || ""; } catch (x) {} }
        try { tl = e.GetEventTypeAsString() || ""; } catch (x) {}
        try { t = Number(e.GetPostTimeAndDateUnixSeconds()) || 0; } catch (x) {}
        if (!t) t = Number(e.startTime) || 0;
        return { gid: String(e.GID), appid: Number(e.appid), type: Number(e.type), tl: tl, name: strip(name), sum: strip(sum), img: img, t: t };
    }
    function whatsNew() {
        try {
            const w = O.libraryEventStore.GetWhatsNewEvents();
            return (w.takeoverEvents || []).concat(w.eventsToShow || []).map(plain);
        } catch (e) { return []; }
    }
    async function fetchFollowed() {
        const f = O.fetch ? O.fetch.bind(O) : fetch;
        const r = await f("https://store.steampowered.com/dynamicstore/userdata/?t=" + Date.now(), { credentials: "include", signal: AbortSignal.timeout(15000) });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const j = await r.json();
        if (!j || !Array.isArray(j.rgFollowedApps)) throw new Error("no list");
        return j.rgFollowedApps.map(Number).filter(Boolean);
    }
    async function eventsOf(id) {
        const P = O.g_PartnerEventStore || O.partnerEventStore;
        const list = await Promise.race([
            P.LoadAdjacentPartnerEvents(undefined, undefined, Number(id), 0, STEAM_SET.has(Number(id)) ? STEAM_PER : PER_APP),
            new Promise((res, rej) => setTimeout(() => rej(new Error("timeout")), 20000)),
        ]);
        return (list || []).map(plain);
    }
    async function clanEventsOf(sc) {
        const f = O.fetch ? O.fetch.bind(O) : fetch;
        const r = await Promise.race([
            f("https://store.steampowered.com/events/ajaxgetadjacentpartnerevents/?clan_accountid=" + sc.acc + "&count_before=0&count_after=" + STEAM_PER + "&l=" + (TR ? "turkish" : "english"), { credentials: "include" }),
            new Promise((res, rej) => setTimeout(() => rej(new Error("timeout")), 15000)),
        ]);
        if (!r.ok) return [];
        const j = await r.json();
        const evs = (j && Array.isArray(j.events)) ? j.events : [];
        return evs.map((e) => {
            let jd = null;
            try { jd = e.jsondata ? JSON.parse(e.jsondata) : null; } catch (x) { jd = null; }
            const pickLoc = (arr) => (Array.isArray(arr) ? (arr[LANG] || arr[0] || "") : "");
            const imgFile = jd ? (pickLoc(jd.localized_capsule_image) || pickLoc(jd.localized_title_image)) : "";
            const img = imgFile ? "https://clan.fastly.steamstatic.com/images/" + sc.acc + "/" + imgFile : "";
            const body = (e.announcement_body && e.announcement_body.body) || "";
            const sum = strip((jd && pickLoc(jd.localized_summary)) || body).slice(0, 220);
            const t = Number((e.announcement_body && e.announcement_body.posttime) || e.rtime32_start_time) || 0;
            const tp = Number(e.event_type) || 28;
            const k = kindOf(tp);
            const tl = k === "patch" ? (TR ? "YAMA NOTLARI" : "PATCH NOTES") : k === "major" ? (TR ? "BÜYÜK GÜNCELLEME" : "MAJOR UPDATE") : (TR ? "DUYURU" : "NEWS");
            return {
                gid: String(e.gid), appid: 0, clan: sc.clan, acc: sc.acc, source: sc.name, skind: sc.skind,
                type: tp, tl: tl, name: strip(e.event_name || (e.announcement_body && e.announcement_body.headline) || ""), sum: sum, img: img, t: t,
            };
        }).filter((x) => x.gid && x.name);
    }
    async function loadAppInfo(ids) {
        const cache = lsGet(APPS_KEY) || {};
        const now = Date.now();
        const need = ids.filter((id) => !owned(id) && (!cache[id] || now - cache[id].t > APPS_TTL));
        for (let i = 0; i < need.length; i += 100) {
            const input = { ids: need.slice(i, i + 100).map((id) => ({ appid: Number(id) })),
                context: { language: TR ? "turkish" : "english", country_code: "US" }, data_request: { include_assets: true } };
            try {
                const r = await fetch("https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=" + encodeURIComponent(JSON.stringify(input)), { credentials: "omit", signal: AbortSignal.timeout(12000) });
                if (!r.ok) continue;
                const j = await r.json();
                ((j && j.response && j.response.store_items) || []).forEach((it) => {
                    const id = String(it.appid || it.id);
                    const a = it.assets || {};
                    const fmt = a.asset_url_format;
                    cache[id] = {
                        t: Date.now(), name: it.name || "",
                        header: fmt && a.header ? "https://shared.akamai.steamstatic.com/store_item_assets/" + fmt.replace("${FILENAME}", a.header) : "",
                        icon: a.community_icon ? ICONS + id + "/" + a.community_icon + ".jpg" : "",
                    };
                });
            } catch (e) {}
        }
        lsSet(APPS_KEY, cache);
    }
    let appsC = null;
    const gmemo = new Map();
    function game(id) {
        id = Number(id);
        if (gmemo.has(id)) return gmemo.get(id);
        const o = overview(id);
        if (!appsC) appsC = lsGet(APPS_KEY) || {};
        const c = appsC[String(id)] || {};
        const d = FD() ? FD().game(id) : null;
        const g = {
            name: clean((o && (o.display_name || o.strDisplayName)) || c.name || (d && d.name) || (id ? "App " + id : "")),
            icon: o && o.icon_hash ? ICONS + id + "/" + o.icon_hash + ".jpg" : (c.icon || "").replace(OLD_ICONS, ICONS),
            header: c.header || (d && d.header) || ASSET + id + "/header.jpg",
            own: owned(id) || !!(d && d.owned), inst: installed(id), wish: !!(d && d.wish), fol: !!(d && d.followed),
            price: d ? d.price : "", was: d ? d.was : "", cut: d ? d.cut : 0, free: d ? d.free : false,
            soon: d ? d.soon : false, date: d ? d.date : 0, dateText: d ? (d.dateText || "") : "", nobuy: d ? d.nobuy : false, delisted: d ? d.delisted : false, hidden: d ? d.hidden : false,
        };
        gmemo.set(id, g);
        return g;
    }
    function loadNews(force) {
        if (HOST) return Promise.resolve();
        if (loading) return loading;
        loading = (async () => {
            await CS().ready;
            try {
                if (force || !followed || Date.now() - fAt > FTTL) {
                    followed = await fetchFollowed();
                    fAt = Date.now();
                    lsSet(FKEY, { t: fAt, uid: currentUid(), ids: followed });
                }
                const todo = Array.from(new Set(followed.map(Number).concat(STEAM_APPS))).filter((id) => force || !fEvents[id] || Date.now() - (fEvents[id].t || 0) > TTL);
                const todoClans = STEAM_CLANS.filter((sc) => force || !fEvents[sc.key] || Date.now() - (fEvents[sc.key].t || 0) > TTL);
                let i = 0;
                const worker = async () => {
                    while (i < todo.length) {
                        const id = todo[i++];
                        try { fEvents[id] = { t: Date.now(), n: await eventsOf(id) }; }
                        catch (e) { if (!fEvents[id]) fEvents[id] = { t: Date.now() - TTL + 600000, n: [] }; }
                    }
                };
                await Promise.all(Array.from({ length: CONC }, worker).concat(todoClans.map(async (sc) => {
                    try { fEvents[sc.key] = { t: Date.now(), n: await clanEventsOf(sc) }; }
                    catch (e) { if (!fEvents[sc.key]) fEvents[sc.key] = { t: Date.now() - TTL + 600000, n: [] }; }
                })));
                Object.keys(fEvents).forEach((k) => { if (!STEAM_CLAN_MAP[k] && followed.indexOf(Number(k)) < 0 && !STEAM_SET.has(Number(k))) delete fEvents[k]; });
                eAt = Date.now();
                lsSet(KEY, { t: eAt, uid: currentUid(), lang: LANG, by: fEvents });
                await loadAppInfo(followed.map(String).concat(STEAM_APPS.map(String)));
                failed = false;
            } catch (e) {
                failed = !followed;
            } finally {
                loading = null;
                badgeDirty();
            }
        })();
        return loading;
    }
    const libEvents = new Map(), libAsking = new Set();
    function ensureLibEvents(id) {
        id = Number(id);
        if (!id || libEvents.has(id) || libAsking.has(id) || (fEvents[id] && fEvents[id].n && fEvents[id].n.length >= PER_APP)) return;
        libAsking.add(id);
        eventsOf(id).then((list) => { libEvents.set(id, list || []); libAsking.delete(id); renderSoon(); }, () => { libEvents.set(id, []); libAsking.delete(id); });
    }
    function lastNewsOf(id) {
        const fol = new Set((followed || []).map(Number));
        const by = new Map();
        const add = (n) => { if (n && n.gid && Number(n.appid) === id && !by.has(n.gid)) by.set(n.gid, n); };
        ((fEvents[id] && fEvents[id].n) || []).forEach(add);
        (libEvents.get(id) || []).forEach(add);
        whatsNew().forEach(add);
        return Array.from(by.values()).map((n) => Object.assign({}, n, {
            k: "news", own: owned(n.appid), fol: fol.has(n.appid), kind: kindOf(n.type),
        })).sort((a, b) => b.t - a.t).slice(0, PER_APP);
    }
    function newsItems() {
        const fol = new Set((followed || []).map(Number));
        const by = new Map();
        const cutoff = Date.now() / 1000 - MAX_AGE;
        const seenSteam = new Set();
        const add = (n) => {
            if (!n || !n.gid || n.t < cutoff || by.has(n.gid)) return;
            if (n.clan || STEAM_SET.has(Number(n.appid))) {
                const key = String(n.name || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + "|" + Math.floor(n.t / 86400);
                if (seenSteam.has(key)) return;
                seenSteam.add(key);
            }
            by.set(n.gid, n);
        };
        whatsNew().forEach(add);
        Object.keys(fEvents).forEach((k) => ((fEvents[k] && fEvents[k].n) || []).forEach(add));
        return Array.from(by.values()).map((n) => {
            const steam = !!n.clan || STEAM_SET.has(Number(n.appid));
            return Object.assign({}, n, {
                k: "news", own: !steam && owned(n.appid), fol: !steam && fol.has(n.appid), steam: steam, skind: steam ? steamKind(n) : "", kind: kindOf(n.type),
            });
        }).sort((a, b) => b.t - a.t).slice(0, MAX_ITEMS);
    }
    const readGot = readScoped(RKEY);
    let read = readGot.data;
    if (!read || typeof read.all !== "number") read = { all: Math.floor(Date.now() / 1000) - 7 * 86400, g: {} };
    if (!read.g || typeof read.g !== "object" || Array.isArray(read.g)) read.g = {};
    if (readGot.migrated && currentUid()) writeScoped(RKEY, read);
    const isRead = (n) => n.t <= read.all || Object.prototype.hasOwnProperty.call(read.g, n.gid);
    function markRead(n) {
        if (Object.prototype.hasOwnProperty.call(read.g, n.gid)) return;
        read.g[n.gid] = n.t;
        const cut = Math.max(read.all, Date.now() / 1000 - MAX_AGE);
        Object.keys(read.g).forEach((k) => { if (read.g[k] < cut) delete read.g[k]; });
        writeScoped(RKEY, read);
        badgeDirty();
    }
    function markAll() {
        const now = Math.floor(Date.now() / 1000);
        read = { all: now, g: {} };
        writeScoped(RKEY, read);
        Object.keys(cfg.seen).forEach((k) => { cfg.seen[k] = now; });
        save();
        badgeDirty();
        render();
    }

    function dayStart(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 1000; }
    function dayIdx(t) { return Math.max(0, Math.round((dayStart(new Date()) - dayStart(new Date(t * 1000))) / 86400)); }
    function dayName(i) {
        if (i === 0) return T.today;
        if (i === 1) return T.yesterday;
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.toLocaleDateString(NUM, { weekday: "long" });
    }
    function dayLabel(id, cls) {
        const s = el("span", cls || "");
        if (id === "week") { s.append(T.week); return s; }
        if (id === "month") { s.append(T.month); return s; }
        s.append(dayName(id));
        if (id >= 2) {
            const d = new Date();
            d.setDate(d.getDate() - id);
            s.append(el("span", "sd-fd-dday", "(" + d.toLocaleDateString(NUM, { day: "numeric", month: "short" }) + ")"));
        }
        return s;
    }
    let rtf = null;
    try { rtf = new Intl.RelativeTimeFormat(NUM, { numeric: "auto" }); } catch (e) { rtf = null; }
    function ago(t) {
        const s = Date.now() / 1000 - t, di = dayIdx(t);
        const d = new Date(t * 1000);
        const hm = d.toLocaleTimeString(NUM, { hour: "2-digit", minute: "2-digit" });
        if (di === 0) {
            if (s < 3600) return rtf ? rtf.format(-Math.max(1, Math.round(s / 60)), "minute") : hm;
            return rtf ? rtf.format(-Math.round(s / 3600), "hour") : hm;
        }
        if (di === 1) return T.yesterday + ", " + hm;
        if (di < 7) return d.toLocaleDateString(NUM, { weekday: "short" }) + ", " + hm;
        const opt = { day: "numeric", month: "short" };
        if (d.getFullYear() !== new Date().getFullYear()) opt.year = "numeric";
        return d.toLocaleDateString(NUM, opt);
    }
    function agoShort(t) {
        const s = Date.now() / 1000 - t, di = dayIdx(t);
        const d = new Date(t * 1000);
        if (di === 0) {
            if (s < 3600) { const m = Math.max(1, Math.round(s / 60)); return TR ? m + " dk" : m + "m"; }
            const h = Math.max(1, Math.round(s / 3600));
            return TR ? h + " sa" : h + "h";
        }
        if (di < 7) return d.toLocaleDateString(NUM, { weekday: "short" });
        const opt = { day: "numeric", month: "short" };
        if (d.getFullYear() !== new Date().getFullYear()) opt.year = "numeric";
        return d.toLocaleDateString(NUM, opt);
    }
    const cap = (n) => (n > 99 ? "99+" : String(n));

    function who(steamid) {
        const p = FD() ? FD().person(steamid) : { name: "", nick: "", avatar: "" };
        return { name: clean(p.name || "—"), nick: p.nick || "", avatar: p.avatar || "", fav: !!p.fav };
    }
    const hubAnn = new Set();
    function hubOfFollowed(p) {
        if (!followed || !followed.length) return false;
        if (p.ann && hubAnn.has(p.ann)) return true;
        let app = 0;
        try { app = Number(FD().clan(p.actor).app) || 0; } catch (e) { app = 0; }
        return app > 0 && followed.indexOf(app) >= 0;
    }
    const shortAnnAsked = new Set();
    const shotAsked = new Set();
    /* Steam's raw UserNews feed can still list private, unlisted or deleted screenshots; wait until GetDetails confirms access. */
    function fileAllowed(p, F) {
        if (!p || !p.file || (p.kind !== "shot" && p.kind !== "workshop")) return true;
        const x = F && F.shotSync ? F.shotSync(p.file) : null;
        if (!x) {
            if (F && F.shot && !shotAsked.has(p.file)) {
                shotAsked.add(p.file);
                F.shot(p.file).then((v) => { if (v && (p.kind === "shot" ? !v.denied : v.denied)) renderSoon(); }, () => {});
            }
            return p.kind !== "shot";
        }
        return !x.denied;
    }
    function socialCards(days) {
        const F = FD();
        if (!F) return [];
        const out = [], byFriend = new Map(), byCur = new Map();
        const me = currentUid(), anns = new Set();
        F.posts(0, days).forEach((p) => {
            if (me && p.actor === me) return;
            if (!fileAllowed(p, F)) return;
            /* Steam can send the same announcement twice */
            if (p.kind === "group" && p.ann) {
                if (anns.has(p.ann)) return;
                anns.add(p.ann);
                if (clanAcc(p.actor) <= 0 && !shortAnnAsked.has(p.ann)) {
                    shortAnnAsked.add(p.ann);
                    F.announcement(p).then((a) => { if (a && a.clan) renderSoon(); }, () => {});
                }
            }
            if (p.kind === "group" && hubOfFollowed(p)) return;
            const d = dayIdx(p.t);
            if (SUMMARY_K.indexOf(p.kind) >= 0) {
                const key = p.actor + ":" + d;
                let c = byFriend.get(key);
                if (!c) { c = { k: "friend", id: "f:" + key, actor: p.actor, d: d, t: p.t, posts: [] }; byFriend.set(key, c); out.push(c); }
                c.posts.push(p);
            } else if (p.kind === "curator") {
                const key = p.actor + ":" + d;
                let c = byCur.get(key);
                if (!c) { c = { k: "curator", id: "c:" + key, actor: p.actor, d: d, t: p.t, posts: [] }; byCur.set(key, c); out.push(c); }
                c.posts.push(p);
            } else if (p.kind === "review" || p.kind === "status" || p.kind === "group") {
                out.push({ k: p.kind, id: p.id, actor: p.actor, d: d, t: p.t, p: p, app: p.app });
            }
        });
        return out;
    }
    const askedClan = new Set();
    const askedPerson = new Set();
    const pendingPerson = new Set();
    function askPerson(id) {
        const F = FD();
        if (!F || !id || askedPerson.has(id) || !F.personLoad) return;
        const p = F.person(id);
        if (p && p.name) return;
        askedPerson.add(id);
        pendingPerson.add(id);
        F.personLoad(id).then((res) => {
            pendingPerson.delete(id);
            renderSoon();
        }, () => { pendingPerson.delete(id); });
    }
    function hubApp(id) {
        const F = FD();
        if (!F || !id) return 0;
        const c = F.clan(id);
        if (!c.name && !askedClan.has(id) && F.clanLoad) { askedClan.add(id); F.clanLoad(id).then(renderSoon, () => {}); }
        return Number(c.app) || 0;
    }
    function socialOf(p) {
        if (p.type === 1 || !p.target || clanAcc(p.target) <= 0) return { k: "friend", id: p.target };
        const app = hubApp(p.target);
        return app ? { k: "game", id: app, name: FD().clan(p.target).name || "" } : { k: "group", id: p.target };
    }
    function socialSplit(l) {
        const f = [], g = [], a = [], names = {};
        l.forEach((p) => { const x = socialOf(p); (x.k === "friend" ? f : x.k === "group" ? g : a).push(x.id); if (x.k === "friend" && x.id) askPerson(x.id); if (x.name) names[x.id] = x.name; });
        return { friends: uniq(f), groups: uniq(g), games: uniq(a), names: names };
    }
    function friendPosts(c, onlyKind) {
        const own = new Set(c.posts.filter((p) => p.kind === "wish" || p.kind === "buy").reduce((x, p) => x.concat(p.app ? [p.app] : [], p.apps || []), []));
        return c.posts.filter((p) => (onlyKind ? p.kind === onlyKind : !off.has("f:" + p.kind)) && !(p.kind === "ach" && muted("fa:" + c.actor)) &&
            !(p.kind === "social" && own.size && (() => { const x = socialOf(p); return x.k === "game" && own.has(x.id); })()));
    }
    function cardTime(c, onlyKind) {
        if (c.k === "friend") {
            const ps = friendPosts(c, onlyKind);
            return ps.reduce((m, p) => Math.max(m, p.t || 0), 0) || c.t || 0;
        }
        return c.t || 0;
    }
    function appsOf(c, onlyKind) {
        if (c.k === "news") return c.appid ? [c.appid] : [];
        if (c.k === "friend") return friendPosts(c, onlyKind).reduce((a, p) => a.concat(p.app ? [p.app] : [], p.apps || []), []).filter((id) => id && !game(id).hidden);
        if (c.k === "curator") return c.posts.map((p) => p.app).filter(Boolean);
        return c.app ? [c.app] : [];
    }
    function inTab(c, tab) {
        if (tab === "all") return true;
        if (tab === "games") return c.k === "news" && (cfg.gs === "library" ? c.own : cfg.gs === "following" ? c.fol : c.own || c.fol);
        if (tab === "steam") return c.k === "news" && c.steam;
        if (tab === "friends") return c.k === "friend" || c.k === "review" || c.k === "status";
        if (tab === "groups") return c.k === "group" || c.k === "curator";
        return false;
    }
    function shown(c) {
        if (c.k === "news" ? (c.appid && muted("g:" + c.appid)) : muted((c.k === "group" || c.k === "curator" ? "c:" : "f:") + c.actor)) return false;
        if (c.k === "news") {
            if (c.steam ? off.has("s:" + c.skind) : off.has("n:" + c.kind)) return false;
            if (cfg.scope.installed && !installed(c.appid)) return false;
            if (cfg.scope.unread && isRead(c)) return false;
            return true;
        }
        if (c.k === "friend") { if (!friendPosts(c).length) return false; }
        else if (c.k === "review" || c.k === "status") { if (off.has("f:" + c.k)) return false; }
        else if (c.k === "group" || c.k === "curator") { if (off.has("g:" + c.k)) return false; }
        if (cfg.scope.fav && (c.k === "friend" || c.k === "review" || c.k === "status") && !who(c.actor).fav) return false;
        return true;
    }
    function text(c, onlyKind) {
        if (c.k === "news") return (c.appid ? game(c.appid).name : c.source || "Steam") + " " + c.name + " " + c.sum + " " + c.tl;
        const w = c.k === "group" || c.k === "curator" ? (FD() ? FD().clan(c.actor).name : "") : who(c.actor).name + " " + who(c.actor).nick;
        return w + " " + appsOf(c, onlyKind).map((a) => game(a).name).join(" ");
    }

    let page = null, scroll = null, unlisten = null, away = false, awayFrom = "";
    const st = { tab: cfg.tab, day: 0, ovSpan: "24h", game: null, actor: null, q: "", limit: PAGE_N, autoDay: false, folManage: false, folQ: "", folFilter: "all", folSort: "recent", sideAll: false, sideQ: "", steamKind: "", friend: "", friendKind: "", cgKind: "", cgQ: "", cgSort: "recent", cgManage: false, cgFilter: "all" };
    function history() { try { return O.SteamUIStore.WindowStore.MainWindowInstance.m_history; } catch (e) { return null; } }
    const isFeedEntry = (loc) => !!(loc && loc.state && typeof loc.state === "object" && loc.state.sd_feed);
    function tell() { try { document.dispatchEvent(new Event("sd-feed")); } catch (e) {} }
    function place() {
        if (!page) return;
        if (HOST) { popPlace(); return; }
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
        popPlace();
    }
    function onKey(e) {
        if (!page || away || e.key !== "Escape") return;
        if (document.querySelector(".contextMenu.visible")) return;
        e.stopPropagation();
        if (sheetEl) { closeSheet(true); return; }
        if (pop) { popShut(true); return; }
        const fq = page.querySelector(".sd-fd-fq");
        if (fq && document.activeElement === fq && fq.value) { fq.value = ""; fq.dispatchEvent(new Event("input")); return; }
        const inp = els.q;
        if (inp && document.activeElement === inp) { if (inp.value) { inp.value = ""; st.q = ""; render(); } else inp.blur(); return; }
        if (st.folManage) { st.folManage = false; render(); return; }
        if (st.cgManage) { st.cgManage = false; render(); return; }
        if (!HOST) close(false, true);
    }
    function onVx(e) {
        if (!page || away) return;
        const t = e.target;
        if (!t || !t.closest || !t.closest("#sd-vx") || t.closest(".sd-vx-toggle")) return;
        const it = t.closest(".sd-vx-item, .sd-vx-link");
        if (!it || it.matches(".sd-vx-feed, .sd-vx-friends, .sd-vx-steam, .sd-vx-listtoggle, .sd-vx-top")) return;
        setTimeout(() => { if (page && !away) close(false); }, 150);
    }
    function onDown(e) { if (pop && !pop.wrap.contains(e.target)) popShut(); }
    let resume = null;
    let pageOpener = null;
    function close(byNav, restore) {
        if (!page) return;
        const opener = pageOpener;
        pageOpener = null;
        const keep = byNav === true;
        resume = byNav === true ? {
            at: Date.now(), tab: st.tab, day: st.day, game: st.game, actor: st.actor, q: st.q, limit: st.limit, folManage: st.folManage,
            top: scroll ? scroll.scrollTop : 0,
        } : null;
        popShut();
        hoverHide();
        closeSheet();
        const leaving = page;
        page = scroll = null;
        if (window.__sdMotion && typeof window.__sdMotion.leave === "function") window.__sdMotion.leave(leaving);
        else leaving.remove();
        away = false;
        root.classList.remove("sd-fd-open", "sd-fd-away");
        if (unlisten) { try { unlisten(); } catch (e) {} unlisten = null; }
        window.removeEventListener("resize", place);
        document.removeEventListener("keydown", onKey, true);
        document.removeEventListener("mousedown", onDown, true);
        document.removeEventListener("click", onVx, true);
        if (!keep) {
            const h = history();
            try { if (h && isFeedEntry(h.location)) h.replace(h.location.pathname, {}); } catch (e) {}
        }
        tell();
        if (restore && opener && opener.isConnected && typeof opener.focus === "function") {
            try { opener.focus(); } catch (e) {}
        }
    }
    function setTab(tab) {
        if (FEED_TABS.indexOf(tab) < 0) return;
        popShut();
        hoverHide();
        closeSheet();
        st.tab = tab;
        st.autoDay = false;
        st.game = null;
        st.actor = null;
        st.steamKind = "";
        st.friend = "";
        st.friendKind = "";
        st.cgKind = "";
        st.cgManage = false;
        st.folManage = false;
        st.sideAll = false;
        st.sideQ = "";
        st.limit = PAGE_N;
        cfg.tab = tab;
        seeTab(tab);
        save();
    }
    function seeTab(tab) {
        const now = Math.floor(Date.now() / 1000);
        if (tab === "all" || tab === "friends") cfg.seen.friends = now;
        if (tab === "all" || tab === "groups") { cfg.seen.groups = now; cfg.seen.curators = now; }
        badgeDirty();
    }
    function open(opts) {
        opts = Object.assign({}, opts);
        if (opts.tab === "library" || opts.tab === "following") { cfg.gs = opts.tab; opts.tab = "games"; }
        const opener = !page ? document.activeElement : pageOpener;
        try { if (window.__sdCal) window.__sdCal.close(); } catch (e) {}
        try { if (window.__sdAchPage && typeof window.__sdAchPage.close === "function") window.__sdAchPage.close(); } catch (e) {}
        try { if (window.__sdYearRev && typeof window.__sdYearRev.close === "function") window.__sdYearRev.close(); } catch (e) {}
        let back = 0;
        if (!page) {
            const r = resume;
            resume = null;
            if (r && Date.now() - r.at < 30 * 60 * 1000 && (!opts.tab || opts.tab === r.tab)) {
                Object.assign(st, { tab: r.tab, day: r.day, game: r.game, actor: r.actor || null, q: r.q, limit: r.limit, folManage: !!r.folManage, autoDay: true });
                back = r.top || 0;
                opts = {};
            } else { st.day = 0; st.game = null; st.actor = null; st.steamKind = ""; st.friend = ""; st.friendKind = ""; st.q = ""; st.limit = PAGE_N; st.autoDay = false; st.folManage = false; st.folQ = ""; st.folFilter = "all"; st.folSort = "recent"; st.sideAll = false; st.sideQ = ""; st.nowOpen = false; openCards.clear(); }
        }
        if (opts.tab) setTab(opts.tab); else seeTab(st.tab);
        if (back) [80, 700].forEach((ms) => setTimeout(() => { if (scroll && !away) scroll.scrollTop = back; }, ms + (/^\/library(\/|$)/.test(((history() || {}).location || {}).pathname || "") ? 0 : 250)));
        const h = history();
        const path = (h && h.location && h.location.pathname) || "";
        if (h && !/^\/library(\/|$)/.test(path)) {
            if (page) close();
            pageOpener = opener;
            try { h.push("/library/home", { sd_feed: 1 }); } catch (e) {}
            openHere();
            return;
        }
        if (!page) pageOpener = opener;
        if (h && !page && !isFeedEntry(h.location)) {
            try { h.push(path, { sd_feed: 1 }); } catch (e) {}
        }
        openHere();
    }
    function openHere() {
        if (page) { if (away) return; place(); render(); tell(); return; }
        if (!pageOpener) pageOpener = document.activeElement;
        page = el("div", "sd-fd" + (HOST ? " is-web" : ""));
        page.setAttribute("role", "dialog");
        page.setAttribute("aria-label", T.title);
        scroll = el("div", "sd-fd-scroll");
        page.append(scroll);
        if (!HOST) page.addEventListener("contextmenu", (e) => {
            if (e.target && e.target.closest && e.target.closest("input, textarea")) return;
            e.preventDefault();
        });
        bindHover();
        (HOST ? HOST.mount : document.body).appendChild(page);
        root.classList.add("sd-fd-open");
        place();
        window.addEventListener("resize", place);
        document.addEventListener("keydown", onKey, true);
        document.addEventListener("mousedown", onDown, true);
        document.addEventListener("click", onVx, true);
        try {
            const h = history();
            if (h) unlisten = h.listen((loc) => {
                if (!page) return;
                const s = loc && loc.state;
                if (s && typeof s === "object" && s.event_to_show) { goAway(); return; }
                if (away && loc && (isFeedEntry(loc) || loc.pathname === "/library/home" || loc.pathname === awayFrom)) {
                    stopEvPin();
                    away = false;
                    page.classList.remove("is-away", "is-hidden");
                    root.classList.remove("sd-fd-away");
                    place();
                    render();
                    return;
                }
                close(true);
            });
        } catch (e) { unlisten = null; }
        build();
        render();
        tell();
        if (!followed || Date.now() - eAt > TTL || Date.now() - fAt > FTTL || STEAM_APPS.some((id) => !fEvents[id]) || STEAM_CLANS.some((sc) => !fEvents[sc.key])) loadNews().then(renderSoon);
        const F = FD();
        if (F) {
            const after = renderSoon;
            F.userdata().then(after);
            const st0 = F.state();
            (st0.newest ? F.refresh() : F.loadTo(0)).then(after).then(() => F.loadTo(6)).then(after).catch(after);
        }
    }
    const EVENT = ".AppPartnerEventsContainer";
    let evPinStop = null;
    function stopEvPin() { if (evPinStop) { try { evPinStop(); } catch (e) {} evPinStop = null; } }
    function pinEvent(gid, title) {
        stopEvPin();
        let ro = null, sc = null, dead = false, tEnd = 0, tries = 0;
        const stop = () => {
            if (dead) return;
            dead = true;
            clearTimeout(tEnd);
            if (ro) { try { ro.disconnect(); } catch (e) {} ro = null; }
            if (sc) {
                sc.removeEventListener("wheel", stop);
                sc.removeEventListener("pointerdown", stop);
            }
            window.removeEventListener("keydown", onKeyStop, true);
            if (evPinStop === stop) evPinStop = null;
        };
        const onKeyStop = (e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "PageDown" || e.key === "PageUp" || e.key === "Home" || e.key === "End" || e.key === " ") stop(); };
        evPinStop = stop;
        const matchCard = (ev) => {
            const kids = Array.from(ev.children);
            if (!kids.length) return null;
            if (gid) {
                for (let i = 0; i < kids.length; i++) {
                    const k = Object.keys(kids[i]).find((x) => x.startsWith("__reactFiber"));
                    let f = k ? kids[i][k] : null;
                    for (let j = 0; f && j < 12; j++, f = f.return) {
                        const pr = f.memoizedProps;
                        if (pr && ((pr.event && String(pr.event.GID) === String(gid)) || String(pr.eventGID || "") === String(gid))) return kids[i];
                    }
                }
            }
            if (title) {
                const needle = title.trim().toLowerCase().slice(0, 60);
                if (needle) {
                    const hit = kids.find((c) => (c.textContent || "").toLowerCase().indexOf(needle) >= 0);
                    if (hit) return hit;
                }
            }
            return null;
        };
        const align = (ev) => {
            if (dead || !ev.isConnected) return;
            const target = matchCard(ev);
            if (!target || !sc) return;
            const want = Math.max(0, target.offsetTop - 24);
            if (Math.abs(sc.scrollTop - want) > 8) sc.scrollTop = want;
        };
        const wait = () => {
            if (dead) return;
            const ev = document.querySelector(EVENT);
            if (!ev) { if (++tries < 25) setTimeout(wait, 100); else stop(); return; }
            sc = ev.closest(".AppPartnerEventsBody") || ev.parentElement;
            if (!sc) { stop(); return; }
            sc.addEventListener("wheel", stop, { passive: true });
            sc.addEventListener("pointerdown", stop, { passive: true });
            window.addEventListener("keydown", onKeyStop, true);
            align(ev);
            if (typeof ResizeObserver === "function") {
                ro = new ResizeObserver(() => align(ev));
                ro.observe(ev);
            }
            setTimeout(() => align(ev), 250);
            setTimeout(() => align(ev), 700);
            setTimeout(() => align(ev), 1400);
            tEnd = setTimeout(stop, 3200);
        };
        setTimeout(wait, 120);
    }
    function goAway() {
        away = true;
        page.classList.add("is-away");
        root.classList.add("sd-fd-away");
        const p = page;
        let n = 0;
        const check = () => {
            if (!away || page !== p) return;
            const ev = document.querySelector(EVENT);
            if (!ev) { if (++n < 20) setTimeout(check, 100); else p.classList.add("is-hidden"); return; }
            const r = ev.getBoundingClientRect();
            if (r.width < 100 || r.height < 100) { if (++n < 20) setTimeout(check, 100); return; }
            p.style.pointerEvents = "auto";
            const py = Math.max(80, Math.min(r.top + 60, innerHeight - 60));
            const at = document.elementFromPoint(r.left + r.width / 2, py);
            p.style.pointerEvents = "";
            if (at && !p.contains(at)) { p.classList.remove("is-hidden"); return; }
            if (++n < 8) setTimeout(check, 120);
            else p.classList.add("is-hidden");
        };
        setTimeout(check, 140);
    }
    function openEvent(appid, gid, clan, title) {
        const h = history();
        if (!h || (!appid && !clan) || !gid) return false;
        awayFrom = (h.location && h.location.pathname) || "";
        const ev = appid ? { appid: appid, eventid: gid } : { appid: 0, eventid: gid, clanSteamID: clan };
        try {
            h.push("/library/home", { event_to_show: ev });
            pinEvent(gid, title);
            return true;
        } catch (e) { return false; }
    }
    function openPost(n) {
        markRead(n);
        if (n.appid) { openEvent(n.appid, n.gid, null, n.name); return; }
        const fallback = () => { if (n.acc && n.gid) web("https://store.steampowered.com/news/group/" + n.acc + "/view/" + n.gid); };
        const P = O.g_PartnerEventStore || O.partnerEventStore;
        if (!P || typeof P.LoadBatchPartnerEventsByEventGIDsOrAnnouncementGIDs !== "function") { fallback(); return; }
        Promise.race([
            P.LoadBatchPartnerEventsByEventGIDsOrAnnouncementGIDs([n.gid], undefined),
            new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 5000)),
        ]).then((list) => {
            const ev = Array.isArray(list) ? list[0] : null;
            if (ev && ev.clanSteamID && openEvent(ev.appid || 0, ev.GID || n.gid, ev.clanSteamID, n.name)) return;
            fallback();
        }, fallback);
    }

    let els = {};
    function build() {
        const wrap = el("div", "sd-fd-wrap");
        const head = el("header", "sd-fd-head");
        const tt = el("div", "sd-fd-titles");
        const sub = el("p", "sd-fd-sub");
        tt.append(el("h1", "", T.title), sub);
        const tools = el("div", "sd-fd-tools");
        const lab = el("label", "sd-fd-search");
        const q = el("input", "sd-fd-q");
        q.type = "search";
        q.value = st.q;
        let qTimer = 0;
        const find = btn("sd-fd-ib sd-fd-find", "", T.search, () => { lab.hidden = false; find.hidden = true; q.focus(); });
        find.append(icon("search"));
        q.addEventListener("input", () => { clearTimeout(qTimer); qTimer = setTimeout(() => { st.q = q.value; st.limit = PAGE_N; render(); }, 150); });
        q.addEventListener("blur", () => { if (!q.value) { lab.hidden = true; find.hidden = false; } });
        lab.append(icon("search"), q);
        lab.hidden = !st.q;
        find.hidden = !!st.q;
        const mark = btn("sd-fd-ib", "", T.markAll, markAll);
        mark.append(icon("check"));
        const post = btn("sd-fd-ib", "", T.gear.status, postStatus);
        post.append(icon("plus"));
        const gearW = el("div", "sd-fd-popwrap");
        const gear = btn("sd-fd-ib", "", T.gear.title, () => { if (pop && pop.id === "gear") popShut(); else openGear(""); });
        gear.setAttribute("aria-haspopup", "true");
        gear.append(icon("sliders"));
        gearW.append(gear);
        tools.append(lab, find, mark, post, gearW);
        head.append(tt, tools);

        const bar = el("nav", "sd-fd-bar");
        bar.setAttribute("aria-label", T.title);
        const tabs = el("div", "sd-fd-tabs");
        FEED_TABS.forEach((id) => {
            const b = btn("sd-fd-tab", T.tabs[id], null, () => { setTab(id); render(); tell(); if (scroll) scroll.scrollTop = 0; });
            b.dataset.id = id;
            tabs.append(b);
        });
        const right = el("div", "sd-fd-barr");
        const chip = btn("sd-fd-chip", "", null, () => { st.game = null; st.actor = null; st.steamKind = ""; st.friend = ""; st.friendKind = ""; st.cgKind = ""; render(); });
        chip.hidden = true;
        const ovSpan = textSeg(["24h", "week"], T.ovSpanL, () => st.ovSpan, (id) => { st.ovSpan = id; });
        const days = el("div", "sd-fd-popwrap");
        const dayB = btn("sd-fd-pick", "", null, () => { popToggle("days", days, dayB, drawDays); if (pop) { pop.box.classList.add("is-days"); popPlace(); } });
        dayB.setAttribute("aria-haspopup", "true");
        days.append(dayB);
        const picks = el("div", "sd-fd-picks");
        right.append(chip, ovSpan, days, picks);
        bar.append(tabs, right);

        const gseg = textSeg(GSCOPE, T.gs, () => cfg.gs, (id) => { cfg.gs = id; st.game = null; st.limit = PAGE_N; save(); });
        const body = el("div", "sd-fd-body");
        const main = el("main", "sd-fd-main");
        const side = el("aside", "sd-fd-side");
        body.append(main, side);
        wrap.append(head, bar, gseg, body);
        scroll.append(wrap);
        els = { sub, mark, q, find, tabs, ovSpan, days: dayB, chip, picks, gseg, post, gearW, gear, main, side };
    }
    function textSeg(ids, names, get, set) {
        const s = el("div", "sd-fd-tseg");
        s.setAttribute("role", "group");
        ids.forEach((id) => {
            const b = btn("sd-fd-tsb", names[id], null, () => { if (get() === id) return; set(id); render(); if (scroll) scroll.scrollTop = 0; });
            b.dataset.id = id;
            s.append(b);
        });
        s.sync = () => s.childNodes.forEach((b) => { const on = b.dataset.id === get(); b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
        return s;
    }

    let pop = null;
    function popShut(restore) {
        if (!pop) return;
        const opener = pop.btn;
        if (pop.lift) pop.lift.classList.remove("is-popped");
        pop.box.remove();
        pop.btn.setAttribute("aria-expanded", "false");
        pop = null;
        if (restore && opener && opener.isConnected && typeof opener.focus === "function") {
            try { opener.focus(); } catch (e) {}
        }
    }
    function popToggle(id, wrap, b, draw) {
        hoverHide();
        if (pop && pop.id === id) { popShut(); return; }
        popShut();
        const box = el("div", "sd-fd-pop");
        box.setAttribute("role", "menu");
        wrap.append(box);
        b.setAttribute("aria-expanded", "true");
        const lift = wrap.closest(".sd-fd-cell, .sd-fd-card");
        if (lift) lift.classList.add("is-popped");
        pop = { id: id, wrap: wrap, btn: b, box: box, draw: draw, lift: lift };
        draw(box);
        popPlace();
    }
    function popRedraw() { if (pop) { pop.box.textContent = ""; pop.draw(pop.box); popPlace(); } }
    function popPlace() {
        if (!pop || !page) return;
        const m = pop.box, r = pop.wrap.getBoundingClientRect(), pr = page.getBoundingClientRect();
        const w = m.offsetWidth || 300;
        let x = pop.left ? r.left : r.right - w;
        x = Math.max(pr.left + 8, Math.min(x, pr.right - w - 8));
        m.style.left = Math.round(x - r.left) + "px";
        m.style.maxHeight = Math.max(200, Math.round(innerHeight - r.bottom - 24)) + "px";
    }
    function sw(label, on, fn, n) {
        const b = btn("sd-fd-sw", "", null, fn);
        b.setAttribute("role", "switch");
        b.setAttribute("aria-checked", on ? "true" : "false");
        b.append(el("span", "sd-fd-swl", label));
        if (n != null) b.append(el("small", "sd-fd-n", String(n)));
        b.append(el("span", "sd-fd-swk"));
        return b;
    }
    function mh(text, extra) { const h = el("div", "sd-fd-mh"); h.append(el("span", "", text)); if (extra) extra.forEach((x) => h.append(x)); return h; }
    const FILTER_GROUPS = [
        { id: "news", pre: "n:", keys: NEWS_K, label: (k) => T.news[k] },
        { id: "steam", pre: "s:", keys: STEAM_K, label: (k) => T.sk[k] },
        { id: "friends", pre: "f:", keys: FRIEND_K, label: (k) => T.fk[k] },
        { id: "groups", pre: "g:", keys: GROUP_K, label: (k) => T.gk[k] },
    ];
    const TAB_FGROUPS = { all: ["news", "steam", "friends", "groups"], games: ["news"], steam: ["steam"], friends: ["friends"], groups: ["groups"] };
    const TAB_SCOPE = { all: ["installed", "fav", "unread"], games: ["installed", "unread"], steam: ["unread"], friends: ["fav"], groups: [] };
    function filterOff(tab) {
        const gs = tab ? TAB_FGROUPS[tab] : null;
        let n = 0;
        FILTER_GROUPS.forEach((g) => {
            if (gs && gs.indexOf(g.id) < 0) return;
            g.keys.forEach((k) => { if (off.has(g.pre + k)) n++; });
        });
        return n;
    }
    function scopeOn(tab) {
        const sc = tab ? TAB_SCOPE[tab] : Object.keys(cfg.scope);
        return sc.filter((k) => cfg.scope[k]).length;
    }
    const DAY_IDS = [0, 1, 2, 3, 4, 5, 6, "week"];
    let dayN = {};
    function drawDays(m) {
        (st.tab === "steam" ? DAY_IDS.concat(["month"]) : DAY_IDS).forEach((id) => {
            if (id === "week") m.append(el("div", "sd-fd-mdiv"));
            const on = id === st.day, n = dayN[id] || 0;
            const b = btn("sd-fd-dayrow" + (on ? " is-on" : "") + (n ? "" : " is-zero"), "", null, () => {
                st.day = id; st.limit = PAGE_N; st.game = null; st.actor = null; st.friend = "";
                popShut(); render(); if (scroll) scroll.scrollTop = 0;
            });
            b.setAttribute("role", "menuitemradio");
            b.setAttribute("aria-checked", on ? "true" : "false");
            b.append(dayLabel(id), el("small", "sd-fd-n", cap(n)));
            m.append(b);
        });
    }
    function drawFilters(m) {
        const changed = () => { save(); st.limit = PAGE_N; resetOpen(); render(); popRedraw(); };
        const relG = TAB_FGROUPS[st.tab] || [];
        const relS = TAB_SCOPE[st.tab] || [];
        const cols = el("div", "sd-fd-fcols");
        const left = el("div", "sd-fd-fcol");
        const right = el("div", "sd-fd-fcol");
        const drawGroup = (col, g) => {
            const sec = el("div", "sd-fd-fsec" + (st.tab !== "all" && relG.indexOf(g.id) >= 0 ? " is-cur" : ""));
            const all = btn("sd-fd-link", T.fAll, null, () => { g.keys.forEach((k) => off.delete(g.pre + k)); changed(); });
            const none = btn("sd-fd-link", T.fNone, null, () => { g.keys.forEach((k) => off.add(g.pre + k)); changed(); });
            sec.append(mh(T.fGroups[g.id], [all, el("span", "sd-fd-slash", "/"), none]));
            g.keys.forEach((k) => sec.append(sw(g.label(k), !off.has(g.pre + k), () => { if (off.has(g.pre + k)) off.delete(g.pre + k); else off.add(g.pre + k); changed(); })));
            col.append(sec);
        };
        const byId = {};
        FILTER_GROUPS.forEach((g) => { byId[g.id] = g; });
        drawGroup(left, byId.news);
        left.append(el("div", "sd-fd-mdiv"));
        drawGroup(left, byId.steam);
        left.append(el("div", "sd-fd-mdiv"));
        drawGroup(left, byId.groups);
        drawGroup(right, byId.friends);
        right.append(el("div", "sd-fd-mdiv"));
        const ssec = el("div", "sd-fd-fsec" + (st.tab !== "all" && relS.length ? " is-cur" : ""));
        ssec.append(mh(T.fGroups.scope));
        ["unread"].forEach((k) => ssec.append(sw(T.scope[k], cfg.scope[k], () => { cfg.scope[k] = !cfg.scope[k]; changed(); })));
        right.append(ssec);
        cols.append(left, right);
        m.append(cols);
        const n = filterOff() + scopeOn();
        if (n) {
            m.append(el("div", "sd-fd-mdiv"));
            const r = el("div", "sd-fd-mfoot");
            r.append(el("span", "", T.offLine(n)), btn("sd-fd-btn", T.allOn, null, () => {
                off.clear(); Object.keys(cfg.scope).forEach((k) => { cfg.scope[k] = false; }); changed();
            }));
            m.append(r);
        }
    }
    let gearView = "";
    function openGear(view) {
        if (!page || !els.gear) return;
        popShut();
        gearView = view || "";
        if (scroll && view) scroll.scrollTop = 0;
        popToggle("gear", els.gearW, els.gear, drawGear);
    }
    function drawGear(m) {
        const changed = () => { save(); badgeDirty(); tell(); popRedraw(); };
        const redraw = () => { save(); st.limit = PAGE_N; render(); popRedraw(); };
        const G = T.gear;
        m.classList.add("is-gear");
        m.classList.toggle("is-filters", gearView === "kinds");
        const go = (label, note, fn, ext) => {
            const b = btn("sd-fd-mi", "", null, fn);
            b.append(el("span", "", label));
            if (note) b.append(el("small", "sd-fd-n", note));
            b.append(icon(ext ? "ext" : "chevd", ext ? "" : "sd-fd-in"));
            return b;
        };
        const step = (id) => () => { gearView = id; popRedraw(); };
        if (gearView) {
            const bk = btn("sd-fd-mi sd-fd-mbk", "", G.back, step(""));
            bk.append(icon("back"), el("b", "", { kinds: G.kinds, hidden: G.hidden, more: G.more }[gearView]));
            m.append(bk);
        }
        if (gearView === "kinds") { drawFilters(m); return; }
        const disp = (k) => sw(T.disp[k], cfg.disp[k], () => { cfg.disp[k] = !cfg.disp[k]; save(); render(); popRedraw(); });
        if (gearView === "more") { ["inline", "long", "rating"].forEach((k) => m.append(disp(k))); return; }
        const keys = Object.keys(cfg.muted);
        if (gearView === "hidden") {
            if (!keys.length) { m.append(el("div", "sd-fd-note", T.noHidden)); return; }
            const list = el("div", "sd-fd-hidlist");
            keys.forEach((k) => {
                const r = el("div", "sd-fd-mi is-row");
                r.append(el("span", "", cfg.muted[k]), btn("sd-fd-link", T.unhide, null, () => { delete cfg.muted[k]; save(); badgeDirty(); render(); popRedraw(); }));
                list.append(r);
            });
            m.append(list);
            if (keys.length > 1) m.append(btn("sd-fd-link", T.unhideAll, null, () => { cfg.muted = {}; save(); badgeDirty(); render(); popRedraw(); }));
            return;
        }
        const nOff = filterOff() + (cfg.scope.unread ? 1 : 0), here = TAB_SCOPE[st.tab] || [];
        m.append(mh(G.shows), go(G.kinds, nOff ? G.nHidden(nOff) : T.filtersAll, step("kinds")));
        ["fav", "installed"].filter((k) => here.indexOf(k) >= 0).forEach((k) => m.append(sw(G[k], cfg.scope[k], () => { cfg.scope[k] = !cfg.scope[k]; redraw(); })));
        m.append(go(G.hidden, keys.length ? String(keys.length) : G.none, step("hidden")));
        m.append(mh(G.looks));
        ["shots", "comments", "nick"].forEach((k) => m.append(disp(k)));
        m.append(go(G.more, "", step("more")));
        m.append(mh(G.badge));
        const src = cfg.badge.src;
        [["bLib", ["library"]], ["bFol", ["following"]], ["bSocial", ["friends", "groups", "curators"]], ["bSteam", ["steam"]]].forEach(([k, ids]) => {
            const on = cfg.badge.on && ids.some((x) => src[x]);
            m.append(sw(G[k], on, () => {
                if (!cfg.badge.on) { Object.keys(src).forEach((x) => { src[x] = false; }); cfg.badge.on = true; }
                ids.forEach((x) => { src[x] = !on; });
                changed();
            }));
        });
        m.append(mh(T.onSteam));
        (HOST ? HOST.links : [{ label: G.activity, href: "https://steamcommunity.com/my/home/" }]).forEach((x) => m.append(go(x.label, "", () => { popShut(); web(x.href); }, true)));
        m.append(go(G.status, "", () => { popShut(); postStatus(); }, true));
        const F = FD(), at = Math.max(eAt, F ? F.state().at : 0);
        if (at) {
            const f = el("div", "sd-fd-mfoot");
            f.append(el("span", "", T.updated + " " + new Date(at).toLocaleTimeString(NUM, { hour: "2-digit", minute: "2-digit" })), btn("sd-fd-link", T.refresh, null, () => {
                popShut();
                loadNews(true).then(renderSoon);
                if (F) F.refresh().then(renderSoon, renderSoon);
            }));
            m.append(f);
        }
    }

    let bCache = null, bAt = 0;
    function badgeDirty() { bCache = null; }
    function badgeParts() {
        const out = { library: 0, following: 0, steam: 0, groups: 0, curators: 0, friends: 0, both: 0, total: 0 };
        const news = newsItems().filter((n) => !isRead(n) && !muted("g:" + n.appid));
        const counted = new Set();
        news.forEach((n) => {
            if (n.own) out.library++;
            if (n.fol) out.following++;
            if (n.own && n.fol) out.both++;
            if (n.steam && shown(n)) out.steam++;
            if ((cfg.badge.src.library && n.own) || (cfg.badge.src.following && n.fol) || (cfg.badge.src.steam && n.steam && shown(n))) counted.add(n.gid);
        });
        out.total = counted.size;
        const F = FD();
        if (F && F.state().newest) {
            socialCards(6).forEach((c) => {
                if (!shown(c)) return;
                if (c.k === "group" && c.t > cfg.seen.groups) { out.groups++; if (cfg.badge.src.groups) out.total++; }
                else if (c.k === "curator" && c.t > cfg.seen.curators) { out.curators++; if (cfg.badge.src.curators) out.total++; }
                else if ((c.k === "friend" || c.k === "review" || c.k === "status") && cardTime(c) > cfg.seen.friends) { out.friends++; if (cfg.badge.src.friends) out.total++; }
            });
        }
        return out;
    }
    function badge() {
        if (!cfg.badge.on) return 0;
        if (bCache && Date.now() - bAt < 30000) return bCache.total;
        try { bCache = badgeParts(); } catch (e) { bCache = { total: 0 }; }
        bAt = Date.now();
        return bCache.total;
    }

    function imgEl(srcs, cls) {
        const img = el("img", cls || "");
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        const list = srcs.filter(Boolean);
        const next = () => { const u = list.shift(); if (u) img.src = u; else img.remove(); };
        img.addEventListener("error", next);
        next();
        return img;
    }
    function avatar(url, name, cls) {
        const a = el("span", "sd-fd-av" + (cls ? " " + cls : ""), ini(name));
        if (url) a.append(imgEl([url]));
        return a;
    }
    function gameIcon(id, their) {
        const g = game(id);
        const ic = el("span", "sd-fd-gi", ini((their && clean(their.name)) || g.name));
        const srcs = [g.icon, their && their.icon, g.header].filter(Boolean);
        if (srcs.length) ic.append(imgEl(srcs));
        return ic;
    }
    function gameBanner(id) {
        const g = game(id);
        const ic = el("span", "sd-fd-gb", ini(g.name));
        const srcs = [g.header, g.icon].filter(Boolean);
        if (srcs.length) ic.append(imgEl(srcs));
        return ic;
    }
    const mineCls = (g) => (g.own ? " is-own" : g.wish ? " is-wish" : "");
    function gmark(ic, cls, title) {
        const m = icon(ic, "sd-fd-mk " + cls);
        m.title = title;
        m.setAttribute("aria-label", title);
        m.setAttribute("role", "img");
        return m;
    }
    function tag(text, cls) { return el("span", "sd-fd-tag" + (cls ? " " + cls : ""), text); }
    const newsGame = (n) => (n.appid ? game(n.appid) : { name: n.source || "Steam", header: game(593110).header, icon: game(593110).icon });
    function newsMenu(n, g) {
        return moreBtn(() => n.appid ? [
            { label: T.muteGame(g.name), run: () => mute("g:" + n.appid, g.name) },
            { sep: true },
            n.own ? { label: T.openLib, run: () => openGame(n.appid) } : null,
            { label: T.openStore, ext: true, run: () => web("https://store.steampowered.com/app/" + n.appid + "/") },
        ] : [
            { label: T.openCommunity, ext: true, run: () => web("https://store.steampowered.com/news/group/" + n.acc + "/view/" + n.gid) },
        ]);
    }
    function newsPic(n, g, cls) {
        const pic = el("span", cls, ini(g.name));
        const img = imgEl([n.img, g.header]);
        img.addEventListener("load", () => { if (img.naturalWidth && img.naturalWidth < 300 && n.img && img.src.indexOf(n.img) === 0) img.src = g.header; });
        pic.append(img);
        return pic;
    }
    const kindTxt = (n) => (n.steam ? T.sk[n.skind] : n.tl) || "";
    function gameLine(name, rest) {
        const l = el("span", "sd-fd-lm");
        l.append(el("span", "sd-fd-lg", name), rest ? " · " + rest : "");
        return l;
    }
    function newsRow(n) {
        const g = newsGame(n), unread = !isRead(n);
        const cell = el("div", "sd-fd-cell sd-fd-line" + (n.steam ? " is-steam" : ""));
        const c = btn("sd-fd-lb" + (unread ? " is-new" : ""), "", null, () => {
            if (!cfg.disp.inline) { openPost(n); return; }
            markRead(n);
            c.classList.remove("is-new");
            const nw = c.querySelector(".sd-fd-new");
            if (nw) nw.remove();
            toggleInlineNews(cell, c, n);
        });
        c.setAttribute("aria-expanded", "false");
        c.setAttribute("aria-label", (unread ? T.isNew + " · " : "") + n.name + " · " + g.name + " · " + kindTxt(n));
        const tx = el("span", "sd-fd-lt");
        const by = [kindTxt(n), !n.steam && !n.own && n.fol && cfg.gs === "all" ? T.follow : ""].filter(Boolean).join(" · ");
        if (n.steam) tx.append(el("span", "sd-fd-lm", by), el("span", "sd-fd-title", n.name), n.sum ? el("span", "sd-fd-sum", n.sum) : "");
        else {
            const pic = el("span", "sd-fd-lp", ini(g.name));
            pic.append(imgEl([g.header, n.img]));
            c.append(pic);
            tx.append(el("span", "sd-fd-title", n.name), gameLine(g.name, by));
        }
        c.append(tx);
        if (unread) c.append(el("span", "sd-fd-new", T.isNew));
        c.append(el("span", "sd-fd-when", agoShort(n.t)));
        cell.append(c, newsMenu(n, g));
        if (cfg.disp.inline && openPosts.has("n:" + n.gid)) mountInlineNews(cell, c, n);
        return cell;
    }
    function heroCard(n) {
        const g = newsGame(n);
        const cell = el("div", "sd-fd-cell sd-fd-herow");
        const c = btn("sd-fd-hero", "", null, () => {
            if (!cfg.disp.inline) { openPost(n); return; }
            markRead(n);
            openNewsSheet(n);
        });
        c.setAttribute("aria-label", n.name + " · " + g.name + " · " + kindTxt(n));
        const tx = el("span", "sd-fd-hero-t");
        tx.append(gameLine(g.name, [kindTxt(n), ago(n.t)].filter(Boolean).join(" · ")), el("span", "sd-fd-title", n.name));
        if (n.sum) tx.append(el("span", "sd-fd-sum", n.sum));
        c.append(newsPic(n, g, "sd-fd-hero-p"), tx);
        cell.append(c, newsMenu(n, g));
        return cell;
    }
    function nameParts(steamid) {
        const p = who(steamid);
        const first = cfg.disp.nick && p.nick ? p.nick : p.name;
        const second = cfg.disp.nick && p.nick ? p.name : p.nick;
        return { p: p, first: first, second: second };
    }
    function moreBtn(items) {
        const w = el("span", "sd-fd-popwrap sd-fd-morew");
        const b = btn("sd-fd-more", "⋯", T.options, (e) => {
            e.stopPropagation();
            popToggle("more", w, b, (m) => items().forEach((it) => {
                if (!it) return;
                if (it.sep) { m.append(el("div", "sd-fd-mdiv")); return; }
                const r = btn("sd-fd-mi" + (it.danger ? " is-danger" : ""), "", null, (ev) => { ev.stopPropagation(); popShut(); it.run(); });
                r.append(el("span", "", it.label));
                if (it.ext) r.append(icon("ext"));
                m.append(r);
            }));
        });
        w.append(b);
        w.addEventListener("click", (e) => e.stopPropagation());
        return w;
    }
    function mute(key, label) {
        cfg.muted[key] = label;
        if (st.game && key === "g:" + st.game) st.game = null;
        if (st.friend && key === "f:" + st.friend) st.friend = "";
        if (st.actor && key === "c:" + st.actor) st.actor = null;
        save();
        badgeDirty();
        render();
        toast(T.hidden(label), () => { delete cfg.muted[key]; save(); badgeDirty(); render(); });
    }
    const muted = (key) => Object.prototype.hasOwnProperty.call(cfg.muted, key);
    let toastT = 0;
    function toast(text, undo) {
        if (!page) return;
        const old = page.querySelector(".sd-fd-toast");
        if (old) old.remove();
        const t = el("div", "sd-fd-toast");
        t.setAttribute("role", "status");
        t.append(el("span", "", text));
        if (undo) t.append(btn("sd-fd-link", T.undo, null, () => { t.remove(); undo(); }));
        page.append(t);
        clearTimeout(toastT);
        toastT = setTimeout(() => t.remove(), 7000);
    }
    const profile = (steamid) => "https://steamcommunity.com/profiles/" + steamid + "/";
    function friendMenu(steamid, withAch) {
        return () => {
            const nm = nameParts(steamid).first;
            return [
                withAch ? { label: T.muteAch(nm), run: () => mute("fa:" + steamid, T.achOf(nm)) } : null,
                { label: T.muteFriend(nm), run: () => mute("f:" + steamid, nm) },
                { sep: true },
                { label: T.openProfile, ext: true, run: () => web(profile(steamid)) },
            ];
        };
    }
    function clanMenu(steamid, isCurator) {
        return () => {
            const nm = (FD() && FD().clan(steamid).name) || (isCurator ? T.curator : T.group);
            const acc = FD() ? clanAcc(steamid) : 0;
            return [
                { label: T.muteClan(nm), run: () => mute("c:" + steamid, nm) },
                { sep: true },
                { label: T.openCommunity, ext: true, run: () => web(isCurator && acc ? "https://store.steampowered.com/curator/" + acc + "/" : "https://steamcommunity.com/gid/" + steamid + "/") },
            ];
        };
    }
    function clanAcc(steamid) { try { const b = BigInt(steamid) - 103582791429521408n; return b > 0n && b < 4294967296n ? Number(b) : 0; } catch (e) { return 0; } }

    let hvEl = null, hvT = 0, hvPreT = 0, hvSlideT = 0, hvTarget = null, hvSeq = 0;
    function hoverHide() {
        clearTimeout(hvT); hvT = 0;
        clearTimeout(hvPreT); hvPreT = 0;
        clearInterval(hvSlideT); hvSlideT = 0;
        hvTarget = null; hvSeq++;
        if (hvEl) { hvEl.remove(); hvEl = null; }
    }
    function hoverPlace() {
        if (!hvEl || !hvTarget || !hvTarget.isConnected || !page) return;
        const anchor = (hvTarget.classList.contains("sd-fd-packgo") && hvTarget.closest(".sd-fd-packmain")) || hvTarget;
        const r = anchor.getBoundingClientRect();
        const pr = page.getBoundingClientRect();
        const w = hvEl.offsetWidth || 320, h = hvEl.offsetHeight || 260, gap = 12, pad = 12;
        const minX = pr.left + pad, maxX = pr.right - pad - w;
        const minY = pr.top + pad, maxY = pr.bottom - pad - h;
        let x = r.right + gap;
        if (x > maxX) {
            if (r.left - gap - w >= minX) x = r.left - gap - w;
            else x = Math.max(minX, Math.min(r.left + (r.width - w) / 2, maxX));
        }
        let y = r.top - 10;
        if (y > maxY) y = maxY;
        if (y < minY) y = minY;
        hvEl.style.left = Math.round(x) + "px";
        hvEl.style.top = Math.round(y) + "px";
    }
    function soonWhen(x, short) {
        const disp = (x && x.dateText) || "";
        if (disp === "text_tba") return T.tba;
        if (!x || !x.date || disp === "text_comingsoon") return "";
        const d = new Date(x.date * 1000);
        if (disp === "date_year") return String(d.getFullYear());
        if (disp === "date_quarter") return T.quarter(Math.floor(d.getMonth() / 3) + 1, d.getFullYear());
        if (disp === "date_month") return d.toLocaleDateString(NUM, { month: "long", year: "numeric" });
        const sameYear = d.getFullYear() === new Date().getFullYear();
        return d.toLocaleDateString(NUM, short && sameYear ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" });
    }
    function soonLabel(x, short) { const w = soonWhen(x, short); return T.soon + (w ? " · " + w : ""); }
    const FX_CUR = {
        TRY: ["₺", "post", 2, 50],     USD: ["$", "pre", 2, 0],        EUR: ["€", "post", 2, 0],
        GBP: ["£", "pre", 2, 0],       ARS: ["ARS$", "pre", 2, 50],    AED: ["AED", "post", 2, 0],
        AUD: ["A$", "pre", 2, 0],      BRL: ["R$", "pre", 2, 0],       CAD: ["CDN$", "pre", 2, 0],
        CHF: ["CHF", "pre", 2, 0],     CLP: ["CLP$", "pre", 0, 1],     CNY: ["¥", "pre", 2, 0],
        COP: ["COL$", "pre", 0, 1],    CRC: ["₡", "pre", 0, 1],        HKD: ["HK$", "pre", 2, 0],
        IDR: ["Rp", "pre", 0, 1],      ILS: ["₪", "pre", 2, 0],        INR: ["₹", "pre", 0, 1],
        JPY: ["¥", "pre", 0, 1],       KRW: ["₩", "pre", 0, 1],        KWD: ["KD", "post", 3, 0],
        KZT: ["₸", "post", 0, 1],      MXN: ["Mex$", "pre", 2, 0],     MYR: ["RM", "pre", 2, 0],
        NOK: ["kr", "post", 2, 0],     NZD: ["NZ$", "pre", 2, 0],      PEN: ["S/.", "pre", 2, 0],
        PHP: ["₱", "pre", 2, 0],       PLN: ["zł", "post", 2, 0],      QAR: ["QR", "post", 2, 0],
        RUB: ["₽", "post", 0, 1],      SAR: ["SR", "post", 2, 0],      SGD: ["S$", "pre", 2, 0],
        THB: ["฿", "pre", 2, 0],       TWD: ["NT$", "pre", 0, 1],      UAH: ["₴", "post", 0, 1],
        UYU: ["$U", "pre", 0, 1],      VND: ["₫", "post", 0, 1],       ZAR: ["R", "pre", 2, 0],
    };
    const FX_PRE = [
        ["ARS", /^ARS\$\s*/i], ["CAD", /^CDN\$\s*/i], ["AUD", /^A\$\s*/i], ["NZD", /^NZ\$\s*/i],
        ["HKD", /^HK\$\s*/i], ["SGD", /^S\$\s*/i], ["TWD", /^NT\$\s*/i], ["MXN", /^Mex\$\s*/i],
        ["CLP", /^CLP\$\s*/i], ["COP", /^COL\$\s*/i], ["UYU", /^\$U\s*/i], ["BRL", /^R\$\s*/i],
        ["USD", /^US\$\s*/i], ["USD", /^\$\s*/], ["EUR", /^€\s*/], ["GBP", /^£\s*/],
        ["TRY", /^₺\s*/], ["INR", /^₹\s*/], ["KRW", /^₩\s*/], ["UAH", /^₴\s*/],
        ["PHP", /^₱\s*/], ["THB", /^฿\s*/], ["ILS", /^₪\s*/], ["CRC", /^₡\s*/],
        ["IDR", /^Rp\s*/i], ["MYR", /^RM\s*/i], ["PEN", /^S\/\.\s*/i], ["CHF", /^CHF\s*/i],
        ["ZAR", /^R\s+/], ["CNY", /^CN¥\s*/i], ["JPY", /^¥\s*/],
    ];
    const FX_POST = [
        ["USD", /\s*USD$/i], ["EUR", /\s*€$/], ["TRY", /\s*(?:₺|TL)$/i], ["PLN", /\s*zł$/i],
        ["RUB", /\s*(?:₽|pуб\.?)$/i], ["UAH", /\s*₴$/], ["KZT", /\s*₸$/], ["VND", /\s*₫$/],
        ["NOK", /\s*kr$/i], ["SAR", /\s*SR$/i], ["QAR", /\s*QR$/i], ["AED", /\s*AED$/i],
        ["KWD", /\s*KD$/i], ["USD", /\s*\$$/],
    ];
    let askedTryAt = 0;
    const TRY_ASK_MS = 30 * 60 * 1000;
    function cssVar(name) {
        if (HOST) return HOST.css(name);
        if (typeof window.sdCssVar === "function") return String(window.sdCssVar(name) || "");
        return getComputedStyle(root).getPropertyValue(name);
    }
    function tryMode() {
        try {
            const v = cssVar("--sd-try-mode").trim().toLowerCase();
            if (v === "off" || v === "hover" || v === "inline" || v === "hybrid" || v === "replace") return v;
        } catch (e) {}
        return "off";
    }
    function targetCur() {
        try {
            const v = cssVar("--sd-try-cur").trim().toUpperCase();
            if (v && FX_CUR[v]) return v;
        } catch (e) {}
        return "TRY";
    }
    function parseAnyPrice(raw) {
        if (!raw) return null;
        let s = String(raw).replace(/\u00a0/g, " ").trim();
        if (!s || !/\d/.test(s)) return null;
        let cur = "";
        for (let i = 0; i < FX_POST.length; i++) {
            if (FX_POST[i][1].test(s)) { cur = FX_POST[i][0]; s = s.replace(FX_POST[i][1], "").trim(); break; }
        }
        for (let i = 0; i < FX_PRE.length; i++) {
            if (FX_PRE[i][1].test(s)) { if (!cur || cur === "USD") cur = FX_PRE[i][0]; s = s.replace(FX_PRE[i][1], "").trim(); break; }
        }
        if (!cur) return null;
        s = s.replace(/\s+/g, "");
        const ld = s.lastIndexOf("."), lc = s.lastIndexOf(",");
        let norm = s;
        if (ld >= 0 && lc >= 0) norm = lc > ld ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
        else if (lc >= 0) norm = (s.length - lc - 1) <= 2 ? s.replace(",", ".") : s.replace(/,/g, "");
        else if (ld >= 0 && (s.length - ld - 1) === 3 && s.indexOf(".") === ld && s.length > 4) norm = s.replace(/\./g, "");
        const amt = parseFloat(norm);
        return isFinite(amt) && amt > 0 ? { amount: amt, cur: cur } : null;
    }
    function fmtFx(val, code, inlineMode) {
        const [sym, pos, dec, roundAt] = FX_CUR[code] || [code, "post", 2, 0];
        const useDec = inlineMode && roundAt > 0 && val >= roundAt ? 0 : dec;
        const num = (useDec === 0 ? Math.round(val) : val).toLocaleString(NUM, { minimumFractionDigits: useDec, maximumFractionDigits: useDec });
        if (pos === "pre") return sym + (sym.length > 1 && /[A-Za-z.]$/.test(sym) ? " " : "") + num;
        return num + " " + sym;
    }
    function swapText(box, from, to, inStrike) {
        const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
        let n, fallback = null;
        while ((n = w.nextNode())) {
            if (n.nodeValue.indexOf(from) < 0) continue;
            const s = n.parentElement && n.parentElement.closest("s");
            if (!!s === !!inStrike) { n.nodeValue = n.nodeValue.replace(from, to); return true; }
            if (!fallback) fallback = n;
        }
        if (fallback && !inStrike) { fallback.nodeValue = fallback.nodeValue.replace(from, to); return true; }
        return false;
    }
    function appendTry(box, priceStr, wasStr, opts) {
        let mode = tryMode();
        if (mode === "off") return;
        const parsed = parseAnyPrice(priceStr);
        if (!parsed) return;
        const dst = targetCur();
        if (parsed.cur === dst) return;
        const F = FD();
        if (!F || !F.fxRatesSync) return;
        const map = F.fxRatesSync();
        if (F.fxRates && Date.now() - askedTryAt > TRY_ASK_MS) {
            askedTryAt = Date.now();
            F.fxRates().then((m) => { if (m && m !== map) renderSoon(); }, () => { askedTryAt = 0; });
        }
        if (!map || !map[parsed.cur] || !map[dst]) return;
        const o = opts || {};
        if (mode === "hybrid") mode = o.tight ? "hover" : "inline";
        const unit = map[dst] / map[parsed.cur];
        const conv = parsed.amount * unit;
        const inlineTxt = "≈ " + fmtFx(conv, dst, true);
        const exactTxt = fmtFx(conv, dst, false);
        const wasP = parseAnyPrice(wasStr);
        let tip = (mode === "replace" ? priceStr + " · " : "") + "≈ " + exactTxt;
        if (wasP && wasP.cur === parsed.cur && wasP.amount > parsed.amount) {
            const saveTxt = fmtFx((wasP.amount - parsed.amount) * unit, dst, false);
            tip += TR ? " (" + saveTxt + " tasarruf)" : " (Save " + saveTxt + ")";
        }
        box.title = tip;
        if (mode === "replace") {
            swapText(box, priceStr, fmtFx(conv, dst, true), false);
            if (wasP && wasP.cur === parsed.cur && wasP.amount > parsed.amount) swapText(box, wasStr, fmtFx(wasP.amount * unit, dst, true), true);
        } else if (mode === "inline") {
            box.append(el("span", "sd-fd-try", inlineTxt));
        } else if (mode === "hover" && o.card) {
            box.title = "";
            box.append(el("span", "sd-fd-try is-keep", inlineTxt));
        }
    }
    let lastFxKey = "";
    const sheetNode = (n) => n.nodeName === "STYLE" || n.nodeName === "LINK";
    const sheetMut = (ms) => ms.some((m) => Array.prototype.some.call(m.addedNodes, sheetNode) || Array.prototype.some.call(m.removedNodes, sheetNode));
    if (document.head) {
        new MutationObserver((ms) => {
            if (!sheetMut(ms)) return;
            const k = tryMode() + ":" + targetCur();
            if (k !== lastFxKey) { lastFxKey = k; if (page) renderSoon(); }
        }).observe(document.head, { childList: true });
    }
    function hoverPrice(box, d) {
        box.textContent = "";
        if (d.cut) box.append(el("span", "sd-fd-cut", "-" + d.cut + "%"), el("s", "", d.was));
        if (d.free) box.append(el("span", "", T.free));
        else if (d.price) { box.append(el("span", "", d.price)); appendTry(box, d.price, d.cut ? d.was : "", { card: true }); }
        else if (d.soon) box.append(el("span", "sd-fd-soon", soonLabel(d)));
        else if (d.delisted) box.append(el("span", "sd-fd-nobuy is-delisted", T.delisted));
        else if (d.nobuy) box.append(el("span", "sd-fd-nobuy", T.noBuy));
    }
    function hoverShow(target, appid, detail) {
        if (!page || away || pop || !target || !target.isConnected) return;
        hoverHide();
        hvTarget = target;
        const seq = ++hvSeq;
        const g = game(appid);
        const d = detail || null;
        const pkgId = Number(target.dataset.hoverPkg || 0);
        const pk = pkgId ? packOf(pkgId) : null;
        const pkCount = Number(target.dataset.hoverPkgN || 0) || (pk && pk.apps ? pk.apps.length : 0);
        const card = el("div", "sd-fd-hv");
        card.setAttribute("role", "tooltip");

        const media = el("div", "sd-fd-hv-media");
        const imgA = el("img", "sd-fd-hv-img is-show");
        imgA.src = (pk && pk.header) || (d && d.header) || g.header; imgA.alt = ""; imgA.decoding = "async";
        const imgB = el("img", "sd-fd-hv-img");
        imgB.alt = ""; imgB.decoding = "async";
        media.append(imgA, imgB);
        if (pk) media.append(el("span", "sd-fd-hv-st is-pkg", T.pack + (pkCount ? " · " + T.packN(pkCount) : "")));
        else if (g.own) media.append(el("span", "sd-fd-hv-st is-own", "✓ " + T.inLib));
        else if (g.wish) media.append(el("span", "sd-fd-hv-st is-wish", "♥ " + T.onWish));
        const dots = el("div", "sd-fd-hv-dots");
        media.append(dots);

        const body = el("div", "sd-fd-hv-body");
        const title = el("div", "sd-fd-hv-title", (pk && pk.name ? clean(pk.name) : d && d.name ? clean(d.name) : g.name) || "…");
        const sub = el("div", "sd-fd-hv-sub");
        body.append(title, sub);

        if (d) {
            const metaBits = [];
            if (d.devs && d.devs.length) metaBits.push(d.devs.slice(0, 2).join(", "));
            if (d.soon) metaBits.push(soonWhen(d) || T.soon);
            else if (d.date) metaBits.push(new Date(d.date * 1000).toLocaleDateString(NUM, { day: "numeric", month: "short", year: "numeric" }));
            sub.textContent = metaBits.join(" · ");
            if (d.desc) body.append(el("div", "sd-fd-hv-desc", strip(d.desc)));
            if (d.review && d.review.count > 0) {
                const R = window.sdRating;
                if (R) {
                    const v = R.steam(d.review.pct, d.review.count), rev = el("div", "sd-fd-hv-rev");
                    rev.innerHTML = R.face(R.level(v), R.few(d.review.count), true);
                    rev.append(
                        R.paint(el("b", "", v > 0 ? R.num(v) : "–"), v, R.few(d.review.count)),
                        el("span", "", (d.review.label ? d.review.label + " · " : "") + T.hoverRevN(d.review.count.toLocaleString(NUM)))
                    );
                    rev.title = TR ? "Steam puanı · incelemelerin %" + d.review.pct + " kadarı olumlu" : "Steam score · " + d.review.pct + "% of the reviews are positive";
                    body.append(rev);
                }
            } else if (!d.soon) {
                const rev = el("div", "sd-fd-hv-rev is-none");
                rev.append(el("span", "", T.hoverNoRev));
                body.append(rev);
            }
            if (d.tags && d.tags.length) {
                const tags = el("div", "sd-fd-hv-tags");
                d.tags.slice(0, 5).forEach((t) => tags.append(el("span", "sd-fd-hv-tag", t)));
                body.append(tags);
            }
        }

        const foot = el("div", "sd-fd-hv-foot");
        const pr = el("span", "sd-fd-gcp");
        hoverPrice(pr, (pk && pk.price) ? pk : (d || g));
        foot.append(pr, el("span", "sd-fd-hv-hint", !pk && g.own ? T.hoverOpenLib : T.hoverOpenStore));

        card.append(media, body, foot);
        page.append(card);
        hvEl = card;
        hoverPlace();

        if (d && d.shots && d.shots.length) {
            let idx = -1, curA = true;
            d.shots.forEach(() => dots.append(el("i", "")));
            const dotEls = Array.from(dots.children);
            const step = () => {
                if (seq !== hvSeq || !hvEl || !hvEl.isConnected) { clearInterval(hvSlideT); return; }
                idx = (idx + 1) % d.shots.length;
                const nextUrl = d.shots[idx];
                const front = curA ? imgB : imgA;
                const back = curA ? imgA : imgB;
                const pre = new Image();
                pre.onload = () => {
                    if (seq !== hvSeq || !hvEl || !hvEl.isConnected) return;
                    front.src = nextUrl;
                    front.classList.add("is-show");
                    back.classList.remove("is-show");
                    curA = !curA;
                    dotEls.forEach((de, i) => de.classList.toggle("is-on", i === idx));
                };
                pre.src = nextUrl;
            };
            hvT = setTimeout(() => {
                if (seq !== hvSeq || !hvEl) return;
                step();
                hvSlideT = setInterval(step, 2200);
            }, 700);
        }
    }
    const FH_GAMES = 12;
    let fhAll = "", fhDay = { id: "", k: -1 };
    const COUNTRY = (() => { try { return new Intl.DisplayNames([TR ? "tr" : "en"], { type: "region" }); } catch (e) { return null; } })();
    const hrsTxt = (h) => T.uHrsVal(h >= 10 ? Math.round(h).toLocaleString(NUM) : h.toLocaleString(NUM, { maximumFractionDigits: 1 }));
    function line16(d) {
        const NS = "http://www.w3.org/2000/svg", sv = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
        sv.setAttribute("viewBox", "0 0 16 16");
        sv.setAttribute("aria-hidden", "true");
        p.setAttribute("d", d);
        sv.append(p);
        return sv;
    }
    function banLine(d, x) {
        const box = el("div", "sd-fd-hvu-ban"), list = [];
        if (x) {
            if (x.vac) list.push(T.uVac(x.vac)); else if (x.oldVac) list.push(T.uVacOld);
            if (x.game) list.push(T.uGameBan(x.game));
            if (x.trade) list.push(/^probation$/i.test(x.trade) ? T.uTradeProb : T.uTradeBan);
            (x.other || []).forEach((t) => list.push(t));
        }
        if (d && d.commBan) list.push(T.uCommBan);
        if (!list.length) {
            /* No answer from Steam must not look like "no bans" */
            if (x && x.none) { box.classList.add("is-none"); box.append(el("span", "", T.uNoBans)); }
            return box;
        }
        if (list.length > 1) box.classList.add("is-two");
        const t = el("span", "sd-fd-hvu-bans", list.join(" · "));
        box.append(line16("M8 1.8a6.2 6.2 0 1 0 0 12.4A6.2 6.2 0 0 0 8 1.8ZM3.7 3.7l8.6 8.6"), t);
        if (x && x.days >= 0) box.append(el("span", "sd-fd-hvu-when", T.uBanDays(x.days, list.length > 1 || x.vac < 0 || x.game < 0 || x.vac > 1 || x.game > 1)));
        return box;
    }
    function userCard(steamid, detail, hintMode, app, extra) {
        const d = detail || null, x = extra || null;
        const n0 = nameParts(steamid);
        const card = el("div", "sd-fd-hv is-user");
        card.setAttribute("role", "tooltip");

        const top = el("div", "sd-fd-hvu-top");
        const avw = el("div", "sd-fd-hvu-avw" + (d && d.inGame ? " is-ingame" : (d && d.online ? " is-online" : "")));
        avw.append(avatar((d && d.avatar) || n0.p.avatar, (d && d.name) || n0.first));
        if (d && d.frame) {
            const fr = el("img", "sd-fd-hvu-frame");
            fr.src = d.frame; fr.alt = ""; fr.decoding = "async";
            avw.append(fr);
        }
        const info = el("div", "sd-fd-hvu-id");
        const dispName = (d && d.name) ? clean(d.name) : (n0.first !== "—" ? n0.first : T.someone);
        const nameRow = el("div", "sd-fd-hvu-name");
        nameRow.append(el("b", "", dispName));
        const also = [(d && d.nick) || n0.p.nick || "", (x && x.real) || ""]
            .filter((n, i, l) => n && n !== dispName && !l.some((o, j) => j !== i && (o.length > n.length || (o === n && j < i)) && o.toLowerCase().indexOf(n.toLowerCase()) >= 0));
        if (also.length) nameRow.append(el("span", "sd-fd-hvu-nick", also.join(" · ")));
        if (d && (d.fav || d.isFriend)) nameRow.append(el("span", "sd-fd-hvu-rel" + (d.fav ? " is-fav" : ""), d.fav ? "★ " + T.uFavFriend : "✓ " + T.uFriendLbl));
        const line = el("div", "sd-fd-hvu-st"), bits = [];
        if (x && x.cc) {
            if (x.flag) { const f = el("img", "sd-fd-hvu-flag"); f.src = x.flag; f.alt = ""; line.append(f); }
            let c = x.cc;
            try { c = (COUNTRY && COUNTRY.of(x.cc)) || x.cc; } catch (e) {}
            bits.push(c);
        }
        if (d && d.since > 0) {
            const made = new Date(d.since * 1000), now = new Date();
            let months = (now.getFullYear() - made.getFullYear()) * 12 + (now.getMonth() - made.getMonth());
            if (now.getDate() < made.getDate()) months--;
            bits.push(T.uSince(Math.floor(months / 12), months));
        }
        line.append(el("span", "", bits.join(" · ")));
        info.append(nameRow, line);
        top.append(avw, info);
        if (d && d.level != null) top.append(el("span", "sd-fd-hvu-lvl", T.uLvl(d.level)));

        let now = null;
        if (d && d.inGame && d.inGame.name) {
            now = el("div", "sd-fd-hvu-now");
            if (/^https:\/\//.test(d.inGame.logo || "")) now.append(imgEl([d.inGame.logo]));
            const t = el("div", "");
            t.append(el("span", "", T.uPlaying), el("b", "", clean(d.inGame.name)));
            now.append(t);
        }

        const body = el("div", "sd-fd-hv-body");
        if (d && !d.privateGames && d.gamesCount > 0) {
            const here = app > 0 && d.byApp ? d.byApp.get(Number(app)) : null;
            if (here) {
                const r = el("div", "sd-fd-hvu-here");
                r.append(gameIcon(app), el("b", "", clean(here.name) || game(app).name), el("span", "is-h", hrsTxt(here.mins / 60)));
                if (here.ach) {
                    const a = el("span", "is-ach", here.ach[0] + "/" + here.ach[1]);
                    a.prepend(line16("M5 2.5h6v4a3 3 0 0 1-6 0zM5 3.5H2.8c0 2 .8 3 2.3 3.2M11 3.5h2.2c0 2-.8 3-2.3 3.2M8 9.5v2.5M5.5 13.5h5"));
                    a.setAttribute("aria-label", T.uAchs + " " + here.ach.join("/"));
                    r.append(a);
                }
                body.append(r);
            }
            const sum = el("div", "sd-fd-hvu-sum");
            const part = (v, w, cls) => { const p = el("span", cls || ""); p.append(el("b", "", v), " " + w); sum.append(p); };
            part(d.gamesCount.toLocaleString(NUM), T.uGames);
            if (d.perfect > 0) part(d.perfect.toLocaleString(NUM), T.uPerfect, "is-perf");
            if (d.totalHrs > 0) part(T.uHrsVal(d.totalHrs.toLocaleString(NUM)), T.uPlayed);
            body.append(sum);

            if (d.top.length) {
                const gl = el("div", "sd-fd-hvu-glist");
                gl.append(el("div", "sd-fd-hvu-gh", T.uTopH));
                d.top.forEach((g) => {
                    const gr = el("div", "sd-fd-hvu-grow"), m = el("div", "sd-fd-hvu-gm"), t = el("div", "sd-fd-hvu-gt"), bar = el("div", "sd-fd-hvu-bar"), fill = el("i", "");
                    t.append(el("span", "sd-fd-hvu-gn", clean(g.name) || ("App " + g.appid)));
                    if (g.hrs2w > 0) t.append(el("span", "sd-fd-hvu-late", T.uLately(g.hrs2w >= 10 ? Math.round(g.hrs2w).toLocaleString(NUM) : g.hrs2w.toLocaleString(NUM, { maximumFractionDigits: 1 }))));
                    t.append(el("span", "sd-fd-hvu-ghrs", hrsTxt(g.hrs)));
                    fill.style.width = Math.max(2, Math.round(100 * g.hrs / Math.max(1, d.top[0].hrs))) + "%";
                    bar.append(fill);
                    m.append(t, bar);
                    gr.append(gameIcon(g.appid, g), m);
                    gl.append(gr);
                });
                body.append(gl);
            }
            const late = d.recent.filter((g) => g.hrs2w >= 1 && !d.top.some((o) => o.appid === g.appid)).slice(0, 3);
            if (late.length) {
                const l = el("div", "sd-fd-hvu-lately");
                l.append(el("div", "sd-fd-hvu-gh", T.uLatelyH));
                late.forEach((g) => {
                    const row = el("div", "sd-fd-hvu-lrow");
                    row.append(gameIcon(g.appid, g), el("span", "is-n", clean(g.name)), el("span", "is-h", hrsTxt(g.hrs2w)));
                    l.append(row);
                });
                body.append(l);
            }
        } else if (d && d.privateGames) {
            body.append(el("div", "sd-fd-hvu-priv", T.uPrivate));
        }
        if (d && d.badge && d.badge.name && !/\/badges\/02_years\//.test(d.badge.icon || "")) {
            const bg = el("div", "sd-fd-hvu-badge");
            if (d.badge.icon) {
                const bi = el("img", "");
                bi.src = d.badge.icon; bi.alt = ""; bi.decoding = "async";
                bg.append(bi);
            }
            bg.append(el("span", "", clean(d.badge.name)));
            body.append(bg);
        }

        const foot = el("div", "sd-fd-hv-foot");
        if (d && d.sharedCount > 0 && String(steamid) !== currentUid()) {
            const co = el("span", "sd-fd-hvu-common");
            (d.both || []).forEach((id) => co.append(gameIcon(id)));
            co.append(el("span", "", T.uSharedN(d.sharedCount.toLocaleString(NUM))));
            foot.append(co);
        }
        if (hintMode !== "none") foot.append(el("span", "sd-fd-hv-hint", hintMode === "filter" ? T.uFilterHint : T.uOpenProfile));

        card.append(top);
        if (now) card.append(now);
        card.append(banLine(d, x));
        if (body.childNodes.length) card.append(body);
        if (foot.childNodes.length) card.append(foot);
        card.querySelectorAll("img").forEach((i) => { i.loading = "eager"; });
        return card;
    }
    function hoverShowUser(target, steamid, detail) {
        if (!page || away || pop || !target || !target.isConnected) return;
        hoverHide();
        const F = FD(), hint = target.dataset.hoverHint || "";
        const x = F && F.userExtraSync ? F.userExtraSync(steamid) : null;
        const card = userCard(steamid, detail, hint, 0, x);
        hvTarget = target;
        hvEl = card;
        page.append(hvEl);
        hoverPlace();
        if (x || !F || !F.userExtra) return;
        F.userExtra(steamid).then((v) => {
            if (hvEl !== card || !card.isConnected) return;
            const n = userCard(steamid, detail, hint, 0, v || { none: true });
            [".sd-fd-hvu-id", ".sd-fd-hvu-ban"].forEach((q) => card.querySelector(q).replaceWith(n.querySelector(q)));
            hoverPlace();
        });
    }
    /* The card on an achievement. info is read when it opens: names can arrive after the row is drawn. */
    const achOn = new WeakMap();
    const bandOf = (p) => (p < 10 ? 0 : p < 25 ? 1 : p < 50 ? 2 : 3);
    const rateTxt = (p) => T.pctN(p.toLocaleString(NUM, { maximumFractionDigits: p < 0.1 ? 2 : p < 10 ? 1 : 0 }));
    const onCard = (node, card) => { node.dataset.hoverAch = "1"; achOn.set(node, card); };
    const onAch = (node, info) => onCard(node, () => achCard(info()));
    function achCard(a) {
        const card = el("div", "sd-fd-hv is-ach"), top = el("div", "sd-fd-hva-top"), ic = el("span", "sd-fd-achi"), tx = el("div", "sd-fd-hva-tx"), F = FD(), g = game(a.app);
        card.setAttribute("role", "tooltip");
        if (a.icon && F) ic.append(imgEl([F.achIcon(a.app, a.icon)]));
        tx.append(el("b", "", a.name));
        if (a.desc) tx.append(el("span", "", a.desc));
        if (a.hidden) tx.append(el("small", "", T.achHidden));
        top.append(ic, tx);
        card.append(top);
        const p = a.pct == null ? NaN : Number(a.pct);
        if (p >= 0) {
            const box = el("div", "sd-fd-hva-rate is-b" + bandOf(p)), line = el("div", "sd-fd-hva-line"), bar = el("div", "sd-fd-hva-bar"), fill = el("i", "");
            line.append(el("b", "", rateTxt(p)), el("span", "", T.achHave), el("em", "", T.achBand[bandOf(p)]));
            fill.style.width = Math.max(1.5, Math.min(100, p)) + "%";
            bar.append(fill);
            box.append(line, bar);
            card.append(box);
        }
        const foot = el("div", "sd-fd-hv-foot"), gm = el("span", "sd-fd-hva-game");
        gm.append(gameIcon(a.app), el("span", "", g.name));
        foot.append(gm);
        if (a.t > 0) foot.append(el("span", "sd-fd-hv-hint", new Date(a.t * 1000).toLocaleString(NUM, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })));
        card.append(foot);
        card.querySelectorAll("img").forEach((i) => { i.loading = "eager"; });
        return card;
    }
    /* Someone's time in a game: two weeks can look short beside a rare achievement */
    function timeCard(g, new_, total) {
        const card = el("div", "sd-fd-hv is-time"), top = el("div", "sd-fd-hva-game"), n = (v) => v.toLocaleString(NUM), all = total && total.ach;
        card.setAttribute("role", "tooltip");
        top.append(gameIcon(g.appid, g), el("span", "", clean(g.name) || game(g.appid).name));
        card.append(top);
        const row = (k, v) => { const r = el("div", "sd-fd-hvt"); r.append(el("span", "", k), el("b", "", v)); card.append(r); };
        row(T.fhTwo, hrsTxt(Math.max(0.1, g.hrs2w)) + (new_ ? " · " + n(new_) + " " + T.fhAch(new_) : ""));
        row(T.fhTotal, hrsTxt(Math.max(0.1, g.hrs2w, total ? total.mins / 60 : g.hrs)) + (all ? " · " + n(all[0]) + "/" + n(all[1]) + " " + T.fhAch(2) : ""));
        card.querySelectorAll("img").forEach((i) => { i.loading = "eager"; });
        return card;
    }
    window.__sdUserCard = async (steamid, hint, app, full) => {
        const F = FD();
        if (!F || !F.userDetail) return null;
        const after = (ms) => new Promise((res) => setTimeout(() => res(null), ms));
        const d = await Promise.race([F.userDetail(steamid), after(2500)]);
        if (!d) return null;
        let x = F.userExtraSync(steamid);
        if (!x && full) x = (await Promise.race([F.userExtra(steamid), after(12000)])) || { none: true };
        return { html: userCard(steamid, d, hint, app, x).outerHTML, more: !x && !full };
    };
    function bindHover() {
        if (!page) return;
        page.addEventListener("pointerover", (e) => {
            const el0 = e.target && e.target.closest ? e.target.closest("[data-hover-app], [data-hover-user], [data-hover-ach]") : null;
            if (!el0) { if (hvTarget) hoverHide(); return; }
            const uid = el0.dataset.hoverUser || "";
            const id = uid ? 0 : Number(el0.dataset.hoverApp || 0);
            const ach = achOn.get(el0);
            if ((!uid && !id && !ach) || (el0 === hvTarget && (hvEl || hvT || hvPreT))) return;
            clearTimeout(hvT); hvT = 0;
            clearTimeout(hvPreT); hvPreT = 0;
            clearInterval(hvSlideT); hvSlideT = 0;
            if (hvEl) { hvEl.remove(); hvEl = null; }
            hvTarget = el0;
            const mySeq = ++hvSeq;
            const F = FD();
            if (ach) {
                hvT = setTimeout(() => {
                    hvT = 0;
                    if (mySeq !== hvSeq || !el0.isConnected || pop || away) return;
                    hvEl = ach();
                    page.append(hvEl);
                    hoverPlace();
                }, 300);
                return;
            }
            if (uid) {
                let userP = null;
                const cachedU = F && F.userDetailSync ? F.userDetailSync(uid) : null;
                if (!cachedU && F && F.userDetail) {
                    hvPreT = setTimeout(() => {
                        hvPreT = 0;
                        if (mySeq !== hvSeq || !el0.isConnected) return;
                        userP = F.userDetail(uid);
                        userP.then((d) => { if (d && mySeq === hvSeq) userCard(uid, d, "none", 0, null); }, () => {});
                    }, 120);
                }
                hvT = setTimeout(() => {
                    hvT = 0;
                    if (mySeq !== hvSeq || !el0.isConnected) return;
                    const ready = F && F.userDetailSync ? F.userDetailSync(uid) : null;
                    if (ready) { hoverShowUser(el0, uid, ready); return; }
                    if (!F || !F.userDetail) { hoverShowUser(el0, uid, null); return; }
                    const p = userP || F.userDetail(uid);
                    Promise.race([p, new Promise((res) => setTimeout(() => res(null), 1300))]).then((d) => {
                        if (mySeq !== hvSeq || !el0.isConnected) return;
                        hoverShowUser(el0, uid, d);
                    });
                }, 520);
                return;
            }
            let detailP = null;
            const cached = F && F.gameDetailSync ? F.gameDetailSync(id) : null;
            if (!cached && F && F.gameDetail) {
                hvPreT = setTimeout(() => {
                    hvPreT = 0;
                    if (mySeq !== hvSeq || !el0.isConnected) return;
                    detailP = F.gameDetail(id);
                }, 120);
            }
            hvT = setTimeout(() => {
                hvT = 0;
                if (mySeq !== hvSeq || !el0.isConnected) return;
                const ready = F && F.gameDetailSync ? F.gameDetailSync(id) : null;
                if (ready) { hoverShow(el0, id, ready); return; }
                if (!F || !F.gameDetail) { hoverShow(el0, id, null); return; }
                const p = detailP || F.gameDetail(id);
                Promise.race([p, new Promise((res) => setTimeout(() => res(null), 900))]).then((d) => {
                    if (mySeq !== hvSeq || !el0.isConnected) return;
                    hoverShow(el0, id, d);
                });
            }, 520);
        });
        page.addEventListener("pointerout", (e) => {
            if (!hvTarget) return;
            const rel = e.relatedTarget;
            if (rel && hvTarget.contains(rel)) return;
            hoverHide();
        });
        page.addEventListener("pointerdown", () => hoverHide(), true);
        if (scroll) scroll.addEventListener("scroll", () => { if (hvTarget || hvEl) hoverHide(); }, { passive: true });
    }

    function openGame(id) {
        if (owned(id) && HOST) steamURL("steam://nav/games/details/" + id);
        else if (owned(id)) { try { history().push("/library/app/" + id); } catch (e) {} }
        else web("https://store.steampowered.com/app/" + id + "/");
    }

    function gameRow(id, price) {
        const g = game(id);
        const r = btn("sd-fd-grow2" + (g.own ? " is-own" : g.wish ? " is-wish" : ""), "", null, (e) => { e.stopPropagation(); openGame(id); });
        r.setAttribute("aria-label", g.name + (g.own ? " · " + T.inLib : g.wish ? " · " + T.onWish : ""));
        if (id) r.dataset.hoverApp = String(id);
        const art = el("span", "sd-fd-grart", ini(g.name));
        art.append(imgEl([g.header]));
        const tx = el("span", "sd-fd-grt");
        const gone = !g.own && asked.has(Number(id)) && !askingGames && (!g.name || /^App \d+$/.test(g.name));
        tx.append(el("b", gone ? "is-gone" : "", gone ? T.notInStore : g.name || "…"));
        if (gone) r.removeAttribute("data-hover-app");
        r.append(art, tx);
        if (g.own) r.append(gmark("ok", "is-own", T.inLib));
        else if (g.wish) r.append(gmark("k_wish", "is-wish", T.onWish));
        if (!price) return r;
        const pr = el("span", "sd-fd-gcp");
        if (g.free) pr.append(el("span", "", T.free));
        else if (g.price) {
            pr.append(el("span", "", g.price));
            if (g.cut) pr.append(el("s", "", g.was), el("span", "sd-fd-cut", "-" + g.cut + "%"));
            appendTry(pr, g.price, g.cut ? g.was : "");
        } else if (g.soon) pr.append(el("span", "sd-fd-soon", soonLabel(g, true)));
        else if (g.delisted && !gone) pr.append(el("span", "sd-fd-nobuy is-delisted", T.delisted));
        else if (g.nobuy && !gone) pr.append(el("span", "sd-fd-nobuy", T.noBuy));
        if (pr.childNodes.length) tx.append(pr);
        return r;
    }
    function gameList(ids, st0, price) {
        const box = el("div", "sd-fd-glist");
        const lim0 = 6;
        const draw = () => {
            box.textContent = "";
            const shownN = Math.min(ids.length, st0.n || lim0);
            const visIds = ids.slice(0, shownN);
            visIds.forEach((id) => box.append(gameRow(id, price)));
            const F = FD();
            if (F && F.prefetchDetails && visIds.length) F.prefetchDetails(visIds);
            if (ids.length > lim0) {
                const row = el("div", "sd-fd-gmore");
                if (shownN < ids.length) row.append(btn("sd-fd-link", T.moreGames(Math.min(24, ids.length - shownN)), null, (e) => { e.stopPropagation(); st0.n = shownN + 24; draw(); }));
                if (st0.n && !st0.row) row.append(btn("sd-fd-link", T.showLess, null, (e) => { e.stopPropagation(); st0.n = 0; draw(); }));
                box.append(row);
            }
        };
        draw();
        const want = ids.filter((a) => a && !asked.has(a));
        if (want.length) askGames(want, () => { gmemo.clear(); if (box.isConnected) draw(); });
        return box;
    }

    function packBlock(x, st0) {
        const pk = x.info;
        const pName = clean(pk.name);
        const mainApp = x.apps && x.apps.length ? x.apps[0] : 0;
        const F = FD();
        if (mainApp && F && F.prefetchDetails) F.prefetchDetails([mainApp]);
        if (st0.open === undefined) st0.open = false;
        const b = el("div", "sd-fd-packrow" + (st0.open ? " is-open" : ""));
        const draw = () => {
            const mine = packOwned(x);
            b.textContent = "";
            b.classList.toggle("is-open", !!st0.open);
            const main = el("div", "sd-fd-packmain");
            const go = btn("sd-fd-packgo", "", null, (e) => { e.stopPropagation(); web("https://store.steampowered.com/sub/" + x.pkg + "/"); });
            go.setAttribute("aria-label", pName + " · " + T.pack);
            if (mainApp) {
                go.dataset.hoverApp = String(mainApp);
                go.dataset.hoverPkg = String(x.pkg);
                go.dataset.hoverPkgN = String(x.apps.length);
            }
            const art = el("span", "sd-fd-packart", ini(pName));
            const srcs = [pk.header, x.apps.length ? game(x.apps[0]).header : ""].filter(Boolean);
            if (srcs.length) art.append(imgEl(srcs));
            const tx = el("span", "sd-fd-packt" + (mine ? " is-own" : ""));
            const meta = el("span", "sd-fd-packm");
            meta.append(el("span", "sd-fd-packtag", T.pack));
            tx.append(el("b", "", pName), meta);
            go.append(art, tx);
            const pr = el("span", "sd-fd-gcp sd-fd-packp");
            if (pk.cut) pr.append(el("span", "sd-fd-cut", "-" + pk.cut + "%"), el("s", "", pk.was));
            if (pk.price) { pr.append(el("span", "", pk.price)); appendTry(pr, pk.price, pk.cut ? pk.was : ""); }
            const tog = btn("sd-fd-packtog", "", null, (e) => {
                e.stopPropagation();
                st0.open = !st0.open;
                draw();
            });
            tog.setAttribute("aria-expanded", st0.open ? "true" : "false");
            tog.append(el("span", "", T.packN(x.apps.length)), icon("chevd", "sd-fd-dn"));
            main.append(go, pr);
            if (x.apps.length > 1) main.append(tog);
            if (mine) main.append(gmark("ok", "is-own", T.inLib));
            b.append(main);
            if (st0.open) {
                const sub = el("div", "sd-fd-packbody");
                sub.append(gameList(x.apps, st0, true));
                b.append(sub);
            }
        };
        draw();
        return b;
    }

    const askedBn = new Set();
    function bundleOf(id) { const F = FD(); return F && F.bundle ? F.bundle(id) : null; }
    function bundleBlock(bId, st0) {
        const b = el("div", "sd-fd-packrow is-bundle" + (st0.open ? " is-open" : ""));
        const F = FD();
        const draw = () => {
            b.textContent = "";
            b.classList.toggle("is-open", !!st0.open);
            const bn = bundleOf(bId);
            if (!bn) {
                const go = btn("sd-fd-packgo", "", null, (e) => { e.stopPropagation(); web("https://store.steampowered.com/bundle/" + bId + "/"); });
                go.append(el("span", "sd-fd-packt", "Bundle #" + bId));
                const main = el("div", "sd-fd-packmain"); main.append(go); b.append(main);
                return;
            }
            if (bn.hidden || !bn.name) { b.hidden = true; return; }
            b.hidden = false;
            const bName = clean(bn.name);
            const apps = (bn.apps || []).filter((a) => a && !game(a).hidden);
            const mainApp = apps[0] || (bn.apps && bn.apps[0]) || 0;
            if (mainApp && F && F.prefetchDetails) F.prefetchDetails([mainApp]);
            const main = el("div", "sd-fd-packmain");
            const go = btn("sd-fd-packgo", "", null, (e) => { e.stopPropagation(); web("https://store.steampowered.com/bundle/" + bId + "/"); });
            go.setAttribute("aria-label", bName + " · " + T.bundle);
            const art = el("span", "sd-fd-packart", ini(bName));
            const srcs = [bn.header, mainApp ? game(mainApp).header : ""].filter(Boolean);
            if (srcs.length) art.append(imgEl(srcs));
            const tx = el("span", "sd-fd-packt");
            const meta = el("span", "sd-fd-packm");
            meta.append(el("span", "sd-fd-packtag is-bundle", T.bundle));
            tx.append(el("b", "", bName), meta);
            go.append(art, tx);
            const pr = el("span", "sd-fd-gcp sd-fd-packp");
            if (bn.cut) pr.append(el("span", "sd-fd-cut", "-" + bn.cut + "%"), bn.was ? el("s", "", bn.was) : "");
            if (bn.price) { pr.append(el("span", "", bn.price)); appendTry(pr, bn.price, bn.cut ? bn.was : ""); }
            main.append(go, pr);
            if (apps.length) {
                const tog = btn("sd-fd-packtog", "", null, (e) => { e.stopPropagation(); st0.open = !st0.open; draw(); });
                tog.setAttribute("aria-expanded", st0.open ? "true" : "false");
                tog.append(el("span", "", T.packN(apps.length)), icon("chevd", "sd-fd-dn"));
                main.append(tog);
            }
            b.append(main);
            if (st0.open && apps.length) {
                const sub = el("div", "sd-fd-packbody");
                sub.append(gameList(apps, st0, true));
                b.append(sub);
            }
        };
        draw();
        if (!bundleOf(bId) && !askedBn.has(bId) && F && F.bundles) {
            askedBn.add(bId);
            F.bundles([bId]).then(() => {
                const bn = bundleOf(bId);
                const want = bn && bn.apps ? bn.apps.filter((a) => a && !asked.has(a)) : [];
                if (want.length) askGames(want, () => { gmemo.clear(); if (b.isConnected) draw(); });
                if (b.isConnected) draw();
            }, () => {});
        }
        return b;
    }

    const openPosts = new Set();
    let sheetEl = null;
    let sheetOpener = null;
    function closeSheet(restore) {
        if (!sheetEl) return;
        const opener = sheetOpener;
        sheetOpener = null;
        hoverHide();
        sheetEl.remove();
        sheetEl = null;
        if (restore && opener && opener.isConnected && typeof opener.focus === "function") {
            try { opener.focus(); } catch (e) {}
        }
    }
    function clanImgUrl(u) {
        return String(u || "").trim().replace(/^["']|["']$/g, "")
            .replace(/\{STEAM_CLAN_(?:LOC_)?IMAGE\}/gi, "https://clan.fastly.steamstatic.com/images");
    }
    function appendBBInline(parent, text, inLink, depth) {
        const s = String(text || "");
        const unesc = (x) => x.replace(/\[\/?(?:b|i|u|strike|spoiler)\]/gi, "").replace(/\uE001/g, "[").replace(/\uE002/g, "]");
        if ((depth || 0) > 16) { parent.append(unesc(s)); return; }
        const re = /\[(b|i|u|strike|spoiler)\]([\s\S]*?)\[\/\1\]|\[url=(?:"([^"]+)"|'([^']+)'|([^\]]+))\]([\s\S]*?)\[\/url\]|(https?:\/\/[^\s<>"'()[\]{}]+)/gi;
        let last = 0, m;
        while ((m = re.exec(s))) {
            if (m.index > last) parent.append(unesc(s.slice(last, m.index)));
            if (m[1]) {
                const tagN = m[1].toLowerCase();
                if (tagN === "spoiler") {
                    const sp = btn("sd-fd-bbsp", "", T.spoilerTip, (e) => { e.stopPropagation(); sp.classList.toggle("is-shown"); });
                    appendBBInline(sp, m[2], inLink, (depth || 0) + 1);
                    parent.append(sp);
                } else {
                    const node = el(tagN === "strike" ? "s" : tagN === "b" ? "strong" : tagN === "i" ? "em" : "span", tagN === "u" ? "sd-fd-bbu" : "");
                    appendBBInline(node, m[2], inLink, (depth || 0) + 1);
                    parent.append(node);
                }
            } else if (m[3] || m[4] || m[5]) {
                const href = unesc((m[3] || m[4] || m[5]).trim());
                if (inLink || !/^https?:\/\//i.test(href)) {
                    appendBBInline(parent, m[6] || href, true, (depth || 0) + 1);
                } else {
                    const appM = /^https?:\/\/store\.steampowered\.com\/app\/(\d+)/i.exec(href);
                    const a = btn("sd-fd-inlink", "", href, (e) => { e.stopPropagation(); if (appM) openGame(Number(appM[1])); else web(href); });
                    if (appM) a.dataset.hoverApp = appM[1];
                    appendBBInline(a, m[6] || href, true, (depth || 0) + 1);
                    parent.append(a);
                }
            } else if (m[7]) {
                let raw = unesc(m[7]), tail = "";
                while (/[.,!?;:]$/.test(raw)) { tail = raw.slice(-1) + tail; raw = raw.slice(0, -1); }
                if (inLink) {
                    parent.append(raw);
                } else {
                    const appM = /^https?:\/\/store\.steampowered\.com\/app\/(\d+)/i.exec(raw);
                    const a = btn("sd-fd-inlink", raw, raw, (e) => { e.stopPropagation(); if (appM) openGame(Number(appM[1])); else web(raw); });
                    if (appM) a.dataset.hoverApp = appM[1];
                    parent.append(a);
                }
                if (tail) parent.append(tail);
            }
            last = re.lastIndex;
        }
        if (last < s.length) parent.append(unesc(s.slice(last)));
    }
    function tagLines(s, depth) {
        if ((depth || 0) > 6) return s;
        return s.replace(/\[(b|i|u|strike|spoiler)\]([\s\S]*?)\[\/\1\]/gi, (all, t, inner) => {
            if (inner.indexOf("\n") < 0) return all;
            return tagLines(inner, (depth || 0) + 1).split(/(\n+)/).map((x) => (x.trim() ? "[" + t + "]" + x + "[/" + t + "]" : x)).join("");
        });
    }
    function renderBB(rawBB, st0) {
        const root_ = el("div", "sd-fd-bb");
        const s0 = st0 || { pk: {}, bn: {}, buy: { n: 0 } };
        s0.pk = s0.pk || {}; s0.bn = s0.bn || {}; s0.buy = s0.buy || { n: 0 };
        const cleanBB = String(rawBB || "")
            .replace(/\r\n?/g, "\n")
            .replace(/\\\[/g, "\uE001")
            .replace(/\\\]/g, "\uE002")
            .replace(/\[\/?noparse\]/gi, "")
            .replace(/\[p(?:\s+[^\]]*)?\]\s*/gi, "\n\n")
            .replace(/\s*\[\/p\]/gi, "\n\n")
            .replace(/\[table\]([\s\S]*?)\[\/table\]/gi, (_, inner) => "\n" + inner.replace(/\[\/?t[rhd]\]/gi, " ") + "\n");

        const BLOCK_RE = /\[(h[1-6])\]([\s\S]*?)\[\/\1\]|\[hr\](?:\s*\[\/hr\])?|\[quote(?:=[^\]]*)?\]([\s\S]*?)\[\/quote\]|\[code\]([\s\S]*?)\[\/code\]|\[(o?list)\]([\s\S]*?)\[\/\5\]|\[carousel\]([\s\S]*?)\[\/carousel\]|\[previewyoutube=(?:"([^"]+)"|'([^']+)'|([^\]]+))\](?:[\s\S]*?)\[\/previewyoutube\]|\[img([^\]]*)\]([\s\S]*?)\[\/img\]|\[dynamiclink\s+href=(?:"([^"]+)"|'([^']+)'|([^\]]+))\](?:[\s\S]*?)\[\/dynamiclink\]/gi;

        let pendingApps = [];
        const flushApps = () => {
            if (!pendingApps.length) return;
            const ids = uniq(pendingApps);
            pendingApps = [];
            root_.append(gameList(ids, { n: 24 }, true));
        };
        const imgAttrSrc = (attrs, inner) => {
            const sm = /\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s\]]+))/i.exec(attrs || "");
            return (sm && (sm[1] || sm[2] || sm[3])) || inner || "";
        };
        const makeImg = (src) => {
            const u = clanImgUrl(src);
            if (!u || !/^https?:\/\//i.test(u)) return null;
            const b = btn("sd-fd-bbimg", "", null, (e) => { e.stopPropagation(); web(u); });
            b.append(imgEl([u]));
            return b;
        };
        const pushText = (chunk) => {
            const stripped = chunk.replace(/\[\/?[a-z0-9*]+(?:[\s=][^\]]*)?\]/gi, (tok) => /^\[\/?(?:b|i|u|strike|spoiler|url(?:=[^\]]*)?)\]$/i.test(tok) ? tok : "");
            const paras = tagLines(stripped).split(/\n{2,}/).map((x) => x.trim()).filter(Boolean);
            if (!paras.length) return;
            flushApps();
            paras.forEach((para) => {
                const lines = para.split("\n").map((ln) => ln.trim()).filter(Boolean);
                let p = null;
                const flushP = () => { if (p && p.textContent.trim()) root_.append(p); p = null; };
                lines.forEach((ln) => {
                    if (/^\{STEAM_CLAN_(?:LOC_)?IMAGE\}\/[^\s"'<>]+$/i.test(ln)) {
                        flushP();
                        const node = makeImg(ln);
                        if (node) root_.append(node);
                        return;
                    }
                    if (!p) p = el("p", "sd-fd-bbp");
                    else p.append(document.createElement("br"));
                    appendBBInline(p, ln);
                });
                flushP();
            });
        };

        let last = 0, m;
        while ((m = BLOCK_RE.exec(cleanBB))) {
            if (m.index > last) pushText(cleanBB.slice(last, m.index));
            if (m[1]) {
                flushApps();
                const lvl = Math.min(3, Number(m[1].slice(1)) || 2);
                const h = el("h3", "sd-fd-bbh is-" + lvl);
                appendBBInline(h, m[2].replace(/\[\/?[a-z0-9]+(?:=[^\]]*)?\]/gi, "").trim());
                if (h.textContent.trim()) root_.append(h);
            } else if (/^\[hr\]/i.test(m[0])) {
                flushApps();
                root_.append(el("hr", "sd-fd-bbhr"));
            } else if (m[3] != null) {
                flushApps();
                const q = el("blockquote", "sd-fd-bbq");
                appendBBInline(q, m[3].trim());
                if (q.textContent.trim()) root_.append(q);
            } else if (m[4] != null) {
                flushApps();
                root_.append(el("pre", "sd-fd-bbcode", m[4].replace(/\uE001/g, "[").replace(/\uE002/g, "]").trim()));
            } else if (m[5]) {
                flushApps();
                const ul = el(m[5].toLowerCase() === "olist" ? "ol" : "ul", "sd-fd-bblist");
                m[6].split(/\[\*\]/i).map((x) => x.replace(/\[\/?(?:\*|o?list)\]/gi, "").trim()).filter(Boolean).forEach((item) => {
                    const li = el("li", "");
                    appendBBInline(li, item);
                    if (li.textContent.trim()) ul.append(li);
                });
                if (ul.children.length) root_.append(ul);
            } else if (m[7] != null) {
                flushApps();
                const gal = el("div", "sd-fd-bbgal");
                const ire = /\[img([^\]]*)\]([\s\S]*?)\[\/img\]/gi;
                let im;
                while ((im = ire.exec(m[7]))) {
                    const node = makeImg(imgAttrSrc(im[1], im[2]));
                    if (node) gal.append(node);
                }
                if (gal.children.length) root_.append(gal);
            } else if (m[8] || m[9] || m[10]) {
                flushApps();
                const rawYt = (m[8] || m[9] || m[10]).split(";")[0].trim();
                if (/^[a-zA-Z0-9_-]{6,20}$/.test(rawYt)) {
                    const yt = btn("sd-fd-bbyt", "", T.watchYT, (e) => { e.stopPropagation(); web("https://www.youtube.com/watch?v=" + rawYt); });
                    yt.append(imgEl(["https://i.ytimg.com/vi/" + rawYt + "/hqdefault.jpg"]), el("span", "sd-fd-bbyt-play", "▶ " + T.watchYT));
                    root_.append(yt);
                }
            } else if (m[11] != null || m[12] != null) {
                flushApps();
                const node = makeImg(imgAttrSrc(m[11], m[12]));
                if (node) root_.append(node);
            } else if (m[13] || m[14] || m[15]) {
                const href = (m[13] || m[14] || m[15]).trim();
                const sm = /store\.steampowered\.com\/(app|sub|bundle)\/(\d+)/i.exec(href);
                if (sm) {
                    const kind = sm[1].toLowerCase(), id = Number(sm[2]);
                    if (kind === "app") {
                        pendingApps.push(id);
                    } else if (kind === "sub") {
                        flushApps();
                        const wrap = el("div", "sd-fd-bbemb");
                        const drawPk = () => {
                            wrap.textContent = "";
                            const pk = packOf(id);
                            if (pk && !pk.hidden && pk.name) {
                                const pkApps = (pk.apps || []).filter((a) => a && !game(a).hidden);
                                wrap.append(packBlock({ pkg: id, info: pk, apps: pkApps.length ? pkApps : (pk.apps || []) }, s0.pk[id] || (s0.pk[id] = { n: 0, open: false })));
                            } else {
                                const lnk = btn("sd-fd-inlink", href, href, (e) => { e.stopPropagation(); web(href); });
                                wrap.append(lnk);
                            }
                        };
                        drawPk();
                        const F = FD();
                        if (!packOf(id) && !askedPk.has(id) && F && F.packages) {
                            askedPk.add(id);
                            F.packages([id]).then(() => { if (wrap.isConnected) drawPk(); }, () => {});
                        }
                        root_.append(wrap);
                    } else if (kind === "bundle") {
                        flushApps();
                        root_.append(bundleBlock(id, s0.bn[id] || (s0.bn[id] = { n: 0, open: false })));
                    }
                } else {
                    flushApps();
                    const p = el("p", "sd-fd-bbp");
                    p.append(btn("sd-fd-inlink", href, href, (e) => { e.stopPropagation(); web(href); }));
                    root_.append(p);
                }
            }
            last = BLOCK_RE.lastIndex;
        }
        if (last < cleanBB.length) pushText(cleanBB.slice(last));
        flushApps();
        return root_;
    }

    function fillReader(box, loadP, fallbackSum, onNative, onCollapse, st0, showHero, titleEl, pic) {
        box.textContent = "";
        const loadingEl = el("p", "sd-fd-msg sd-fd-rd-load", T.loadingPost);
        box.append(loadingEl);
        Promise.resolve(loadP).catch(() => null).then((ev) => {
            if (!box.isConnected) return;
            box.textContent = "";
            if (showHero && ev && ev.img) {
                const hero = el("div", "sd-fd-rd-hero");
                hero.append(imgEl([ev.img]));
                box.append(hero);
            }
            const picName = pic ? String(pic).split("?")[0].split("/").pop() : "";
            if (picName && String((ev && ev.body) || "").indexOf(picName) < 0) {
                const ph = el("div", "sd-fd-rd-pic"), im = imgEl([pic]);
                im.addEventListener("load", () => { if (im.naturalWidth < 300) ph.remove(); });
                im.addEventListener("error", () => { if (!im.isConnected) ph.remove(); });
                ph.append(im);
                box.append(ph);
            }
            const subEl = ev && ev.sub ? el("p", "sd-fd-rd-sub", strip(ev.sub)) : null;
            const bodyTxt = (ev && ev.body) || fallbackSum || "";
            const bbEl = bodyTxt ? renderBB(bodyTxt, st0) : null;
            if (subEl) box.append(subEl);
            if (bbEl) box.append(bbEl);
            const foot = el("div", "sd-fd-rd-foot");
            const extB = btn("sd-fd-link sd-fd-rd-steam", "", null, (e) => { e.stopPropagation(); onNative(); });
            extB.append(el("span", "", T.openInSteam), icon("ext"));
            const clB = btn("sd-fd-btn sd-fd-rd-close", showHero ? T.close : T.collapsePost, null, (e) => { e.stopPropagation(); onCollapse(); });
            foot.append(extB, clB);
            box.append(foot);
        });
    }
    function mountInlineNews(cell, cardBtn, n) {
        cell.classList.add("is-expanded");
        cardBtn.setAttribute("aria-expanded", "true");
        let rd = cell.querySelector(":scope > .sd-fd-reader");
        if (rd) return;
        rd = el("div", "sd-fd-reader");
        cell.append(rd);
        const F = FD();
        const loadP = F && F.eventBody ? F.eventBody(n.gid) : Promise.resolve(null);
        const titleEl = cardBtn.querySelector(".sd-fd-title");
        fillReader(rd, loadP, n.sum, () => openPost(n), () => {
            openPosts.delete("n:" + n.gid);
            cell.classList.remove("is-expanded");
            cardBtn.setAttribute("aria-expanded", "false");
            rd.remove();
        }, cardState("n:" + n.gid), false, titleEl, n.steam ? "" : n.img);
    }
    function toggleInlineNews(cell, cardBtn, n) {
        const key = "n:" + n.gid;
        if (openPosts.has(key)) {
            openPosts.delete(key);
            cell.classList.remove("is-expanded");
            cardBtn.setAttribute("aria-expanded", "false");
            const rd = cell.querySelector(":scope > .sd-fd-reader");
            if (rd) rd.remove();
        } else {
            openPosts.add(key);
            mountInlineNews(cell, cardBtn, n);
        }
    }
    function openNewsSheet(n) {
        const opener = document.activeElement;
        closeSheet();
        if (!page) return;
        sheetOpener = opener;
        hoverHide();
        const g = n.appid ? game(n.appid) : { name: n.source || "Steam", header: game(593110).header, icon: game(593110).icon };
        const bg = el("div", "sd-fd-sheet-bg");
        bg.addEventListener("click", (e) => { if (e.target === bg) closeSheet(); });
        const sh = el("article", "sd-fd-sheet");
        sh.setAttribute("role", "dialog");
        sh.setAttribute("aria-label", n.name);
        const hd = el("header", "sd-fd-sheet-h");
        const meta = el("div", "sd-fd-sheet-meta");
        const gr = el("span", "sd-fd-game");
        gr.append(gameIcon(n.appid || 593110), el("span", "sd-fd-gn", g.name));
        meta.append(gr, el("span", "sd-fd-when", ago(n.t)), tag(n.tl, n.kind === "major" ? "is-major" : ""));
        const xB = btn("sd-fd-btn sd-fd-sq sd-fd-x", "✕", T.close, closeSheet);
        hd.append(meta, xB);
        const h2 = el("h2", "sd-fd-sheet-t", n.name);
        const body = el("div", "sd-fd-sheet-b");
        sh.append(hd, h2, body);
        bg.append(sh);
        page.append(bg);
        sheetEl = bg;
        const F = FD();
        const loadP = F && F.eventBody ? F.eventBody(n.gid) : Promise.resolve(null);
        fillReader(body, loadP, n.sum, () => { closeSheet(); openPost(n); }, closeSheet, cardState("n:" + n.gid), true, h2);
    }

    const openCards = new Map();
    function cardState(id) {
        let s = openCards.get(id);
        if (!s) { s = { rows: {}, buy: { n: 0 }, more: {}, pk: {}, shown: new Set() }; openCards.set(id, s); }
        return s;
    }
    function resetOpen() { openCards.forEach((s) => { s.rows = {}; s.buy = { n: 0 }; s.more = {}; s.pk = {}; }); }
    function partsOf(ps) {
        const by = {};
        ps.forEach((p) => { (by[p.kind] = by[p.kind] || []).push(p); });
        return by;
    }
    function uniq(a) { return Array.from(new Set(a.filter(Boolean))); }
    function buyApps(l) {
        const all = uniq(l.reduce((a, p) => a.concat(p.apps && p.apps.length ? p.apps : [p.app]), []));
        const shown_ = all.filter((a) => !game(a).hidden);
        return shown_.length ? shown_ : all;
    }
    function packOf(id) { const F = FD(); return F && F.pack ? F.pack(id) : null; }
    function normName(x) { return String(x || "").toLowerCase().replace(/[™®©]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim(); }
    function buyGroups(l) {
        const packs_ = [], byPk = new Map();
        let loose = [];
        l.forEach((p) => {
            const apps = buyApps([p]);
            const k = Number(p.pkg || 0);
            const pk = k ? packOf(k) : null;
            const one = apps.length === 1 ? game(apps[0]) : null;
            const isPack = !!(pk && pk.name && !pk.hidden && (apps.length >= 2 || (one && one.name && normName(one.name) !== normName(pk.name))));
            if (!isPack) { loose = loose.concat(apps); return; }
            let g = byPk.get(k);
            if (!g) { g = { pkg: k, info: pk, apps: [] }; byPk.set(k, g); packs_.push(g); }
            g.apps = uniq(g.apps.concat(apps));
        });
        const inPack = new Set(packs_.reduce((a, g) => a.concat(g.apps), []));
        return { packs: packs_, loose: uniq(loose).filter((a) => !inPack.has(a)) };
    }
    const packOwned = (x) => uniq(x.apps.concat((x.info && x.info.apps) || [])).every((a) => game(a).own);
    const askedPk = new Set();
    function askBuy(l, cb) {
        const F = FD();
        if (!F || !F.packages) return;
        const pk = uniq(l.map((p) => Number(p.pkg || 0))).filter((k) => k && !askedPk.has(k) && !packOf(k));
        const ga = uniq(l.reduce((a, p) => a.concat(p.apps && p.apps.length ? p.apps : [p.app]), [])).filter((a) => a && !asked.has(a));
        if (ga.length) askGames(ga, cb);
        if (!pk.length) return;
        pk.forEach((k) => askedPk.add(k));
        F.packages(pk).then(cb, cb);
    }
    const realName = (id) => { const n = game(id).name; return n && !/^App \d+$/.test(n) ? n : ""; };
    const mark = (id, nm, extra, hmeta) => "\u0001" + id + "\u0002" + nm + (extra ? "\u0004" + extra : "") + (hmeta ? "\u0005" + hmeta : "") + "\u0003";
    const NAMES_MAX = 6, ACH_N = 6, STRIP_N = 4, FIRST_MANY = 10;
    function nameList(items, row) {
        const known = items.filter((x) => x[1]);
        if (!known.length) return "";
        const shown = known.slice(0, items.length <= NAMES_MAX ? NAMES_MAX : NAMES_MAX - 1);
        const rest = items.length - shown.length;
        return shown.map((x) => mark(x[0], x[1], x[2], x[3])).join(" \u00B7 ") + (rest > 0 ? (row ? " \u0006" + rest + "\u0007" : T.andMore(rest)) : "");
    }
    const named = (ids, row) => nameList(ids.map((id) => [id, realName(id)]), row);
    function partText(k, l, row) {
        if (k === "ach") {
            const n = l.reduce((a, p) => a + Math.max(1, p.achs.length), 0);
            const games = uniq(l.map((p) => p.app));
            return T.sum.ach(n, games.length, named(games, row));
        }
        if (k === "buy") {
            const g = buyGroups(l);
            const list = nameList(g.packs.map((x) => [0, clean(x.info.name), x.apps.length > 1 ? T.packN(x.apps.length) : "", x.apps[0] ? (x.apps[0] + ":" + x.pkg + ":" + x.apps.length + (packOwned(x) ? ":own" : "")) : ""]).concat(g.loose.map((id) => [id, realName(id)])), row);
            if (list) return T.one.buy(list);
            return g.packs.length ? T.buys(g.packs.length + g.loose.length) : T.sum.buy(g.loose.length);
        }
        if (k === "wish" || k === "first") {
            const g = uniq(l.map((p) => p.app));
            const list = named(g, row);
            return list ? (k === "first" && g.length > 1 ? T.firstN(list) : T.one[k](list)) : T.sum[k](g.length);
        }
        if (k === "social") {
            const x = socialSplit(l), out = [];
            if (x.friends.length) out.push(T.sum.socF(x.friends.length));
            if (x.groups.length) out.push(T.sum.socG(x.groups.length));
            if (x.games.length) {
                const want = x.games.filter((id) => !asked.has(id));
                if (want.length) askGames(want, renderSoon);
                const list = nameList(x.games.map((id) => [id, realName(id) || x.names[id] || ""]));
                out.push(list ? T.sum.socA1(list) : T.sum.socA(x.games.length));
            }
            return out.join(" · ") || T.sum.social(l.length);
        }
        if (k === "shot") { const list = named(uniq(l.map((p) => p.app))); return T.sum.shot(l.length) + (list ? " · " + list : ""); }
        if (k === "workshop") {
            const F = FD();
            const appNm = (p) => {
                const nm = realName(p.app);
                if (nm) return nm;
                const sx = F && F.shotSync && p.file ? F.shotSync(p.file) : null;
                return (sx && !sx.denied && sx.appName) || "";
            };
            if (l.length === 1) {
                const p = l[0], g = appNm(p);
                if (g && T.wsOne[p.type]) return T.wsOne[p.type](mark(p.app, g));
                return T.wsAct[p.type] || T.sum.workshop(1);
            }
            const byType = new Map();
            l.forEach((p) => { byType.set(p.type, (byType.get(p.type) || 0) + 1); });
            if (byType.size === 1) {
                const tp = l[0].type;
                const head = (T.wsMany[tp] && T.wsMany[tp](l.length)) || T.sum.workshop(l.length);
                const list = nameList(uniq(l.map((p) => p.app)).map((id) => {
                    const hit = l.find((p) => p.app === id);
                    return [id, realName(id) || (hit ? appNm(hit) : "")];
                }));
                return head + (list ? " · " + list : "");
            }
            const parts = [];
            byType.forEach((n, tp) => {
                parts.push(n === 1 ? (T.wsAct[tp] || T.sum.workshop(1)) : ((T.wsMany[tp] && T.wsMany[tp](n)) || T.sum.workshop(n)));
            });
            return parts.join(" · ");
        }
        return T.sum[k](l.length);
    }
    function partNode(k, l, cls, more) {
        const box = el("span", cls || "");
        String(partText(k, l, !!more)).split(/(\u0001\d+\u0002[^\u0003]*\u0003|\u0006\d+\u0007)/).forEach((x) => {
            if (x[0] === "\u0006") { box.append(more(parseInt(x.slice(1), 10))); return; }
            const m = /^\u0001(\d+)\u0002([^\u0003\u0004\u0005]*)(?:\u0004([^\u0003\u0005]*))?(?:\u0005([^\u0003]*))?\u0003$/.exec(x);
            if (!m) { if (x) box.append(x); return; }
            const g = game(Number(m[1]));
            const gn = el("span", "sd-fd-gname" + (g.own ? " is-own" : g.wish ? " is-wish" : ""), m[2]);
            if (Number(m[1]) > 0) gn.dataset.hoverApp = m[1];
            else if (m[4]) {
                const bits = m[4].split(":");
                if (Number(bits[0]) > 0) {
                    gn.dataset.hoverApp = bits[0];
                    if (bits[1]) gn.dataset.hoverPkg = bits[1];
                    if (bits[2]) gn.dataset.hoverPkgN = bits[2];
                    if (bits[3]) gn.classList.add("is-own");
                }
            }
            box.append(gn);
            if (more) {
                const app = Number(gn.dataset.hoverApp) || 0, pk = Number(gn.dataset.hoverPkg) || 0;
                gn.addEventListener("click", () => { if (pk) web("https://store.steampowered.com/sub/" + pk + "/"); else if (app) openGame(app); });
            }
            if (m[3] && more && Number(gn.dataset.hoverPkg)) { box.append(" ", more.pack(Number(gn.dataset.hoverPkg), "(" + m[3] + ")")); return; }
            if (m[3]) box.append(el("span", "sd-fd-pkn", " (" + m[3] + ")"));
        });
        return box;
    }
    function fileUrl(id) { return "https://steamcommunity.com/sharedfiles/filedetails/?id=" + id; }
    const small = (u, w, h) => u + (u.indexOf("?") < 0 ? "?imw=" + w + "&imh=" + h + "&ima=fit&impolicy=Letterbox" : "");
    /* Steam has no "take back" for a like, and voting down is a different thing: a second click does nothing */
    function likeBtn(file, x) {
        const F = FD(), b = btn("sd-fd-vact", "", T.like, null), n = el("span");
        const draw = () => { n.textContent = x.up ? String(x.up) : T.like; };
        const on = () => { b.classList.add("is-on"); b.setAttribute("aria-pressed", "true"); b.title = T.liked; };
        b.append(icon("up"), n);
        b.setAttribute("aria-pressed", "false");
        draw();
        F.votes([file]).then((m) => { if (m.has(file)) on(); });
        b.addEventListener("click", (e) => {
            e.stopPropagation();
            if (b.classList.contains("is-on") || b.disabled) return;
            b.disabled = true;
            F.voteUp(file).then((ok) => { b.disabled = false; if (ok) { x.up = (x.up || 0) + 1; draw(); on(); } else toast(T.likeFail); });
        });
        return b;
    }
    /* Pictures under a row; a click opens them in a small window, without leaving the feed */
    function fileStrip(files, s, kind) {
        const F = FD(), box = el("div", "sd-fd-shots" + (kind === "shot" && uniq(files.map((p) => p.app)).length < 2 ? " is-one" : ""));
        const blur = (p) => kind === "shot" && !cfg.disp.shots && !s.shown.has(p.file);
        const tiles = files.slice(0, STRIP_N).map((p, i) => {
            const t = btn("sd-fd-shot" + (blur(p) ? " is-blur" : ""), "", null, (e) => { e.stopPropagation(); openFiles(files, i, seen); });
            const cap = el("span", "sd-fd-shotg", realName(p.app));
            t.append(cap);
            t.setAttribute("aria-label", realName(p.app) || T.partH[kind]);
            const rest = i === STRIP_N - 1 ? files.length - STRIP_N + 1 : 0;
            if (rest > 1) t.append(el("span", "sd-fd-shotn", "+" + rest));
            else if (blur(p)) { const sh = el("span", "sd-fd-show"); sh.append(icon("eye"), el("span", "", T.showPic)); t.append(sh); }
            if (F) F.shot(p.file).then((x) => {
                if (!t.isConnected) return;
                if (x && x.denied) { t.remove(); renderSoon(); return; }
                if (!x) return;
                const nm = clean(x.title || x.desc || ""), g = realName(p.app) || clean(x.appName || "");
                cap.textContent = kind === "shot" ? g : nm || g;
                t.title = [nm, g].filter(Boolean).join(" — ").slice(0, 200);
                if (t.title) t.setAttribute("aria-label", t.title);
                if (x.url) t.append(imgEl([small(x.url, 640, 360)]));
                if (x.spoiler) t.classList.add("is-spoiler");
                if (cfg.disp.rating && rest < 2 && (x.up || x.cm)) t.append(voteTag(x, "sd-fd-shotrc"));
            });
            return t;
        });
        const seen = (i) => { s.shown.add(files[i].file); if (tiles[i]) tiles[i].classList.remove("is-blur"); };
        box.append(...tiles);
        return box;
    }
    function voteTag(x, cls) {
        const r = el("span", cls);
        [["up", x.up], ["chat", x.cm]].forEach((v) => { if (v[1]) { const n = el("span"); n.append(icon(v[0]), el("span", "", String(v[1]))); r.append(n); } });
        return r;
    }
    function openFiles(files, at, seen) {
        const opener = document.activeElement;
        closeSheet();
        if (!page) return;
        sheetOpener = opener;
        hoverHide();
        const F = FD(), bg = el("div", "sd-fd-sheet-bg"), sh = el("article", "sd-fd-view");
        let i = at;
        sh.tabIndex = -1;
        sh.setAttribute("role", "dialog");
        const who_ = el("b"), g = btn("sd-fd-gname", "", null, () => { const a = Number(g.dataset.app); if (a) { closeSheet(); openGame(a); } }), num = el("span", "sd-fd-when");
        const hd = el("header", "sd-fd-viewh"), pic = el("div", "sd-fd-viewp"), bar = el("div", "sd-fd-viewx"), ft = el("footer", "sd-fd-viewf"), cms = el("div", "sd-fd-comments");
        hd.append(who_, g, num, btn("sd-fd-btn sd-fd-sq sd-fd-x", "✕", T.close, () => closeSheet(true)));
        const step = (d) => { i = (i + d + files.length) % files.length; draw(); };
        const nav = (d, label) => { const b = btn("sd-fd-viewn " + (d < 0 ? "is-prev" : "is-next"), "", label, () => step(d)); b.append(icon("chevd")); return b; };
        const mini = files.length < 2 ? [] : files.map((p, k) => {
            const m = btn("sd-fd-viewm", "", null, () => { i = k; draw(); });
            m.setAttribute("aria-label", (k + 1) + " / " + files.length);
            if (F) F.shot(p.file).then((x) => { if (x && !x.denied && x.url) m.append(imgEl([small(x.url, 320, 180)])); if (x && !x.denied && x.spoiler) m.classList.add("is-spoiler"); });
            return m;
        });
        bar.append(...mini);
        bar.addEventListener("wheel", (e) => {
            if (e.ctrlKey || !e.deltaY || bar.scrollWidth <= bar.clientWidth) return;
            e.preventDefault();
            bar.scrollLeft += e.deltaY;
        }, { passive: false });
        const draw = () => {
            const p = files[i], n = i;
            who_.textContent = nameParts(p.actor).first;
            num.textContent = files.length > 1 ? (i + 1) + " / " + files.length : ago(p.t);
            g.textContent = realName(p.app);
            g.dataset.app = p.app || "";
            sh.setAttribute("aria-label", who_.textContent + " · " + g.textContent);
            pic.textContent = ft.textContent = cms.textContent = "";
            pic.classList.remove("is-spoiler");
            pic.style.backgroundImage = "";
            seen(i);
            mini.forEach((m, k) => { m.classList.toggle("is-on", k === i); if (k === i) m.setAttribute("aria-current", "true"); else m.removeAttribute("aria-current"); });
            if (mini.length) bar.scrollTo({ left: mini[i].offsetLeft - (bar.clientWidth - mini[i].offsetWidth) / 2, behavior: bar.dataset.on ? "smooth" : "auto" });
            bar.dataset.on = "1";
            if (files.length > 1) pic.append(nav(-1, T.prev), nav(1, T.next));
            const link = btn("sd-fd-link", "", null, () => web(fileUrl(p.file)));
            link.append(el("span", "", T.openCommunity), icon("ext"));
            ft.append(link);
            if (F) F.shot(p.file).then((x) => {
                if (!x || x.denied || n !== i || !sh.isConnected) return;
                if (!g.textContent) g.textContent = clean(x.appName || "");
                if (x.url) {
                    const im = imgEl([x.url]);
                    im.loading = "eager";
                    pic.prepend(im);
                    pic.style.backgroundImage = x.spoiler ? "" : 'url("' + small(x.url, 640, 360) + '")';
                    if (x.spoiler) { pic.classList.add("is-spoiler"); im.title = T.spoil; im.addEventListener("click", () => { pic.classList.remove("is-spoiler"); im.title = ""; }, { once: true }); }
                }
                const tx = el("div", "sd-fd-viewt"), nm = clean(x.title || ""), ds = clean(x.desc || "");
                if (nm) tx.append(el("b", "", nm));
                if (ds && ds !== nm) tx.append(el("span", "", ds));
                const more = [];
                if (p.kind !== "shot") more.push(T.wsFt[x.fileType] || T.wsFtDef);
                if (x.creator && String(x.creator) !== String(p.actor)) { const c = nameParts(String(x.creator)).first; if (c && c !== "—") more.push(T.wsBy(c)); }
                if (more.length) tx.append(el("span", "", more.join(" · ")));
                ft.prepend(tx);
                if (cfg.disp.rating && x.cm) link.before(voteTag({ cm: x.cm }, "sd-fd-viewv"));
                link.before(likeBtn(p.file, x));
                if (cfg.disp.comments && x.cm > 0) F.thread(p, x.creator || p.actor).then((th) => { if (th && th.comments.length && n === i && cms.isConnected) commentList(cms, p, th, fileUrl(p.file), F); });
            });
        };
        bg.addEventListener("click", (e) => { if (e.target === bg) closeSheet(true); });
        sh.addEventListener("keydown", (e) => {
            if (files.length < 2 || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
            e.preventDefault();
            step(e.key === "ArrowLeft" ? -1 : 1);
        });
        sh.append(hd, pic);
        if (mini.length) sh.append(bar);
        sh.append(ft, cms);
        bg.append(sh);
        page.append(bg);
        sheetEl = bg;
        draw();
        try { sh.focus({ preventScroll: true }); } catch (e) {}
    }
    /* A friend's row in the look of the other tabs: who on the left, the time on the right */
    function personRow(steamid, t, cls) {
        const n0 = nameParts(steamid), solo = st.tab === "friends" && st.friend === steamid;
        const cell = el("div", "sd-fd-cell sd-fd-line is-person " + cls + (solo ? " is-solo" : ""));
        const row = el("div", "sd-fd-pr"), body = el("div", "sd-fd-prb");
        const go = (e) => { e.stopPropagation(); showPerson(steamid); };
        const av = avatar(n0.p.avatar, n0.first);
        av.addEventListener("click", go);
        const nm = btn("sd-fd-pname", n0.first, null, go);
        [av, nm].forEach((x) => { x.dataset.hoverUser = String(steamid); x.dataset.hoverHint = "none"; });
        const head = el("div", "sd-fd-prh");
        head.append(nm);
        if (n0.second) head.append(el("span", "sd-fd-nick", n0.second));
        if (!solo) row.append(av);
        row.append(body, el("span", "sd-fd-when", agoShort(t)));
        cell.append(row);
        const line = () => {
            const ln = el("div", "sd-fd-al"), tx = el("div", "sd-fd-alt");
            if (!solo && !body.firstChild) tx.append(head);
            ln.append(tx);
            body.append(ln);
            R.last = ln;
            return { ln: ln, tx: tx };
        };
        const R = { cell: cell, row: row, body: body, line: line, last: null };
        return R;
    }
    function socialLine(l, more) {
        const x = socialSplit(l), F = FD(), tx = el("div", "sd-fd-als");
        const names = (label, ids, one) => {
            if (!ids.length) return;
            if (tx.childNodes.length) tx.append(" · ");
            tx.append(label + ": ");
            const n = ids.length <= NAMES_MAX ? NAMES_MAX : NAMES_MAX - 1;
            ids.slice(0, n).forEach((id, i) => { if (i) tx.append(" · "); tx.append(one(id)); });
            if (ids.length > n) tx.append(" ", more(ids.length - n));
        };
        names(T.sum.socF(x.friends.length), x.friends, (id) => {
            const n0 = nameParts(id);
            const b = btn("sd-fd-gname", n0.first !== "—" ? n0.first : pendingPerson.has(id) ? "…" : T.someone, null, () => showPerson(id));
            b.dataset.hoverUser = String(id);
            b.dataset.hoverHint = "none";
            return b;
        });
        names(T.sum.socG(x.groups.length), x.groups, (id) => btn("sd-fd-gname", (F && F.clan(id).name) || "…", null, () => web("https://steamcommunity.com/gid/" + id + "/")));
        names(T.sum.socA(x.games.length), x.games, (id) => {
            const b = btn("sd-fd-gname" + mineCls(game(id)), realName(id) || x.names[id] || "…", null, () => openGame(id));
            b.dataset.hoverApp = String(id);
            return b;
        });
        const want = x.games.filter((id) => !asked.has(id));
        if (want.length) askGames(want, renderSoon);
        return tx;
    }
    function countText(k, l) {
        const games = uniq(l.map((p) => p.app));
        if (k === "ach") return T.sum.ach(l.reduce((a, p) => a + Math.max(1, p.achs.length), 0), games.length, "");
        if (k === "buy") { const g = buyGroups(l); return T.buys(g.packs.length + g.loose.length); }
        return T.sum[k](games.length);
    }
    function achIcons(l) {
        const F = FD(), all = [], box = el("div", "sd-fd-ali");
        l.forEach((p) => p.achs.forEach((nm) => { if (!all.some((x) => x[0] === p.app && x[1] === nm)) all.push([p.app, nm, p.t]); }));
        all.slice(0, ACH_N).forEach((x) => {
            const a = F ? F.achInfo(x[0], x[1]) : { name: x[1], icon: "" }, s = el("span", "sd-fd-achi");
            if (a.icon && F) s.append(imgEl([F.achIcon(x[0], a.icon)]));
            onAch(s, () => Object.assign({ app: x[0], t: x[2] }, F ? F.achInfo(x[0], x[1]) : a));
            box.append(s);
        });
        return box;
    }
    function actLine(c, k, l, s, R) {
        const L = R.line();
        const flip = (key) => (e) => { e.stopPropagation(); s.rows[key] = !s.rows[key]; if (HOST) HOST.clear(R.cell); R.cell.replaceWith(friendCard(c)); };
        const under = (node) => { const x = el("div", "sd-fd-alx"); x.append(node); R.body.append(x); };
        const open = !!s.rows[k];
        const more = (n) => btn("sd-fd-link sd-fd-alm", open ? T.showLess : n ? T.andMore(n).trim() : T.details, null, (e) => {
            if (!open) { const st0 = { n: 30, row: true }; if (k === "buy") s.buy = st0; else s.more[k === "social" ? "fol" : k] = st0; }
            flip(k)(e);
        });
        more.pack = (pk, label) => { const b = btn("sd-fd-pkb", label, T.packIn, flip("p" + pk)); b.setAttribute("aria-expanded", s.rows["p" + pk] ? "true" : "false"); return b; };
        const many = k === "first" && uniq(l.map((p) => p.app)).length >= FIRST_MANY;
        const tx = k === "social" ? socialLine(l, more) : open || many ? el("div", "sd-fd-als", countText(k, l)) : partNode(k, l, "sd-fd-als", more);
        L.tx.append(tx);
        if (k === "shot" || k === "workshop") {
            const files = l.filter((p) => p.file);
            if (files.length) under(fileStrip(files, s, k));
            return;
        }
        if ((k === "ach" || open || many) && !tx.querySelector(".sd-fd-alm")) tx.append(" · ", more(0));
        if (k === "ach" && !open) L.ln.append(achIcons(l));
        if (open) under(rowDetails(k, l, s));
        else if (k === "buy") buyGroups(l).packs.forEach((x) => { if (s.rows["p" + x.pkg]) under(gameList(x.apps, { n: 30, row: true }, true)); });
    }
    function friendCard(c) {
        const fk = st.tab === "friends" ? st.friendKind : "";
        const by = partsOf(friendPosts(c, fk)), s = cardState(c.id);
        const R = personRow(c.actor, cardTime(c, fk), "is-friend");
        ROW_K.filter((k) => by[k]).forEach((k) => {
            actLine(c, k, by[k], s, R);
            if (HOST && HOST.likes(k)) HOST.post(c, k, by[k], R.last, R.body, "sd-fd-link sd-fw-rx");
        });
        R.cell.append(moreBtn(friendMenu(c.actor, !!by.ach)));
        return R.cell;
    }
    /* What a line of a friend's row opens: every achievement by name, or the whole list */
    function rowDetails(k, l, s) {
        const body = el("div", "sd-fd-partb"), F = FD();
        if (k === "ach") {
            const byGame = new Map();
            l.forEach((p) => { const a = byGame.get(p.app) || []; byGame.set(p.app, a.concat(p.achs)); });
            byGame.forEach((names, app) => {
                const g = el("div", "sd-fd-achg");
                const g0 = game(app), gh = el("div", "sd-fd-achgh" + mineCls(g0));
                gh.append(gameIcon(app), el("b", "", g0.name), el("span", "sd-fd-n", String(names.length)));
                g.append(gh);
                const list = el("div", "sd-fd-achs");
                const all = uniq(names);
                const more = !!s.more[app];
                const lim = more ? all.length : 12;
                all.slice(0, lim).forEach((nm) => {
                    const a = F ? F.achInfo(app, nm) : { name: nm, icon: "" };
                    const chip = el("span", "sd-fd-ach");
                    const pic = el("span", "sd-fd-achi");
                    if (a.icon && F) pic.append(imgEl([F.achIcon(app, a.icon)]));
                    chip.append(pic, el("span", "", a.name || nm));
                    onAch(chip, () => Object.assign({ app: app, t: (l.find((p) => p.app === app && p.achs.indexOf(nm) >= 0) || {}).t }, F ? F.achInfo(app, nm) : a));
                    list.append(chip);
                });
                if (all.length > 12) list.append(btn("sd-fd-chipb", more ? T.showLess : T.moreN(all.length - 12), null, (e) => { e.stopPropagation(); s.more[app] = !more; body.replaceWith(rowDetails(k, l, s)); }));
                g.append(list);
                body.append(g);
            });
        } else if (k === "buy") {
            s.pk = s.pk || {};
            const wrap = el("div", "sd-fd-buys");
            const fill = () => {
                wrap.textContent = "";
                const g = buyGroups(l);
                g.packs.forEach((x) => wrap.append(packBlock(x, s.pk[x.pkg] || (s.pk[x.pkg] = { n: 0 }))));
                if (g.loose.length) wrap.append(gameList(g.loose, s.buy, true));
            };
            fill();
            askBuy(l, () => { if (wrap.isConnected) fill(); });
            body.append(wrap);
        } else if (k === "wish" || k === "first") {
            body.append(gameList(uniq(l.map((p) => p.app)), s.more[k] || (s.more[k] = { n: 0 }), k === "wish"));
        } else if (k === "social") {
            const x = socialSplit(l);
            const sub = (h, node) => { const w = el("div", "sd-fd-socsub"); if ((x.friends.length > 0) + (x.groups.length > 0) + (x.games.length > 0) > 1) w.append(el("div", "sd-fd-soch", h)); w.append(node); body.append(w); };
            if (x.friends.length) {
                const list = el("div", "sd-fd-people");
                x.friends.forEach((id) => {
                    const r = btn("sd-fd-person", "", null, (e) => { e.stopPropagation(); showPerson(id); });
                    if (id) { r.dataset.hoverUser = String(id); r.dataset.hoverHint = "none"; }
                    askPerson(id);
                    const n0 = nameParts(id);
                    const lbl = n0.first !== "—" ? n0.first : (pendingPerson.has(id) ? "…" : T.someone);
                    r.append(avatar(n0.p.avatar, n0.first), el("span", "", lbl));
                    list.append(r);
                });
                sub(T.sum.socFH, list);
            }
            if (x.groups.length) {
                const list = el("div", "sd-fd-people");
                x.groups.forEach((id) => {
                    const cl = F ? F.clan(id) : { name: "", avatar: "" };
                    const r = btn("sd-fd-person", "", null, (e) => { e.stopPropagation(); web("https://steamcommunity.com/gid/" + id + "/"); });
                    r.append(avatar(cl.avatar, cl.name || "?", "is-clan"), el("span", "", cl.name || "…"));
                    list.append(r);
                });
                sub(T.sum.socGH, list);
            }
            if (x.games.length) sub(T.sum.socAH, gameList(x.games, s.more.fol || (s.more.fol = { n: 0 })));
        }
        return body;
    }

    const URL_RE = /(https?:\/\/[^\s<>"'()[\]{}]+)/gi;
    function appendLinkedText(div, text) {
        div.textContent = "";
        const s = String(text || "");
        let last = 0, m;
        URL_RE.lastIndex = 0;
        while ((m = URL_RE.exec(s))) {
            if (m.index > last) div.append(s.slice(last, m.index));
            let raw = m[1], tail = "";
            while (/[.,!?;:]$/.test(raw)) { tail = raw.slice(-1) + tail; raw = raw.slice(0, -1); }
            const appM = /^https?:\/\/store\.steampowered\.com\/app\/(\d+)/i.exec(raw);
            const a = btn("sd-fd-inlink", raw, raw, (e) => {
                e.stopPropagation();
                if (appM) openGame(Number(appM[1]));
                else web(raw);
            });
            if (appM) a.dataset.hoverApp = appM[1];
            div.append(a);
            if (tail) div.append(tail);
            last = m.index + m[1].length;
        }
        if (last < s.length) div.append(s.slice(last));
    }
    function statusEmbeds(text, s) {
        const apps = [], pkgs = [];
        String(text || "").replace(/https?:\/\/store\.steampowered\.com\/(app|sub)\/(\d+)/gi, (m, kind, id) => {
            const n = Number(id);
            if (!n) return m;
            if (kind.toLowerCase() === "app") { if (apps.indexOf(n) < 0) apps.push(n); }
            else { if (pkgs.indexOf(n) < 0) pkgs.push(n); }
            return m;
        });
        if (!apps.length && !pkgs.length) return null;
        const wrap = el("div", "sd-fd-stemb");
        const F = FD();
        const draw = () => {
            wrap.textContent = "";
            pkgs.forEach((pkId) => {
                const pk = packOf(pkId);
                if (!pk || pk.hidden || !pk.name) return;
                const pkApps = (pk.apps || []).filter((a) => a && !game(a).hidden);
                const x = { pkg: pkId, info: pk, apps: pkApps.length ? pkApps : (pk.apps || []) };
                s.pk = s.pk || {};
                wrap.append(packBlock(x, s.pk[pkId] || (s.pk[pkId] = { n: 0 })));
            });
            if (apps.length) wrap.append(gameList(apps, s.buy || (s.buy = { n: 0 }), true));
        };
        draw();
        const wantApps = apps.filter((a) => !asked.has(a));
        if (wantApps.length) askGames(wantApps, () => { gmemo.clear(); if (wrap.isConnected) draw(); });
        const wantPk = pkgs.filter((k) => !askedPk.has(k) && !packOf(k));
        if (wantPk.length && F && F.packages) {
            wantPk.forEach((k) => askedPk.add(k));
            F.packages(wantPk).then(() => {
                const subApps = [];
                wantPk.forEach((k) => { const pk = packOf(k); if (pk && pk.apps) pk.apps.forEach((a) => { if (a && !asked.has(a)) subApps.push(a); }); });
                if (subApps.length) askGames(uniq(subApps), () => { gmemo.clear(); if (wrap.isConnected) draw(); });
                if (wrap.isConnected) draw();
            }, () => {});
        }
        return wrap;
    }
    function longText(div, text, s) {
        appendLinkedText(div, text);
        if (cfg.disp.long || s.full) return null;
        div.classList.add("is-clamp");
        const more = btn("sd-fd-link sd-fd-readmore", T.readMore, null, (e) => { e.stopPropagation(); s.full = true; div.classList.remove("is-clamp"); more.remove(); });
        more.hidden = true;
        requestAnimationFrame(() => { if (div.isConnected && div.scrollHeight > div.clientHeight + 2) more.hidden = false; });
        return more;
    }
    function commentLine(x, F) {
        const line = el("div", "sd-fd-cm");
        let a = "", sid64 = "";
        try {
            sid64 = x.author ? (x.author.length > 12 ? x.author : String(76561197960265728n + BigInt(x.author))) : "";
            a = sid64 ? nameParts(sid64).first : "";
        } catch (e) { a = ""; sid64 = ""; }
        const bEl = el("b", "", a && a !== "—" ? a : T.someone);
        if ((!a || a === "—") && sid64 && F && F.personLoad) {
            F.personLoad(sid64).then((p) => { if (p && p.name && bEl.isConnected) bEl.textContent = nameParts(sid64).first; }, () => {});
        }
        line.append(bEl, el("span", "", strip(x.text)), el("span", "sd-fd-when", x.t ? ago(x.t) : ""));
        return line;
    }
    const CM_MAX = 30;
    const cmOpen = new Set();
    function commentList(box, p, th, url, F) {
        const draw = (list, open) => {
            box.textContent = "";
            list.forEach((x) => box.append(commentLine(x, F)));
            const bar = el("div", "sd-fd-cmbar");
            const rest = th.count - list.length;
            if (!open && th.count > 3) {
                bar.append(btn("sd-fd-link", T.moreCm(Math.min(th.count, CM_MAX) - list.length), null, (e) => { e.stopPropagation(); cmOpen.add(p.id); load(); }));
            } else if (open) {
                bar.append(btn("sd-fd-link", T.fewerCm, null, (e) => { e.stopPropagation(); cmOpen.delete(p.id); draw(th.comments, false); }));
            }
            if (open && rest > 0) bar.append(btn("sd-fd-link", T.allCmOn(th.count) + " ↗", null, (e) => { e.stopPropagation(); web(url); }));
            if (bar.childElementCount) box.append(bar);
        };
        const load = () => {
            box.append(el("div", "sd-fd-cmwait", T.cmLoading));
            F.moreComments(p, CM_MAX).then((r) => {
                if (!box.isConnected) return;
                if (r && r.comments.length) draw(r.comments, true); else draw(th.comments, false);
            }, () => { if (box.isConnected) draw(th.comments, false); });
        };
        if (cmOpen.has(p.id) && F.moreComments) load(); else draw(th.comments, false);
    }
    function threadRow(box, c, url, revP) {
        if (HOST && !cfg.disp.rating) HOST.post(c, c.k, null, box.querySelector(".sd-fd-al"), box, "sd-fd-link sd-fw-rx");
        if (!cfg.disp.rating && !cfg.disp.comments) return;
        const F = FD();
        if (!F) return;
        const row = el("div", "sd-fd-rate");
        const com = el("div", "sd-fd-comments");
        box.append(row, com);
        let upN = 0, cmN = 0, mine = false;
        const drawRate = () => {
            if (!cfg.disp.rating || !box.isConnected) return;
            row.textContent = "";
            const up = el("span", "sd-fd-rc" + (mine ? " is-mine" : ""));
            up.append(icon("up"), el("span", "", String(upN)));
            const cm = el("span", "sd-fd-rc");
            cm.append(icon("chat"), el("span", "", String(cmN)));
            row.append(up, cm);
            if (HOST) HOST.post(c, c.k, null, row, box, "sd-fd-link", T.rateOn);
            else row.append(btn("sd-fd-link", T.rateOn, null, (e) => { e.stopPropagation(); web(url); }));
        };
        if (revP) {
            revP.then((r) => {
                if (!r || !box.isConnected) return;
                upN = Math.max(upN, r.votes || 0);
                cmN = Math.max(cmN, r.comments || 0);
                drawRate();
            });
        }
        F.thread(c.p).then((th) => {
            if (!th || !box.isConnected) return;
            upN = Math.max(upN, th.up || 0);
            cmN = Math.max(cmN, th.count || 0);
            mine = mine || !!th.mine;
            drawRate();
            if (cfg.disp.comments && th.comments.length) {
                commentList(com, c.p, th, url, F);
            }
        });
    }
    function postRow(c, cls, url, said) {
        const R = personRow(c.actor, c.t, cls + " is-post");
        const L = R.line(), tx = el("div", "sd-fd-als", said), body = el("div", "sd-fd-text");
        L.tx.append(tx);
        R.body.append(body);
        R.cell.append(moreBtn(friendMenu(c.actor, false)));
        R.row.addEventListener("click", (e) => {
            if (e.target.closest("button, a, input, .sd-fd-stemb")) return;
            if (window.getSelection && String(window.getSelection())) return;
            web(url);
        });
        const named_ = (id) => {
            const g = game(id), b = btn("sd-fd-gname" + mineCls(g), g.name, null, (e) => { e.stopPropagation(); openGame(id); });
            b.dataset.hoverApp = String(id);
            tx.append(" · ", b);
        };
        return { cell: R.cell, box: R.body, body: body, tx: tx, game: named_ };
    }
    function reviewCard(c) {
        const s = cardState(c.id), url = profile(c.actor) + "recommended/" + c.app + "/";
        const P = postRow(c, "is-review", url, T.reviewed);
        if (c.app) P.game(c.app);
        const F = FD();
        const revP = F ? F.review(c.p) : null;
        if (revP) revP.then((r) => {
            if (!r || !P.cell.isConnected) return;
            const v = el("span", "sd-fd-verdict " + (r.up ? "is-up" : "is-down"));
            v.append(icon(r.up ? "up" : "down"), el("span", "", r.up ? T.rec : T.notRec));
            P.tx.append(" · ", v);
            if (r.minutes) P.tx.append(" · " + T.hrs((r.minutes / 60).toLocaleString(NUM, { maximumFractionDigits: 1 })));
            const more = longText(P.body, strip(r.text), s);
            if (more) P.body.after(more);
        });
        threadRow(P.box, c, url, revP);
        return P.cell;
    }
    function statusCard(c) {
        const s = cardState(c.id), url = profile(c.actor) + "status/" + c.p.target + "/";
        const P = postRow(c, "is-status", url, T.posted);
        const F = FD();
        if (F) F.status(c.p).then((r) => {
            if (!r || !P.cell.isConnected) return;
            const more = longText(P.body, r.text, s);
            if (more) P.body.after(more);
            const emb = statusEmbeds(r.text, s);
            if (emb) (more || P.body).after(emb);
            if (r.app) P.game(r.app);
        });
        threadRow(P.box, c, url);
        return P.cell;
    }

    function clanLine(steamid, t, later) {
        const F = FD();
        const cl = F ? F.clan(steamid) : { name: "", avatar: "" };
        const cell = el("div", "sd-fd-cell sd-fd-line is-clan");
        const b = btn("sd-fd-lb", "", null, null);
        b.setAttribute("aria-expanded", "false");
        const av = avatar(cl.avatar, cl.name || "?", "is-clan");
        const tx = el("span", "sd-fd-lt"), nm = el("b", "", cl.name || "…"), act = el("span", "sd-fd-la");
        const one = el("span", "sd-fd-ll");
        one.append(nm, " ", act);
        tx.append(one);
        const pic = el("span", "sd-fd-lp is-s");
        pic.hidden = true;
        b.append(av, tx, pic, el("span", "sd-fd-when", agoShort(t)));
        cell.append(b);
        const fill = (x) => {
            if (!x || !x.name || !cell.isConnected) return false;
            nm.textContent = x.name;
            if (av.firstChild && av.firstChild.nodeType === 3) av.firstChild.textContent = ini(x.name);
            if (x.avatar && !av.querySelector("img")) av.append(imgEl([x.avatar]));
            return true;
        };
        if (F && !cl.name) F.clanLoad(steamid).then((x) => { if (!fill(x) && later) later.then((id) => { if (id && id !== steamid) F.clanLoad(id).then(fill); }); });
        let box = null;
        const L = { cell: cell, b: b, act: act, pic: pic, isOpen: () => !!box,
            setPic: (u) => { if (!u) return; pic.hidden = false; const im = imgEl([u]); im.addEventListener("error", () => { if (!pic.querySelector("img")) pic.hidden = true; }); pic.append(im); },
            shut: (key) => { openPosts.delete(key); cell.classList.remove("is-expanded"); b.setAttribute("aria-expanded", "false"); if (box) { box.remove(); box = null; } },
            openWith: (key, draw) => {
                if (box) return;
                openPosts.add(key);
                cell.classList.add("is-expanded");
                b.setAttribute("aria-expanded", "true");
                box = el("div", "sd-fd-reader is-group");
                cell.append(box);
                draw(box);
            } };
        return L;
    }
    function annBody(box, L, st0, community) {
        const tiers = (L.secs || []).some((x) => x.items.some((i) => i.app));
        if (tiers) L.secs.forEach((x, i) => {
            const sec = el("div", "sd-fd-tier");
            if (x.head) sec.append(el("div", "sd-fd-tierh", x.head));
            const apps = uniq(x.items.filter((it) => it.app).map((it) => it.app));
            if (apps.length) sec.append(gameList(apps, st0.more["t" + i] || (st0.more["t" + i] = { n: 24 }), true));
            x.items.filter((it) => !it.app && it.name).forEach((it) => sec.append(el("div", "sd-fd-tiern", it.name)));
            box.append(sec);
        });
        else {
            box.append(el("p", "sd-fd-text", strip(L.body).replace(/[:\u02d0][a-z0-9_]{2,}[:\u02d0]/gi, " ").replace(/\s+/g, " ").trim().slice(0, 1200)));
            if (L.apps && L.apps.length) box.append(gameList(L.apps, st0.buy, true));
        }
        const foot = el("div", "sd-fd-recfoot");
        const lk = btn("sd-fd-link", "", null, community);
        lk.append(el("span", "", T.annOnCommunity), icon("ext"));
        foot.append(lk);
        box.append(foot);
    }
    function groupLine(c) {
        const F0 = FD();
        const annP = F0 ? F0.announcement(c.p) : Promise.resolve(null);
        const L = clanLine(c.actor, c.t, annP.then((a) => (a && a.clan) || ""));
        L.act.textContent = T.announced;
        L.cell.append(moreBtn(clanMenu(c.actor, false)));
        const st0 = cardState(c.id);
        let ev = null, legacy = null;
        const community = () => web("https://steamcommunity.com/gid/" + ((ev && ev.clan) || c.actor) + "/announcements/detail/" + c.p.ann);
        const openNative = () => { if (!(ev && openEvent(ev.app || 0, ev.gid, ev.event && ev.event.clanSteamID, ev.title))) community(); };
        const openIt = () => L.openWith(c.id, (box) => {
            if (ev) fillReader(box, Promise.resolve(ev), "", openNative, () => L.shut(c.id), st0, false);
            else annBody(box, legacy, st0, community);
        });
        L.b.addEventListener("click", () => {
            if (L.isOpen()) L.shut(c.id);
            else if (legacy || (ev && cfg.disp.inline)) openIt();
            else openNative();
        });
        annP.then((a) => {
            if (!L.cell.isConnected) return;
            if (!a) {
                if (F0 && F0.legacyAnn) F0.legacyAnn(c.actor, c.p.ann).then((x) => {
                    if (!x || !L.cell.isConnected) return;
                    legacy = x;
                    L.act.textContent = T.postedQ(strip(x.title));
                    if (openPosts.has(c.id)) openIt();
                });
                return;
            }
            if (a.app && followed && followed.indexOf(Number(a.app)) >= 0 && c.p.ann && !hubAnn.has(c.p.ann)) { hubAnn.add(c.p.ann); renderSoon(); return; }
            ev = a;
            L.act.textContent = T.postedQ(strip(a.title));
            L.setPic(a.img);
            if (cfg.disp.inline && openPosts.has(c.id)) openIt();
        });
        return L.cell;
    }
    function histLine(h) {
        const key = "hg:" + h.actor + ":" + (h.ann || h.gid);
        const L = clanLine(h.actor, h.t);
        L.act.textContent = T.postedQ(strip(h.title));
        L.setPic(h.img);
        L.cell.append(moreBtn(clanMenu(h.actor, false)));
        const st0 = cardState(key);
        const community = () => web("https://steamcommunity.com/gid/" + h.actor + "/announcements/detail/" + h.ann);
        const tiers = (h.secs || []).some((x) => x.items.some((i) => i.app));
        const openIt = () => L.openWith(key, (box) => {
            if (tiers) annBody(box, h, st0, community);
            else fillReader(box, Promise.resolve({ title: h.title, body: h.body, img: h.img, sub: "" }), "", community, () => L.shut(key), st0, false);
        });
        L.b.addEventListener("click", () => { if (L.isOpen()) L.shut(key); else if (tiers || cfg.disp.inline) openIt(); else community(); });
        if (openPosts.has(key) && (tiers || cfg.disp.inline)) openIt();
        return L.cell;
    }
    function curVerdict(c, app) {
        const F = FD();
        const v = F ? F.curation(c.actor, app) : null;
        return v != null ? v : c.posts && c.posts[0] && c.posts[0].v != null ? c.posts[0].v : null;
    }
    function curatorText(box, c, apps) {
        const g = game(apps[0]);
        const gone = !g.own && asked.has(Number(apps[0])) && !askingGames && (!g.name || /^App \d+$/.test(g.name));
        box.textContent = "";
        const nm = el("span", "sd-fd-gname", gone ? T.notInStore : g.name || "…");
        if (!gone) nm.dataset.hoverApp = String(apps[0]);
        box.append(T.cgLine(curVerdict(c, apps[0]), c.isRelease), nm);
        if (apps.length > 1) box.append(T.andMoreG(apps.length - 1));
    }
    function curatorLine(c) {
        const apps = uniq(c.posts.map((p) => p.app));
        const acc = clanAcc(c.actor);
        const L = clanLine(c.actor, c.t);
        L.cell.append(moreBtn(clanMenu(c.actor, true)));
        if (!apps.length) { L.act.textContent = T.recommendsN(1); return L.cell; }
        const s = cardState(c.id);
        const draw = () => {
            const g = game(apps[0]);
            curatorText(L.act, c, apps);
            L.pic.textContent = "";
            L.pic.hidden = false;
            L.pic.dataset.hoverApp = String(apps[0]);
            L.pic.append(ini(g.name), imgEl([g.header]));
        };
        draw();
        const want = apps.filter((a) => !asked.has(a));
        if (want.length) askGames(want, () => { gmemo.clear(); if (L.cell.isConnected) draw(); });
        const openIt = () => L.openWith(c.id, (box) => {
            const d = apps.length === 1 && c.posts[0] && c.posts[0].desc;
            if (d) box.append(el("p", "sd-fd-text", strip(d)));
            box.append(gameList(apps, s.buy, true));
            const foot = el("div", "sd-fd-recfoot");
            const v = curVerdict(c, apps[0]);
            if (apps.length === 1 && v != null && T.curRec[v]) foot.append(el("span", "sd-fd-v is-" + v, T.curRec[v]));
            const one = apps.length === 1 ? (c.isRelease || !acc ? "https://store.steampowered.com/app/" + apps[0] + "/" : "https://store.steampowered.com/curator/" + acc + "/?appid=" + apps[0])
                : acc ? "https://store.steampowered.com/curator/" + acc + "/" : "";
            if (one) {
                const lk = btn("sd-fd-link", "", null, () => web(one));
                lk.append(el("span", "", apps.length > 1 ? T.curPage : c.isRelease ? T.openStore : T.readReview), icon("ext"));
                foot.append(lk);
            }
            box.append(foot);
        });
        L.b.addEventListener("click", () => { if (L.isOpen()) L.shut(c.id); else openIt(); });
        if (openPosts.has(c.id)) openIt();
        return L.cell;
    }
    function cardOf(c) {
        try {
            if (c.k === "news") return newsRow(c);
            if (c.k === "friend") return friendCard(c);
            if (c.k === "review") return reviewCard(c);
            if (c.k === "status") return statusCard(c);
            if (c.k === "group") return groupLine(c);
            if (c.k === "curator") return curatorLine(c);
        } catch (e) {}
        return null;
    }

    let soonT = 0;
    const asked = new Set();
    let gq = [], gcb = [], gT = 0, askingGames = 0;
    function askGames(ids, cb) {
        ids.forEach((a) => { asked.add(a); gq.push(a); });
        if (cb) gcb.push(cb);
        clearTimeout(gT);
        gT = setTimeout(() => {
            const F = FD(), ids2 = Array.from(new Set(gq)), cbs = gcb;
            gq = []; gcb = [];
            if (!F || !ids2.length) return;
            askingGames++;
            const done = () => { askingGames--; setTimeout(() => { cbs.forEach((f) => { try { f(); } catch (e) {} }); renderSoon(); }, 0); };
            F.games(ids2).then(done, done);
        }, 40);
    }
    function renderSoon() {
        if (soonT || !page) return;
        /* Nobody loses the comment they are writing */
        if (HOST && HOST.busy()) { soonT = setTimeout(() => { soonT = 0; renderSoon(); }, 1500); return; }
        soonT = setTimeout(() => { soonT = 0; if (page && !away) render(); }, 60);
    }
    function syncHead() {
        els.tabs.childNodes.forEach((b) => {
            const on = b.dataset.id === st.tab;
            b.classList.toggle("is-on", on);
            if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
        });
        if (els.q.placeholder !== T.search) { els.q.placeholder = T.search; els.q.setAttribute("aria-label", T.search); els.find.title = T.search; els.find.setAttribute("aria-label", T.search); }
    }
    function tabDots(parts) {
        const n = parts ? { games: parts.library + parts.following, steam: parts.steam, friends: parts.friends, groups: (parts.groups || 0) + (parts.curators || 0) } : {};
        els.tabs.childNodes.forEach((b) => b.classList.toggle("has-new", b.dataset.id !== st.tab && !!n[b.dataset.id]));
    }
    let rN = 0, rT = 0;
    function render() {
        if (!page || !els.main) return;
        const rNow = Date.now();
        if (rNow - rT > 1000) { rT = rNow; rN = 0; }
        if (++rN > 20) { renderSoon(); return; }
        tmh = null; appsC = null; gmemo.clear();
        syncHead();
        if (HOST) page.classList.toggle("is-noshots", !cfg.disp.shots);
        const F = FD();
        const news = newsItems();
        const soc = socialCards(6);
        const all = news.concat(soc);
        all.forEach((c) => { if (c.d == null) c.d = dayIdx(cardTime(c)); });
        const unreadN = news.filter((n) => !isRead(n)).length;

        const q = st.q.trim().toLocaleLowerCase(NUM);
        const byQ = (c) => !q || text(c).toLocaleLowerCase(NUM).indexOf(q) >= 0;
        const byDay = (c, d) => (d === "month" ? c.d < 30 : d === "week" ? c.d < 7 : c.d === d);
        const byGame = (c) => !st.game || appsOf(c).indexOf(st.game) >= 0;
        const nowS = Math.floor(Date.now() / 1000);
        const inOv = (c) => (st.ovSpan === "week" ? c.d < 7 : (nowS - cardTime(c)) <= 86400);
        const ok = all.filter((c) => shown(c) && byQ(c)).sort((a, b) => cardTime(b) - cardTime(a));
        const isOverview = st.tab === "all";
        const isGames = st.tab === "games";
        const isGroups = st.tab === "groups";
        const isSteam = st.tab === "steam";
        const isFriends = st.tab === "friends";
        let base = ok.filter((c) => inTab(c, st.tab) && (isOverview ? inOv(c) : byDay(c, st.day)));
        if (!st.autoDay && (news.length || soc.length)) {
            st.autoDay = true;
            if (!isOverview && !base.length && st.day === 0 && ok.some((c) => inTab(c, st.tab) && byDay(c, "week"))) {
                st.day = "week";
                base = ok.filter((c) => inTab(c, st.tab) && byDay(c, st.day));
            }
        }
        const folManage = isGames && st.folManage;
        const cgManage = isGroups && st.cgManage;
        const anyManage = folManage || cgManage;
        const pickedGame = isGames && !folManage && st.game ? st.game : 0;
        if (pickedGame && owned(pickedGame)) ensureLibEvents(pickedGame);
        const ovPool = isOverview ? ok.filter((c) => (q ? c.d < 7 || c.k === "news" : inOv(c))) : null;
        if (st.game && !pickedGame && !anyManage && !(isOverview ? ovPool : base).some(byGame)) st.game = null;
        const cgActor = isGroups && !cgManage && st.actor ? st.actor : "";
        if (cgActor) ensureCgHist(cgActor);
        if (st.steamKind && (!isSteam || off.has("s:" + st.steamKind))) st.steamKind = "";
        if (st.friendKind && !isFriends) st.friendKind = "";
        if (st.cgKind && !isGroups) st.cgKind = "";
        const cgOnly = isGroups ? st.cgKind : "";
        const cgPool = cgOnly ? all.filter((c) => c.k === cgOnly && !muted("c:" + c.actor) && byQ(c) && byGame(c))
            .sort((a, b) => cardTime(b) - cardTime(a)) : null;
        const frActor = isFriends && st.friend ? st.friend : "";
        const frOnly = isFriends ? st.friendKind : "";
        const frPool = frOnly ? all.filter((c) => inTab(c, "friends") && !muted("f:" + c.actor) && (!cfg.scope.fav || who(c.actor).fav) &&
            (c.k === "friend" ? friendPosts(c, frOnly).length > 0 : c.k === frOnly) &&
            (!q || text(c, frOnly).toLocaleLowerCase(NUM).indexOf(q) >= 0) &&
            (!st.game || appsOf(c, frOnly).indexOf(st.game) >= 0))
            .sort((a, b) => cardTime(b, frOnly) - cardTime(a, frOnly)) : null;
        const ovData = isOverview ? buildOverview(ok, inOv) : null;
        const ovFiltered = isOverview && q ? ovPool : null;
        const list = pickedGame ? lastNewsOf(pickedGame).filter((c) => shown(c) && byQ(c)).map((c) => Object.assign(c, { d: 0 }))
            : isOverview ? (ovFiltered || ovData.visible)
            : cgActor ? (cgOnly ? cgPool.filter((c) => c.actor === cgActor && byDay(c, "week")) : ok.filter((c) => inTab(c, "groups") && c.actor === cgActor && byDay(c, "week")))
            : isGroups ? (cgOnly ? cgPool.filter((c) => byDay(c, st.day)) : base.filter((c) => byGame(c)))
            : isSteam ? base.filter((c) => !st.steamKind || c.skind === st.steamKind)
            : frActor ? (frOnly ? frPool.filter((c) => c.actor === frActor && byDay(c, "week")) : ok.filter((c) => inTab(c, "friends") && c.actor === frActor && byDay(c, "week")))
            : isFriends ? (frOnly ? frPool.filter((c) => byDay(c, st.day)) : base.filter((c) => byGame(c)))
            : base.filter((c) => byGame(c));

        els.sub.textContent = (isOverview || isGames) && !folManage ? (unreadN ? T.unread(unreadN.toLocaleString(NUM)) : T.allRead)
            : anyManage ? "" : T.nCards(list.length, frActor || cgActor || st.day === "week" ? "week" : st.day === "month" ? "month" : st.day === 0 ? "today" : "");
        els.mark.hidden = !unreadN || isFriends || isGroups || anyManage;
        els.post.hidden = !isFriends || !!(HOST && !HOST.canPost);
        const mt = T.markAllTip(unreadN.toLocaleString(NUM));
        if (els.mark.title !== mt) { els.mark.title = mt; els.mark.setAttribute("aria-label", mt); }

        els.ovSpan.hidden = !isOverview || !!q;
        els.ovSpan.sync();
        els.gseg.hidden = !isGames || folManage || !!pickedGame;
        els.gseg.sync();
        dayN = {};
        (isSteam ? DAY_IDS.concat(["month"]) : DAY_IDS).forEach((id) => { dayN[id] = frOnly ? frPool.filter((c) => byDay(c, id)).length : cgOnly ? cgPool.filter((c) => byDay(c, id)).length : ok.filter((c) => inTab(c, st.tab) && (!isSteam || !st.steamKind || c.skind === st.steamKind) && byDay(c, id)).length; });
        els.days.textContent = "";
        els.days.append(st.day === 0 ? T.today : st.day === "week" ? T.week : st.day === "month" ? T.month : dayLabel(st.day), icon("chevd", "sd-fd-dn"));
        if (pop && pop.id === "days") popRedraw();
        els.days.parentElement.hidden = anyManage || isOverview || !!frActor;
        const chip = els.chip;
        chip.textContent = "";
        if (!anyManage) {
            if (st.game) chip.append(gameIcon(st.game), el("span", "", game(st.game).name));
            else if (cgActor) { const cl = cgName(cgActor, null); chip.append(avatar(cl.avatar, cl.name || "?", "is-clan"), el("span", "", cl.name || "…")); }
            else if (st.steamKind) chip.append(el("span", "", T.sk[st.steamKind] || st.steamKind));
        }
        chip.hidden = !chip.childNodes.length;
        if (!chip.hidden) chip.append(icon("x"));
        const tabOff = filterOff(st.tab) + scopeOn(st.tab);

        const cgExtra = isGroups ? {
            rawDay: all.filter((c) => inTab(c, "groups") && !muted("c:" + c.actor) && byDay(c, st.day) && byQ(c)),
            rawWeek: all.filter((c) => inTab(c, "groups") && !muted("c:" + c.actor) && byDay(c, "week") && byQ(c)),
            vis: cgOnly ? cgPool.filter((c) => byDay(c, st.day)) : base,
        } : null;

        hoverHide();
        const main = els.main;
        if (HOST) HOST.clear();
        main.textContent = "";
        const histItems = cgActor ? (cgHist.get(cgActor) || []).filter((h) => {
            if (h.kind === "curator") {
                if (cgOnly === "group") return false;
                if (list.some((c) => c.k === "curator" && Math.abs((c.t || 0) - (h.t || 0)) < 86400 && (h.posts || []).some((hp) => (c.posts || []).some((cp) => Number(cp.app) === Number(hp.app))))) return false;
                if (q && !(h.posts || []).some((hp) => (game(hp.app).name + " " + (hp.desc || "")).toLocaleLowerCase(NUM).indexOf(q) >= 0)) return false;
                return true;
            }
            if (cgOnly === "curator") return false;
            return !list.some((c) => c.p && c.p.ann && h.ann && String(c.p.ann) === String(h.ann)) && (!q || (h.title + " " + h.body).toLocaleLowerCase(NUM).indexOf(q) >= 0);
        }) : [];
        const busy = !all.length && (loading || (!followed && !failed) || (F && !F.state().newest));
        els.side.hidden = anyManage || !!ovFiltered;
        const secHead = (title, right) => { const h = el("div", "sd-fd-gh"); const h2 = el("h2", ""); h2.append(title); h.append(h2); if (right) h.append(right); return h; };
        if (folManage) {
            drawFolManage(main, ok.filter((c) => c.k === "news" && c.fol && byDay(c, st.day)));
        } else if (cgManage) {
            drawCgManage(main, cgExtra);
        } else if (busy) {
            main.append(el("p", "sd-fd-msg", T.loading));
            const sk = el("div", "sd-fd-stack");
            for (let i = 0; i < 5; i++) sk.append(el("div", "sd-fd-card is-skel"));
            main.append(sk);
        } else if (isOverview && !ovFiltered) {
            drawOverviewMain(main, ovData, ok, secHead);
        } else {
            if (pickedGame) main.append(owned(pickedGame) ? libContextBar(pickedGame) : folContextBar(pickedGame));
            else if (cgActor) main.append(cgContextBar(cgActor, cgExtra));
            else if (frActor) main.append(friendHead(frActor));
            if (!list.length && frActor && !q && !frOnly) main.append(el("p", "sd-fd-msg sd-fd-frq", quietTxt(frActor)));
            else if (!list.length && !cgActor) {
                const e = el("div", "sd-fd-empty");
                e.append(icon("paper"));
                const weekN = st.day !== "week" && st.day !== "month" && !st.game && !frActor && !isOverview ? (dayN.week || 0) : 0;
                const monthN = isSteam && st.day !== "month" && !st.game && !q ? (dayN.month || 0) : 0;
                const clear = () => {
                    off.clear(); Object.keys(cfg.scope).forEach((k) => { cfg.scope[k] = false; }); save();
                    st.day = isSteam && !(dayN.week || 0) ? "month" : "week"; st.game = null; st.actor = null; st.steamKind = ""; st.friend = ""; st.friendKind = ""; st.q = ""; els.q.value = ""; render();
                };
                if (weekN && !q && !frOnly) {
                    e.append(el("span", "", T.noneDay));
                    e.append(btn("sd-fd-btn", T.showWeek(cap(weekN)), null, () => { st.day = "week"; st.limit = PAGE_N; render(); }));
                    if (tabOff) e.append(btn("sd-fd-link", T.clear, null, clear));
                } else if (monthN) {
                    e.append(el("span", "", T.noneSteamWeek));
                    e.append(btn("sd-fd-btn", T.showMonth(cap(monthN)), null, () => { st.day = "month"; st.limit = PAGE_N; render(); }));
                    if (tabOff) e.append(btn("sd-fd-link", T.clear, null, clear));
                } else e.append(el("span", "", T.none), btn("sd-fd-btn", T.clear, null, clear));
                main.append(e);
            }
            let left = st.limit;
            const groups = [];
            list.forEach((c) => { (groups[c.d] = groups[c.d] || []).push(c); });
            groups.forEach((g, i) => {
                if (!g || !g.length || left <= 0) return;
                const sec = el("section", "sd-fd-group");
                const box = el("div", "sd-fd-lines");
                g.slice(0, left).forEach((c) => { const x = cardOf(c); if (x) box.append(x); });
                left -= g.length;
                sec.append(secHead(pickedGame ? T.lastNews : dayLabel(i)), box);
                main.append(sec);
            });
            if (left < 0) main.append(btn("sd-fd-btn sd-fd-moreb", T.more(Math.min(-left, PAGE_N)), null, () => { st.limit += PAGE_N; render(); }));
            if (cgActor) {
                if (cgHistAsking.has(cgActor) && !list.length && !histItems.length) {
                    main.append(el("p", "sd-fd-msg", T.cgLoadingHist));
                } else if (histItems.length) {
                    const sec = el("section", "sd-fd-group");
                    const box = el("div", "sd-fd-lines");
                    histItems.forEach((it) => box.append(it.kind === "curator" ? curatorLine(it) : histLine(it)));
                    sec.append(secHead(T.cgRecentPosts), box);
                    main.append(sec);
                } else if (!list.length) {
                    const e = el("div", "sd-fd-empty");
                    e.append(icon("paper"), el("span", "", T.cgNoHist));
                    main.append(e);
                }
            }
            if (isGames && !pickedGame && st.day !== "week" && !q && !tabOff && list.length > 0 && list.length <= 2) {
                const extra = (dayN.week || 0) - list.length;
                if (extra > 0) {
                    const br = el("div", "sd-fd-wbridge");
                    br.append(el("span", "", T.folWeekMore(cap(extra))), btn("sd-fd-link", T.showWeekBtn, null, () => { st.day = "week"; st.limit = PAGE_N; render(); }));
                    main.append(br);
                }
            }
        }
        if (F) {
            const want = [], wantPk = [];
            list.slice(0, st.limit).forEach((c) => {
                appsOf(c, frOnly).forEach((a) => { if (a && !asked.has(a)) want.push(a); });
                if (c.k === "friend" && F.packages) {
                    friendPosts(c, frOnly).forEach((p) => {
                        const k = Number(p.pkg || 0);
                        if (k && !askedPk.has(k) && !packOf(k)) wantPk.push(k);
                    });
                }
            });
            if (want.length) askGames(Array.from(new Set(want)), renderSoon);
            if (wantPk.length) {
                const u = Array.from(new Set(wantPk));
                u.forEach((k) => askedPk.add(k));
                F.packages(u).then(renderSoon, renderSoon);
            }
        }

        els.side.textContent = "";
        if (!els.side.hidden && !busy) {
            if (isOverview) drawOverviewSide(els.side, ovData, ok);
            else if (isGames) drawGamesSide(els.side, base);
            else if (isGroups) drawGroupsSide(els.side, cgExtra);
            else if (isSteam) drawSteamSide(els.side);
            else drawFriendsSide(els.side, {
                raw: all.filter((c) => inTab(c, "friends") && !muted("f:" + c.actor) && (!cfg.scope.fav || who(c.actor).fav) && byDay(c, frActor ? "week" : st.day) && (!frActor || c.actor === frActor) && (!q || byQ(c))),
                vis: frOnly ? frPool.filter((c) => byDay(c, st.day)) : base,
                week: frOnly ? frPool.filter((c) => byDay(c, "week")) : ok.filter((c) => inTab(c, "friends") && byDay(c, "week")),
                n: list.length,
            });
        }
        badgeDirty();
        try { bCache = badgeParts(); bAt = Date.now(); } catch (e) { bCache = null; }
        tabDots(bCache);
        tell();
    }

    const cgInfo = new Map();
    function cgName(id, post) {
        const F = FD();
        if (cgInfo.has(id)) return cgInfo.get(id) || { name: "", avatar: "" };
        cgInfo.set(id, null);
        if (F) F.clanLoad(id).then((x) => {
            if (x && x.name) { cgInfo.set(id, x); renderSoon(); return; }
            if (clanAcc(id) <= 0) return;
            if (post && post.ann) F.announcement(post).then((a) => {
                if (a && a.clan && a.clan !== id) F.clanLoad(a.clan).then((y) => { if (y && y.name) { cgInfo.set(a.clan, y); renderSoon(); } });
            });
        }, () => {});
        const c = F ? F.clan(id) : null;
        return c && c.name ? c : { name: "", avatar: "" };
    }
    const cgHist = new Map(), cgHistAsking = new Set(), cgNameLoading = new Set();
    function ensureCgHist(steamid) {
        if (!steamid || cgHist.has(steamid) || cgHistAsking.has(steamid)) return;
        const F = FD();
        if (!F || !F.clanRecentEvents) return;
        cgHistAsking.add(steamid);
        const acc = clanAcc(steamid);
        const allS = F.allSources ? F.allSources() : [];
        const src = allS.find((s) => s.id === steamid) || null;
        const isCur = src ? !!src.isCurator : !!(F.clan(steamid) && F.clan(steamid).curator);
        const evP = F.clanRecentEvents(steamid).catch(() => []);
        const recP = (isCur && acc > 0) ? fetchCuratorRecs(acc, true).catch(() => null) : Promise.resolve(null);
        Promise.all([evP, recP]).then(([evs, recs]) => {
            const combined = (evs || []).slice();
            if (recs && Array.isArray(recs.items) && recs.items.length) {
                const byDay = new Map();
                recs.items.forEach((it) => {
                    const dk = Math.floor(it.t / 86400);
                    const arr = byDay.get(dk) || [];
                    arr.push(it);
                    byDay.set(dk, arr);
                });
                byDay.forEach((arr, dk) => {
                    const tMax = arr.reduce((m, x) => Math.max(m, x.t), 0);
                    combined.push({ kind: "curator", k: "curator", isRelease: !!recs.isRelease, id: "hcur:" + steamid + ":" + dk, actor: steamid, t: tMax, d: 99, posts: arr });
                });
            }
            combined.sort((a, b) => (b.t || 0) - (a.t || 0));
            cgHist.set(steamid, combined);
            cgHistAsking.delete(steamid);
            renderSoon();
        }, () => { cgHist.set(steamid, []); cgHistAsking.delete(steamid); renderSoon(); });
    }
    function cgSources(cgData) {
        const F = FD();
        const rawWeek = (cgData && cgData.rawWeek) || [];
        const vis = (cgData && cgData.vis) || [];
        const byId = new Map();
        const upsert = (id, info) => {
            if (!id) return null;
            let x = byId.get(id);
            if (!x) {
                const acc = info.acc || clanAcc(id);
                x = { id, acc, name: info.name || "", avatar: info.avatar || "", isCurator: !!info.isCurator, isGroup: !!info.isGroup, n: 0, wn: 0, t: 0, post: info.post || null };
                byId.set(id, x);
            } else {
                if (!x.name && info.name) x.name = info.name;
                if (!x.avatar && info.avatar) x.avatar = info.avatar;
                if (info.isCurator) x.isCurator = true;
                if (info.isGroup) x.isGroup = true;
                if (!x.post && info.post) x.post = info.post;
            }
            return x;
        };
        if (F && F.allSources) F.allSources().forEach((s) => upsert(s.id, s));
        rawWeek.forEach((c) => {
            if (clanAcc(c.actor) <= 0) return;
            const cl = cgName(c.actor, c.p || (c.posts && c.posts[0]) || null);
            const x = upsert(c.actor, { name: cl.name, avatar: cl.avatar, isCurator: c.k === "curator", isGroup: c.k === "group", post: c.p || (c.posts && c.posts[0]) || null });
            if (x) { x.wn++; x.t = Math.max(x.t, c.t || 0); }
        });
        vis.forEach((c) => { const x = byId.get(c.actor); if (x) x.n++; });
        const out = Array.from(byId.values());
        if (F && F.clanLoad) {
            let queued = 0;
            out.forEach((x) => {
                if (!x.name && x.acc > 0 && !cgNameLoading.has(x.id) && queued < 12) {
                    cgNameLoading.add(x.id);
                    queued++;
                    F.clanLoad(x.id).then((c) => { if (c && c.name) { cgInfo.set(x.id, c); renderSoon(); } }, () => {});
                }
            });
        }
        out.forEach((x) => {
            if (!x.name) {
                const cl = cgInfo.get(x.id) || (F ? F.clan(x.id) : null);
                if (cl && cl.name) { x.name = cl.name; if (!x.avatar && cl.avatar) x.avatar = cl.avatar; }
            }
            const cs = F && F.clanStat ? F.clanStat(x.acc) : null;
            if (cs) {
                x.stat = cs;
                if (cs.lastT > x.t) x.t = cs.lastT;
            }
        });
        return out;
    }
    function cgCadenceLabel(x) {
        const s = x.stat;
        if (!s) return "";
        if (s.perMo >= 1) return T.cgPerMo(Math.round(s.perMo).toLocaleString(NUM));
        if (s.in180 > 0) return T.cgLtMo;
        return T.cgDormant;
    }
    function cgRateTip(x) {
        const last = x.t ? new Date(x.t * 1000).toLocaleDateString(NUM, { day: "numeric", month: "short", year: "numeric" }) : T.cgNoPosts;
        return T.cgSparkTip((x.stat && x.stat.in180) || 0, "", last);
    }
    function cgOpenUrl(x) {
        const acc = x.acc || clanAcc(x.id);
        return x.isCurator && acc ? "https://store.steampowered.com/curator/" + acc + "/" : "https://steamcommunity.com/gid/" + x.id + "/";
    }
    function cgContextBar(actor, cgData) {
        const F = FD();
        const all = cgSources(cgData);
        const found = all.find((x) => x.id === actor) || null;
        const cl = found || cgName(actor, null);
        const acc = (found && found.acc) || clanAcc(actor);
        const isCur = found ? found.isCurator : !!(F && F.clan(actor).curator);
        const isHid = muted("c:" + actor);
        const name = (cl && cl.name) || (F && F.clan(actor).name) || "…";
        const av = (cl && cl.avatar) || (F && F.clan(actor).avatar) || "";
        const bar = el("div", "sd-fd-fctx");
        const main = btn("sd-fd-fctx-main", "", name, () => web(cgOpenUrl({ id: actor, acc, isCurator: isCur })));
        const avEl = avatar(av, name, "is-clan sd-fd-cgav");
        const info = el("div", "sd-fd-fctx-info");
        const meta = el("span", "sd-fd-fmeta");
        const cLbl = found && found.stat && found.stat.isCreator ? T.creator : T.curator;
        meta.append(el("span", "", isCur ? cLbl : T.group));
        const histTopT = (cgHist.get(actor) || []).reduce((m, h) => Math.max(m, h.t || 0), 0);
        const lastT = Math.max((found && found.t) || 0, histTopT);
        if (lastT) meta.append(el("span", "sd-fd-fdot", "·"), el("span", "", T.folLast(ago(lastT))));
        else meta.append(el("span", "sd-fd-fdot", "·"), el("span", "is-quiet", T.cgQuiet));
        info.append(el("b", "", name), meta);
        main.append(avEl, info);

        const acts = el("div", "sd-fd-fctx-acts");
        const extB = btn("sd-fd-btn sd-fd-fctx-btn", "", isCur ? T.openCuratorFol : T.openCommunity, () => web(cgOpenUrl({ id: actor, acc, isCurator: isCur })));
        extB.append(el("span", "", T.openCommunity), icon("ext"));
        const hidB = btn("sd-fd-btn sd-fd-fctx-btn", isHid ? T.unhide : T.hideNews, null, () => {
            if (isHid) { delete cfg.muted["c:" + actor]; save(); badgeDirty(); render(); }
            else mute("c:" + actor, name);
        });
        acts.append(extB, hidB);
        bar.append(main, acts);
        return bar;
    }
    /* A click on a person opens their card in Friends; Back returns to the place it was clicked */
    let trail = [];
    const PLACE = ["tab", "day", "game", "actor", "steamKind", "friend", "friendKind", "cgKind", "q", "limit", "autoDay"];
    const showQ = () => { els.q.value = st.q; els.q.parentElement.hidden = !st.q; els.find.hidden = !!st.q; };
    const toTop = (y) => { if (scroll) scroll.scrollTop = y; };
    function showPerson(id) {
        id = String(id || "");
        if (!id) return;
        if (id === currentUid()) { web(profile(id)); return; }
        const was = { to: id, top: scroll ? scroll.scrollTop : 0 };
        PLACE.forEach((k) => { was[k] = st[k]; });
        if (!trail.length || trail[trail.length - 1].to !== st.friend) trail = [];
        trail.push(was);
        hoverHide();
        closeSheet();
        if (st.tab !== "friends") { setTab("friends"); tell(); }
        Object.assign(st, { friend: id, friendKind: "", game: null, q: "", limit: PAGE_N });
        showQ();
        render();
        toTop(0);
    }
    function leavePerson() {
        const was = trail.length && trail[trail.length - 1].to === st.friend ? trail.pop() : null;
        fhAll = "";
        fhDay = { id: "", k: -1 };
        if (!was) { trail = []; st.friend = ""; st.limit = PAGE_N; render(); return; }
        if (was.tab !== st.tab) { setTab(was.tab); tell(); }
        PLACE.forEach((k) => { st[k] = was[k]; });
        showQ();
        render();
        toTop(was.top);
        setTimeout(() => { if (page && st.friend === was.friend && st.tab === was.tab) toTop(was.top); }, 60);
    }
    /* Steam shows the activity of friends only */
    const quietTxt = (id) => { const F = FD(), d = F && F.userDetailSync ? F.userDetailSync(id) : null; return d && !d.isFriend ? T.frNotFriend : T.frQuiet(nameParts(id).first); };
    /* The one person picked in Friends: who they are, their last two weeks, all time */
    function friendHead(id) {
        const F = FD(), sid = String(id), open = () => web(profile(id));
        const card = el("div", "sd-fd-fh"), top = el("div", "sd-fd-fh-top"), who_ = btn("sd-fd-fh-who", "", null, open), acts = el("div", "sd-fd-fctx-acts");
        const back = btn("sd-fd-btn sd-fd-fctx-btn sd-fd-fh-back", "", "", leavePerson);
        back.append(icon("back"), el("span", "", T.gear.back));
        const chat = btn("sd-fd-btn sd-fd-fctx-btn", "", null, () => steamURL("steam://friends/message/" + sid));
        chat.append(icon("chat"), el("span", "", T.fhMsg));
        const prof = btn("sd-fd-btn sd-fd-fctx-btn", "", T.openProfile, open);
        prof.append(el("span", "", T.viewProfile), icon("ext"));
        acts.append(back, chat, prof);
        top.append(who_, acts);
        card.append(top);
        const draw = () => {
            const d = F && F.userDetailSync ? F.userDetailSync(id) : null, x = F && F.userExtraSync ? F.userExtraSync(id) : null, r = F && F.recentStatsSync ? F.recentStatsSync(id) : null;
            const c = userCard(id, d, "none", 0, x), q = (s) => c.querySelector(s), n0 = nameParts(id);
            /* The nickname leads here, as it does on the lines */
            const nm = q(".sd-fd-hvu-name"), b = nm.querySelector("b"), nk = nm.querySelector(".sd-fd-hvu-nick");
            if (nk && n0.first !== "—" && b.textContent !== n0.first) { nk.textContent = b.textContent; b.textContent = n0.first; }
            const lv = q(".sd-fd-hvu-lvl"), sub = q(".sd-fd-hvu-st"), av = q(".sd-fd-hvu-avw");
            if (lv) nm.append(lv);
            if (d && d.inGame && d.inGame.name) sub.prepend(el("span", "is-now", T.uPlaying + ": " + clean(d.inGame.name)), sub.textContent.trim() ? el("span", "", "·") : "");
            av.dataset.hoverUser = sid;
            av.dataset.hoverHint = "none";
            who_.replaceChildren(av, q(".sd-fd-hvu-id"));
            chat.hidden = sid === currentUid() || !!(d && !d.isFriend);
            const parts = [], ban = q(".sd-fd-hvu-ban"), foot = el("div", "sd-fd-fh-ft");
            if (ban && ban.firstChild && !ban.classList.contains("is-none")) parts.push(ban);
            parts.push(friendWeeks(id, d, r, wait, fhAll === sid, () => { fhAll = sid; draw(); }));
            [q(".sd-fd-hvu-sum"), q(".sd-fd-hvu-common")].forEach((n) => { if (n) foot.append(n); });
            if (foot.firstChild) parts.push(foot);
            while (top.nextSibling) top.nextSibling.remove();
            card.append.apply(card, parts);
            const msg = d && card.parentElement && card.parentElement.querySelector(".sd-fd-frq");
            if (msg) msg.textContent = quietTxt(id);
        };
        const wait = { d: true, r: true };
        const step = (k) => () => { wait[k] = false; if (card.isConnected) draw(); };
        if (!F || !F.userDetail || F.userDetailSync(id)) wait.d = false;
        if (!F || !F.recentStats || F.recentStatsSync(id)) wait.r = false;
        draw();
        if (wait.d) F.userDetail(id).then(step("d"), step("d"));
        if (wait.r) F.recentStats(id).then(step("r"), step("r"));
        if (F && F.userExtra && !F.userExtraSync(id)) F.userExtra(id).then((v) => { if (v && card.isConnected) draw(); }, () => {});
        return card;
    }
    /* Someone who hides their playtime still has a week in the Feed */
    function weekStats(id) {
        const F = FD(), l = F ? F.posts(0, 6).filter((p) => p.actor === id) : [], of = (k) => l.filter((p) => p.kind === k), g = buyGroups(of("buy")), items = [];
        of("ach").forEach((p) => ((p.achs || []).length ? p.achs : [""]).forEach((x) => {
            const a = x ? F.achInfo(p.app, x) : {};
            items.push({ app: p.app, t: p.t, name: a.name || x, desc: a.desc || "", icon: a.icon || "", pct: a.pct == null ? null : Number(a.pct), hidden: !!a.hidden });
        }));
        return { items: items, buys: g.packs.length + g.loose.length, first: uniq(of("first").map((p) => p.app).filter(Boolean)).length };
    }
    /* The curve of the achievements page (steam/AchievementPage.js, buildSpline): it never dips below a day of zero */
    function curve(pts) {
        const n = pts.length, d = [], m = [];
        for (let i = 0; i < n - 1; i++) d[i] = (pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]);
        for (let i = 0; i < n; i++) m[i] = i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
        let path = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
        for (let i = 0; i < n - 1; i++) {
            const a = pts[i], b = pts[i + 1], x = (b[0] - a[0]) / 3;
            path += "C" + [a[0] + x, a[1] + m[i] * x, b[0] - x, b[1] - m[i + 1] * x, b[0], b[1]].map((v) => v.toFixed(1)).join(" ");
        }
        return path;
    }
    const dayAgo = (k) => { const at = new Date(); at.setDate(at.getDate() - k); return at; };
    const dayTxt = (at, week) => at.toLocaleDateString(NUM, week ? { day: "numeric", month: "short", weekday: "short" } : { day: "numeric", month: "short" });
    let chartN = 0;
    /* pick(k): the day clicked, counted back from today. on(k) marks it. */
    function dayChart(items, n, pick) {
        const F = FD(), list = Array(n).fill(0), rares = Array(n).fill(0);
        items.forEach((x) => { const i = n - 1 - F.dayIndex(x.t); if (i < 0) return; list[i]++; if (x.pct != null && x.pct < 10) rares[i]++; });
        const W = 600, H = 104, PX = 8, top = Math.max(4, Math.ceil(Math.max.apply(null, list) / 2) * 2), gid = "sd-fd-fhg" + (++chartN);
        const pts = list.map((v, i) => [PX + (W - 2 * PX) * i / (n - 1), H - H * v / top]), pc = (i) => (100 * pts[i][0] / W).toFixed(2) + "%";
        const box = el("div", "sd-fd-fh-c"), ys = el("div", "sd-fd-fh-y"), xs = el("div", "sd-fd-fh-x"), plot = el("div", "sd-fd-fh-plot"), d = curve(pts), guide = el("i", "sd-fd-fh-guide"), tip = el("div", "sd-fd-fh-tip");
        [top, top / 2, 0].forEach((v) => ys.append(el("span", "", v.toLocaleString(NUM))));
        plot.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0"/><stop offset="1"/></linearGradient></defs>' +
            [0, H / 2, H].map((y) => '<path class="is-grid" d="M0 ' + y + "H" + W + '"/>').join("") +
            (items.length ? '<path fill="url(#' + gid + ')" d="' + d + "L" + (W - PX) + " " + H + "L" + PX + " " + H + 'Z"/><path class="is-line" d="' + d + '"/>' : "") + "</svg>";
        plot.append(guide, tip);
        const say = (i) => [list[i].toLocaleString(NUM) + " " + T.fhAch(list[i]), rares[i] ? T.fhRareN(rares[i].toLocaleString(NUM)) : ""].filter(Boolean).join(" · ");
        const dots = list.map((v, i) => {
            if (!v) return null;
            const o = btn("sd-fd-fh-dot" + (rares[i] ? " is-rare" : ""), "", null, (e) => { e.stopPropagation(); pick(n - 1 - i); });
            o.setAttribute("aria-label", dayTxt(dayAgo(n - 1 - i), true) + ": " + say(i));
            o.style.left = pc(i);
            o.style.top = (100 * pts[i][1] / H).toFixed(2) + "%";
            plot.append(o);
            return o;
        });
        (n > 7 ? [0, 3, 6, 10, 13] : [0, 2, 4, 6]).forEach((i) => { const t = el("span", "", i === n - 1 ? T.today : dayTxt(dayAgo(n - 1 - i))); t.style.left = pc(i); xs.append(t); });
        box.append(ys, plot, xs);
        const near = (e) => {
            const r = plot.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W;
            let best = -1;
            dots.forEach((o, i) => { if (o && (best < 0 || Math.abs(pts[i][0] - x) < Math.abs(pts[best][0] - x))) best = i; });
            return best;
        };
        const hot = (i) => {
            dots.forEach((o, j) => { if (o) o.classList.toggle("is-hot", j === i); });
            tip.classList.toggle("is-on", i >= 0);
            if (i < 0) return;
            tip.replaceChildren(el("b", "", dayTxt(dayAgo(n - 1 - i), true)), el("span", "", say(i)));
            const w = plot.clientWidth, half = tip.offsetWidth / 2;
            tip.style.left = Math.max(half, Math.min(w - half, w * pts[i][0] / W)) + "px";
        };
        plot.addEventListener("pointermove", (e) => hot(near(e)));
        plot.addEventListener("pointerleave", () => hot(-1));
        plot.addEventListener("click", (e) => { const i = near(e); if (i >= 0) pick(n - 1 - i); });
        const on = (k) => {
            dots.forEach((o, i) => { if (o) { o.classList.toggle("is-sel", n - 1 - i === k); o.setAttribute("aria-pressed", String(n - 1 - i === k)); } });
            guide.classList.toggle("is-on", k >= 0);
            if (k >= 0) guide.style.left = pc(n - 1 - k);
        };
        return { box: box, plot: plot, on: on, has: (k) => !!dots[n - 1 - k] };
    }
    /* The list beside the chart: the rarest ones, or those of the day that was clicked */
    function achList(items, k, back) {
        const F = FD(), day = k >= 0, box = el("div", "sd-fd-fh-ri"), head = el("div", "sd-fd-fh-rh"), list = el("div", "sd-fd-fh-li"), rate = (x) => (x.pct == null ? 101 : x.pct);
        const show = day ? items.filter((x) => F.dayIndex(x.t) === k).sort((a, b) => b.t - a.t) : items.slice().sort((a, b) => rate(a) - rate(b) || b.t - a.t);
        head.append(el("b", "", day ? dayTxt(dayAgo(k), true) : T.fhRare));
        if (day) head.append(el("span", "", show.length.toLocaleString(NUM)), btn("sd-fd-link", T.fhToRare, null, back));
        show.slice(0, 100).forEach((x) => {
            const g = game(x.app), row = btn("sd-fd-fh-i" + (x.pct == null ? "" : " is-b" + bandOf(x.pct)), "", null, () => openGame(x.app)), ic = el("span", "sd-fd-achi"), tx = el("span", "is-t"), en = el("span", "is-e"), at = new Date(x.t * 1000);
            if (x.icon) ic.append(imgEl([F.achIcon(x.app, x.icon)]));
            tx.append(el("b", "", x.name || T.fhNoName), el("span", "", g.name));
            en.append(el("b", "", x.pct == null ? "" : rateTxt(x.pct)), el("span", "", day ? at.toLocaleTimeString(NUM, { hour: "numeric", minute: "2-digit" }) : dayTxt(at)));
            row.append(ic, tx, en);
            if (x.name) onAch(row, () => x);
            list.append(row);
        });
        box.append(head, list);
        return box;
    }
    function friendWeeks(id, d, r, wait, every, all) {
        const mid = el("div", "sd-fd-fh-mid"), head = el("h3", "sd-fd-fh-t", T.fhTwo), top = el("div", "sd-fd-fh-a"), left = el("div", "sd-fd-fh-l"), games = el("div", "sd-fd-fh-b"), sum = el("div", "sd-fd-fh-st");
        const tile = (v, w, cls) => { const t = el("span", "sd-fd-fh-n" + (cls ? " " + cls : "")); t.append(el("b", "", v), " " + w); sum.append(t); };
        const n = (v) => v.toLocaleString(NUM), say = (t) => { games.replaceChildren(el("div", "sd-fd-fh-msg", t)); return mid; };
        games.append(sum);
        mid.append(head, games);
        const chart = (items, days) => {
            const right = el("div", "sd-fd-fh-r"), ttl = el("div", "sd-fd-fh-h", T.fhByDay);
            top.append(left, right);
            games.before(top);
            if (!items) {
                const c = dayChart([], days, () => {});
                c.plot.classList.add("is-wait");
                c.plot.append(el("span", "sd-fd-fh-busy", T.fhBusy));
                left.append(ttl, c.box);
                return;
            }
            const c = dayChart(items, days, (k) => show(k === fhDay.k && fhDay.id === String(id) ? -1 : k));
            const show = (k) => { fhDay = { id: String(id), k: k }; c.on(k); right.replaceChildren(achList(items, k, () => show(-1))); };
            left.append(ttl, c.box);
            show(fhDay.id === String(id) && fhDay.k >= 0 && c.has(fhDay.k) ? fhDay.k : -1);
        };
        if (wait.d) {
            mid.classList.add("is-wait");
            tile("–", T.fhGames(2)); tile("–", T.uPlayed); tile("–", T.fhAch(2));
            chart(null, 14);
            return mid;
        }
        if (!d || d.privateGames || !d.totalHrs && !d.two.length) {
            if (d && !d.isFriend) return say(d.privateGames ? T.uPrivate : T.fhTimeOff);
            const w = weekStats(id), why = !d ? "" : d.privateGames ? T.uPrivate : T.fhNoTime;
            head.textContent = [T.fhWeek, why].filter(Boolean).join(" · ");
            if (w.items.length) tile(n(w.items.length), T.fhAch(w.items.length));
            if (w.buys) tile(n(w.buys), T.fhBuys(w.buys));
            if (w.first) tile(n(w.first), T.fhFirst(w.first));
            if (!sum.firstChild) return say(T.fhNone);
            if (w.items.length) chart(w.items, 7);
            return mid;
        }
        if (!d.two.length) return say(T.fhNoGames);
        tile(n(d.two.length), T.fhGames(d.two.length));
        tile(hrsTxt(d.hrs2w), T.uPlayed);
        if (r) tile(n(r.ach) + (r.part ? "+" : ""), T.fhAch(r.ach)); else if (wait.r) tile("–", T.fhAch(2), "is-wait");
        if (r && r.done) tile(n(r.done), T.fhDone(r.done), "is-perf");
        if (r && r.items && r.items.length) chart(r.items, 14); else if (wait.r) chart(null, 14);
        const list = el("div", "sd-fd-fh-gs");
        d.two.slice(0, every ? 60 : FH_GAMES).forEach((g) => {
            const row = btn("sd-fd-fh-g", "", null, () => openGame(g.appid)), a = r && r.byApp[g.appid], end = el("span", "is-r");
            row.dataset.hoverApp = g.appid;
            row.append(gameIcon(g.appid, g), el("span", "is-n", clean(g.name) || game(g.appid).name));
            if (a) { const t = el("span", "is-a"); t.append(icon("k_ach"), n(a)); end.append(t); }
            end.append(el("span", "is-h", hrsTxt(Math.max(0.1, g.hrs2w))));
            onCard(end, () => timeCard(g, a, d.byApp && d.byApp.get ? d.byApp.get(g.appid) : null));
            row.append(end);
            list.append(row);
        });
        games.append(list);
        if (!every && d.two.length > FH_GAMES) games.append(btn("sd-fd-link sd-fd-fh-more", T.fhMore(d.two.length - FH_GAMES), null, all));
        return mid;
    }
    function manageHead(o) {
        const head = el("div", "sd-fd-mhead"), top = el("div", "sd-fd-mtop"), ctrls = el("div", "sd-fd-mctrls");
        const backB = btn("sd-fd-ib sd-fd-mback", "", T.backFeed, () => { o.back(); render(); if (scroll) scroll.scrollTop = 0; });
        backB.setAttribute("aria-label", T.backFeed);
        backB.append(icon("back"));
        const ttl = el("div", "sd-fd-mtitle");
        ttl.append(el("h2", "", o.title));
        els.sub.textContent = o.say;
        const prog = el("span", "sd-fd-cgprog");
        prog.hidden = true;
        const swrap = el("label", "sd-fd-fsearch"), inp = el("input", "sd-fd-fq");
        inp.type = "search";
        inp.placeholder = o.search;
        inp.setAttribute("aria-label", o.search);
        inp.value = st[o.q];
        const clr = btn("sd-fd-fclr", "", T.clear, (e) => { e.preventDefault(); st[o.q] = ""; inp.value = ""; clr.hidden = true; o.draw(); inp.focus(); });
        clr.append(icon("x"));
        clr.hidden = !st[o.q];
        inp.addEventListener("input", () => { st[o.q] = inp.value; clr.hidden = !st[o.q]; o.draw(); });
        swrap.append(icon("search"), inp, clr);
        top.append(backB, ttl, prog, el("span", "sd-fd-grow"), swrap);

        const fseg = el("div", "sd-fd-tseg");
        fseg.setAttribute("role", "group");
        const nums = {};
        Object.keys(o.filters).forEach((fk) => {
            const b = btn("sd-fd-tsb", "", null, () => { st[o.f] = fk; mark(); o.draw(); });
            b.dataset.id = fk;
            nums[fk] = el("small", "sd-fd-n", "0");
            b.append(el("span", "", o.filters[fk]), nums[fk]);
            fseg.append(b);
        });
        const mark = () => fseg.childNodes.forEach((b) => { const on = b.dataset.id === st[o.f]; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
        mark();
        const sw_ = el("div", "sd-fd-popwrap");
        const label = () => { sortB.textContent = ""; sortB.append(T.folSort[st[o.s]], icon("chevd", "sd-fd-dn")); sortB.setAttribute("aria-label", T.sortBy + ": " + T.folSort[st[o.s]]); };
        const sortB = btn("sd-fd-pick", "", null, () => popToggle("msort", sw_, sortB, (m) => {
            Object.keys(T.folSort).forEach((sk) => {
                const on = st[o.s] === sk;
                const b = btn("sd-fd-dayrow" + (on ? " is-on" : ""), "", null, () => { st[o.s] = sk; popShut(true); label(); o.draw(); });
                b.setAttribute("role", "menuitemradio");
                b.setAttribute("aria-checked", on ? "true" : "false");
                b.append(el("span", "", T.folSort[sk]));
                m.append(b);
            });
        }));
        sortB.setAttribute("aria-haspopup", "true");
        label();
        sw_.append(sortB);
        ctrls.append(fseg, el("span", "sd-fd-grow"), sw_);
        head.append(top, ctrls);
        return { head, prog, counts: (c) => Object.keys(nums).forEach((k) => { nums[k].textContent = String(c[k] || 0); }) };
    }
    function rowAct(ic, label, fn) {
        const b = btn("sd-fd-ib", "", label, (e) => { e.stopPropagation(); fn(); });
        b.setAttribute("aria-label", label);
        b.append(icon(ic));
        return b;
    }
    function drawCgManage(main, cgData) {
        const F = FD();
        let all = cgSources(cgData);
        const wrap = el("section", "sd-fd-manage");
        const isAct = (x) => x.wn > 0 || (x.t > 0 && Date.now() / 1000 - x.t <= 35 * 86400);
        const isDorm = (x) => !isAct(x) && (!x.t || Date.now() / 1000 - x.t > 180 * 86400);
        const hd = manageHead({ title: T.cgH, say: T.cgN(all.length.toLocaleString(NUM)), search: T.cgSearch, q: "cgQ", f: "cgFilter", s: "cgSort", filters: T.cgFilter,
            back: () => { st.cgManage = false; }, draw: () => drawGrid() });
        const prog = hd.prog;
        const updateCounts = () => {
            hd.counts({
                all: all.length,
                active: all.filter(isAct).length,
                curator: all.filter((x) => x.isCurator).length,
                group: all.filter((x) => x.isGroup).length,
                dormant: all.filter(isDorm).length,
                hidden: all.filter((x) => muted("c:" + x.id)).length,
            });
        };
        wrap.append(hd.head);

        const grid = el("div", "sd-fd-mgrid is-cg");
        function drawGrid() {
            all = cgSources(cgData);
            updateCounts();
            grid.textContent = "";
            const q = st.cgQ.trim().toLocaleLowerCase(NUM);
            const list = all.filter((x) => {
                const nm = (x.name || "").toLocaleLowerCase(NUM);
                if (q && nm.indexOf(q) < 0) return false;
                if (st.cgFilter === "active") return isAct(x);
                if (st.cgFilter === "curator") return x.isCurator;
                if (st.cgFilter === "group") return x.isGroup;
                if (st.cgFilter === "dormant") return isDorm(x);
                if (st.cgFilter === "hidden") return muted("c:" + x.id);
                return true;
            }).sort((a, b) => {
                if (st.cgSort === "az") return (a.name || "zzz").localeCompare(b.name || "zzz", NUM);
                if (st.cgSort === "quiet") {
                    const ta = a.t || 0, tb = b.t || 0;
                    if (!ta && tb) return -1;
                    if (ta && !tb) return 1;
                    return (ta - tb) || (a.name || "zzz").localeCompare(b.name || "zzz", NUM);
                }
                return (b.t - a.t) || (b.wn - a.wn) || (a.name || "zzz").localeCompare(b.name || "zzz", NUM);
            });
            if (!list.length) {
                const e = el("div", "sd-fd-empty sd-fd-mempty");
                e.append(icon("paper"), el("span", "", T.cgEmpty));
                grid.append(e);
                return;
            }
            list.forEach((x) => {
                const nmTxt = x.name || ("#" + x.acc);
                const isHid = muted("c:" + x.id);
                const item = el("div", "sd-fd-mitem" + (isHid ? " is-muted" : ""));
                const go = btn("sd-fd-mmain", "", nmTxt, () => { st.cgManage = false; st.actor = x.id; st.limit = PAGE_N; render(); if (scroll) scroll.scrollTop = 0; });
                const av = avatar(x.avatar, nmTxt, "is-clan sd-fd-cgav");
                const info = el("div", "sd-fd-minfo");
                const meta = el("span", "sd-fd-fmeta is-text");
                const cLabel = x.stat && x.stat.isCreator ? T.creator : T.curator;
                const bits = [x.isCurator && x.isGroup ? cLabel + ", " + T.group.toLocaleLowerCase(NUM) : x.isCurator ? cLabel : T.group];
                const rate = cgCadenceLabel(x);
                if (isHid) bits.push(T.cgHid);
                else {
                    bits.push(x.t ? agoShort(x.t) : x.stat ? T.cgNoPosts : T.cgQuiet);
                    if (rate && x.t) bits.push(rate);
                }
                meta.textContent = bits.join(" · ");
                if (x.stat) meta.title = cgRateTip(x);
                info.append(el("b", "", nmTxt), meta);
                go.append(av, info);
                const acts = el("div", "sd-fd-macts");
                acts.append(rowAct("ext", x.isCurator ? T.openCuratorFol : T.openCommunity, () => web(cgOpenUrl(x))));
                if (isHid) acts.append(btn("sd-fd-link", T.showAgain, null, (e) => { e.stopPropagation(); delete cfg.muted["c:" + x.id]; save(); badgeDirty(); render(); }));
                else acts.append(rowAct("eyeoff", TR ? "Gizle" : "Hide", () => mute("c:" + x.id, nmTxt)));
                item.append(go, acts);
                grid.append(item);
            });
        }
        drawGrid();
        wrap.append(grid);
        main.append(wrap);

        if (F && F.loadClanStats) {
            const extraByAcc = new Map();
            ((cgData && cgData.rawWeek) || []).forEach((c) => {
                const acc = clanAcc(c.actor);
                if (!acc) return;
                const a = extraByAcc.get(acc) || [];
                if (c.t) a.push(c.t);
                extraByAcc.set(acc, a);
            });
            const missing = all.filter((x) => x.acc > 0 && !(F.clanStat && F.clanStat(x.acc))).map((x) => ({ acc: x.acc, isCurator: x.isCurator }));
            if (missing.length) {
                prog.hidden = false;
                prog.textContent = T.cgChecking(0, missing.length);
                let tickT = 0;
                F.loadClanStats(missing, extraByAcc, (done, total) => {
                    if (!wrap.isConnected) return;
                    prog.textContent = T.cgChecking(done, total);
                    if (!tickT) {
                        tickT = setTimeout(() => {
                            tickT = 0;
                            if (wrap.isConnected) drawGrid();
                        }, 300);
                    }
                }, (acc) => fetchCuratorRecs(acc, false)).then(() => {
                    if (!wrap.isConnected) return;
                    clearTimeout(tickT);
                    prog.hidden = true;
                    drawGrid();
                });
            }
        }
    }
    function followedEntries(base) {
        const per = new Map();
        (base || []).forEach((c) => appsOf(c).forEach((a) => {
            if (!a) return;
            if (!per.has(a)) per.set(a, { n: 0, u: 0 });
            const p = per.get(a);
            p.n++;
            if (c.k === "news" && !isRead(c)) p.u++;
        }));
        const ids = Array.from(new Set((followed || []).map(Number).filter((id) => id && !STEAM_SET.has(id))));
        const want = ids.filter((id) => !asked.has(id) && (!game(id).name || /^App \d+$/.test(game(id).name) || !game(id).own));
        if (want.length) askGames(want, renderSoon);
        const now = Date.now() / 1000;
        return ids.map((id) => {
            const g = game(id);
            const p = per.get(id) || { n: 0, u: 0 };
            const evs = (fEvents[id] && fEvents[id].n) || [];
            const lastT = evs.reduce((m, x) => Math.max(m, x.t || 0), 0);
            const active = p.n > 0 || (lastT > 0 && now - lastT <= 30 * 86400);
            return { id, g, n: p.n, u: p.u, lastT, active, quiet: !active };
        });
    }
    function filterFollowed(all) {
        const q = st.folQ.trim().toLocaleLowerCase(NUM);
        let list = all.filter((x) => {
            if (q && x.g.name.toLocaleLowerCase(NUM).indexOf(q) < 0) return false;
            const fk = st.folFilter;
            if (fk === "active") return x.active;
            if (fk === "own") return x.g.own;
            if (fk === "wish") return x.g.wish;
            if (fk === "quiet") return x.quiet;
            return true;
        });
        const sort = st.folSort;
        list.sort((a, b) => {
            if (sort === "az") return a.g.name.localeCompare(b.g.name, NUM);
            if (sort === "quiet") return (a.lastT - b.lastT) || a.g.name.localeCompare(b.g.name, NUM);
            return (b.u - a.u) || (b.n - a.n) || (b.lastT - a.lastT) || a.g.name.localeCompare(b.g.name, NUM);
        });
        return list;
    }
    function folMetaNode(x, verbose) {
        const m = el("span", "sd-fd-fmeta");
        const parts = [];
        if (x.lastT) parts.push(el("span", "", verbose ? T.folLast(ago(x.lastT)) : agoShort(x.lastT)));
        else parts.push(el("span", "is-quiet", T.folQuiet));
        if (x.g.own) parts.push(el("span", "is-own", T.inLib));
        else if (x.g.wish) parts.push(el("span", "is-wish", T.onWish));
        else if (x.g.soon) parts.push(el("span", "is-soon", T.soon));
        parts.forEach((node, idx) => {
            if (idx) m.append(el("span", "sd-fd-fdot", "·"));
            m.append(node);
        });
        return m;
    }
    function folContextBar(id) {
        const g = game(id);
        const evs = (fEvents[id] && fEvents[id].n) || [];
        const lastT = evs.reduce((m, x) => Math.max(m, x.t || 0), 0);
        const bar = el("section", "sd-fd-fctx");
        const left = btn("sd-fd-fctx-main", "", g.name, () => openGame(id));
        const art = el("span", "sd-fd-fctx-art", ini(g.name));
        art.append(imgEl([g.header, g.icon]));
        const info = el("span", "sd-fd-fctx-info");
        info.append(el("b", "", g.name), folMetaNode({ g, lastT }, true));
        left.append(art, info);
        const acts = el("div", "sd-fd-fctx-acts");
        const stBtn = btn("sd-fd-btn sd-fd-fctx-btn", "", T.openStoreFol, () => web("https://store.steampowered.com/app/" + id + "/"));
        stBtn.append(el("span", "", T.storeShort), icon("ext"));
        acts.append(stBtn);
        bar.append(left, acts);
        return bar;
    }
    function drawFolManage(main, base) {
        const all = followedEntries(base);
        const wrap = el("section", "sd-fd-manage");
        const hd = manageHead({ title: T.folH, say: T.folN(all.length.toLocaleString(NUM)), search: T.folSearch, q: "folQ", f: "folFilter", s: "folSort", filters: T.folFilter,
            back: () => { st.folManage = false; }, draw: () => drawGrid() });
        hd.counts({
            all: all.length,
            active: all.filter((x) => x.active).length,
            own: all.filter((x) => x.g.own).length,
            wish: all.filter((x) => x.g.wish).length,
            quiet: all.filter((x) => x.quiet).length,
        });

        const grid = el("div", "sd-fd-mgrid");
        function drawGrid() {
            grid.textContent = "";
            const shownList = filterFollowed(all);
            if (!all.length) { grid.append(el("p", "sd-fd-msg sd-fd-fempty", T.folNone)); return; }
            if (!shownList.length) {
                const em = el("div", "sd-fd-empty sd-fd-mempty");
                em.append(el("span", "", T.folEmpty));
                if (st.folQ || st.folFilter !== "all") em.append(btn("sd-fd-btn", T.clear, null, () => { st.folQ = ""; st.folFilter = "all"; render(); }));
                grid.append(em);
                return;
            }
            shownList.forEach((x) => {
                const item = el("div", "sd-fd-mitem");
                const openNews = () => { st.folManage = false; if (cfg.gs === "library" && !x.g.own) cfg.gs = "all"; st.game = x.id; render(); if (scroll) scroll.scrollTop = 0; };
                const mainB = btn("sd-fd-mmain", "", x.g.name, openNews);
                const art = el("span", "sd-fd-mart", ini(x.g.name));
                art.append(imgEl([x.g.header, x.g.icon]));
                const info = el("span", "sd-fd-minfo");
                info.append(el("b", "", x.g.name), folMetaNode(x, true));
                mainB.append(art, info);
                const acts = el("div", "sd-fd-macts");
                acts.append(rowAct("ext", T.openStoreFol, () => web("https://store.steampowered.com/app/" + x.id + "/")));
                item.append(mainB, acts);
                grid.append(item);
            });
        }
        drawGrid();
        wrap.append(hd.head, grid);
        main.append(wrap);
    }
    function libContextBar(id) {
        const g = game(id);
        const ov = overview(id);
        const inst = !!(ov && ov.installed);
        const hrs = ov && ov.minutes_playtime_forever >= 60 ? Math.round(ov.minutes_playtime_forever / 60) : 0;
        const evs = lastNewsOf(id);
        const lastT = evs.reduce((m, x) => Math.max(m, x.t || 0), 0);
        const bar = el("section", "sd-fd-fctx");
        const left = btn("sd-fd-fctx-main", "", g.name, () => openGame(id));
        const art = el("span", "sd-fd-fctx-art", ini(g.name));
        art.append(imgEl([g.header, g.icon]));
        const info = el("span", "sd-fd-fctx-info");
        const meta = el("span", "sd-fd-fmeta");
        const parts = [];
        parts.push(el("span", inst ? "is-own" : "", inst ? T.installed : T.inLib));
        if (hrs) parts.push(el("span", "", T.hrsShort(hrs.toLocaleString(NUM))));
        if (lastT) parts.push(el("span", "", T.folLast(ago(lastT))));
        parts.forEach((node, idx) => { if (idx) meta.append(el("span", "sd-fd-fdot", "·")); meta.append(node); });
        info.append(el("b", "", g.name), meta);
        left.append(art, info);
        const acts = el("div", "sd-fd-fctx-acts");
        const libBtn = btn("sd-fd-btn sd-fd-fctx-btn", T.libShort, T.openLib, () => openGame(id));
        const hideBtn = btn("sd-fd-btn sd-fd-fctx-btn is-danger", T.hideNews, T.muteGame(g.name), () => mute("g:" + id, g.name));
        acts.append(libBtn, hideBtn);
        bar.append(left, acts);
        return bar;
    }
    function buildOverview(ok, inOv) {
        const win = ok.filter(inOv);
        const isGame = (c) => c.k === "news" && !c.steam && (c.own || c.fol);
        const games = win.filter(isGame);
        const steamWin = ok.filter((c) => inTab(c, "steam") && inOv(c));
        const frAll = win.filter((c) => inTab(c, "friends"));
        const cgAll = win.filter((c) => inTab(c, "groups"));

        const newsRank = (c) => (isRead(c) ? 0 : 100) + (c.own && installed(c.appid) ? 40 : 0) + (c.fol ? 20 : 0) + (c.kind === "major" ? 30 : 0);
        const ranked = games.slice().sort((a, b) => (newsRank(b) - newsRank(a)) || (b.t - a.t));
        const hero = ranked.find((c) => c.kind === "major") || ranked[0] || null;
        const news = ranked.filter((c) => c !== hero).slice(0, 4);

        const frRank = (c) => (who(c.actor).fav ? 2 : 0) + (c.k !== "friend" ? 1 : 0);
        const once = (l, n) => { const seen = new Set(); return l.filter((c) => !seen.has(c.actor) && seen.add(c.actor)).slice(0, n); };
        const friends = once(frAll.slice().sort((a, b) => (frRank(b) - frRank(a)) || (cardTime(b) - cardTime(a))), 3);

        const cgScore = (c) => (appsOf(c).some((a) => { const g = game(a); return g.own || g.wish; }) ? 20 : 0) + (c.k === "group" ? 5 : 0);
        const groups = once(cgAll.slice().sort((a, b) => (cgScore(b) - cgScore(a)) || (cardTime(b) - cardTime(a))), 2);
        const steam = steamWin.slice(0, 1);
        const visible = (hero ? [hero] : []).concat(news, friends, groups, steam);
        return { hero, news, friends, groups, steam, visible, total: visible.length,
            counts: { games: games.length, friends: frAll.length, groups: cgAll.length, steam: steamWin.length } };
    }
    function jumpTab(tab, ok) {
        setTab(tab);
        const has = (d) => ok && ok.some((c) => inTab(c, tab) && c.d === d);
        st.day = st.ovSpan === "week" ? "week" : has(0) ? 0 : has(1) ? 1 : "week";
        render();
        tell();
        if (scroll) scroll.scrollTop = 0;
    }

    function sideRow(lead, label, end, on, fn, cls) {
        const b = btn("sd-fd-srow" + (on ? " is-on" : "") + (cls ? " " + cls : ""), "", null, fn);
        b.setAttribute("aria-pressed", on ? "true" : "false");
        if (lead) b.append(lead);
        b.append(el("span", "sd-fd-srl", label));
        if (end != null && end !== "") b.append(el("span", "sd-fd-sre", String(end)));
        return b;
    }
    function sideBox(title, right) {
        const s = el("section", "sd-fd-sbox");
        const h = el("div", "sd-fd-gh");
        h.append(typeof title === "string" ? el("h2", "", title) : title);
        if (right) h.append(right);
        s.append(h);
        return s;
    }
    const pick = (fn) => () => { fn(); st.limit = PAGE_N; render(); if (scroll) scroll.scrollTop = 0; };
    function sideList(title, all, row, name, allLabel, none, isOn, head) {
        const box = sideBox(head || title);
        const rows = el("div", "sd-fd-srows");
        const lim = 6;
        const draw = () => {
            const q = st.sideQ.trim().toLocaleLowerCase(NUM);
            let l = st.sideAll ? all.filter((x) => !q || name(x).toLocaleLowerCase(NUM).indexOf(q) >= 0) : all.slice(0, lim);
            const on = all.find(isOn);
            if (on && !q && l.indexOf(on) < 0) l = [on].concat(l);
            rows.textContent = "";
            if (!l.length) rows.append(el("p", "sd-fd-msg", none));
            l.slice(0, 250).forEach((x) => rows.append(row(x)));
        };
        if (st.sideAll && all.length > 12) {
            const lab = el("label", "sd-fd-fsearch");
            const inp = el("input", "sd-fd-fq");
            inp.type = "search";
            inp.placeholder = T.search;
            inp.setAttribute("aria-label", title);
            inp.value = st.sideQ;
            inp.addEventListener("input", () => { st.sideQ = inp.value; draw(); });
            lab.append(icon("search"), inp);
            box.append(lab);
        }
        draw();
        box.append(rows);
        if (all.length > lim) box.append(btn("sd-fd-link", st.sideAll ? T.showLess : allLabel(all.length), null, () => {
            st.sideAll = !st.sideAll;
            st.sideQ = "";
            box.replaceWith(sideList(title, all, row, name, allLabel, none, isOn, head));
        }));
        return box;
    }
    function drawGamesSide(side, base) {
        const per = new Map();
        base.forEach((c) => {
            const p = per.get(c.appid) || { id: c.appid, n: 0, u: 0, t: 0 };
            p.n++;
            if (!isRead(c)) p.u++;
            p.t = Math.max(p.t, c.t || 0);
            per.set(c.appid, p);
        });
        if (st.game && !per.has(st.game)) per.set(st.game, { id: st.game, n: 0, u: 0, t: 0 });
        const all = Array.from(per.values()).sort((a, b) => (b.u - a.u) || (b.n - a.n) || (b.t - a.t));
        const box = sideList(T.gamesH, all, (x) => sideRow(gameBanner(x.id), game(x.id).name, x.n || "", st.game === x.id, pick(() => { st.game = st.game === x.id ? null : x.id; })),
            (x) => game(x.id).name, T.allGames, T.folScopeNone, (x) => x.id === st.game);
        side.append(box, btn("sd-fd-link sd-fd-slink", T.folManageLink, null, pick(() => { st.folManage = true; st.game = null; })));
    }
    let nowL = [];
    /* Friends in a game, closed until asked for. */
    function nowBox() {
        const box = el("section", "sd-fd-sbox sd-fd-now"), tog = btn("sd-fd-nowt", "", null, () => { st.nowOpen = !st.nowOpen; draw(); });
        const draw = () => {
            box.hidden = !nowL.length;
            tog.textContent = "";
            tog.append(el("span", "", T.nowH), el("span", "sd-fd-sre", String(nowL.length)), icon("chevd", "sd-fd-dn"));
            tog.setAttribute("aria-expanded", st.nowOpen ? "true" : "false");
            box.replaceChildren(tog);
            if (!st.nowOpen) return;
            const rows = el("div", "sd-fd-srows");
            nowL.map((x) => ({ x: x, np: nameParts(x.id) })).sort((a, b) => a.np.first.localeCompare(b.np.first, NUM)).forEach((o) => {
                const r = sideRow(avatar(o.np.p.avatar, o.np.first), o.np.first, "", st.friend === o.x.id, pick(() => { st.friend = st.friend === o.x.id ? "" : o.x.id; }));
                r.querySelector(".sd-fd-srl").append(el("span", "", clean(o.x.game)));
                r.dataset.hoverUser = o.x.id;
                r.dataset.hoverHint = "filter";
                rows.append(r);
            });
            box.append(rows);
        };
        const ask = () => {
            const F = FD();
            if (!F || document.hidden) return;
            F.playing().then((l) => {
                if (!l || !box.isConnected || JSON.stringify(l) === JSON.stringify(nowL)) return;
                nowL = l;
                draw();
            }, () => {});
        };
        draw();
        ask();
        setTimeout(function tick() { if (!box.isConnected) return; ask(); setTimeout(tick, 20000); }, 20000);
        return box;
    }
    function drawFriendsSide(side, d) {
        const count = (k) => d.raw.reduce((n, c) => n + (k === "review" || k === "status" ? (c.k === k ? 1 : 0)
            : c.k === "friend" && c.posts.some((p) => p.kind === k && !(k === "ach" && muted("fa:" + c.actor))) ? 1 : 0), 0);
        const box = sideBox(T.show);
        const base = d.raw.filter((c) => shown(c)).length;
        box.append(sideRow(icon("grid"), T.everything, base || "", !st.friendKind, pick(() => { st.friendKind = ""; })));
        FRIEND_K.forEach((k) => {
            const n = count(k), on = st.friendKind === k, hid = off.has("f:" + k);
            if (!n && !on) return;
            box.append(sideRow(icon("k_" + k), T.fk[k], hid ? T.hiddenKind : cap(n), on, pick(() => { st.friendKind = on ? "" : k; }), hid ? "is-off" : ""));
        });
        const note = el("p", "sd-fd-snote", T.kindsNote + " ");
        note.append(btn("sd-fd-link", T.kindsLink, null, () => openGear("kinds")));
        box.append(note);
        side.append(box);

        const per = new Map(), fk = st.friendKind;
        const add = (c) => {
            if (!c.actor) return;
            let p = per.get(c.actor);
            if (!p) { const np = nameParts(c.actor); p = { id: c.actor, name: np.first, avatar: np.p.avatar, fav: np.p.fav, t: 0 }; per.set(c.actor, p); }
            p.t = Math.max(p.t, cardTime(c, fk));
        };
        const F = FD(), favs = cfg.side === "favs";
        if (favs) {
            const ids = F && F.favorites ? F.favorites().filter((id) => !muted("f:" + id)) : [];
            ids.forEach((id) => { askPerson(id); const np = nameParts(id); per.set(id, { id: id, name: np.first, avatar: np.p.avatar, fav: true, t: 0 }); });
            d.week.filter((c) => per.has(c.actor)).forEach(add);
        } else {
            d.vis.forEach(add);
            if (st.friend && !per.has(st.friend)) d.week.filter((c) => c.actor === st.friend).forEach(add);
        }
        const all = Array.from(per.values()).sort((a, b) => (b.fav - a.fav) || (b.t - a.t));
        const head = el("div", "sd-fd-stabs");
        [["all", T.tabs.friends], ["favs", T.favs]].forEach(([k, label]) => {
            const on = (cfg.side === "favs") === (k === "favs"), b = btn("sd-fd-stab" + (on ? " is-on" : ""), label, null, () => { if (on) return; cfg.side = k; st.sideAll = false; st.sideQ = ""; save(); render(); });
            b.setAttribute("aria-pressed", on ? "true" : "false");
            head.append(b);
        });
        if (favs && !all.length) {
            const box2 = sideBox(head), p = el("p", "sd-fd-msg sd-fd-favno", T.favNone);
            box2.append(p, btn("sd-fd-link sd-fd-slink", T.openFriends, null, () => steamURL("steam://open/friends")));
            side.append(box2, nowBox());
            return;
        }
        side.append(sideList(favs ? T.favs : T.tabs.friends, all, (x) => {
            const r = sideRow(avatar(x.avatar, x.name), x.name, x.t ? agoShort(x.t) : "", st.friend === x.id, pick(() => { st.friend = st.friend === x.id ? "" : x.id; }));
            r.dataset.hoverUser = String(x.id);
            r.dataset.hoverHint = "filter";
            return r;
        }, (x) => x.name, favs ? (n) => T.favs + " (" + n + ")" : T.allFriends, T.frNone, (x) => x.id === st.friend, head), nowBox());
    }
    function drawGroupsSide(side, d) {
        const nK = (k) => d.rawDay.filter((c) => c.k === k).length;
        const box = sideBox(T.cgTypeH);
        [["", T.everything, d.rawDay.filter((c) => shown(c)).length], ["curator", T.cgScope.curator, nK("curator")], ["group", T.cgScope.group, nK("group")]].forEach(([k, label, n]) => {
            const on = st.cgKind === k, hid = k && off.has("g:" + k);
            box.append(sideRow(null, label, hid ? T.hiddenKind : cap(n), on, pick(() => { st.cgKind = on ? "" : k; }), hid ? "is-off" : ""));
        });
        side.append(box);
        const src = cgSources(d).filter((x) => x.id === st.actor || (!muted("c:" + x.id) && x.wn > 0 && (!st.cgKind || (st.cgKind === "curator" ? x.isCurator : x.isGroup))))
            .sort((a, b) => (b.n - a.n) || (b.wn - a.wn) || (b.t - a.t)).slice(0, 6);
        const act = sideBox(T.cgActive);
        if (!src.length) act.append(el("p", "sd-fd-msg", T.cgNone));
        src.forEach((x) => act.append(sideRow(avatar(x.avatar, x.name || "?", "is-clan"), x.name || "…", x.n || x.wn, st.actor === x.id, pick(() => { st.actor = st.actor === x.id ? null : x.id; }))));
        act.append(btn("sd-fd-link", T.cgAllLink, null, pick(() => { st.cgManage = true; })));
        side.append(act);
    }
    function drawSteamSide(side) {
        const box = sideBox(T.steamTopics);
        STEAM_K.forEach((k) => box.append(sw(T.sk[k], !off.has("s:" + k), () => {
            if (off.has("s:" + k)) off.delete("s:" + k); else off.add("s:" + k);
            save(); badgeDirty(); render();
        })));
        const lk = sideBox(T.onSteam);
        const hub = sideRow(null, T.newsHub, "", false, () => web("https://store.steampowered.com/news/"));
        hub.removeAttribute("aria-pressed");
        hub.append(icon("ext"));
        lk.append(hub);
        side.append(box, lk);
    }
    function drawOverviewMain(main, ov, ok, secHead) {
        if (!ov.total) {
            const e = el("div", "sd-fd-empty");
            e.append(icon("paper"), el("span", "", st.ovSpan === "24h" ? T.ovEmpty : T.none));
            if (st.ovSpan === "24h") e.append(btn("sd-fd-btn", T.ovTryWeek, null, () => { st.ovSpan = "week"; render(); }));
            main.append(e);
            return;
        }
        if (ov.hero) main.append(heroCard(ov.hero));
        if (ov.news.length) {
            const sec = el("section", "sd-fd-group");
            const box = el("div", "sd-fd-lines");
            ov.news.forEach((c) => box.append(newsRow(c)));
            sec.append(secHead(T.yourGames, btn("sd-fd-link", T.all(ov.counts.games), null, () => { cfg.gs = "all"; jumpTab("games", ok); })), box);
            main.append(sec);
        }
    }
    function drawOverviewSide(side, ov, ok) {
        const sec = (tab, n, items) => {
            if (!items.length) return;
            const box = sideBox(T.tabs[tab], btn("sd-fd-link", T.all(n), null, () => jumpTab(tab, ok)));
            items.forEach((x) => box.append(x));
            side.append(box);
        };
        const brief = (lead, name, said, fn) => {
            const b = btn("sd-fd-brief", "", null, fn);
            const tx = el("span", "sd-fd-brt");
            tx.append(el("b", "", name), " ", said);
            if (lead) b.append(lead);
            b.append(tx);
            return b;
        };
        sec("friends", ov.counts.friends, ov.friends.map((c) => {
            const np = nameParts(c.actor), said = el("span", "");
            if (c.k === "review") said.append(T.revOf(game(c.app).name));
            else if (c.k === "status") said.append(T.posted);
            else { const by = partsOf(friendPosts(c)); SUMMARY_K.filter((k) => by[k]).slice(0, 2).forEach((k, i) => { if (i) said.append(" · "); said.append(partNode(k, by[k])); }); }
            return brief(avatar(np.p.avatar, np.first), np.first, said, () => showPerson(c.actor));
        }));
        sec("groups", ov.counts.groups, ov.groups.map((c) => {
            const said = el("span", ""), cl = cgName(c.actor, c.p || null), F = FD();
            if (c.k === "curator") curatorText(said, c, uniq(c.posts.map((p) => p.app)));
            else { said.textContent = T.announced; if (F) F.announcement(c.p).then((a) => { if (a && said.isConnected) said.textContent = T.postedQ(strip(a.title)); }, () => {}); }
            return brief(null, cl.name || "…", said, () => { jumpTab("groups", ok); st.actor = c.actor; render(); });
        }));
        sec("steam", ov.counts.steam, ov.steam.map((c) => brief(null, c.name, el("span", "", kindTxt(c) + " · " + agoShort(c.t)), () => {
            if (cfg.disp.inline) { markRead(c); openNewsSheet(c); } else openPost(c);
        })));
    }

    function socialBadge() { return cfg.badge.on && (cfg.badge.src.groups || cfg.badge.src.curators || cfg.badge.src.friends); }
    if (HOST) {
        window.__sdFeed = { changed: () => { appsC = null; gmemo.clear(); renderSoon(); }, isOpen: () => !!page };
        openHere();
        return;
    }
    setTimeout(function tickData() {
        if (!document.hidden) {
            const F = FD();
            if (!page && F && socialBadge()) (F.state().newest ? F.refresh() : F.loadTo(0)).then(() => { badgeDirty(); tell(); }, () => {});
            if (!page && (followed ? Date.now() - eAt > TTL : true) && eAt > 0) loadNews().then(tell);
        }
        setTimeout(tickData, 10 * 60 * 1000);
    }, 90 * 1000);

    const WN_HEAD = "._17uEBe5Ri8TMsnfELvs8-N ._2o5c89vAnrXN8C60QTSMqO";
    const WN_NAME = "._2hfibYuzyMOQ0sj2egsHh0";
    function allLink(tab) {
        const a = btn("sd-fd-all", "", null, (e) => { e.preventDefault(); e.stopPropagation(); open({ tab: tab }); });
        a.append(el("span", "", T.allNews), icon("arrow"));
        return a;
    }
    function allLinks() {
        const h = document.querySelector(WN_HEAD);
        if (h && !h.querySelector(".sd-fd-all")) {
            const n = h.querySelector(WN_NAME);
            if (n) n.after(allLink("library"));
        }
        const f = document.querySelector(".sd-fnews .sd-fn-heading");
        if (f && !(f.nextElementSibling && f.nextElementSibling.classList.contains("sd-fd-all"))) f.after(allLink("following"));
    }
    let sdHomeAt = Date.now();
    function sdOnHome() {
        let p;
        try { p = O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname; } catch (e) { return true; }
        if (typeof p !== "string") return true;
        if (p === "/library/home" || p === "/library" || p === "/library/") { sdHomeAt = Date.now(); return true; }
        return Date.now() - sdHomeAt < 3000;
    }
    let lt = 0;
    new MutationObserver((muts) => {
        if (lt || !sdOnHome()) return;
        for (let i = 0; i < muts.length; i++) {
            const m = muts[i];
            for (let j = 0; j < m.addedNodes.length; j++) {
                const a = m.addedNodes[j];
                if (a.nodeType === 1 && !(typeof a.className === "string" && /(^| )sd-fd/.test(a.className))) {
                    lt = requestAnimationFrame(() => { lt = 0; try { allLinks(); } catch (e) {} });
                    return;
                }
            }
        }
    }).observe(document.documentElement, { childList: true, subtree: true });
    try { allLinks(); } catch (e) {}

    let unlistenBack = null, backTries = 0;
    (function watchBack() {
        const h = history();
        if (!h || typeof h.listen !== "function") { if (++backTries < 60) setTimeout(watchBack, 1000); return; }
        unlistenBack = h.listen((loc) => {
            if (page || !isFeedEntry(loc)) return;
            setTimeout(() => { if (!page && isFeedEntry((history() || {}).location)) open({}); }, 0);
        });
    })();
    window.addEventListener("unload", () => {
        killFolBridge();
        if (unlisten) { try { unlisten(); } catch (e) {} unlisten = null; }
        if (unlistenBack) { try { unlistenBack(); } catch (e) {} unlistenBack = null; }
    });

    window.__sdFeed = {
        open: open, close: close,
        isOpen: () => !!page && !away,
        tab: () => st.tab,
        badge: badge, prefs: prefs,
    };
    tell();
})();
