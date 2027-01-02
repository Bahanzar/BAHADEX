/* Millennium's own theme settings panel: Turkish texts and grouping. */
(function () {
    "use strict";
    if (window.__sdSettingsPanel) return;
    window.__sdSettingsPanel = true;

    const lang = (function () {
        try { return new URLSearchParams(window.opener && window.opener.location.search).get("LANGUAGE") || ""; } catch (e) { return ""; }
    })() || document.documentElement.lang || navigator.language || "";
    const TURKISH = /^(turkish|tr)/i.test(lang);

    const NAMES = {
        "Backup": "Yedekleme",
        "Friends and Chat": "Arkadaşlar ve Sohbet",
        "Friends Activity": "Aktivite Sekmesi",
        "Friends Window": "Arkadaşlar ve Sohbetin Yeri",
        "Friends Panel Side": "Arkadaş Panelinin Tarafı",
        "Navigation Bar": "Gezinme Çubuğu",
        "What's New Band": "Yenilikler",
        "Cover Hover": "Kapak Üzerine Gelince",
        "Game Card": "Oyun Kartı",
        "Play from Cover": "Kapaktan Oyna",
        "Dim Uninstalled Games": "Kurulu Olmayanları Soldur",
        "Continue Playing": "Devam Et",
        "Next Up": "Sıradakiler",
        "Last 2 Weeks": "Son 2 Hafta",
        "Cover Position": "Kapağın Yeri",
        "Game Colors": "Rengi Kapaktan Al",
        "Store Game Page": "Mağaza Oyun Sayfası",
        "Profile Page": "Profil Sayfası",
        "Store Width": "Mağaza Genişliği",
        "Price Conversion": "Fiyat Çevirisi",
        "Target Currency": "Hedef Para Birimi",
        "Friends Who Play": "Oynayan Arkadaşlar",
        "Game Notes": "Oyun Notları",
        "Player Count": "Şu An Oynayanlar",
        "Last Update": "Son Güncelleme",
        "Steam Deck Badge": "Steam Deck Uyumluluğu",
        "Critic Scores": "Basın Notları",
        "Big Picture": "Big Picture",
        "Big Picture Trailer": "Big Picture Fragmanı",
        "Page Transition": "Sayfa Geçişi",
        "Main Menu Position": "Ana Menü Konumu",
        "Avatar Shape": "Avatar Biçimi",
        "Blur Personal Details": "Kişisel Bilgileri Bulanıklaştır",
        "Recently Played": "Son Oynananlar",
        "Profile Stats": "Profil Sayaçları",
        "Silver Tier From": "Gümüş Sınırı",
        "Bronze Tier From": "Bronz Sınırı",
        "Cover Glow": "Kapak Çerçevesi",
        "Hidden Achievements": "Gizli Başarımlar",
        "Theme": "Tema",
        "Accent Color": "Vurgu Rengi",
        "Font": "Yazı Tipi",
        "Secret": "Sır",
        "Notifications": "Bildirimler",
        "In-Game Info": "Oyun İçi Bilgi",
        "Achievement Notification": "Başarım Bildirimi",
        "Diagnostics": "Tema Tanılama",
    };

    const DESCRIPTIONS = {
        "Friends and Chat": "Arkadaş listesi ve sohbet: geniş satırlar, tek satır ya da oyunun resmiyle kartlar.",
        "Friends Activity": "Arkadaşlar penceresinde üçüncü sekme: arkadaşlarının yaptıkları, türüne göre süzülebilir.",
        "Friends Window": "Arkadaş listesi ve sohbetler kendi pencerelerinde ya da Steam'in içindeki bir panelde açılır.",
        "Friends Panel Side": "Arkadaş paneli Steam'in içinde yan menünün hemen yanında ya da karşı tarafta durur.",
        "Navigation Bar": "Mağaza ve topluluk sayfalarının adres çubuğu ile başlık satırındaki geri ve ileri tuşları.",
        "Avatar Shape": "Yan menünün en üstündeki resmin yuvarlak ya da kare görünür.",
        "Blur Personal Details": "Ekran görüntüsü ve yayın için hesap bilgilerini, istersen ad ve avatarları da bulanıklaştırır.",
        "Main Menu Position": "Hesabın, bölümler ve oyunlarla ana menü pencerenin solunda ya da sağında.",
        "Recently Played": "Yan menüde, bölümlerin hemen altında en son oynadığın beş oyun listelenir.",
        "Profile Stats": "Hesabının altındaki sayaçlar. Tam: oyun, DLC, istek listesi, oyun saati, başarım.",
        "What's New Band": "Kütüphane ana sayfasında, kütüphanendeki oyunların son haberleri ve güncellemeleri bir arada gösterilir.",
        "Cover Hover": "Üzerine gelinen kapak 3D oyun kutusu gibi döner, yalnız büyür ya da sabit kalır.",
        "Game Card": "Üzerine gelinen kapağın yanındaki kart: kısa, puanlı ve ilerlemeli ya da başarımlarla ayrıntılı.",
        "Play from Cover": "Üzerine geldiğin kapaktaki düğme oyunu başlatır; kurulu değilse Steam'in kurulum penceresini açar.",
        "Dim Uninstalled Games": "Kütüphanede kurulu olmayan oyunların kapakları, üzerine gelene kadar gri ve soluk görünür.",
        "Continue Playing": "Kütüphane ana sayfasının üstünde son oynadığın oyun: tek satır, şerit ya da sahne.",
        "Next Up": "Oynamayı düşündüğün oyunların sıralı listesi: Devam Et'in içinde ya da ayrı rafta. Sağ tıkla eklenir.",
        "Last 2 Weeks": "Kütüphane ana sayfasının üstünde son iki haftan: oyunlar, başarımlar ve disk alanı.",
        "Cover Position": "Oyun sayfasında kapak sağda ya da solda, yazılar iki yana da yaslanabilir. Oyuna özel seçilebilir.",
        "Game Colors": "Kütüphanedeki oyun sayfası, kapağın ana rengini alır. Yalnız Açık ve Koyu temada çalışır.",
        "Page Transition": "Sayfalar arasında geçerken yumuşak bir kayma ve belirme.",
        "Store Game Page": "Mağazadaki oyun sayfaları: modern düzen ya da Steam'in kendi klasik düzeni.",
        "Profile Page": "Steam profil sayfaları: buzlu cam ve özet şeritli BAHADEX modern düzeni ya da Steam'in kendi düzeni.",
        "Store Width": "Geniş pencerede temanın mağaza sayfaları daha çok yer kullanır; kartlar beş ya da altı sütun olur.",
        "Price Conversion": "Mağaza ve Akış fiyatlarını güncel piyasa kuruyla seçtiğin para biriminde gösterir.",
        "Target Currency": "Fiyat Çevirisi açıkken fiyatların çevrileceği para birimi.",
        "Friends Who Play": "Oyun sayfasında, bu oyunu oynayan arkadaşlarının bulunduğu bölüm görünür ya da gizlenir.",
        "Game Notes": "Steam notların oyun sayfasında görünür; orada okur, yazar, düzenler ya da silersin.",
        "Player Count": "Oyun sayfasında, oyunu Steam'de şu an kaç kişinin oynadığı görünür ya da gizlenir.",
        "Last Update": "Oyunun son güncelleme tarihi ve yama notları. api.steamcmd.net'e yalnız oyunun numarası gider.",
        "Steam Deck Badge": "Oyun sayfasında Steam Deck onaylı, oynanır ya da desteklenmiyor durumu görünür.",
        "Critic Scores": "OpenCritic ve Steam'de olmayan Metacritic notları. Wikidata ile PCGamingWiki'ye yalnız oyunun numarası ya da adı gider.",
        "Big Picture": "Oyunun görseli, bilgileri, notları ve ekran görüntüleriyle temanın Big Picture'ı ya da Steam'inki.",
        "Big Picture Trailer": "Big Picture'da iki saniye sonra arkada oyunun mağaza fragmanı oynar.",
        "Silver Tier From": "Bu tamamlanma oranı ve üstündeki kapaklar gümüş olur; %100 altındır.",
        "Bronze Tier From": "Bu tamamlanma oranı ve üstündeki kapaklar bronz olur; hep gümüşün altında kalır.",
        "Cover Glow": "Altın ve gümüş seviyedeki oyunların kapaklarının çevresinde hafifçe parlayan bir çerçeve.",
        "Hidden Achievements": "Göster: henüz açmadığın gizli başarımlar da görünür. Hikâyeyi ele verebilir.",
        "Theme": "Temanın renkleri.",
        "Accent Color": "Vurgu rengi. Tema Varsayılanı her temanın kendi rengini, Windows ise Windows'ta seçtiğin rengi kullanır; Özel seçilince hemen altında renk seçici açılır.",
        "Font": "Steam penceresinin yazı tipi; Steam Varsayılanı, Steam'in kendi Motiva Sans'ı.",
        "Secret": "Ne işe yaradığını kimse bilmiyor.",
        "Notifications": "Steam'in öteki bildirimleri temanın kartında, seçtiğin köşede görünür.",
        "In-Game Info": "Oyun içinde oturum süresi ve başarımlar; ya da ilerleme ve sıradaki başarımlarla bir kart.",
        "Achievement Notification": "Açılan başarım, ekranın altında ya da üstünde ortada hareketli bir kart olarak belirir.",
        "Diagnostics": "Canlı performans HUD'u (FPS, frametime grafiği, takılma günlüğü, RAM) ve tema tanılama paneli. Kısayol: Ctrl+Alt+Shift+D.",
        "Backup": "BAHADEX verini bu sekmeden yedekle, geri yükle ya da temizle.",
    };

    const TEXT = {
        "Appearance": "Görünüm",
        "Menu & Window": "Menü ve Pencere",
        "Library": "Kütüphane",
        "Store": "Mağaza",
        "Achievements & Notifications": "Başarımlar ve Bildirimler",
        "Backup & Maintenance": "Yedekleme ve Bakım",
        "Address and Buttons": "Adres ve Tuşlar",
        "Address": "Adres",
        "Show": "Göster",
        "Round": "Yuvarlak",
        "Account": "Hesap Bilgileri",
        "Account and People": "Hesap Bilgileri ve Kişiler",
        "Square": "Kare",
        "Hide": "Gizle",
        "Left": "Sol",
        "Right": "Sağ",
        "Split": "Solda, yazılar sağda",
        "End": "Sağda, yazılar sağda",
        "Modern": "Modern",
        "Wide": "Geniş",
        "Classic": "Klasik",
        "Zoom": "Büyüt",
        "Replace Price": "Fiyatı Değiştir",
        "Hover Only": "Yalnızca İmleç",
        "3D Box": "3D Kutu",
        "On": "Açık",
        "Fluid": "Akıcı (iOS)",
        "Steam": "Steam Varsayılanı",
        "Off": "Kapalı",
        "Auto": "Otomatik",
        "Turkish": "Türkçe",
        "English": "İngilizce",
        "Full": "Tam",
        "Compact": "Kısa",
        "Cozy": "Geniş",
        "One Line": "Tek Satır",
        "Separate Window": "Ayrı Pencere",
        "Inside Steam": "Steam'in İçinde",
        "Beside the Menu": "Menünün Yanında",
        "Opposite Side": "Karşı Tarafta",
        "In Continue Playing": "Devam Et'in İçinde",
        "Own Shelf": "Ayrı Raf",
        "Standard": "Standart",
        "Simple": "Sade",
        "Detailed": "Ayrıntılı",
        "Muted": "Sessiz",
        "With Sound": "Sesli",
        "Corner": "Köşede",
        "Strip": "Altta Şerit",
        "Showcase": "Vitrin",
        "Band": "Şerit",
        "Stage": "Sahne",
        "Theme": "Tema",
        "Default": "Varsayılan",
        "Minimal": "Minimal",
        "Custom": "Özel",
        "Theme Default": "Tema Varsayılanı",
        "Windows": "Windows",
        "Deep Night": "Derin Gece",
        "Oled": "OLED",
        "Dark": "Koyu",
        "Light": "Açık",
        "Bottom Right": "Sağ Alt",
        "Bottom Left": "Sol Alt",
        "Top Right": "Sağ Üst",
        "Top Left": "Sol Üst",
        "Bottom Center": "Alt Orta",
        "Top Center": "Üst Orta",
        "Lavender": "Lavanta",
        "Violet": "Menekşe",
        "Indigo": "İndigo",
        "Blue": "Mavi",
        "Steam Blue": "Steam Mavisi",
        "Cyan": "Camgöbeği",
        "Teal": "Deniz Yeşili",
        "Green": "Yeşil",
        "Gold": "Altın",
        "Orange": "Turuncu",
        "Red": "Kırmızı",
        "Rose": "Gül",
        "Pink": "Pembe",
        "Custom Accent Color": "Özel Vurgu Rengi",
    };
    [40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90].forEach(function (n) { TEXT[n + "%"] = "%" + n; });

    /* Steam dropped the class of the rows; their role stays. */
    const ITEM = ':is(.DialogDropDownMenu_Item, [role="option"])';
    const OPTIONS = ".DialogDropDownMenu " + ITEM;
    const following = {};
    function followMenu(job, each, done) {
        if (following[job]) following[job]();
        let open = false, over = false;
        const look = function () {
            const options = document.querySelectorAll(OPTIONS);
            if (options.length) { open = true; each(options); }
            else if (open) end();
        };
        const eye = new MutationObserver(look);
        const waits = [setTimeout(function () { if (!open) end(); }, 1500), setTimeout(end, 60000)];
        function end() {
            if (over) return;
            over = true;
            eye.disconnect();
            waits.forEach(clearTimeout);
            if (following[job] === end) delete following[job];
            if (done) done();
        }
        following[job] = end;
        eye.observe(document.body, { subtree: true, childList: true, characterData: true });
        look();
    }

    const SHOWN = ".DialogDropDown_CurrentDisplay";
    const settingsIn = function (side) { return [...side.querySelectorAll("[data-condition]")]; };
    function isOurs(side) { return settingsIn(side).some(function (f) { return f.dataset.condition in NAMES; }); }

    const textNodes = function (n) { return n.nodeType === Node.TEXT_NODE ? [n] : [...n.childNodes].flatMap(textNodes); };
    function write(node, text) {
        if (!node || !text || node.textContent === text) return;
        textNodes(node).forEach(function (t, i) { t.data = i ? "" : text; });
    }
    const translate = function (node) { write(node, TEXT[node.textContent.trim()]); };

    function apply(side) {
        if (!isOurs(side)) return;
        settingsIn(side).forEach(function (f) {
            write(f.querySelector(".FieldLabel"), NAMES[f.dataset.condition]);
            write(f.querySelector(".FieldDescription"), DESCRIPTIONS[f.dataset.condition]);
        });
        side.querySelectorAll("[data-condition] " + SHOWN + ", .MillenniumDesktopSidebar_EditorHeader " + SHOWN + ", .sd-accent-pick .FieldLabel").forEach(translate);
    }
    function hookL10n(side) {
        ["click", "keydown"].forEach(function (type) {
            side.addEventListener(type, function (e) {
                if (e.target.closest && e.target.closest(".DialogDropDown") && isOurs(side)) followMenu("words", function (options) { options.forEach(translate); });
            }, true);
        });
        apply(side);
    }

    const SILVER = "Silver Tier From";
    const BRONZE = "Bronze Tier From";
    const TIP = TURKISH ? "Bronz, gümüşün altında olmalı" : "Bronze must be below silver";

    function numIn(el) {
        const m = el && el.textContent.match(/\d{1,3}/);
        return m ? Number(m[0]) : NaN;
    }
    function field(side, key) {
        return side.querySelector('[data-condition="' + key + '"]');
    }
    function silverOf(side) {
        const f = field(side, SILVER);
        return numIn(f && f.querySelector(".DialogDropDown_CurrentDisplay"));
    }

    function markField(side) {
        const f = field(side, BRONZE);
        const cur = f && f.querySelector(".DialogDropDown_CurrentDisplay");
        if (!cur) return;
        const silver = silverOf(side);
        const bad = isFinite(silver) && numIn(cur) >= silver;
        if (bad === cur.hasAttribute("data-sd-invalid")) return;
        if (bad) {
            cur.setAttribute("data-sd-invalid", "");
            cur.style.setProperty("text-decoration", "line-through");
            cur.style.setProperty("opacity", "0.55");
            cur.title = TIP;
        } else {
            cur.removeAttribute("data-sd-invalid");
            cur.style.removeProperty("text-decoration");
            cur.style.removeProperty("opacity");
            cur.removeAttribute("title");
        }
    }

    const GREY = { "opacity": "0.3", "pointer-events": "none", "cursor": "default" };
    function greyOut(options, silver) {
        options.forEach(function (it) {
            const off = isFinite(silver) && numIn(it) >= silver;
            if (off === it.hasAttribute("data-sd-disabled")) return;
            it.toggleAttribute("data-sd-disabled", off);
            for (const p in GREY) { if (off) it.style.setProperty(p, GREY[p]); else it.style.removeProperty(p); }
            if (off) { it.setAttribute("aria-disabled", "true"); it.title = TIP; }
            else { it.removeAttribute("aria-disabled"); it.removeAttribute("title"); }
        });
    }

    document.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        const it = document.querySelector(OPTIONS + "[data-sd-disabled].gpfocus, " + OPTIONS + "[data-sd-disabled]:focus");
        if (it) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); }
    }, true);

    function hookTiers(side) {
        const opened = function (e) {
            const f = e.target.closest && e.target.closest('[data-condition="' + BRONZE + '"]');
            if (!f || !e.target.closest(".DialogDropDown")) return;
            const silver = silverOf(side);
            followMenu("tiers", function (options) { greyOut(options, silver); });
        };
        side.addEventListener("click", opened, true);
        side.addEventListener("keydown", opened, true);
        markField(side);
    }

    const ACCENTS = {
        "Lavender": "#785589", "Violet": "#8555ef", "Indigo": "#6163ee", "Blue": "#2a70e3",
        "Steam Blue": "#1a9fff", "Cyan": "#06b6d4", "Teal": "#14b8a6", "Green": "#22c55e",
        "Gold": "#eab308", "Orange": "#f97316", "Red": "#dd3135", "Rose": "#df274e", "Pink": "#d42f85"
    };
    const THEMES = {
        "Deep Night": "linear-gradient(160deg, #140e1c 35%, #3b2a5c)",
        "Oled": "#000000", "Dark": "#1f1f1f", "Light": "#e9e9e9"
    };
    const SWATCH_KEYS = { "Theme": THEMES, "Accent Color": ACCENTS };

    function rootVar(name) {
        return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    }
    function optionName(text, table) {
        if (table[text] || text === "Theme Default" || text === "Custom" || text === "Windows") return text;
        for (const k in TEXT) if (TEXT[k] === text && (table[k] || k === "Theme Default" || k === "Custom")) return k;
        return text;
    }
    function swatchOf(key, text) {
        const table = SWATCH_KEYS[key];
        if (!table) return "";
        const name = optionName(text, table);
        if (table[name]) return table[name];
        if (key === "Accent Color" && name === "Theme Default") return rootVar("--sd-theme-accent") || "#785589";
        if (key === "Accent Color" && name === "Windows") return rootVar("--SystemAccentColor") || "#785589";
        if (key === "Accent Color" && name === "Custom") return rootVar("--accent-custom") || "#785589";
        return "";
    }
    function paint(el, key) {
        if (!el) return;
        const c = swatchOf(key, (el.textContent || "").trim());
        if (!c) { if (el.hasAttribute("data-sd-sw")) { el.removeAttribute("data-sd-sw"); el.style.removeProperty("--sd-sw"); } return; }
        if (el.getAttribute("data-sd-sw") !== key) el.setAttribute("data-sd-sw", key);
        if (el.style.getPropertyValue("--sd-sw") !== c) el.style.setProperty("--sd-sw", c);
    }
    function paintFields(side) {
        if (!isOurs(side)) return;
        for (const key in SWATCH_KEYS) {
            const f = field(side, key);
            if (f) paint(f.querySelector(".DialogDropDown_CurrentDisplay"), key);
        }
    }
    function watchSwatchMenu(key) {
        const root = document.documentElement;
        followMenu("dots", function (options) { options.forEach(function (it) { paint(it, key); }); }, function () { root.classList.remove("sd-sw-menu"); });
        if (following.dots) root.classList.add("sd-sw-menu");
    }
    function swatchStyle() {
        if (document.getElementById("sd-swatch-style")) return;
        const st = document.createElement("style");
        st.id = "sd-swatch-style";
        const dot = "content:'';display:inline-block;width:12px;height:12px;margin-right:9px;" +
            "vertical-align:-1px;border-radius:50%;background:var(--sd-sw, transparent);";
        const ring = "box-shadow:0 0 0 1px color-mix(in srgb, var(--bx-text, #fff) 28%, transparent);";
        st.textContent =
            ":root.sd-sw-menu " + ITEM + "{white-space:nowrap;}" +
            ":root.sd-sw-menu " + ITEM + " > div::before{" + dot + "}" +
            ":root.sd-sw-menu " + ITEM + "[data-sd-sw] > div::before{" + ring + "}" +
            ".DialogDropDown_CurrentDisplay[data-sd-sw]::before{" + dot + ring + "}";
        document.head.appendChild(st);
    }
    function hookSwatches(side) {
        swatchStyle();
        const opened = function (e) {
            const f = e.target.closest && e.target.closest("[data-condition]");
            if (!f || !SWATCH_KEYS[f.dataset.condition] || !e.target.closest(".DialogDropDown") || !isOurs(side)) return;
            watchSwatchMenu(f.dataset.condition);
        };
        side.addEventListener("pointerdown", opened, true);
        side.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown" || e.key === "ArrowUp") opened(e); }, true);
        paintFields(side);
    }

    function backup(side) {
        if (typeof window.__sdBackupPanel === "function") { try { window.__sdBackupPanel(side); } catch (e) {} }
    }

    let bound = null, sideMo = null;
    function find() {
        const side = document.querySelector(".MillenniumDesktopSidebar");
        if (!side || side === bound) return !!side;
        if (sideMo) { sideMo.disconnect(); sideMo = null; }
        bound = side;
        hookTiers(side);
        hookSwatches(side);
        if (TURKISH) hookL10n(side);
        backup(side);
        let frame = 0;
        sideMo = new MutationObserver(function () {
            if (!frame) frame = requestAnimationFrame(function () {
                frame = 0;
                if (TURKISH) apply(side);
                markField(side);
                paintFields(side);
                backup(side);
            });
        });
        sideMo.observe(side, { childList: true, subtree: true, characterData: true });
        return true;
    }
    const LOOK_AT = [60, 150, 300, 600, 1000, 1500];
    let looking = false;
    function lookAfterInput() {
        if (looking) return;
        looking = true;
        const t0 = performance.now();
        let i = 0;
        const there = () => find() && bound && bound.isConnected;
        const step = () => {
            if (there() || i >= LOOK_AT.length) { looking = false; return; }
            setTimeout(step, Math.max(0, LOOK_AT[i++] - (performance.now() - t0)));
        };
        setTimeout(step, 16);
    }
    ["pointerup", "keyup"].forEach(function (ev) {
        document.addEventListener(ev, function () {
            if (!bound || !bound.isConnected) lookAfterInput();
        }, { capture: true, passive: true });
    });
    find();
})();
