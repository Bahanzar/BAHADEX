/* BAHADEX Settings: the theme's settings in their own window. */
(function () {
    "use strict";
    if (window.__sdSettings) return;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const lang = (function () {
        try { return new URLSearchParams(O.location.search).get("LANGUAGE") || ""; } catch (e) { return ""; }
    })() || document.documentElement.lang || navigator.language || "";
    const TR = /^(turkish|tr)/i.test(lang);
    /* The same words in the other language, so a search finds a setting by either name. */
    const other = new Map();
    const t = (en, tr) => { const mine = TR ? tr : en; other.set(mine, TR ? en : tr); return mine; };

    const yes = "Show", no = "Hide";
    const STEAM_OWN = t("Steam's own", "Steam'inki");
    /* A section is a place in Steam, a row one thing to choose. w: other words for it. more: its choices. */
    const PAGES = [
        { id: "look", name: t("Appearance", "Görünüm"),
          icon: "M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2.2-.6-1.4.3-2.8 1.8-2.800H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10ZM7.500 12h.01M10 7.500h.01M15 7.500h.01",
          rows: [
              { c: "Theme", kind: "theme", pin: true, name: t("Theme", "Tema"), w: "dark light black white night mode koyu açık siyah beyaz karanlık gece mod" },
              { c: "Accent Color", kind: "accent", name: t("Accent color", "Vurgu rengi"), desc: t("Buttons, marks and selections.", "Düğmeler, işaretler ve seçimler."), w: "colour purple blue red mor mavi kırmızı renk" },
              { kind: "clock", name: t("Switch theme by time", "Temayı saate göre değiştir"), desc: t("Light by day, dark for the rest.", "Gündüz açık, kalan saatlerde koyu."), w: "auto night schedule otomatik gece saat" },
              { c: "Font", name: t("Font", "Yazı tipi"), desc: t("For the whole Steam window.", "Bütün Steam penceresi için."), w: "text typeface harf yazı font",
                opts: [["Outfit", "Outfit"], ["Inter", "Inter"], ["IBM Plex Sans", "IBM Plex"], ["Steam", "Steam"]] },
              { c: "Page Transition", on: "Fluid", off: "Off", name: t("Page animation", "Sayfa geçiş hareketi"), desc: t("Pages slide in softly.", "Sayfalar yumuşakça kayarak gelir."), w: "transition motion fade animasyon geçiş" },
              { c: "Blur Personal Details", kind: "pics", name: t("Blur personal details", "Kişisel bilgileri bulanıklaştır"), desc: t("For screenshots and streams.", "Ekran görüntüsü ve yayın için."), w: "privacy hide name balance stream gizlilik gizle isim bakiye yayın" },
          ] },
        { id: "menu", name: t("Side menu", "Yan menü"), icon: "M4 5h16v14H4zM9 5v14",
          rows: [
              { c: "Main Menu Position", kind: "pics", name: t("Position", "Yeri"), desc: t("Left or right of the window.", "Pencerenin solunda ya da sağında."), w: "sidebar side main menu left right kenar çubuğu ana menü sol sağ" },
              { c: "Avatar Shape", kind: "pics", name: t("Avatar", "Avatar"), desc: t("Shape of your picture.", "Resminin biçimi."), w: "profile picture round square profil resmi fotoğraf yuvarlak kare" },
              { c: "Profile Stats", kind: "pics", name: t("Numbers under your name", "Adının altındaki sayılar"), desc: t("Games, hours and more, in the wide menu.", "Oyun, saat ve ötekiler, geniş menüde."), w: "profile stats counts sayaç istatistik profil" },
              { c: "Recently Played", on: yes, off: no, name: t("Recently played games", "Son oynanan oyunlar"), desc: t("Your last five, in the wide menu.", "Son beş oyunun, geniş menüde."), w: "last games son oyunlar" },
          ] },
        { id: "library", name: t("Library", "Kütüphane"), icon: "M4 4h6v7H4zM14 4h6v7h-6zM4 15h6v5H4zM14 15h6v5h-6z",
          rows: [
              { c: "Continue Playing", kind: "pics", name: t("Continue playing", "Devam et"), desc: t("Your last game, at the top of the home page.", "Son oynadığın oyun, ana sayfanın en üstünde."), w: "home top last game resume ana sayfa üst son oyun" },
              { c: "Next Up", kind: "pics", name: t("Next Up", "Sıradakiler"), desc: t("Your list of games to play next. Right-click a game to add it.", "Oynayacağın oyunların listesi. Eklemek için oyuna sağ tıkla."), w: "queue backlog wish list sıra liste kuyruk",
                dep: (c) => (valueOf(c, "Next Up") === "In Continue Playing" && valueOf(c, "Continue Playing") === "Off" ? t("Continue playing is off — choose Own shelf or turn it on.", "Devam et kapalı — Ayrı raf seçin veya Devam et'i açın.") : "") },
              { c: "Last 2 Weeks", kind: "pics", name: t("Last 2 weeks", "Son 2 hafta"), desc: t("Your games and achievements, at the top of the home page.", "Oyunların ve başarımların, ana sayfanın en üstünde."), w: "recap summary stats playtime recent özet istatistik süre iki hafta disk" },
              { c: "What's New Band", on: yes, off: no, name: t("Steam's news shelf", "Steam'in haber rafı"), desc: t("What's New, on the home page.", "Yenilikler, ana sayfada."), w: "whats new updates news yenilikler haberler güncelleme" },
              { c: "Game Card", kind: "pics", name: t("Info card beside covers", "Kapağın yanındaki bilgi kartı"), desc: t("Opens when you rest on a cover.", "Kapağın üzerinde durunca açılır."), w: "game card hover oyun kartı üzerine gelince" },
              { c: "Play from Cover", kind: "pics", name: t("Play button on covers", "Kapakta Oyna düğmesi"), desc: t("Starts the game without opening its page.", "Oyunu sayfasını açmadan başlatır."), w: "play start launch oyna başlat" },
              { c: "Cover Hover", name: t("Cover animation", "Kapak hareketi"), desc: t("When you point at a cover.", "Kapağın üzerine gelince."), w: "hover 3d box zoom off kutu büyüt kapalı",
                opts: [["3D Box", t("3D box", "3D kutu")], ["Zoom", t("Zoom", "Büyüt")], ["Off", t("Off", "Kapalı")]] },
              { c: "Dim Uninstalled Games", on: "On", off: "Off", name: t("Dim games not installed", "Kurulu olmayanları soldur"), desc: t("Their covers turn gray.", "Kapakları griye döner."), w: "uninstalled gray installed gri yüklü kurulu" },
              { c: "Bronze Tier From", also: "Silver Tier From", kind: "tiers", name: t("Achievement colors", "Başarım renkleri"), desc: t("When a cover turns bronze or silver.", "Kapağın ne zaman bronz ya da gümüş olacağı."), w: "tiers bronze silver gold percent derece bronz gümüş altın yüzde" },
              { c: "Cover Glow", on: yes, off: no, name: t("Glow on gold and silver", "Altın ve gümüşte parıltı"), desc: t("A glowing frame around those covers.", "O kapakların çevresinde parlayan çerçeve."), w: "glow shine frame parıltı çerçeve başarım" },
          ] },
        { id: "game", name: t("Game page", "Oyun sayfası"), icon: "M4 5h16v14H4zM4 14h16M7 8h4v8H7z",
          rows: [
              { c: "Cover Position", kind: "pics", name: t("Cover position", "Kapağın yeri"), desc: t("One game can differ: its Properties, Customization.", "Tek oyun için: Özellikler → Özelleştirme."), w: "left right text sol sağ yazı" },
              { c: "Game Colors", on: "On", off: "Off", name: t("Colors from the cover", "Rengi kapaktan al"), desc: t("In the Light and Dark themes.", "Açık ve Koyu temada."), w: "accent dynamic renk",
                dep: (c) => { const th = valueOf(c, "Theme"); return th !== "Dark" && th !== "Light" ? t("Only applies in Light or Dark theme.", "Yalnız Açık veya Koyu temada etkin.") : ""; } },
              { c: "Friends Who Play", on: yes, off: no, name: t("Friends who play", "Oynayan arkadaşlar"), w: "friends arkadaş" },
              { c: "Game Notes", on: yes, off: no, name: t("Notes", "Notlar"), desc: t("Your Steam notes, right on the page.", "Steam notların, sayfanın içinde."), w: "note write not yaz" },
              { kind: "switches", id: "info-row", name: t("Info line", "Bilgi satırı"), desc: t("Players now, last update and Steam Deck, below the description.", "Açıklamanın altında şu an oynayanlar, son güncelleme ve Steam Deck."), w: "player count online update patch deck steam deck oyuncu sayısı güncelleme yama",
                parts: [
                    { c: "Player Count", on: yes, off: no, name: t("Players now", "Şu an oynayanlar"), w: "player count online oyuncu sayısı" },
                    { c: "Last Update", on: yes, off: no, name: t("Last update and patch notes", "Son güncelleme ve yama notları"), desc: t("Asks api.steamcmd.net with the game's number.", "api.steamcmd.net'e yalnız oyunun numarası gider."), w: "patch version sürüm yama" },
                    { c: "Steam Deck Badge", on: yes, off: no, name: t("Steam Deck compatibility", "Steam Deck uyumluluğu"), desc: t("Verified, playable or unsupported on Steam Deck.", "Oyun sayfasında Steam Deck onaylı, oynanır ya da desteklenmiyor durumu."), w: "steam deck verified playable unsupported onaylı oynanır desteklenmiyor" },
                ] },
              { c: "Hidden Achievements", on: yes, off: no, name: t("Show hidden achievements", "Gizli başarımları göster"), desc: t("May spoil the story.", "Hikâyeyi ele verebilir."), w: "secret spoiler reveal sır" },
          ] },
        { id: "store", name: t("Store", "Mağaza"), icon: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2",
          rows: [
              { c: "Store Game Page", kind: "pics", name: t("Store game page layout", "Mağaza oyun sayfası düzeni"), desc: t("The theme's store page, or Steam's own.", "Temanın mağaza sayfası ya da Steam'inki."), w: "store modern classic klasik mağaza görünüm" },
              { c: "Profile Page", name: t("Profile page", "Profil sayfası"), desc: t("Frosted glass layout with highlights, or Steam's own.", "Buzlu cam ve özet şeritli modern düzen ya da Steam'inki."), w: "profile modern steam glass classic profil sayfası görünüm",
                opts: [["Modern", "Modern"], ["Steam", STEAM_OWN]] },
              { c: "Store Width", kind: "pics", name: t("Page width", "Sayfa genişliği"), desc: t("Of the theme's own store pages.", "Temanın kendi mağaza sayfalarında."), w: "wide narrow geniş dar" },
              { c: "Price Conversion", name: t("Prices in your currency", "Fiyatlar kendi para biriminde"), desc: t("At live rates.", "Güncel kurla."), w: "price currency dollar euro tl lira convert fiyat döviz kur dolar çeviri",
                opts: [["Off", t("Off", "Kapalı")], ["Hover Only", t("On hover", "Üzerine gelince")], ["Replace Price", t("Replace", "Fiyatın yerine")]],
                more: [{ c: "Target Currency", kind: "select", dep: (c) => (valueOf(c, "Price Conversion") === "Off" ? t("Requires price conversion to be on.", "Fiyat çevirisi açıkken etkin.") : ""), name: t("Currency", "Para birimi"), desc: t("What prices are converted to.", "Fiyatların çevrileceği para birimi.") }] },
              { c: "Navigation Bar", kind: "pics", name: t("Address bar", "Adres çubuğu"), desc: t("Above store and community pages.", "Mağaza ve topluluk sayfalarının üstünde."), w: "navigation url back forward buttons gezinme geri ileri tuş" },
          ] },
        { id: "friends", name: t("Friends", "Arkadaşlar"),
          icon: "M9 11.500a3.800 3.800 0 1 0 0-7.600 3.800 3.800 0 0 0 0 7.600ZM2.800 20c0-3.300 2.700-5.400 6.200-5.400s6.200 2.100 6.200 5.400M15.800 4.300a3.800 3.800 0 0 1 0 6.900M17.800 14.900c2.100.700 3.400 2.500 3.400 5.100",
          rows: [
              { c: "Friends and Chat", kind: "pics", name: t("List and chat look", "Liste ve sohbet görünümü"), desc: t("Both change together.", "İkisi birlikte değişir."), w: "cozy showcase friends list sohbet vitrin" },
              { c: "Friends Window", kind: "pics", name: t("Where they open", "Nerede açılsın"), desc: t("In their own windows, or in a panel inside Steam.", "Kendi pencerelerinde ya da Steam'in içindeki panelde."), w: "window panel side inside chat friends pencere taraf sohbet",
                get: (c) => (valueOf(c, "Friends Window") === "Inside Steam" ? valueOf(c, "Friends Panel Side") : "Separate Window"),
                put: (v) => { if (v !== "Separate Window") set("Friends Panel Side", v); set("Friends Window", v === "Separate Window" ? v : "Inside Steam"); },
                also: "Friends Panel Side",
                parts: [{ c: "Friends Window", name: t("Where Friends & Chat opens", "Arkadaşlar ve sohbet nerede açılsın"), desc: t("In windows of their own, or together in a panel over the page.", "Kendi pencerelerinde ya da birlikte, sayfanın üstündeki panelde."), opts: [["Separate Window", t("Separate window", "Ayrı pencere")], ["Inside Steam", t("Inside Steam", "Steam'in içinde")]] },
                    { c: "Friends Panel Side", name: t("Side of the friends panel", "Arkadaş panelinin tarafı"), desc: t("When Friends & Chat opens inside Steam.", "Arkadaşlar ve sohbet Steam'in içinde açılınca."), opts: [["Beside the Menu", t("Beside the menu", "Menünün yanında")], ["Opposite Side", t("Opposite side", "Karşı tarafta")]] }] },
              { c: "Friends Activity", on: yes, off: no, name: t("Activity tab", "Aktivite sekmesi"), desc: t("What your friends bought, played and shared.", "Arkadaşlarının aldıkları, oynadıkları ve paylaştıkları."), w: "feed news akış" },
          ] },
        { id: "play", name: t("While playing", "Oyun sırasında"),
          icon: "M7 8h10a4.500 4.500 0 0 1 4.300 5.900l-.9 2.800a2.300 2.300 0 0 1-4 .8L14.800 15.500H9.200L7.600 17.500a2.300 2.300 0 0 1-4-.8l-.9-2.800A4.500 4.500 0 0 1 7 8ZM8 10.500v3M6.500 12h3M16 12h.01",
          rows: [
              { c: "Achievement Notification", kind: "pics", name: t("Achievement card", "Başarım kartı"), desc: t("When you unlock one.", "Bir başarım açtığında."), w: "notification unlock toast bildirim" },
              { c: "Notifications", kind: "corner", name: t("Other notifications", "Öteki bildirimler"), desc: t("The corner they appear in.", "Çıktıkları köşe."), w: "toast corner message köşe mesaj" },
              { c: "In-Game Info", name: t("Info in Shift + Tab", "Shift + Tab'daki bilgiler"), desc: t("Time this session, achievements and what is next.", "Oturum süresi, başarımlar ve sıradakiler."), w: "overlay in game session arayüz oyun içi süre",
                opts: [["Off", t("Off", "Kapalı")], ["Simple", t("Simple", "Sade")], ["Detailed", t("Detailed", "Ayrıntılı")]] },
              { c: "Big Picture", name: "Big Picture", desc: t("Game pages on the big screen.", "Büyük ekranda oyun sayfaları."), w: "controller tv big screen kumanda büyük ekran televizyon",
                opts: [["Theme", "BAHADEX"], ["Steam", STEAM_OWN]],
                more: [{ c: "Big Picture Trailer", dep: (c) => (valueOf(c, "Big Picture") !== "Theme" ? t("Available when BAHADEX Big Picture is on.", "BAHADEX Big Picture açıkken etkin.") : ""), name: t("Trailer in Big Picture", "Big Picture'da fragman"), desc: t("Y on the controller mutes and unmutes it.", "Kumandada Y sesini açar ve kapatır."), w: "video sound ses",
                    opts: [["Off", t("Off", "Kapalı")], ["Muted", t("Muted", "Sessiz")], ["With Sound", t("With sound", "Sesli")]] }] },
          ] },
        { id: "care", name: t("Connections & upkeep", "Bağlantılar ve bakım"),
          icon: "M4 7c0-2 3.600-3 8-3s8 1 8 3-3.600 3-8 3-8-1-8-3ZM4 7v10c0 2 3.600 3 8 3s8-1 8-3V7M4 12c0 2 3.600 3 8 3s8-1 8-3",
          rows: [
              { c: "Critic Scores", on: yes, off: no, name: t("OpenCritic and Metacritic scores", "OpenCritic ve Metacritic notları"), desc: t("Asks Wikidata and PCGamingWiki with only the game's number or name.", "Wikidata ve PCGamingWiki'ye yalnız oyunun numarası ya da adı gider."), w: "critics press score rating wikidata pcgamingwiki basın eleştirmen puan bağlantı" },
              { kind: "hltb", name: "HLTB for Steam", desc: t("How long games take.", "Oyunların ne kadar sürdüğü."), w: "how long to beat plugin eklenti süre" },
              { kind: "data", name: t("Library data", "Kütüphane verileri"), desc: t("The theme refreshes it by itself.", "Tema kendiliğinden yeniler."), w: "refresh update cache yenile veri güncelle" },
              { kind: "welcome", name: t("Welcome window", "Karşılama penceresi"), desc: t("The first choices and tips, in one place.", "İlk seçimler ve ipuçları, tek yerde."), w: "first start tour tips intro help ilk kurulum tanıtım ipucu yardım" },
              { kind: "care", name: t("Back up, restore, clean up, reset", "Yedekle, geri yükle, temizle, sıfırla"), w: "export import backup yedek" },
              { c: "Diagnostics", on: "On", off: "Off", name: t("Diagnostics", "Tanılama"), desc: t("Live performance panel. Ctrl + Alt + Shift + D.", "Canlı performans paneli. Ctrl + Alt + Shift + D."), w: "fps performance debug hata performans" },
          ] },
    ];
    const THEMES = [
        ["Deep Night", t("Deep Night", "Derin Gece"), "#171120", "#120d1a", "#2d233d"],
        ["Oled", "OLED", "#000000", "#141414", "#1d1d1d"],
        ["Dark", t("Dark", "Koyu"), "#1f1f1f", "#1a1a1a", "#343434"],
        ["Light", t("Light", "Açık"), "#ececec", "#e2e2e2", "#d6d6d6"],
    ];
    const ACCENTS = [["Lavender", "Lavanta", "#785589"], ["Violet", "Menekşe", "#8555ef"], ["Indigo", "İndigo", "#6163ee"],
        ["Blue", "Mavi", "#2a70e3"], ["Steam Blue", "Steam Mavisi", "#1a9fff"], ["Cyan", "Camgöbeği", "#06b6d4"], ["Teal", "Deniz Yeşili", "#14b8a6"],
        ["Green", "Yeşil", "#22c55e"], ["Gold", "Altın", "#eab308"], ["Orange", "Turuncu", "#f97316"], ["Red", "Kırmızı", "#dd3135"],
        ["Rose", "Gül", "#df274e"], ["Pink", "Pembe", "#d42f85"],
        ["Windows", "Windows", "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='4' width='18' height='12' rx='2'/%3E%3Cpath d='M9 20h6'/%3E%3C/svg%3E\") center / 52% no-repeat, var(--SystemAccentColor, #785589)"], ["Custom", "Özel", ""]];
    const COVERS = [["Right", t("Cover right", "Kapak sağda")], ["End", t("Cover right, text right", "Kapak sağda, yazılar sağda")], ["Left", t("Cover left", "Kapak solda")],
        ["Split", t("Cover left, text right", "Kapak solda, yazılar sağda")]];
    const CONTS = [["Off", t("Off", "Kapalı")], ["One Line", t("One line", "Tek satır")], ["Band", t("Band", "Şerit")], ["Stage", t("Stage", "Sahne")]];
    const WEEKS = [["Off", t("Off", "Kapalı")], ["One Line", t("One line", "Tek satır")], ["Band", t("Band", "Şerit")], ["Detailed", t("Detailed", "Ayrıntılı")]];
    const GCARDS = [["Off", t("Off", "Kapalı")], ["Compact", t("Compact", "Kısa")], ["Standard", t("Standard", "Standart")], ["Detailed", t("Detailed", "Ayrıntılı")]];
    const CPLAYS = [["Off", t("Off", "Kapalı")], ["Corner", t("In the corner", "Köşede")], ["Strip", t("Strip at the bottom", "Altta şerit")]];
    const NEXTS = [["Off", t("Off", "Kapalı")], ["In Continue Playing", t("With Continue playing", "Devam et ile")], ["Own Shelf", t("Own shelf", "Ayrı raf")]];
    const BLURS = [["Off", t("Off", "Kapalı")], ["Account", t("Account details", "Hesap bilgileri")], ["Account and People", t("Account details and people", "Hesap bilgileri ve kişiler")]];
    const FLISTS = [["Cozy", t("Cozy", "Geniş")], ["One Line", t("One line", "Tek satır")], ["Showcase", t("Showcase", "Vitrin")]];
    const SIDES = [["Left", t("Left", "Sol")], ["Right", t("Right", "Sağ")]];
    const AVATARS = [["Round", t("Round", "Yuvarlak")], ["Square", t("Square", "Kare")]];
    const STATS = [["Full", t("Full", "Tam")], ["Compact", t("Compact", "Kısa")], ["Hide", t("Hide", "Gizle")]];
    const NAVS = [["Address and Buttons", t("Address + buttons", "Adres + tuşlar")], ["Address", t("Address", "Adres")], ["Hide", t("Hide", "Gizle")]];
    const FWINS = [["Separate Window", t("Own windows", "Kendi penceresi")], ["Beside the Menu", t("Panel by the menu", "Menünün yanında panel")], ["Opposite Side", t("Panel across", "Karşı tarafta panel")]];
    const LAYOUTS = [["Modern", "Modern"], ["Classic", t("Classic", "Klasik")]];
    const WIDTHS = [["Wide", t("Wide", "Geniş")], ["Standard", t("Standard", "Standart")]];
    const ACARDS = [["Bottom Center", t("Bottom", "Altta")], ["Top Center", t("Top", "Üstte")], ["Steam", STEAM_OWN]];
    const CORNERS = [["Top Left", t("Top left", "Sol üst")], ["Top Right", t("Top right", "Sağ üst")],
        ["Bottom Left", t("Bottom left", "Sol alt")], ["Bottom Right", t("Bottom right", "Sağ alt")]];
    const T = {
        title: t("BAHADEX Settings", "BAHADEX Ayarları"), search: t("What do you want to change?", "Neyi değiştirmek istiyorsun?"),
        none: t("No setting with that name.", "Bu adda bir ayar yok."), close: t("Close", "Kapat"), news: t("What's new", "Neler değişti"),
        lightHours: t("Light between", "Açık temanın saatleri"), lightFrom: t("Light from", "Açık temanın başlangıcı"), lightTo: t("Light until", "Açık temanın bitişi"),
        otherHours: t("Other hours", "Diğer saatler"),
        clockWait: t("While a game is running the theme waits until you close it.", "Oyun açıkken tema, sen oyunu kapatana kadar bekler."),
        mineOnly: t("Changed by you", "Değiştirdiklerin"), noMine: t("Everything is at its default.", "Her şey varsayılan hâlinde."), back: t("Back to default", "Varsayılana dön"),
        fresh: t("Up to date", "Güncel"), wrong: (n) => t(n + (n === 1 ? " problem" : " problems"), n + " sorun"),
        tiers: t("Tiers", "Dereceler"), tiersD: t("How complete a game must be for its cover to earn each colour.", "Kapağın her rengi alması için oyunun ne kadarı tamamlanmalı."),
        bronze: t("Bronze from", "Bronz"), silver: t("Silver from", "Gümüş"), gold: t("Gold", "Altın"),
        less: t("Lower", "Azalt"), more: t("Raise", "Artır"), corner: t("Pick the corner.", "Köşeyi seç."),
        noMil: t("Millennium's settings could not be read. Use Millennium → Themes → BAHADEX → Configure.",
            "Millennium'un ayarları okunamadı. Millennium → Themes → BAHADEX → Configure yolunu kullan."),
        bk: t("Back up", "Yedekle"), bkD: t("Your settings, notes, names, dates, pins and choices in one file.", "Ayarların, notların, verdiğin adlar, tarihler, sabitlemeler ve seçimler tek dosyada."), bkB: t("Export…", "Dışa aktar…"),
        im: t("Restore", "Geri yükle"), imD: t("Bring them back from a backup file.", "Yedek dosyasından geri getir."), imB: t("Import…", "İçe aktar…"),
        art: t("Custom artwork", "Özel görseller"), artD: t("Steam keeps your covers in its own folder. Copy it to keep them.", "Kapaklarını Steam kendi klasöründe tutar. Saklamak için kopyala."), artB: t("Open folder", "Klasörü aç"),
        cl: t("Clean up", "Temizle"), clD: t("Remove downloaded data. The theme fetches it again.", "İndirilen verileri siler. Tema yeniden indirir."), clB: t("Clean up…", "Temizle…"),
        rs: t("Reset everything", "Her şeyi sıfırla"), rsD: t("Back to a fresh install: all data and all settings.", "İlk kurulum hâline döner: bütün veriler ve bütün ayarlar."), rsB: t("Reset…", "Sıfırla…"),
        rsAsk: t("This removes everything the theme has stored: names and dates you gave, pins, read marks, downloaded data and all settings here. Your games, collections and Steam account are not touched. Steam restarts.",
            "Temanın sakladığı her şey silinir: verdiğin adlar ve tarihler, sabitlemeler, okundu bilgileri, indirilen veriler ve buradaki bütün ayarlar. Oyunlarına, koleksiyonlarına ve Steam hesabına dokunulmaz. Steam yeniden başlar."),
        show: t("Open", "Aç"), welcome: t("Welcome window", "Karşılama penceresi"),
        all: t("Refresh all", "Hepsini yenile"), allBusy: (n) => t(n + " left", n + " kaldı"), again: t("Refresh", "Yenile"),
        keeps: t("Until new data arrives, the theme keeps using the old.", "Yenisi gelene kadar tema eski veriyi kullanır."),
        never: t("Not read yet", "Henüz okunmadı"), today: t("Today", "Bugün"), yesterday: t("Yesterday", "Dün"), queue: t("Waiting", "Sırada"), reading: t("Refreshing", "Yenileniyor"),
        failed: t("No answer came. The old data is still in use.", "Yanıt gelmedi. Eski veri kullanılmaya devam ediyor."),
        empty: t("Empty until then", "O zamana kadar boş kalanlar"),
        hlD: t("A Millennium plugin. How Long To Beat times come from it.", "Bir Millennium eklentisi. How Long To Beat süreleri buradan gelir."),
        hlG: [t("Play times on game pages", "Oyun sayfalarında oynama süreleri"), t("Game length in store lists", "Mağaza listelerinde oyun uzunluğu"),
            t("Short-game picks in Year in Review", "Yıllık Özet'te kısa oyun önerileri")],
        hlHow: t("In Millennium: Plugins → Install a plugin, paste the code, then turn it on.", "Millennium'da Plugins → Install a plugin'e kodu yapıştır, sonra eklentiyi aç."),
        hlOffHow: t("It is installed but turned off. Turn it on in Millennium's plugins.", "Kurulu ama kapalı. Millennium'un eklentilerinden aç."),
        hlOn: t("Installed and on", "Kurulu ve açık"), hlOff: t("Turned off", "Kapalı"), hlNone: t("Not installed", "Kurulu değil"), hlAsk: t("Checking…", "Bakılıyor…"), hlDunno: t("Could not be read", "Okunamadı"),
        copy: t("Copy the code", "Kodu kopyala"), copied: t("Copied", "Kopyalandı"), plugs: t("Millennium's plugins", "Millennium eklentileri"), page: t("Plugin page", "Eklentinin sayfası"),
        missing: (n) => t(n + (n === 1 ? " connection missing" : " connections missing"), n + " bağlantı eksik"),
        rsGo: t("Reset and restart Steam", "Sıfırla ve Steam'i yeniden başlat"), rsBusy: t("Resetting…", "Sıfırlanıyor…"), cancel: t("Cancel", "Vazgeç"),
    };

    function conf() {
        try {
            const c = O.PLUGIN_LIST.core, a = c.activeTheme, n = a && a.native;
            const defs = a && a.data && a.data.Conditions, vals = n && c.conditionals && c.conditionals[n];
            return defs && vals ? { native: n, defs: defs, vals: vals } : null;
        } catch (e) { return null; }
    }
    function valueOf(c, name) {
        const d = c.defs[name];
        if (!d) return "";
        const v = c.vals[name];
        return v != null && d.values && d.values[v] ? v : d.default;
    }

    function docs() {
        const out = [document];
        try {
            Array.from(O.g_PopupManager.GetPopups()).forEach((p) => {
                let d = null;
                try { d = p.m_popup && p.m_popup.document; } catch (e) { d = null; }
                if (d && out.indexOf(d) < 0) out.push(d);
            });
        } catch (e) {}
        return out;
    }
    const COLOURS = { "Theme": 1, "Accent Color": 1, "Font": 1 };
    function affects(doc, list) {
        const names = [doc.title].concat(Array.from(doc.documentElement.classList), doc.body ? Array.from(doc.body.classList) : []);
        return (list || []).some((x) => { let r; try { r = new RegExp(x); } catch (e) { return false; } return names.some((n) => r.test(n)); });
    }
    const pathOf = (l, mark) => { const h = l.href || "", i = h.indexOf(mark); return i < 0 ? "" : h.slice(i + mark.length).split("?")[0]; };
    function put(doc, c, name, from, to) {
        const mark = "/" + c.native + "/", defs = c.defs, values = defs[name].values;
        const own = win && !win.closed && doc === win.document;
        const css = (v) => { const x = values[v] && values[v].TargetCss; return x && (own ? COLOURS[name] : affects(doc, x.affects)) ? x.src : ""; };
        const js = (v) => { const x = values[v] && values[v].TargetJs; return x && !own && affects(doc, x.affects) ? x.src : ""; };
        const was = css(from), will = css(to), script = js(to);
        const links = Array.from(doc.querySelectorAll('link[rel="stylesheet"]')).filter((l) => pathOf(l, mark) && !l.hasAttribute("data-sd-old"));
        const old = was ? links.find((l) => pathOf(l, mark) === was) : null;
        const drop = () => { if (old) old.remove(); };
        if (will && will !== was && !links.some((l) => pathOf(l, mark) === will)) {
            const n = doc.createElement("link");
            n.rel = "stylesheet";
            n.id = "millennium-injected";
            n.href = base() + will;
            if (old) {
                old.setAttribute("data-sd-old", "");
                n.addEventListener("load", drop, { once: true });
                n.addEventListener("error", drop, { once: true });
                setTimeout(drop, 4000);
                old.after(n);
            } else {
                const keys = Object.keys(defs), later = new Set();
                keys.slice(keys.indexOf(name) + 1).forEach((k) => Object.keys(defs[k].values).forEach((v) => { const x = defs[k].values[v].TargetCss; if (x) later.add(x.src); }));
                const known = new Set();
                keys.forEach((k) => Object.keys(defs[k].values).forEach((v) => { const x = defs[k].values[v].TargetCss; if (x) known.add(x.src); }));
                const next = links.find((l) => { const p = pathOf(l, mark); return later.has(p) || !known.has(p); });
                if (next) next.before(n); else doc.head.append(n);
            }
        } else if (will !== was) drop();
        if (script && !Array.from(doc.scripts).some((s) => pathOf({ href: s.src }, mark) === script)) {
            const s = doc.createElement("script");
            s.type = "module";
            s.id = "millennium-injected";
            s.src = base() + script;
            doc.head.append(s);
        }
    }
    let baseUrl = "";
    function base() {
        if (baseUrl) return baseUrl;
        const s = Array.from(document.scripts).find((x) => /\/steam\/SettingsWindow\.js/.test(x.src));
        baseUrl = s ? s.src.replace(/steam\/SettingsWindow\.js.*$/, "") : "https://millennium.host/v1/themes/BAHADEX/";
        return baseUrl;
    }
    function save(c, name, value) {
        try {
            return Promise.resolve(O.MILLENNIUM_API.ffi("core", "Core_ChangeCondition")(c.native, value, name)).then((r) => {
                if (r && r.success) return true;
                console.warn("[BAHADEX] setting not saved", name, value, r);
                return false;
            }, (e) => { console.warn("[BAHADEX] setting not saved", e); return false; });
        } catch (e) { console.warn("[BAHADEX] setting not saved", e); return Promise.resolve(false); }
    }
    function set(name, value) {
        const c = conf();
        if (!c || !c.defs[name] || !c.defs[name].values[value]) return;
        const from = valueOf(c, name);
        if (from === value) return;
        const all = docs();
        if (win && !win.closed) all.push(win.document);
        all.forEach((d) => { try { put(d, c, name, from, value); } catch (e) {} });
        c.vals[name] = value;
        const saved = save(c, name, value).then((ok) => { tellPage(c, name, from, value); return ok; });
        try { document.dispatchEvent(new CustomEvent("sd-setting", { detail: { name: name, value: value } })); } catch (e) {}
        draw();
        return saved;
    }
    function tellPage(c, name, from, value) {
        const v = c.defs[name].values, css = (x) => (v[x] && v[x].TargetCss) || null;
        try {
            O.MainWindowBrowserManager.m_browser.PostMessage("sd-setting", JSON.stringify({ name: name, value: value,
                theme: valueOf(c, "Theme"), accent: valueOf(c, "Accent Color"), from: css(from), to: css(value) }));
        } catch (e) {}
    }

    /* As high as four fifths of Steam's window, never larger than the screen; the user's own size is kept. */
    const W = 940, SIZE = "sd-set-size";
    function sizeNow() {
        let w = W, h = Math.round(window.innerHeight * 0.8);
        try { const s = JSON.parse(localStorage.getItem(SIZE) || "null"); if (s && s[0] > 0 && s[1] > 0) [w, h] = s; } catch (e) {}
        return [Math.max(820, Math.min(w, screen.availWidth - 40)), Math.max(560, Math.min(h, screen.availHeight - 60))];
    }
    function keepSize(w) {
        let at = [w.innerWidth, w.innerHeight], t = 0;
        w.addEventListener("resize", () => {
            clearTimeout(t);
            t = setTimeout(() => {
                const now = [w.innerWidth, w.innerHeight];
                if (w.closed || !(now[0] > 0) || (Math.abs(now[0] - at[0]) < 4 && Math.abs(now[1] - at[1]) < 4)) return;
                at = now;
                try { localStorage.setItem(SIZE, JSON.stringify(now)); } catch (e) {}
            }, 400);
        });
    }
    let win = null, d = null, page = "look", unfold = "", only = false, q = "", ui = {}, openCare = "", care = null;
    let plugin = "";
    function mk(tag, cls, text) {
        const e = d.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    function button(cls, text, fn, label) {
        const b = mk("button", cls, text);
        b.type = "button";
        if (label) b.setAttribute("aria-label", label);
        b.addEventListener("click", fn);
        return b;
    }
    function icon(path, size) {
        const s = d.createElementNS("http://www.w3.org/2000/svg", "svg"), p = d.createElementNS("http://www.w3.org/2000/svg", "path");
        s.setAttribute("viewBox", "0 0 24 24");
        s.setAttribute("width", size);
        s.setAttribute("height", size);
        s.setAttribute("aria-hidden", "true");
        p.setAttribute("d", path);
        s.append(p);
        return s;
    }
    const closed = () => !win || win.closed;
    function shut() {
        const w = win;
        nextGone = null;
        win = null; d = null; ui = {}; care = null; openCare = ""; q = "";
        if (!w || w.closed) return;
        try { w.SteamClient.Window.Close(); } catch (e) { try { w.close(); } catch (x) {} }
    }
    const every = () => PAGES.flatMap((p) => p.rows.map((r) => ({ p: p, r: r })));
    const idOf = (r) => r.c || r.id || r.kind;
    const keysOf = (r) => [...new Set([r.also, r.c].concat((r.more || []).map((m) => m.c), (r.parts || []).map((m) => m.c)).filter(Boolean))];
    const isMine = (c, r) => (r.kind === "clock" ? !!(window.__sdClock && window.__sdClock.get().on) : keysOf(r).some((k) => c.defs[k] && valueOf(c, k) !== c.defs[k].default));
    function toDefault(r) {
        const c = conf();
        if (!c) return;
        if (r.kind === "clock") { window.__sdClock.clear(); draw(); return; }
        keysOf(r).forEach((k) => { if (c.defs[k]) set(k, c.defs[k].default); });
    }
    let seek = "";
    /* open("library"), open("library", "Cover Position") */
    function open(at, name) {
        const hit = every().find((x) => name && keysOf(x.r).indexOf(name) >= 0), p = PAGES.find((x) => x.id === at) || (hit && hit.p);
        if (p) { page = p.id; seek = hit ? idOf(hit.r) : "#" + p.id; unfold = hit ? idOf(hit.r) : ""; q = ""; only = false; if (ui.search) ui.search.value = ""; }
        if (!closed()) {
            try { win.SteamClient.Window.BringToFront(); } catch (e) {}
            draw();
            return;
        }
        let id = null;
        try { id = window.SteamClient.Browser.GetBrowserID(); } catch (e) { id = null; }
        const size = sizeNow();
        win = O.open("about:blank?createflags=4114&minwidth=820&minheight=560" + (typeof id === "number" ? "&centerOnBrowserID=" + id : ""),
            "sd_bahadex_settings", "width=" + size[0] + ",height=" + size[1] + ",resizable=yes,status=0,toolbar=0,menubar=0,location=0");
        if (!win) return;
        d = win.document;
        d.title = T.title;
        d.documentElement.lang = TR ? "tr" : "en";
        const mark = "/" + ((conf() || {}).native || "BAHADEX") + "/";
        const faces = mk("style");
        Array.from(document.styleSheets).some((x) => {
            let list;
            try { list = x.cssRules; } catch (e) { return false; }
            const found = Array.from(list).filter((n) => n.type === 5 && /Motiva Sans/.test(n.cssText));
            faces.textContent = found.map((n) => n.cssText.replace(/url\("\//g, 'url("' + location.origin + "/")).join("\n");
            return found.length > 0;
        });
        d.head.append(faces);
        document.querySelectorAll('link[rel="stylesheet"]').forEach((l) => {
            if (!/^(themes|config\/accent|config\/font)\//.test(pathOf(l, mark)) || l.hasAttribute("data-sd-old")) return;
            const n = d.createElement("link");
            n.rel = "stylesheet";
            n.href = l.href;
            d.head.append(n);
        });
        ["RootColors", "SystemAccentColorInject"].forEach((id) => {
            const from = document.getElementById(id);
            if (from) { const s = mk("style", "", from.textContent); s.id = id; d.head.append(s); }
        });
        ["steam/BackupPanel.css", "steam/SettingsWindow.css", "steam/UpdateNotes.css"].forEach((f) => {
            const n = d.createElement("link");
            n.rel = "stylesheet";
            n.href = base() + f;
            d.head.append(n);
        });
        const first = seek;
        frame();
        draw();
        askPlugin();
        d.addEventListener("keydown", (e) => {
            if (e.ctrlKey && !e.shiftKey && !e.altKey && e.code === "KeyK") { e.preventDefault(); ui.search.focus(); ui.search.select(); return; }
            if (e.key !== "Escape") return;
            if (q || only) { q = ""; only = false; ui.search.value = ""; draw(); } else if (unfold) { unfold = ""; draw(); } else shut();
        });
        win.addEventListener("focus", () => { if (!closed()) { draw(); askPlugin(); } });
        const w = win;
        w.addEventListener("pagehide", () => { if (win === w) shut(); });
        let shown = false, tries = 0;
        const show = () => {
            if (shown || w.closed) return;
            try { w.SteamClient.Window.ShowWindow(); w.SteamClient.Window.BringToFront(); shown = true; if (first) { seek = first; draw(); } setTimeout(() => { if (!w.closed) keepSize(w); }, 600); } catch (e) { if (++tries < 40) setTimeout(show, 50); }
        };
        Promise.race([
            Promise.all(Array.from(w.document.querySelectorAll('link[rel="stylesheet"]')).map((l) => l.sheet || new Promise((res) => { l.onload = l.onerror = res; }))),
            new Promise((res) => setTimeout(res, 1200)),
        ]).then(show);
    }
    function frame() {
        const side = mk("nav", "side"), main = mk("main", "main"), body = d.body;
        body.textContent = "";
        const brand = mk("div", "brand"), logo = mk("i", "", "B");
        /* Nobody knows what this does. */
        logo.addEventListener("click", () => { const c = conf(); if (c && c.defs.Secret) set("Secret", valueOf(c, "Secret") === "On" ? "Off" : "On"); });
        brand.append(logo, mk("span", "", "BAHADEX"));
        side.append(brand);
        ui.nav = PAGES.map((p) => {
            const b = button("tab", null, () => go(p.id));
            b.append(icon(p.icon, 18), mk("span", "", p.name));
            if (p.id === "care") { ui.mark = mk("b", "mark"); ui.mark.hidden = true; b.append(ui.mark); }
            side.append(b);
            return b;
        });
        ui.only = button("tab is-only", null, () => { only = !only; q = ui.search.value = ""; ui.list.scrollTop = 0; draw(); });
        ui.many = mk("b", "many");
        ui.only.append(mk("span", "", T.mineOnly), ui.many);
        side.append(ui.only);
        const news = window.__sdUpdates;
        ui.ver = news && news.has() ? button("ver", "", () => news.open(d), T.news) : mk("div", "ver");
        try { ui.ver.textContent = String(O.PLUGIN_LIST.core.activeTheme.data.version || "").replace("-", " "); } catch (e) {}
        if (ui.ver.type === "button") { ui.ver.setAttribute("aria-label", ui.ver.textContent + ", " + T.news); ui.ver.append(mk("span", "", T.news)); }
        if (window.__sdWelcome) {
            const w = button("ver is-wel", null, welcome);
            w.append(mk("span", "", T.welcome));
            side.append(w);
        }
        side.append(ui.ver);
        const head = mk("header", "head"), lab = mk("label", "find"), x = button("x", null, shut, T.close);
        lab.append(icon("M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4", 16));
        ui.search = mk("input");
        ui.search.placeholder = T.search;
        ui.search.setAttribute("aria-label", T.search);
        ui.search.spellcheck = false;
        ui.search.addEventListener("input", () => { q = ui.search.value.trim(); only = false; ui.list.scrollTop = 0; draw(); });
        lab.append(ui.search, mk("kbd", "", "Ctrl K"));
        x.append(icon("M5 5l14 14M19 5 5 19", 16));
        head.append(lab, x);
        ui.list = mk("div", "list");
        ui.list.addEventListener("scroll", spy, { passive: true });
        main.append(head, ui.list);
        body.append(side, main);
    }
    /* The section being read is the one lit in the menu. */
    function spy() {
        if (closed() || q || only || Date.now() < hold) return;
        const l = ui.list, heads = [...l.querySelectorAll(".part")];
        let on = heads[0];
        heads.forEach((h) => { if (h.offsetTop <= l.scrollTop + 90) on = h; });
        if (on && on.dataset.part !== page) { page = on.dataset.part; light(); }
    }
    /* A jump lights the section it went to, also when that one cannot reach the top. */
    let hold = 0;
    function light() {
        ui.nav.forEach((b, i) => {
            const on = !q && !only && PAGES[i].id === page;
            b.classList.toggle("is-on", on);
            if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
        });
        ui.only.classList.toggle("is-on", only);
        ui.only.setAttribute("aria-pressed", String(only));
    }
    function go(id) {
        page = id; seek = "#" + id; unfold = ""; q = ""; only = false; openCare = "";
        ui.search.value = "";
        draw();
    }
    function restart() {
        const c = [O, window];
        for (let i = 0; i < c.length; i++) {
            try { if (typeof c[i].SteamClient.User.StartRestart === "function") { c[i].SteamClient.User.StartRestart(true); return; } } catch (e) {}
        }
    }
    function hits(c) {
        const s = plain(q).split(/\s+/).filter(Boolean).map(forms);
        return every().filter((x) => {
            if (only) return isMine(c, x.r);
            const all = plain([x.r, ...(x.r.more || []), ...(x.r.parts || [])].map((r) => [r.name, other.get(r.name), r.w, around(x.p, r)].join(" ")).join(" "));
            return s.every((ways) => ways.some((w) => all.indexOf(w) >= 0));
        });
    }
    function draw() {
        if (closed() || !ui.list) return;
        const c = conf(), at = d.activeElement && d.activeElement.getAttribute && d.activeElement.getAttribute("data-k"), top = ui.list.scrollTop, list = [];
        light();
        if (!c) { ui.list.replaceChildren(mk("p", "none", T.noMil)); return; }
        const show = q || only ? hits(c) : every().filter((x) => x.r.kind !== "welcome"), alone = !!q && show.length === 1;
        PAGES.forEach((p) => {
            const mine = show.filter((x) => x.p === p);
            if (!mine.length) return;
            const h = mk("div", "part"), box = mk("section", "group");
            h.dataset.part = p.id;
            h.append(mk("h2", "", p.name));
            mine.forEach((x) => box.append(...[].concat(rowOf(c, x.r, alone))));
            list.push(h, box);
        });
        if (!list.length) list.push(mk("p", "none", only ? T.noMine : T.none));
        const n = every().filter((x) => isMine(c, x.r)).length, miss = missing();
        ui.only.hidden = !n && !only;
        ui.many.textContent = n;
        ui.mark.hidden = !miss;
        ui.mark.textContent = miss || "";
        if (miss) ui.mark.setAttribute("aria-label", T.missing(miss)); else ui.mark.removeAttribute("aria-label");
        ui.list.replaceChildren(...list);
        ui.list.scrollTop = top;
        paintData();
        if (seek) {
            const e = ui.list.querySelector(seek[0] === "#" ? '[data-part="' + seek.slice(1) + '"]' : '[data-row="' + CSS.escape(seek) + '"]');
            hold = Date.now() + 250;
            if (e && seek[0] === "#") ui.list.scrollTop = e.offsetTop;
            else if (e) e.scrollIntoView({ block: "center" });
            seek = "";
        }
        if (at) { const e = d.querySelector('[data-k="' + CSS.escape(at) + '"]'); if (e) e.focus({ preventScroll: true }); }
    }
    function key(e, k) { e.setAttribute("data-k", k); return e; }
    const nowIn = (c, r) => (r.get ? r.get(c) : valueOf(c, r.c));
    /* What a row is set to, in a word. */
    function saysOf(c, r) {
        const v = r.c ? nowIn(c, r) : "", o = (optsOf(r) || []).find((x) => x[0] === v);
        if (r.kind === "accent") { const a = ACCENTS.find((x) => x[0] === v); return a ? (TR ? a[1] : a[0]) : t("Theme default", "Tema varsayılanı"); }
        if (r.kind === "tiers") return ["Bronze Tier From", "Silver Tier From"].map((k) => { const n = parseInt(valueOf(c, k), 10); return TR ? "%" + n : n + "%"; }).join(" · ");
        if (r.kind === "corner") { const x = CORNERS.find((y) => y[0] === v); return x ? x[1] : STEAM_OWN; }
        if (r.kind === "hltb") return plugin === "on" ? T.hlOn : plugin === "none" ? T.hlNone : plugin === "off" ? T.hlOff : plugin ? T.hlDunno : T.hlAsk;
        if (r.kind === "switches") {
            const list = r.parts || [], n = list.filter((m) => valueOf(c, m.c) === m.on).length;
            return !n ? t("Off", "Kapalı") : n === list.length ? t("All", "Hepsi") : n + " / " + list.length;
        }
        return o ? o[1] : "";
    }
    const warnOf = (r) => r.kind === "hltb" && (plugin === "off" || plugin === "none");
    function choices(c, r, off) {
        const v = nowIn(c, r), pic = PICS[r.c], g = mk("div", pic ? "tiles" : "seg");
        g.setAttribute("role", "group");
        g.setAttribute("aria-label", r.name);
        (pic ? pic[0] : r.opts).forEach((x) => {
            const on = x[0] === v, b = key(button((pic ? "tile" : "") + (on ? " is-on" : ""), pic ? null : x[1], () => (r.put ? r.put(x[0]) : set(r.c, x[0]))), r.c + "|" + x[0]);
            if (pic) { const p = mk("span", "pic"); p.append(pic[1](d, x[0])); b.append(p, mk("span", "", x[1])); }
            if (off) b.disabled = true;
            b.setAttribute("aria-pressed", String(on));
            g.append(b);
        });
        return g;
    }
    const inner = (box) => { box.firstChild.remove(); return [...box.childNodes]; };
    /* What opens under a row. */
    function insideOf(c, r) {
        if (r.kind === "accent") return inner(accents(c, r));
        if (r.kind === "tiers") return inner(tiers(c));
        if (r.kind === "corner") return [corner(c, r).lastChild];
        if (r.kind === "hltb") return inner(hltbCard());
        if (r.kind === "clock") return clock(r);
        if (r.kind === "switches") {
            return (r.parts || []).map((m) => {
                const on = valueOf(c, m.c) === m.on;
                const b = key(button("r-main is-sub", null, () => set(m.c, on ? m.off : m.on)), m.c);
                b.append(words(m.name, m.desc));
                const s = mk("i", "sw" + (on ? " is-on" : ""));
                s.append(mk("i"));
                b.append(s);
                b.setAttribute("role", "switch");
                b.setAttribute("aria-checked", String(on));
                return b;
            });
        }
        if (r.kind === "data") {
            const f = mk("div", "acts");
            ui.reset = key(button("btn is-low", T.all, refreshAll), "data-all");
            f.append(ui.reset, mk("span", "dim", T.keeps));
            return [f, ...dataRows("library"), ...dataRows("prices")];
        }
        return [choices(c, r)].concat(r.c === "Next Up" ? nextClear() : [], (r.more || []).filter((m) => !m.when || m.when(c)).map((m) => {
            const note = typeof m.dep === "function" ? m.dep(c) : "";
            const l = mk("div", "line sub" + (note ? " is-dep-off" : ""));
            l.append(words(m.name, m.desc, note), m.kind === "select" ? pickOne(c, m, !!note) : choices(c, m, !!note));
            return l;
        }));
    }
    function pickOne(c, r, off) {
        const s = key(mk("select"), r.c);
        s.setAttribute("aria-label", r.name);
        Object.keys(c.defs[r.c].values).forEach((x) => { const o = mk("option", "", coin(x)); o.value = x; s.append(o); });
        s.value = valueOf(c, r.c);
        if (off) s.disabled = true;
        s.addEventListener("change", () => set(r.c, s.value));
        return s;
    }
    /* On or off: the whole line is the switch. Anything else: the line says what is chosen and opens the choices. */
    function rowOf(c, r, alone) {
        if (r.kind === "care") return careRows();
        if (r.pin) { const box = themes(c, r); box.dataset.row = idOf(r); return box; }
        if (r.kind === "clock" && !window.__sdClock) return [];
        if (r.kind === "welcome") return welcomeRow(r);
        const id = idOf(r), depNote = typeof r.dep === "function" ? r.dep(c) : "", box = mk("div", "r" + (depNote ? " is-dep-off" : "")), line = mk("div", "r-line"), turn = !!r.on || r.kind === "clock", on = r.on ? valueOf(c, r.c) === r.on : turn && window.__sdClock.get().on;
        const isOpen = r.kind === "clock" ? on : !turn && (unfold === id || alone);
        const b = key(button("r-main", null, () => {
            if (r.on) set(r.c, on ? r.off : r.on);
            else if (turn) { window.__sdClock.set({ on: !on }); draw(); }
            else { unfold = unfold === id ? "" : id; draw(); }
        }), id);
        b.append(words(r.name, r.desc, depNote));
        if (turn) {
            const s = mk("i", "sw" + (on ? " is-on" : ""));
            s.append(mk("i"));
            b.append(s);
            b.setAttribute("role", "switch");
            b.setAttribute("aria-checked", String(on));
        } else {
            const v = mk("span", "now" + (warnOf(r) ? " is-warn" : ""));
            if (r.kind === "accent") { const a = ACCENTS.find((x) => x[0] === valueOf(c, r.c)), dot = mk("i", "swatch"); dot.style.background = a && a[0] !== "Custom" ? a[2] : "var(--accent)"; v.append(dot); }
            v.append(mk("span", "", saysOf(c, r)));
            b.append(v, icon("M7 10l5 5 5-5", 18));
            b.setAttribute("aria-expanded", String(isOpen));
        }
        line.append(b);
        if (isMine(c, r)) {
            const u = key(button("undo", null, () => toDefault(r), T.back + ": " + r.name), id + "|undo");
            u.title = T.back;
            u.append(icon("M4 9h10a5.500 5.500 0 0 1 0 11H8M8 5 4 9l4 4", 16));
            line.prepend(u);
        }
        box.dataset.row = id;
        box.classList.toggle("is-open", isOpen);
        box.append(line);
        if (isOpen) { const m = mk("div", "r-more"); m.append(...insideOf(c, r)); box.append(m); }
        return box;
    }
    function welcome() { shut(); window.__sdWelcome.open(); }
    /* Only in a search: the way in is at the bottom of the side. */
    function welcomeRow(r) {
        if (!window.__sdWelcome) return [];
        const w = mk("div", "row has-more");
        w.dataset.row = idOf(r);
        w.append(words(r.name, r.desc), key(button("btn", T.show, welcome, T.show + ": " + r.name), "welcome"));
        return w;
    }
    let coins = null;
    function coin(v) {
        const m = TR && /^([A-Z]{3}) - .+( \([^()]+\))$/.exec(v);
        if (!m) return v;
        try {
            coins = coins || new Intl.DisplayNames("tr", { type: "currency" });
            const n = coins.of(m[1]);
            return n && n !== m[1] ? m[1] + " - " + n.charAt(0).toLocaleUpperCase("tr") + n.slice(1) + m[2] : v;
        } catch (e) { return v; }
    }
    function words(name, desc, note) {
        const x = mk("div", "words");
        x.append(mk("div", "name", name));
        if (desc) x.append(mk("div", "dim", desc));
        if (note) x.append(mk("div", "dep-note", note));
        return x;
    }
    function themes(c, r) {
        const box = mk("div", "card"), g = mk("div", "tiles"), v = valueOf(c, r.c);
        box.append(mk("div", "name", r.name));
        THEMES.forEach((x) => {
            const b = key(button("tile" + (x[0] === v ? " is-on" : ""), null, () => set(r.c, x[0])), r.c + "|" + x[0]);
            const pic = mk("span", "pic is-theme"), a = mk("i"), m = mk("span");
            pic.style.background = x[2];
            a.style.background = x[3];
            for (let i = 0; i < 3; i++) { const k = mk("i"); if (i < 2) k.style.background = x[4]; m.append(k); }
            pic.append(a, m);
            b.append(pic, mk("span", "", x[1]));
            b.setAttribute("aria-pressed", String(x[0] === v));
            g.append(b);
        });
        box.append(g);
        return box;
    }
    /* An empty drawing and the way to put a block on it. */
    function sheet(doc, round) {
        const NS = "http://www.w3.org/2000/svg", s = doc.createElementNS(NS, "svg");
        s.setAttribute("viewBox", "0 0 144 90");
        s.setAttribute("aria-hidden", "true");
        s.style.cssText = "display:block;width:100%;height:auto;stroke:none";
        const add = (x, y, w, h, fill, op, r) => {
            const e = doc.createElementNS(NS, "rect");
            [["x", x], ["y", y], ["width", w], ["height", h], ["rx", r == null ? (round == null ? 1.5 : round) : r]].forEach((a) => e.setAttribute(a[0], a[1]));
            e.style.fill = fill;
            e.style.fillOpacity = op;
            s.append(e);
        };
        return { s: s, add: add };
    }
    const INK = "var(--bx-text)", HOT = "var(--accent)", PAPER = "var(--bx-window)", PLAY = "var(--bx-ingame, #90ba3c)";
    function page0(doc) { const x = sheet(doc); x.add(0, 0, 144, 90, PAPER, 1, 0); return x; }
    function sideBar(add, right, op) {
        const x = right ? 110 : 6;
        add(x, 8, 28, 74, HOT, op == null ? 0.35 : op, 3);
        add(x + 5, 14, 18, 5, HOT, 1);
        [26, 34, 42].forEach((y, i) => add(x + 5, y, [14, 18, 12][i], 3, INK, 0.7));
    }
    function menuPic(doc, side) {
        const { s, add } = page0(doc), right = side === "Right";
        sideBar(add, right);
        for (let i = 0; i < 3; i++) add((right ? 8 : 42) + i * 33, 12, 28, 38, INK, 0.2, 2);
        add(right ? 8 : 42, 58, 94, 20, INK, 0.12, 2);
        return s;
    }
    function person(add, y, round) {
        add(18, y, 34, 34, HOT, 1, round ? 17 : 6);
        add(62, y + 7, 60, 8, INK, 0.9, 2);
        add(62, y + 21, 38, 6, PLAY, 0.9, 2);
    }
    function avatarPic(doc, shape) {
        const { s, add } = page0(doc);
        person(add, 28, shape === "Round");
        return s;
    }
    function statsPic(doc, mode) {
        const { s, add } = page0(doc);
        add(14, 12, 20, 20, HOT, 1, 4);
        add(42, 15, 56, 6, INK, 0.9);
        add(42, 26, 34, 4, INK, 0.4);
        const rows = mode === "Full" ? 2 : mode === "Compact" ? 1 : 0;
        for (let i = 0; i < 2; i++) {
            if (i < rows) [14, 54, 94].slice(0, i ? 2 : 3).forEach((x) => add(x, 42 + i * 20, 35, 14, HOT, 0.75, 2.5));
            else add(14, 46 + i * 20, 116, 6, INK, 0.13, 2);
        }
        return s;
    }
    function navPic(doc, mode) {
        const { s, add } = page0(doc), bar = mode !== "Hide", y = bar ? 32 : 10;
        if (bar) {
            add(6, 8, 132, 17, INK, 0.12, 3);
            if (mode !== "Address") [12, 23, 34].forEach((x) => add(x, 13, 7, 7, HOT, 1, 2));
            add(mode === "Address" ? 12 : 47, 14, 70, 5, INK, 0.75);
        }
        add(6, y, 132, 24, INK, 0.2, 2);
        for (let i = 0; i < 4; i++) add(6 + i * 33.5, y + 30, 31.5, 60 - y, INK, 0.12, 2);
        return s;
    }
    function friends3(add, x, y, w) { for (let i = 0; i < 4; i++) { add(x + 5, y + 7 + i * 13, 8, 8, i < 2 ? PLAY : INK, i < 2 ? 1 : 0.4, 2); add(x + 17, y + 9 + i * 13, w - 24, 4, INK, 0.8); } }
    function fwinPic(doc, mode) {
        const { s, add } = page0(doc), inside = mode === "Inside Steam";
        add(6, 8, inside ? 132 : 88, 74, INK, 0.12, 3);
        add(6, 8, 16, 74, INK, 0.16, 3);
        for (let i = 0; i < (inside ? 3 : 2); i++) add((inside ? 74 : 28) + i * 21, 16, 17, 26, INK, 0.2, 2);
        const x = inside ? 24 : 92;
        add(x, inside ? 8 : 18, 46, inside ? 74 : 64, PAPER, 1, 3);
        add(x, inside ? 8 : 18, 46, inside ? 74 : 64, HOT, 0.4, 3);
        friends3(add, x, inside ? 12 : 21, 46);
        return s;
    }
    function fsidePic(doc, mode) {
        const { s, add } = page0(doc), x = mode === "Opposite Side" ? 98 : 38;
        sideBar(add, false, 0.15);
        for (let i = 0; i < 2; i++) add((x > 50 ? 40 : 84) + i * 28, 12, 24, 34, INK, 0.2, 2);
        add(x, 8, 40, 74, HOT, 0.4, 3);
        friends3(add, x, 14, 40);
        return s;
    }
    function layoutPic(doc, mode) {
        const { s, add } = page0(doc);
        if (mode === "Modern") {
            add(0, 0, 144, 52, INK, 0.2, 0);
            add(10, 18, 50, 8, INK, 0.95);
            add(10, 31, 34, 4, INK, 0.5);
            add(10, 40, 26, 9, HOT, 1, 2);
            add(10, 60, 80, 24, INK, 0.13, 2);
            add(96, 60, 38, 24, INK, 0.13, 2);
        } else {
            add(24, 8, 40, 5, INK, 0.9);
            add(24, 18, 60, 36, INK, 0.25, 0);
            add(88, 18, 32, 14, INK, 0.25, 0);
            [36, 42, 48].forEach((y) => add(88, y, 32, 3, INK, 0.45));
            add(24, 60, 60, 12, INK, 0.13, 0);
            add(66, 63, 15, 6, PLAY, 1, 1);
        }
        return s;
    }
    function widthPic(doc, mode) {
        const { s, add } = page0(doc), wide = mode === "Wide", x = wide ? 6 : 30, w = 144 - 2 * x, n = wide ? 5 : 3, one = (w - (n - 1) * 4) / n;
        add(x, 8, w, 34, HOT, 0.55, 2);
        for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) add(x + i * (one + 4), 48 + j * 19, one, 15, INK, 0.2, 2);
        return s;
    }
    function toastPic(doc, mode) {
        const { s, add } = page0(doc), steam = mode === "Steam", x = steam ? 92 : 44, w = steam ? 46 : 56, y = mode === "Top Center" ? 10 : 62;
        add(6, 6, 132, 78, INK, 0.12, 4);
        add(x, y, w, 18, steam ? INK : HOT, steam ? 0.35 : 1, 3);
        add(x + 4, y + 4, 10, 10, steam ? INK : "var(--on-accent, #fff)", steam ? 0.6 : 0.9, 2);
        add(x + 18, y + 5, w - 26, 3, steam ? INK : "var(--on-accent, #fff)", 0.9, 1);
        add(x + 18, y + 11, w - 32, 2.5, steam ? INK : "var(--on-accent, #fff)", 0.6, 1);
        return s;
    }
    /* Small drawing of a game page for the "Cover Position" choices; also used in a game's Properties. */
    function coverPic(doc, pos) {
        const { s, add } = sheet(doc);
        const ink = "var(--bx-text)", hot = "var(--accent)", right = pos === "Right" || pos === "End", edge = pos === "Split" ? 134 : pos === "End" ? 98 : 0;
        add(0, 0, 144, 90, "var(--bx-window)", 1, 0);
        add(0, 0, 144, 38, ink, 0.13, 0);
        add(right ? 106 : 10, 20, 28, 42, hot, 1, 2);
        const line = (y, w, h, fill, op) => add(edge ? edge - w : right ? 10 : 46, y, w, h, fill, op);
        line(27, 38, 6, ink, 0.95);
        line(38, 20, 8, hot, 1);
        line(51, 48, 3, ink, 0.5);
        line(57, 40, 3, ink, 0.5);
        add(10, 69, 76, 21, ink, 0.12);
        add(92, 69, 42, 21, ink, 0.12);
        return s;
    }
    window.__sdCoverPic = coverPic;
    /* Small drawing of the friends window for the "Friends and Chat" choices. */
    function listPic(doc, mode) {
        const { s, add } = sheet(doc);
        const ink = "var(--bx-text)", play = "var(--bx-ingame, #90ba3c)", on = "var(--bx-online, #57cbde)";
        add(0, 0, 144, 90, "var(--bx-window)", 1, 0);
        if (mode === "Showcase") {
            [6, 31].forEach((y, i) => {
                add(8, y, 128, 22, ink, 0.1, 4);
                add(84, y, 52, 22, "var(--accent)", i ? 0.55 : 1, 4);
                add(12, y + 3, 16, 16, play, 1, 4);
                add(14, y + 5, 12, 12, "var(--bx-window)", 1, 3);
                add(34, y + 5, i ? 26 : 34, 5, ink, 0.9);
                add(34, y + 13, i ? 38 : 30, 4, play, 0.9);
            });
            for (let i = 0; i < 5; i++) {
                add(10 + i * 26.5, 59, 18, 18, on, 1, 4.5);
                add(12 + i * 26.5, 61, 14, 14, "var(--bx-window)", 1, 3);
                add(11 + i * 26.5, 81, 16, 3, ink, 0.8);
            }
            return s;
        }
        const rows = mode === "Cozy" ? 3 : 7, step = 82 / rows;
        for (let i = 0; i < rows; i++) {
            const y = 6 + i * step, st = i < rows / 2 ? play : on, w = [34, 26, 40, 30, 24, 36, 28][i];
            if (mode === "Cozy") {
                add(10, y, 22, 22, st, 1, 5);
                add(12, y + 2, 18, 18, "var(--bx-window)", 1, 3.5);
                add(13.5, y + 3.5, 15, 15, ink, 0.35, 2.5);
                add(40, y + 4, w, 5, ink, 0.9);
                add(40, y + 13, w + 14, 4, st, 0.9);
                if (st === play) add(116, y + 3, 16, 16, "var(--accent)", 1, 3.5);
            } else {
                add(10, y + 2, 4, 4, st, 1, 2);
                add(19, y, 8, 8, ink, 0.35, 2);
                add(33, y + 2, w, 4, ink, 0.9);
                if (st === play) add(134 - w, y + 2, w, 4, play, 0.9);
            }
        }
        return s;
    }
    /* Small drawing of the library home for the "Continue Playing" choices. */
    function contPic(doc, mode) {
        const { s, add } = sheet(doc);
        const ink = "var(--bx-text)", hot = "var(--accent)";
        add(0, 0, 144, 90, "var(--bx-window)", 1, 0);
        let y = 8;
        if (mode === "One Line") {
            add(8, 8, 128, 13, ink, 0.12, 3);
            add(11, 11, 7, 7, ink, 0.45);
            add(22, 12.5, 26, 4, ink, 0.9);
            [88, 97, 106].forEach((x) => add(x, 11.5, 6, 6, ink, 0.35));
            add(117, 10.5, 16, 8, hot, 1, 2);
            y = 27;
        } else if (mode === "Band") {
            add(8, 8, 92, 28, ink, 0.12, 3);
            add(54, 8, 46, 28, ink, 0.16, 3);
            add(13, 14, 28, 5, ink, 0.9);
            add(13, 22, 20, 3, ink, 0.5);
            add(13, 28, 32, 2, ink, 0.7);
            add(78, 17, 17, 10, hot, 1, 2);
            [8, 18, 28].forEach((v) => add(103, v, 33, 8, ink, 0.2, 2));
            y = 42;
        } else if (mode === "Stage") {
            add(0, 0, 144, 50, ink, 0.2, 0);
            add(8, 16, 44, 8, ink, 0.95);
            add(8, 28, 30, 3, ink, 0.55);
            add(8, 35, 20, 9, hot, 1, 2);
            [88, 100, 112, 124].forEach((x) => add(x, 30, 10, 14, ink, 0.5));
            y = 56;
        }
        for (; y < 90; y += 28) for (let i = 0; i < 7; i++) add(8 + i * 18.5, y, 16, 24, ink, 0.12, 2);
        return s;
    }
    /* The library home with the card of the last two weeks on it. */
    function weeksPic(doc, mode) {
        const { s, add } = sheet(doc);
        const ink = "var(--bx-text)", hot = "var(--accent)";
        const parts = (x, y, w, h) => [[0.55, 1], [0.24, 0.65], [0.13, 0.4]].forEach((p, i, l) => add(x + w * l.slice(0, i).reduce((n, q) => n + q[0] + 0.02, 0), y, w * p[0], h, hot, p[1], 1));
        add(0, 0, 144, 90, "var(--bx-window)", 1, 0);
        let y = 8;
        if (mode === "One Line") {
            add(8, 8, 128, 13, ink, 0.12, 3);
            add(12, 12.5, 18, 4, ink, 0.9);
            [38, 56, 74].forEach((x) => add(x, 12.5, 13, 4, ink, 0.45));
            [107, 116, 125].forEach((x) => add(x, 11.5, 6, 6, hot, 1));
            y = 27;
        } else if (mode === "Band") {
            add(8, 8, 128, 27, ink, 0.12, 3);
            add(13, 13, 22, 4, ink, 0.9);
            [76, 96, 116].forEach((x) => add(x, 13, 14, 4, ink, 0.45));
            parts(13, 21, 118, 4);
            [13, 38, 63].forEach((x) => add(x, 28.5, 18, 3, ink, 0.45));
            y = 41;
        } else if (mode === "Detailed") {
            add(0, 0, 144, 56, ink, 0.2, 0);
            add(8, 9, 24, 4, ink, 0.95);
            [80, 100, 120].forEach((x) => add(x, 9, 14, 4, ink, 0.5));
            parts(8, 19, 36, 4);
            [27, 34, 41, 48].forEach((v) => { add(8, v, 24, 3, ink, 0.6); add(38, v, 6, 3, ink, 0.4); });
            [6, 14, 9, 22, 28, 12].forEach((h, i) => add(53 + i * 7, 51 - h, 4.5, h, hot, 0.9, 1));
            [19, 28, 37, 46].forEach((v) => { add(102, v, 6, 6, ink, 0.6); add(111, v + 1.5, 25, 3, ink, 0.6); });
            y = 62;
        }
        for (; y < 90; y += 28) for (let i = 0; i < 7; i++) add(8 + i * 18.5, y, 16, 24, ink, 0.12, 2);
        return s;
    }
    /* The drawing of "Continue Playing" with the list in it. */
    function nextPic(doc, mode) {
        const s = contPic(doc, mode === "Off" ? "Off" : "Stage"), NS = "http://www.w3.org/2000/svg";
        const add = (x, y, w, h, fill, op) => {
            const e = doc.createElementNS(NS, "rect");
            [["x", x], ["y", y], ["width", w], ["height", h], ["rx", 1.5]].forEach((a) => e.setAttribute(a[0], a[1]));
            e.style.fill = fill;
            e.style.fillOpacity = op;
            s.append(e);
        };
        if (mode === "In Continue Playing") [88, 100, 112, 124].forEach((x) => add(x, 30, 10, 14, "var(--accent)", 1));
        if (mode === "Own Shelf") { add(0, 52, 144, 38, "var(--bx-window)", 1); for (let i = 0; i < 6; i++) add(8 + i * 15, 56, 12, 17, "var(--accent)", 1); for (let i = 0; i < 7; i++) add(8 + i * 18.5, 78, 16, 24, "var(--bx-text)", 0.12); }
        return s;
    }
    /* A cover and the card beside it. */
    function cardPic(doc, mode) {
        const { s, add } = sheet(doc, 0);
        const ink = "var(--bx-text)", x = 68, tall = { Compact: 20, Standard: 52, Detailed: 78 }[mode], y = 45 - tall / 2;
        add(0, 0, 144, 90, "var(--bx-window)", 1);
        add(mode === "Off" ? 50 : 16, 12, 44, 66, ink, 0.28, 2);
        if (!tall) return s;
        const w = mode === "Detailed" ? 64 : 58, three = (at, fill, op) => [0, 20, 40].forEach((d) => add(x + 6 + d, at, 12, 5, fill, op, 1));
        add(x, y, w, tall, ink, 0.12, 3);
        if (mode === "Compact") {
            add(x + 6, y + 5, 26, 4, ink, 0.85, 1);
            add(x + 6, y + 12, 18, 3, ink, 0.35, 1);
            add(x + 42, y + 6, 10, 8, "var(--accent)", 1, 1);
            return s;
        }
        add(x, y, w, 16, ink, 0.2, 3);
        add(x + 6, y + 21, 30, 4, ink, 0.85, 1);
        if (mode === "Standard") {
            [6, 32].forEach((d) => add(x + d, y + 31, 14, 5, "var(--accent)", 1, 1));
            add(x + 6, y + 42, 20, 4, "var(--accent)", 1, 1);
            add(x + 28, y + 42, 24, 4, ink, 0.3, 1);
            return s;
        }
        three(y + 31, "var(--accent)", 1);
        add(x + 6, y + 44, 15, 5, "var(--accent)", 1, 1.5);
        add(x + 23, y + 44, 12, 5, ink, 0.3, 1);
        add(x + 37, y + 44, 21, 5, ink, 0.3, 1.5);
        three(y + 53, ink, 0.35);
        three(y + 66, "var(--accent)", 1);
        return s;
    }
    /* Three covers, the middle one pointed at. */
    function playPic(doc, mode) {
        const NS = "http://www.w3.org/2000/svg", s = doc.createElementNS(NS, "svg");
        s.setAttribute("viewBox", "0 0 144 90");
        s.setAttribute("aria-hidden", "true");
        s.style.cssText = "display:block;width:100%;height:auto;stroke:none";
        const put = (tag, set, fill, op) => {
            const e = doc.createElementNS(NS, tag);
            Object.keys(set).forEach((k) => e.setAttribute(k, set[k]));
            e.style.fill = fill;
            e.style.fillOpacity = op;
            s.append(e);
        };
        const ink = "var(--bx-text)", hot = "var(--accent)", sign = "var(--on-accent, #fff)";
        put("rect", { x: 0, y: 0, width: 144, height: 90 }, "var(--bx-window)", 1);
        [4, 100].forEach((x) => put("rect", { x: x, y: 18, width: 40, height: 58, rx: 2 }, ink, 0.12));
        put("rect", { x: 47, y: 8, width: 50, height: 74, rx: 2 }, "var(--bx-window)", 1);
        put("rect", { x: 47, y: 8, width: 50, height: 74, rx: 2 }, ink, 0.28);
        if (mode === "Corner") {
            put("rect", { x: 78, y: 63, width: 15, height: 15, rx: 2.5 }, hot, 1);
            put("path", { d: "M83.2 67v7l5.8-3.5z" }, sign, 1);
        } else if (mode === "Strip") {
            put("rect", { x: 47, y: 69, width: 50, height: 13 }, hot, 1);
            put("path", { d: "M60 72.5v6l5-3z" }, sign, 1);
            put("rect", { x: 69, y: 74, width: 15, height: 3, rx: 1 }, sign, 1);
        }
        return s;
    }
    /* Two people and a line of account details. */
    function blurPic(doc, mode) {
        const NS = "http://www.w3.org/2000/svg", s = doc.createElementNS(NS, "svg");
        s.setAttribute("viewBox", "0 0 144 90");
        s.setAttribute("aria-hidden", "true");
        s.style.cssText = "display:block;width:100%;height:auto;stroke:none";
        const add = (x, y, w, h, fill, op, r, blur) => {
            const e = doc.createElementNS(NS, "rect");
            [["x", x], ["y", y], ["width", w], ["height", h], ["rx", r]].forEach((a) => e.setAttribute(a[0], a[1]));
            e.style.cssText = "fill:" + fill + ";fill-opacity:" + op + (blur ? ";filter:blur(3px)" : "");
            s.append(e);
        };
        const ink = "var(--bx-text)", who = mode === "Account and People";
        add(0, 0, 144, 90, "var(--bx-window)", 1, 0);
        [[13, 54], [36, 40]].forEach((p) => {
            add(14, p[0], 16, 16, "var(--accent)", 1, 4, who);
            add(38, p[0] + 2, p[1], 5, ink, 0.85, 2, who);
            add(38, p[0] + 10, 28, 4, ink, 0.3, 2);
        });
        add(14, 66, 44, 5, ink, 0.3, 2);
        add(66, 65, 46, 7, ink, 0.85, 2, mode !== "Off");
        return s;
    }
    const PICS = { "Main Menu Position": [SIDES, menuPic], "Avatar Shape": [AVATARS, avatarPic], "Profile Stats": [STATS, statsPic], "Navigation Bar": [NAVS, navPic],
        "Friends Window": [FWINS, (doc, v) => (v === "Separate Window" ? fwinPic(doc, v) : fsidePic(doc, v))], "Store Game Page": [LAYOUTS, layoutPic], "Store Width": [WIDTHS, widthPic], "Achievement Notification": [ACARDS, toastPic],
        "Blur Personal Details": [BLURS, blurPic], "Next Up": [NEXTS, nextPic], "Game Card": [GCARDS, cardPic], "Play from Cover": [CPLAYS, playPic], "Continue Playing": [CONTS, contPic], "Last 2 Weeks": [WEEKS, weeksPic], "Cover Position": [COVERS, coverPic], "Friends and Chat": [FLISTS, listPic] };
    /* Empties the "Next Up" list, also while the setting is off. One click brings it back until the window closes. */
    const NEXT_KEY = "sd-next-v1";
    let nextGone = null;
    function nextRead() {
        try { const x = JSON.parse(localStorage.getItem(NEXT_KEY) || "null"); return x && Array.isArray(x.list) ? x.list : []; } catch (e) { return []; }
    }
    function nextWrite(list) {
        try { localStorage.setItem(NEXT_KEY, JSON.stringify({ v: 1, list: list })); } catch (e) {}
        if (window.__sdNextUp) window.__sdNextUp.reload(); else draw();
    }
    function nextClear() {
        const n = nextRead().length, acts = mk("div", "acts");
        if (n) acts.append(key(button("btn is-low", t("Clear the list", "Listeyi boşalt") + " (" + n + ")", () => { nextGone = nextRead(); nextWrite([]); }), "next-clear"));
        else if (nextGone) acts.append(mk("span", "dim", t("The list is empty now.", "Liste boşaltıldı.")),
            key(button("btn is-low", t("Undo", "Geri al"), () => { const l = nextGone; nextGone = null; nextWrite(l); }), "next-clear"));
        else return [];
        return [acts];
    }
    document.addEventListener("sd-next", draw);
    function clock() {
        const K = window.__sdClock, s = K.get(), put = (x) => { K.set(x); draw(); };
        const hours = (k, other, label) => {
            const e = key(mk("select", "hour"), "clock|" + k);
            const list = [];
            for (let i = 0; i < 48; i++) list.push(("0" + (i >> 1)).slice(-2) + (i % 2 ? ":30" : ":00"));
            if (list.indexOf(s[k]) < 0) list.push(s[k]);
            list.sort().forEach((x) => { const o = mk("option", "", x); o.value = x; o.disabled = x === s[other]; e.append(o); });
            e.value = s[k];
            e.setAttribute("aria-label", label);
            e.addEventListener("change", () => put({ [k]: e.value }));
            return e;
        };
        const more = mk("div", "clock"), day = mk("div", "line"), rest = mk("div", "line"), pair = mk("div", "line"), dark = mk("div", "seg");
        pair.append(hours("from", "to", T.lightFrom), mk("span", "dim", "–"), hours("to", "from", T.lightTo));
        day.append(mk("span", "", T.lightHours), pair);
        dark.setAttribute("role", "group");
        dark.setAttribute("aria-label", T.otherHours);
        ["Dark", "Oled", "Deep Night"].forEach((x) => {
            const e = key(button(x === s.dark ? "is-on" : "", THEMES.find((y) => y[0] === x)[1], () => put({ dark: x })), "clock|" + x);
            e.setAttribute("aria-pressed", String(x === s.dark));
            dark.append(e);
        });
        rest.append(mk("span", "", T.otherHours), dark);
        more.append(day, rest, mk("div", "dim", T.clockWait));
        return [more];
    }
    function accents(c, r) {
        const sw = window.__sdSw, box = mk("div", "card"), h = mk("div", "line"), g = mk("div", "dots"), v = valueOf(c, r.c);
        const cur = ACCENTS.find((a) => a[0] === v);
        h.append(mk("span", "name", r.name), mk("span", "dim", cur ? (TR ? cur[1] : cur[0]) : t("Theme default", "Tema varsayılanı")));
        ACCENTS.forEach((a) => {
            const b = key(button("dot" + (a[0] === v ? " is-on" : "") + (a[2] ? "" : " is-custom"), null, () => set(r.c, a[0]), TR ? a[1] : a[0]), r.c + "|" + a[0]);
            b.title = TR ? a[1] : a[0];
            if (a[2]) b.style.background = a[2];
            b.setAttribute("aria-pressed", String(a[0] === v));
            g.append(b);
        });
        box.append(h, g);
        if (v === "Custom" && sw) box.append(picker(sw));
        return box;
    }
    function picker(sw) {
        const box = mk("div", "pick"), hex = mk("input", "hex"), show = mk("i", "prev");
        let now = sw.now(), hsv = sw.hsv(now) || [0, 0, 0];
        const bars = [[0, 359.9, 360], [1, 1, 100], [2, 1, 100]].map((b) => {
            const s = mk("input");
            s.type = "range";
            s.min = 0;
            s.max = b[2];
            s.setAttribute("aria-label", [t("Hue", "Ton"), t("Saturation", "Doygunluk"), t("Brightness", "Parlaklık")][b[0]]);
            s.addEventListener("input", () => { hsv[b[0]] = Math.min(b[1], b[0] ? s.value / 100 : +s.value); put1(sw.hex(hsv[0], hsv[1], hsv[2])); });
            s.addEventListener("change", () => sw.save(now));
            return s;
        });
        function paint() {
            show.style.background = now;
            if (d.activeElement !== hex) hex.value = now.toUpperCase();
            bars[0].value = hsv[0];
            bars[1].value = hsv[1] * 100;
            bars[2].value = hsv[2] * 100;
            bars[0].style.background = "linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)";
            bars[1].style.background = "linear-gradient(to right," + sw.hex(hsv[0], 0, hsv[2]) + "," + sw.hex(hsv[0], 1, hsv[2]) + ")";
            bars[2].style.background = "linear-gradient(to right,#000," + sw.hex(hsv[0], hsv[1], 1) + ")";
        }
        function put1(x) { now = x; sw.show(now); paint(); }
        hex.maxLength = 7;
        hex.spellcheck = false;
        hex.setAttribute("aria-label", t("Colour code", "Renk kodu"));
        hex.addEventListener("input", () => {
            const x = "#" + hex.value.replace(/[^0-9a-f]/gi, "").slice(0, 6).toLowerCase();
            if (x.length !== 7) return;
            hsv = sw.hsv(x);
            put1(x);
            sw.save(now);
        });
        hex.addEventListener("blur", () => { hex.value = now.toUpperCase(); });
        const code = mk("div", "code");
        code.append(show, hex);
        box.append(code, ...bars);
        paint();
        return box;
    }
    function tiers(c) {
        const B = "Bronze Tier From", S = "Silver Tier From", num = (k) => parseInt(valueOf(c, k), 10);
        const s = num(S), b = Math.min(num(B), s - 5), box = mk("div", "card"), bar = mk("div", "tiers"), g = mk("div", "steps");
        [[b, ""], [s - b, "bronze"], [98 - s, "silver"], [2, "gold"]].forEach((x) => { const i = mk("i", x[1]); i.style.width = x[0] + "%"; bar.append(i); });
        const step = (k, name, v) => {
            const has = Object.keys(c.defs[k].values), ok = (n) => has.indexOf(n + "%") >= 0 && (k === B ? n < s : n > b);
            const w = mk("div", "step"), l = mk("span");
            l.append(mk("span", "", name), mk("b", "", TR ? "%" + v : v + "%"));
            w.append(l);
            [[-5, "−", T.less], [5, "+", T.more]].forEach((x) => {
                const e = key(button("pm", x[1], () => set(k, v + x[0] + "%"), name + ": " + x[2]), k + x[0]);
                e.disabled = !ok(v + x[0]);
                w.append(e);
            });
            return w;
        };
        const gold = mk("div", "step"), gl = mk("span");
        gl.append(mk("span", "", T.gold), mk("b", "", TR ? "%100" : "100%"));
        gold.append(gl);
        g.append(step(B, T.bronze, b), step(S, T.silver, s), gold);
        box.append(words(T.tiers, T.tiersD), bar, g);
        return box;
    }
    function corner(c, r) {
        const v = valueOf(c, r.c), row = mk("div", "row"), right = mk("div", "line"), scr = mk("div", "screen"), cur = CORNERS.find((x) => x[0] === v);
        const own = key(button("btn" + (v === "Steam" ? " is-on" : ""), STEAM_OWN, () => set(r.c, "Steam")), r.c + "|Steam");
        own.setAttribute("aria-pressed", String(v === "Steam"));
        CORNERS.forEach((x) => {
            const b = key(button(x[0].toLowerCase().replace(" ", "-") + (x[0] === v ? " is-on" : ""), null, () => set(r.c, x[0]), x[1]), r.c + "|" + x[0]);
            b.setAttribute("aria-pressed", String(x[0] === v));
            b.append(mk("i"));
            scr.append(b);
        });
        right.append(own, scr);
        row.append(words(r.name, T.corner + " " + (cur ? cur[1] : STEAM_OWN) + "."), right);
        return row;
    }

    const HLTB = { name: "hltb-for-millennium", code: "f685622bace6", url: "https://steambrew.app/plugin?id=f685622bace6" };
    const missing = () => (plugin === "off" || plugin === "none" ? 1 : 0);
    const web = (url) => { try { O.SteamClient.System.OpenInSystemBrowser(url); } catch (e) { try { O.SteamClient.URL.ExecuteSteamURL("steam://openurl_external/" + url); } catch (x) {} } };

    async function askPlugin() {
        let now = "?";
        try {
            const r = await O.MILLENNIUM_API.ffi("core", "Core_FindAllPlugins")();
            const all = typeof r === "string" ? JSON.parse(r) : r;
            if (Array.isArray(all)) {
                const p = all.find((x) => x && x.data && x.data.name === HLTB.name);
                now = !p ? "none" : p.enabled ? "on" : "off";
            }
        } catch (e) { now = "?"; }
        if (now === plugin) return;
        plugin = now;
        draw();
    }
    function card(name, desc, dot, state) {
        const box = mk("div", "card conn"), h = mk("div", "line"), st = mk("span", "st " + dot, state);
        st.setAttribute("role", "status");
        h.append(words(name, desc), st);
        box.append(h);
        return box;
    }
    function gives(list, on) {
        const u = mk("ul", "gives" + (on ? "" : " is-off"));
        list.forEach((x) => u.append(mk("li", "", x)));
        return u;
    }
    function away(label, url, k) {
        const b = key(button("btn", label, () => web(url)), k);
        b.append(icon("M9 5h10v10M19 5 6 18", 13));
        return b;
    }
    function hltbCard() {
        const on = plugin === "on", none = plugin === "none", off = plugin === "off";
        const box = card("HLTB for Steam", T.hlD, on ? "ok" : none || off ? "no" : "", on ? T.hlOn : none ? T.hlNone : off ? T.hlOff : plugin ? T.hlDunno : T.hlAsk);
        if (none || off) box.append(mk("div", "cap", T.empty));
        box.append(gives(T.hlG, on));
        if (!none && !off) return box;
        const acts = mk("div", "acts");
        box.append(mk("div", "dim", none ? T.hlHow : T.hlOffHow));
        if (none) {
            const c1 = key(button("btn is-main", null, () => {
                const x = d.createElement("textarea");
                x.value = HLTB.code;
                d.body.append(x);
                x.select();
                try { d.execCommand("copy"); } catch (e) {}
                x.remove();
                c1.firstChild.textContent = T.copied;
                setTimeout(() => { if (c1.isConnected) c1.firstChild.textContent = T.copy; }, 1600);
            }), "hltb|copy");
            c1.append(mk("span", "", T.copy), mk("code", "", HLTB.code));
            acts.append(c1);
        }
        acts.append(key(button("btn" + (off ? " is-main" : ""), T.plugs, openPlugins), "hltb|mil"));
        if (none) acts.append(away(T.page, HLTB.url, "hltb|page"));
        box.append(acts);
        return box;
    }
    /* The data the theme keeps: DataJobs.js knows how old each is and how to read it again. */
    const DATA = {
        library: [["early", t("Cover marks and the filter. Every day.", "Kapak işaretleri ve filtre. Her gün.")],
            ["scores", t("Sorting and filtering by score. Each game once a month.", "Puana göre sıralama ve filtre. Her oyun ayda bir.")],
            ["makers", t("Finding games in search. Each game every three months.", "Aramada oyun bulma. Her oyun üç ayda bir.")],
            ["ach", t("Colors on covers. Steam keeps them and updates them as you play.", "Kapaklardaki renkler. Steam saklar, oynadıkça yeniler.")],
            ["achhist", t("Achievement Statistics and Year in Review calendar. Updates as you unlock.", "Başarım İstatistikleri ve Yıllık Özet takvimi. Başarım açtıkça yenilenir.")],
            ["delisted", t("Its own page in the library. Every week.", "Kütüphanedeki kendi sayfası. Her hafta.")],
            ["sizes", t("The order of the same name. Every week, while you use it.", "Aynı adlı sıralama. Kullandıkça haftada bir.")],
            ["friends", t("The Friends Playing order. Every day, while you use it.", "Oynayan arkadaşlar sıralaması. Kullandıkça günde bir.")]],
        prices: [["fx", t("Prices in your currency. Every four hours, while you use it.", "Kendi para birimindeki fiyatlar. Kullandıkça dört saatte bir.")],
            ["cal", t("Dates of the games you wait for. Every six hours.", "Beklediğin oyunların tarihleri. Altı saatte bir.")]],
    };
    const AGAIN = "M20 11a8 8 0 0 0-14.500-4.200L4 8.500M4 4v4.500h4.500M4 13a8 8 0 0 0 14.500 4.200l1.500-1.700M20 20v-4.500h-4.500";
    const LOC = TR ? "tr-TR" : "en-US", DAY = 864e5, RING = 2 * Math.PI * 8;
    const jobOf = (id) => { try { return window.sdJobs.info(id); } catch (e) { return null; } };
    const everyJob = () => DATA.library.concat(DATA.prices).map((x) => jobOf(x[0])).filter(Boolean);
    const busyJob = (j) => j.state === "run" || j.state === "queue";
    /* at: a moment. day: only the day is known. */
    function whenOf(j) {
        if (!j.at && !j.day) return T.never;
        const a = j.at ? new Date(j.at) : new Date(j.day * DAY + DAY / 2), h = j.at ? " " + a.toLocaleTimeString(LOC, { hour: "2-digit", minute: "2-digit" }) : "";
        const gap = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(a).setHours(0, 0, 0, 0)) / DAY);
        return gap <= 0 ? T.today + h : gap === 1 ? T.yesterday + h : a.toLocaleDateString(LOC, { day: "numeric", month: "long" });
    }
    function dataRows(which) {
        return DATA[which].filter((x) => jobOf(x[0])).map((x) => {
            const j = jobOf(x[0]), row = mk("div", "drow"), b = key(button("dgo", null, () => window.sdJobs.refresh(x[0]), T.again + ": " + j.name), "data|" + x[0]);
            row.dataset.job = x[0];
            row.dataset.sub = x[1];
            b.title = T.again;
            b.append(icon(AGAIN, 17));
            row.append(mk("i", "dstate"), words(j.name, x[1]), mk("span", "dval"), b);
            return row;
        });
    }
    /* Only what changed is written: this runs while a reading goes on. */
    function paintData() {
        if (closed() || !ui.list) return;
        const all = everyJob(), bad = all.filter((j) => j.state === "bad").length, say = (e, x) => { if (e.textContent !== x) e.textContent = x; };
        const now = ui.list.querySelector('[data-row="data"] .now'), left = all.filter(busyJob).length;
        if (now) { say(now.lastChild, left ? T.allBusy(left) : bad ? T.wrong(bad) : T.fresh); now.classList.toggle("is-warn", !left && bad > 0); }
        ui.list.querySelectorAll(".drow").forEach((row) => {
            const j = jobOf(row.dataset.job), i = row.children[0];
            if (!j) return;
            const kind = busyJob(j) ? j.state : j.state === "bad" ? "bad" : j.at || j.day ? "ok" : "none", part = j.total > 0 ? Math.min(1, j.done / j.total) : 0.25;
            if (i.dataset.kind !== kind) {
                i.dataset.kind = kind;
                const dot = '<circle class="track" cx="10" cy="10" r="8"/>';
                i.innerHTML = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">' + ({ ok: '<path d="M4.5 10.5l3.6 3.6 7.4-8"/>', bad: '<path d="M10 3.2l7.4 13H2.6zM10 8.2v3.6M10 14.1v.1"/>', run: dot + '<circle class="arc" cx="10" cy="10" r="8"/>' }[kind] || dot) + "</svg>";
            }
            if (kind === "run") i.querySelector(".arc").setAttribute("stroke-dasharray", (RING * part).toFixed(1) + " " + RING.toFixed(1));
            say(row.children[1].children[1], kind === "bad" ? T.failed : row.dataset.sub);
            say(row.children[2], kind === "run" ? (j.total > 1 ? j.done.toLocaleString(LOC) + " / " + j.total.toLocaleString(LOC) : T.reading) : kind === "queue" ? T.queue : whenOf(j));
            const stop = busyJob(j);
            if (row.children[3].disabled !== stop) row.children[3].disabled = stop;
        });
        if (!ui.reset || !ui.reset.isConnected) return;
        say(ui.reset, left ? T.allBusy(left) : T.all);
        ui.reset.disabled = !!left;
    }
    function refreshAll() { DATA.library.concat(DATA.prices).forEach((x) => { const j = jobOf(x[0]); if (j && !busyJob(j)) window.sdJobs.refresh(x[0]); }); }
    document.addEventListener("sd-jobs", paintData);
    function openPlugins() {
        try {
            O.SteamUIStore.WindowStore.MainWindowInstance.m_history.push("/millennium/settings/plugins");
            window.SteamClient.Window.BringToFront();
        } catch (e) { try { O.SteamClient.URL.ExecuteSteamURL("steam://millennium/settings"); } catch (x) {} }
    }

    function careRows() {
        if (!care && typeof window.__sdBackupParts === "function") { try { care = window.__sdBackupParts(); } catch (e) { care = null; } }
        const line = (id, name, desc, label, fn, cls) => {
            const w = mk("div", "row has-more"), b = key(button("btn" + (cls ? " " + cls : ""), label, fn), "care|" + id);
            w.append(words(name, desc), b);
            return w;
        };
        const flip = (id) => () => { openCare = openCare === id ? "" : id; draw(); };
        const out = [];
        const add = (id, row, more) => {
            if (more && openCare === id) { b(row, true); const m = mk("div", "more sd-bk"); m.append(more); row.append(m); }
            out.push(row);
        };
        const b = (row, on) => { row.querySelector(".btn").setAttribute("aria-expanded", String(on)); };
        if (care) {
            add("bk", line("bk", T.bk, T.bkD, T.bkB, flip("bk")), care.backup);
            add("im", line("im", T.im, T.imD, T.imB, () => { openCare = "im"; draw(); care.pick(); }), care.restore);
            add("art", line("art", T.art, T.artD, T.artB, () => { openCare = "art"; draw(); care.art(); }), care.artMsg);
            add("cl", line("cl", T.cl, T.clD, T.clB, flip("cl")), care.clean);
        }
        const ask = mk("div");
        ask.append(mk("p", "sd-bk-warn", T.rsAsk));
        const btns = mk("div", "sd-bk-btns");
        const go2 = button("sd-bk-btn is-danger", T.rsGo, () => { go2.disabled = true; go2.textContent = T.rsBusy; resetAll(); });
        btns.append(go2, button("sd-bk-btn", T.cancel, () => { openCare = ""; draw(); }));
        ask.append(btns);
        add("rs", line("rs", T.rs, T.rsD, T.rsB, flip("rs"), "is-danger"), ask);
        return out;
    }

    function wipeSite(host) {
        return new Promise((res) => {
            let bv = null, over = false, wait = 0;
            const SC = O.SteamClient || window.SteamClient;
            const end = (ok) => {
                if (over) return;
                over = true;
                clearTimeout(wait);
                try { SC.BrowserView.Destroy(bv); } catch (e) {}
                res(ok);
            };
            wait = setTimeout(() => end(false), 12000);
            try {
                bv = SC.BrowserView.Create({ parentPopupBrowserID: window.SteamClient.Browser.GetBrowserID(), strUserAgentIdentifier: "Valve Steam Client",
                    strInitialURL: "https://" + host + "/#sd-reset-bridge", strName: "sd-reset-bridge" });
                bv.SetVisible(false);
                try { bv.SetBounds(0, 0, 1, 1); } catch (e) {}
                bv.on("message", (m) => {
                    if (m === "sd-reset-ready") bv.PostMessage("sd-reset", "1");
                    else if (m === "sd-reset-done") end(true);
                });
            } catch (e) { end(false); }
        });
    }
    /* TimerGuard wipes again at the next start, but scripts that load before it would read what is left here. */
    function wipeHere() {
        const mine = /^(sd-|BAHADEX\.)/, P = Storage.prototype, set = P.setItem;
        try {
            P.setItem = function (k, v) { if (this !== localStorage || !mine.test(k)) return set.call(this, k, v); };
            Object.keys(localStorage).forEach((k) => { if (mine.test(k)) localStorage.removeItem(k); });
            set.call(localStorage, "sd-reset-pending", "1");
            ["sd-cache", "sd-achpage", "sd-media", "sd-cf-thumbs", "sd-play"].forEach((n) => { indexedDB.deleteDatabase(n); });
        } catch (e) {}
    }
    async function resetAll() {
        const c = conf();
        const sites = await Promise.all(["store.steampowered.com/legal", "steamcommunity.com/workshop"].map(wipeSite));
        if (sites.indexOf(false) >= 0) console.warn("[BAHADEX] reset: a site's storage was not reached", sites);
        if (c) for (const k of Object.keys(c.defs)) { if (valueOf(c, k) !== c.defs[k].default || c.vals[k] !== c.defs[k].default) { c.vals[k] = c.defs[k].default; await save(c, k, c.defs[k].default); } }
        try { if (window.__sdSw) window.__sdSw.save(window.__sdSw.def); } catch (e) {}
        wipeHere();
        setTimeout(restart, 900);
    }

    window.addEventListener("pagehide", shut);
    /* Search: no accents, and Turkish words also with a softened last letter (renk, rengi). */
    const plain = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ı/g, "i");
    const SOFT = { k: "g", p: "b", t: "d" };
    const forms = (w) => (TR && w.length > 3 && SOFT[w.slice(-1)] ? [w, w.slice(0, -1) + SOFT[w.slice(-1)]] : [w]);
    const optsOf = (r) => r.opts || (PICS[r.c] ? PICS[r.c][0] : r.kind === "theme" ? THEMES.map((x) => [x[0], x[1]]) : null);
    const around = (p, r) => [p.name, other.get(p.name), r.desc].concat((optsOf(r) || []).flatMap((o) => [o[1], other.get(o[1])])).filter(Boolean).join(" ");
    /* The settings as a list, for the search box. */
    function rows() {
        const c = conf();
        if (!c) return [];
        return PAGES.flatMap((p) => p.rows.flatMap((r) => (r.parts || [r]).concat(r.more || [])).filter((r) => r.c && c.defs[r.c]).map((r) => ({
            id: r.c, page: p.id, pageName: p.name, name: r.name, desc: r.desc || "", on: r.on || "", off: r.off || "", value: valueOf(c, r.c),
            opts: optsOf(r), other: other.get(r.name) || "", around: around(p, r) + " " + (r.w || ""),
        })));
    }
    /* The settings in the backup file. Backup and Diagnostics are tools, not choices. */
    const TOOLS = ["Backup", "Diagnostics"], HEX = /^#[0-9a-f]{6}$/i;
    const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
    function known(c, values) {
        return Object.keys(c.defs).filter((k) => TOOLS.indexOf(k) < 0 && has(values, k) && typeof values[k] === "string" && has(c.defs[k].values || {}, values[k]));
    }
    function dump() {
        const c = conf();
        if (!c) return null;
        const values = {};
        Object.keys(c.defs).forEach((k) => { if (TOOLS.indexOf(k) < 0) values[k] = valueOf(c, k); });
        const out = { values: values }, hex = window.__sdSw ? window.__sdSw.now() : "";
        if (HEX.test(hex)) out.accent = hex;
        return out;
    }
    /* How many of them differ from a fresh install. */
    function changed(rec) {
        const c = conf();
        return c ? known(c, rec.values).filter((k) => rec.values[k] !== c.defs[k].default).length : 0;
    }
    /* One at a time: Millennium writes its whole file for each. */
    async function restore(rec) {
        const c = conf(), out = { done: 0, failed: 0 };
        if (!c) return { done: 0, failed: 1 };
        for (const k of known(c, rec.values)) {
            if (valueOf(c, k) === rec.values[k]) continue;
            if (await set(k, rec.values[k])) out.done++; else out.failed++;
        }
        const sw = window.__sdSw;
        if (sw && HEX.test(rec.accent || "") && rec.accent.toLowerCase() !== String(sw.now()).toLowerCase()) { sw.show(rec.accent); sw.save(rec.accent); out.done++; }
        return out;
    }
    window.__sdSettings = { open: open, close: shut, set: set, themes: THEMES, accents: ACCENTS, coin: coin,
        get: (name) => { const c = conf(); return c ? valueOf(c, name) : ""; },
        valuesOf: (name) => { const c = conf(); return c && c.defs[name] ? Object.keys(c.defs[name].values) : []; },
        rows: rows, forms: forms, dump: dump, changed: changed, restore: restore, get doc() { return closed() ? null : win.document; } };
})();
