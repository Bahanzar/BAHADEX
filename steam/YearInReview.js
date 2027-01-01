/* Year in Review. */
(function () {
  "use strict";
  if (window.__sdYearRev) return;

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
  const NO_TIME = 1191999600;
  const CACHE_KEY = "sd-yearrev-v1";
  const PREF_KEY = "sd-yearrev-pref-v1";
  const TTL_CUR = 24 * 3600 * 1000;
  const CDN = "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/";

  const CS = () => window.sdCache || {
    ready: Promise.resolve(),
    getItem: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    setItem: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
    removeItem: (k) => { try { localStorage.removeItem(k); } catch (e) {} },
  };
  const cssVar = (name) => {
    if (typeof window.sdCssVar === "function") return window.sdCssVar(name);
    try { return getComputedStyle(root).getPropertyValue(name).trim(); } catch (e) { return ""; }
  };
  const histEnabled = () => {
    if (typeof pref.hist !== "boolean") {
      try {
        const c = (window.opener || window).PLUGIN_LIST.core;
        pref.hist = c.conditionals[c.activeTheme.native]["Year in Review Spending Analysis"] === "On";
        savePref();
      } catch (e) { return false; }
    }
    return pref.hist;
  };
  const tmHide = () => cssVar("--sd-tm") === "hide";
  const clean = (s) => (tmHide() ? String(s || "").replace(/[™®©]/g, "").replace(/[ \t]{2,}/g, " ").trim() : String(s || ""));

  const T = TR ? {
    title: "Yıllık Özet", close: "Kapat", refresh: "Yenile", refreshing: "Okunuyor…",
    readYr: (y, p) => "Okunuyor " + y + " (%" + p + ")",
    readRec: (d, t, p) => "Faturalar " + d + "/" + t + " (%" + p + ")",
    readAch: (d, t, p) => "Başarımlar " + d + "/" + t + " (%" + p + ")",
    achScanning: "Başarımlar okunuyor… Tamamlandığında takvim ve grafik otomatik dolacak.",
    readErrBtn: "⚠ Okunamadı · Tekrar dene",
    achNoDesc: "Açıklama yok", achRarityOf: (r) => "Oyuncuların %" + r + "'i açtı",
    share: "Özet Kartı", hideAmt: "Tutarları Gizle", showAmt: "Tutarları Göster",
    compare: "Komşu yıllarla kıyasla", noData: "Veri yok",
    replayMissing: "Veri yok · Steam Replay yayımlandığında gelir",
    nav: ["Zaman Çizelgesi", "Ritim & Takvim", "Oyunlar & Alımlar", "Başarım Hikayesi", "Harcama & Değer", "Backlog"],
    k1: "Toplam Süre", k2: "Oynanan / Alınan", k3: "Başarım & %100", k4: "Aktif Gün & Seri", k5: "Net Harcama", k6: "HLTB Eşiği",
    k6Sub: "Ana hikâye süresi aşılan",
    hr: "sa", games: "oyun", days: "gün", sessions: "oturum", perHr: "/sa",
    mTitle: "Aylık Ritim & Yıllık Kıyaslama", mSub: "Detay için bir aya tıkla · Çizgiler önceki ve sonraki yıl",
    mHours: "Saat", mAch: "Başarım", mBought: "Eklenen",
    mSpot: "Ayın Özeti", mTop: "Bu ay öne çıkanlar", mHint: "Grafikten başka bir ay seçebilirsin",
    peakM: (m, v, u) => "Zirve ay: " + m + " (" + v + " " + u + ")",
    ovTitle: (a, b, n) => (n <= 5 ? "Son " + n + " Yıl Özeti" : "Steam Kariyer Özeti (" + n + " Yıl)") + " · " + a + "–" + b,
    ovSub: "Toplamlar, yıllık ortalamalar ve yıl bazlı gelişim · Bir yıla tıklayarak o yıla geç",
    ovRange5: "Son 5 Yıl", ovRangeAll: "Tüm Kariyer",
    yReplayTag: "Replay", yArchiveBtn: (a, b) => "Arşiv (" + a + "–" + b + ")", yArchiveGrp: "Yerel Arşiv · Replay Öncesi", yReplayGrp: "Steam Replay",
    yArchivePick: (y) => y + " · Arşiv",
    ovHours: "Toplam Süre", ovAch: "Toplam Başarım", ovBought: "Eklenen Oyun", ovPlayed: "Oynanan",
    ovPeak: "En Yoğun Yıl", ovSpend: "Toplam Harcama", ovUnique: "Farklı Oyun Oynandı",
    ovAvg: "Ort:", ovPerYr: "/yıl", ovAvgLine: (v) => "Ort: " + v, ovTop1: "Yılların #1 Oyunları",
    ovTop1Sub: "Replay yıllarında süreye, arşiv yıllarında o yıl açılan başarıma göre",
    achShort: "baş.", curOrig: "Orijinal", curLabel: "Para birimi",
    curFxNote: (r) => "Güncel kur · " + r, curLoading: "Kur alınıyor…",
    ovLoading: "Diğer yıllar hesaplanıyor…",
    hmTitle: "Başarım Takvimi", hmSub: "Günü görmek için kareye gel · sd-achpage verisi",
    hmHoverEmpty: "Bu gün açılan başarım yok",
    less: "Az", more: "Çok", longestStreak: "En uzun seri", activeDays: "Aktif gün", bestDay: "En verimli gün",
    gTitle: "Oyunlar · Oynananlar & Eklenenler", gSub: "Sütun başlıklarına tıklayarak sıralayabilirsin · Özel adlar dahil",
    gtTop: "En Çok Oynananlar", gtBought: "Bu Yıl Eklenenler", gtPerf: "Mükemmel (%100)",
    gTagBought: "Bu yıl alındı", gTagRel: (y) => y + " oyunu",
    gAllMonths: "Tüm Aylar", gShowMore: (n) => "Daha fazla göster (+" + n + ")",
    colGame: "Oyun", colDate: "Tarih", colPaid: "Ödenen / İnd.", colTime: "Toplam Süre", colVal: "Fiyat/Saat", colAch: "Başarım",
    hltbCleared: "Eşik aşıldı ✓",
    aTitle: "Başarım Hikayesi", aSub: "Mevcut sd-achpage veritabanından anında okunur",
    openAch: "Başarım İstatistikleri'ni aç →",
    firstAch: "Yılın İlk Başarımı", lastAch: "Yılın Son Başarımı",
    rareHead: "Yılın En Nadir Başarımları (< %10)", perfHead: "Bu Yıl %100 Yapılanlar",
    sTitle: "Harcama, İndirim & Fiyat / Saat Analizi",
    sSub: "Steam Satın Alma Geçmişi · Çoklu sepetler tekil oyunlara bölünür · Ödeme yöntemi saklanmaz",
    sOff: "Satın alma geçmişi yalnız sen açarsan okunur. Steam'in kendi sayfasından, yalnız bu bilgisayarda; ödeme yöntemlerin okunmaz.",
    sTurnOn: "Harcama analizini aç", sTurnOff: "Kapat",
    sLoading: "Steam satın alma geçmişi ve çoklu sepet faturaları okunuyor…",
    sErr: "Satın alma geçmişi okunamadı (Steam oturumu veya hız sınırı).",
    sC1: "Net Harcama", sC2: "Toplam Tasarruf", sC3: "En Pahalı Oyun", sC4: "En Yüksek / En Düşük İnd.",
    sBest: "En Çok Hakkını Verenler (Fiyat / Saat)", sUnder: "Henüz Hakkını Vermeyenler (< 2 sa)",
    sAvgHr: "Yıllık ortalama saat maliyeti", sTax: "Vergi", sGift: "Hediye", sMarket: "Pazar kazancı", sRefund: "İade",
    sListPrice: "Liste fiyatı", sPaidPrice: "Ödenen", sOffList: (p) => "Liste fiyatından %" + p + " tasarruf",
    sHighDisc: "En yüksek", sLowDisc: "En düşük",
    bTitle: "Backlog & Koleksiyon Takibi", bSub: "Kendi Backlog koleksiyonunu seç; yıl içi ilerlemeni ve kısa HLTB önerilerini gör",
    bPick: "Koleksiyon:", bAuto: "Otomatik: Hiç Oynanmamışlar",
    bCleared: "Bu yıl oynanan", bTotal: "Toplam", bRemain: "Kalan",
    bFunnelLbl: "Bu yıl kütüphaneye eklenenlerin durumu",
    bStages: ["%100", "Derin (10sa+)", "Denenen (<10sa)", "Hiç Açılmadı"],
    bRescue: "Raftan İndirilenler (Önceki yıl alındı → Bu yıl oynandı)",
    bSuggest: "Sıradaki Backlog Önerisi (HLTB + Puan)", bRoll: "🎲 Öner",
    memTitle: "Yılın Önemli Anları", memSub: "Paylaşılan ekran görüntüleri, nadir başarımlar ve dönüm noktaları · Üzerinde tekerlekle yana kaydır",
    memNone: "Bu yıl için öne çıkan an veya paylaşılan ekran görüntüsü bulunamadı.",
    memFAll: "Tümü", memFMilestone: "Dönüm Noktaları", memFAch: "Başarımlar", memFShot: "Kareler",
    visPublic: "Herkese Açık", visFriends: "Arkadaşlara", visHidden: "Gizli", visUnlisted: "Liste Dışı",
    tlFirstAch: "Yılın İlk Başarımı", tlLastAch: "Yılın Son Başarımı", tlRare: "Nadir Başarım",
    tlPerf: "%100 Tamamlandı", tlHours: "Süre Eşiği", tlPeakMo: "Zirve Ay", tlPeakDay: "Rekor Başarım Günü",
    tlStreak: "Başarım Serisi", tlHaul: "Büyük Alım Günü", tlRescue: "Raftan İndi",
    tlYrsLater: "yıl sonra", tlGoty: "★ Yılın #1 Oyunu", tlTotal: "toplam",
    tlMonthTop: "Ayın Oyunu", tlDeal: "Yılın Fırsatı", tlTopBuy: "Yılın En Büyük Alımı",
    tlPlay: "▶ Yılı İzle", tlPause: "❚❚ Durdur",
    tlLegAch: "Başarım / %100", tlLegMs: "Süre & Zirve", tlLegShot: "Kareler", tlLegBuy: "Alımlar",
    tlBrowseShots: "Tüm paylaşılan kareleri gez ↗",
    tlSummary: (ev, sh) => ev.toLocaleString(NUM) + " önemli an" + (sh ? " · " + sh.toLocaleString(NUM) + " paylaşılan kare" : ""),
    foot: "Salt okunur · Kişisel veriler Steam dışına gönderilmez.",
    steamOwn: "Steam'in kendi Yıllık Özeti ↗",
    posterTitle: "Paylaşılabilir Özet Kartı", posterHide: "Harcamayı gizle",
    posterSave: "PNG İndir", posterCopy: "Panoya Kopyala", posterCopied: "Kopyalandı ✓",
    months: ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"],
    monthsFull: ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"],
    daysShort: ["Pzt", "Çar", "Cum"],
    replayLiveNote: (yr) => "Steam Replay " + yr + " + yerel veritabanları",
    replayPreNote: (yr) => yr + " yıl içi görünüm · Aylık süre Steam Replay ile açılır",
    replayArchNote: (yr) => yr + " Arşiv · Yalnız yerel veriler (Steam Replay 2022'de başladı)",
  } : {
    title: "Year in Review", close: "Close", refresh: "Refresh", refreshing: "Reading…",
    readYr: (y, p) => "Reading " + y + " (" + p + "%)",
    readRec: (d, t, p) => "Receipts " + d + "/" + t + " (" + p + "%)",
    readAch: (d, t, p) => "Achievements " + d + "/" + t + " (" + p + "%)",
    achScanning: "Reading achievements… The calendar and charts will fill in automatically when done.",
    readErrBtn: "⚠ Read failed · Retry",
    achNoDesc: "No description", achRarityOf: (r) => r + "% of players unlocked",
    share: "Summary Card", hideAmt: "Hide Amounts", showAmt: "Show Amounts",
    compare: "Compare adjacent years", noData: "No data",
    replayMissing: "No data · Available once Steam Replay is published",
    nav: ["Timeline", "Rhythm & Calendar", "Games & Additions", "Achievement Story", "Spending & Value", "Backlog"],
    k1: "Total Playtime", k2: "Played / Added", k3: "Achievements & 100%", k4: "Active Days & Streak", k5: "Net Spending", k6: "HLTB Cleared",
    k6Sub: "Main story threshold met",
    hr: "h", games: "games", days: "days", sessions: "sessions", perHr: "/h",
    mTitle: "Monthly Rhythm & Year Comparison", mSub: "Click a month to inspect · Lines show previous & next year",
    mHours: "Hours", mAch: "Achievements", mBought: "Added",
    mSpot: "Month Spotlight", mTop: "Most played this month", mHint: "Select any month on the chart",
    peakM: (m, v, u) => "Peak month: " + m + " (" + v + " " + u + ")",
    ovTitle: (a, b, n) => (n <= 5 ? n + "-Year Overview" : "All-Time Steam Career (" + n + " Yrs)") + " · " + a + "–" + b,
    ovSub: "Totals, yearly averages and progression · Click any year to jump",
    ovRange5: "Last 5 Yrs", ovRangeAll: "All Time",
    yReplayTag: "Replay", yArchiveBtn: (a, b) => "Archive (" + a + "–" + b + ")", yArchiveGrp: "Local Archive · Pre-Replay", yReplayGrp: "Steam Replay",
    yArchivePick: (y) => y + " · Archive",
    ovHours: "Total Playtime", ovAch: "Total Achievements", ovBought: "Games Added", ovPlayed: "Played",
    ovPeak: "Peak Year", ovSpend: "Total Spending", ovUnique: "Unique Games Played",
    ovAvg: "Avg:", ovPerYr: "/yr", ovAvgLine: (v) => "Avg: " + v, ovTop1: "#1 Game Each Year",
    ovTop1Sub: "By playtime in Replay years, achievements unlocked in Archive years",
    achShort: "ach", curOrig: "Original", curLabel: "Display currency",
    curFxNote: (r) => "Live FX · " + r, curLoading: "Loading FX…",
    ovLoading: "Computing remaining years…",
    hmTitle: "Achievement Calendar", hmSub: "Hover any cell for details · from sd-achpage",
    hmHoverEmpty: "No achievements unlocked on this day",
    less: "Less", more: "More", longestStreak: "Longest streak", activeDays: "Active days", bestDay: "Peak day",
    gTitle: "Games · Played & Added", gSub: "Click any column header to sort · Includes custom names",
    gtTop: "Most Played", gtBought: "Added This Year", gtPerf: "Perfect (100%)",
    gTagBought: "Bought this year", gTagRel: (y) => y + " release",
    gAllMonths: "All Months", gShowMore: (n) => "Show more (+" + n + ")",
    colGame: "Game", colDate: "Date", colPaid: "Paid / Disc.", colTime: "Playtime", colVal: "Cost/h", colAch: "Achievements",
    hltbCleared: "Cleared ✓",
    aTitle: "Achievement Story", aSub: "Read directly from existing sd-achpage database",
    openAch: "Open Achievement Statistics →",
    firstAch: "First Achievement of the Year", lastAch: "Last Achievement of the Year",
    rareHead: "Rarest Achievements (< 10%)", perfHead: "Perfected (100%) This Year",
    sTitle: "Spending, Discounts & Cost / Hour Analysis",
    sSub: "Steam Purchase History · Multi-item carts split into individual games · Payment methods never stored",
    sOff: "Your purchase history is read only if you turn this on. From Steam's own page, on this computer only; payment methods are never read.",
    sTurnOn: "Turn on spending analysis", sTurnOff: "Turn off",
    sLoading: "Reading Steam purchase history and multi-item cart receipts…",
    sErr: "Could not read purchase history (Steam session or rate limit).",
    sC1: "Net Spend", sC2: "Total Saved", sC3: "Most Expensive Game", sC4: "Highest / Lowest Disc.",
    sBest: "Best Value (Cost / Hour)", sUnder: "Underplayed Purchases (< 2h)",
    sAvgHr: "Yearly average cost per hour", sTax: "Tax", sGift: "Gifts", sMarket: "Market credit", sRefund: "Refunds",
    sListPrice: "List price", sPaidPrice: "Paid", sOffList: (p) => p + "% off original list price",
    sHighDisc: "Highest", sLowDisc: "Lowest",
    bTitle: "Backlog & Collection Tracker", bSub: "Pick your Backlog collection to track progress and short HLTB picks",
    bPick: "Collection:", bAuto: "Auto: Never Played",
    bCleared: "Played this year", bTotal: "Total", bRemain: "Remaining",
    bFunnelLbl: "Fate of games added to library this year",
    bStages: ["100%", "Deep (10h+)", "Tried (<10h)", "Unplayed"],
    bRescue: "Rescued From the Shelf (Bought earlier → Played this year)",
    bSuggest: "Next Backlog Pick (HLTB + Score)", bRoll: "🎲 Suggest",
    memTitle: "Year Timeline & Moments", memSub: "Shared screenshots, rare achievements & milestones · Scroll sideways with mouse wheel",
    memNone: "No milestones or shared screenshots found for this year.",
    memFAll: "All", memFMilestone: "Milestones", memFAch: "Achievements", memFShot: "Screenshots",
    visPublic: "Public", visFriends: "Friends Only", visHidden: "Hidden", visUnlisted: "Unlisted",
    tlFirstAch: "First Achievement", tlLastAch: "Last Achievement", tlRare: "Rare Achievement",
    tlPerf: "Perfected 100%", tlHours: "Playtime Milestone", tlPeakMo: "Peak Month", tlPeakDay: "Peak Achievement Day",
    tlStreak: "Achievement Streak", tlHaul: "Biggest Haul Day", tlRescue: "Rescued From Shelf",
    tlYrsLater: "yrs later", tlGoty: "★ #1 Game of the Year", tlTotal: "total",
    tlMonthTop: "Month's Top Game", tlDeal: "Best Deal", tlTopBuy: "Top Purchase",
    tlPlay: "▶ Auto-Play", tlPause: "❚❚ Pause",
    tlLegAch: "Achievements / 100%", tlLegMs: "Playtime & Peaks", tlLegShot: "Screenshots", tlLegBuy: "Purchases",
    tlBrowseShots: "Browse all shared screenshots ↗",
    tlSummary: (ev, sh) => ev.toLocaleString(NUM) + " highlights" + (sh ? " · " + sh.toLocaleString(NUM) + " shared screenshots" : ""),
    foot: "Read-only · Personal data never leaves Steam.",
    steamOwn: "Steam's own Year in Review ↗",
    posterTitle: "Shareable Summary Card", posterHide: "Hide spending",
    posterSave: "Save PNG", posterCopy: "Copy to Clipboard", posterCopied: "Copied ✓",
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    monthsFull: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    daysShort: ["Mon", "Wed", "Fri"],
    replayLiveNote: (yr) => "Steam Replay " + yr + " + local databases",
    replayPreNote: (yr) => yr + " live view · Monthly playtime arrives with Steam Replay",
    replayArchNote: (yr) => yr + " Archive · Local data only (Steam Replay started in 2022)",
  };

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function currentSid() {
    try { return String((O.App && O.App.m_CurrentUser && O.App.m_CurrentUser.strSteamID) || ""); } catch (e) { return ""; }
  }
  function fmtHours(sec) {
    const h = sec / 3600;
    return h >= 100 ? Math.round(h).toLocaleString(NUM) : h.toLocaleString(NUM, { maximumFractionDigits: 1 });
  }
  const FX_SYM = {
    USD: "$", EUR: "€", GBP: "£", TRY: "₺", JPY: "¥", INR: "₹", KRW: "₩",
    CAD: "C$", AUD: "A$", BRL: "R$", CHF: "CHF ", CNY: "¥", HKD: "HK$",
    MXN: "MX$", NOK: "kr ", NZD: "NZ$", PLN: "zł ", RUB: "₽", SAR: "SR ",
    SGD: "S$", THB: "฿", TWD: "NT$", UAH: "₴", ZAR: "R ", ARS: "ARS$",
  };
  const FX_KEY = "sd-fx-rates-v1";
  const FX_TTL = 4 * 3600 * 1000;
  let fxRatesMem = null, fxRatesAt = 0, fxFetchP = null;

  function getFxRates() {
    try {
      const fd = window.__sdFeedData || (O && O.__sdFeedData);
      const r = fd && typeof fd.fxRatesSync === "function" ? fd.fxRatesSync() : null;
      if (r && typeof r.TRY === "number") { fxRatesMem = r; return r; }
    } catch (e) {}
    if (fxRatesMem && typeof fxRatesMem.TRY === "number") return fxRatesMem;
    try {
      const s = JSON.parse(localStorage.getItem(FX_KEY) || "null");
      if (s && s.rates && typeof s.rates.TRY === "number") {
        fxRatesMem = s.rates;
        fxRatesAt = Number(s.at) || 0;
        return fxRatesMem;
      }
    } catch (e) {}
    return null;
  }

  function ensureFxRates() {
    const cur = getFxRates();
    if (cur && fxRatesAt && Date.now() - fxRatesAt < FX_TTL) return Promise.resolve(cur);
    if (fxFetchP) return fxFetchP;
    fxFetchP = (async () => {
      try {
        const fd = window.__sdFeedData || (O && O.__sdFeedData);
        if (fd && typeof fd.fxRates === "function") {
          const r = await fd.fxRates();
          if (r && typeof r.TRY === "number") { fxRatesMem = r; fxRatesAt = Date.now(); return r; }
        }
      } catch (e) {}
      const urls = [
        ["fawaz", "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json", (j) => {
          if (!j || !j.usd) return null;
          const out = { USD: 1 };
          for (const k of Object.keys(j.usd)) if (/^[a-z]{3}$/.test(k)) out[k.toUpperCase()] = j.usd[k];
          return out;
        }],
        ["frankfurter", "https://api.frankfurter.dev/v1/latest?base=USD", (j) => (j && j.rates ? Object.assign({ USD: 1 }, j.rates) : null)],
      ];
      for (const [name, url, pick] of urls) {
        try {
          const resp = await fetch(url, { credentials: "omit", signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined });
          if (!resp.ok) continue;
          const j = await resp.json();
          const raw = pick(j);
          if (!raw || typeof raw.TRY !== "number" || !(raw.TRY > 1)) continue;
          const compact = { USD: 1 };
          for (const k of Object.keys(raw)) {
            const v = Number(raw[k]);
            if (isFinite(v) && v > 0) compact[k] = v;
          }
          fxRatesMem = compact;
          fxRatesAt = Date.now();
          try { localStorage.setItem(FX_KEY, JSON.stringify({ rates: compact, at: fxRatesAt, src: name })); } catch (e) {}
          return compact;
        } catch (e) {}
      }
      return fxRatesMem;
    })().finally(() => { fxFetchP = null; });
    return fxFetchP;
  }

  function activeTargetCur() {
    const tc = pref && pref.currency && pref.currency !== "orig" ? String(pref.currency).toUpperCase() : "";
    if (!tc) return "";
    const rates = getFxRates();
    return rates && rates[tc] > 0 ? tc : "";
  }

  function convertAmt(v, fromCur, toCur) {
    const fc = fromCur === "TL" ? "TRY" : String(fromCur || "").toUpperCase();
    if (v == null || !isFinite(v)) return { v, cur: fc, converted: false };
    const tc = toCur && toCur !== "orig" ? String(toCur).toUpperCase() : "";
    if (!tc || !fc || fc === tc) return { v: Number(v), cur: fc, converted: false };
    const rates = getFxRates();
    if (!rates || !(rates[fc] > 0) || !(rates[tc] > 0)) return { v: Number(v), cur: fc, converted: false };
    return { v: (Number(v) / rates[fc]) * rates[tc], cur: tc, converted: true };
  }

  function fmtMoneyRaw(v, cur) {
    if (v == null || !isFinite(v)) return T.noData;
    const c = cur === "TL" ? "TRY" : String(cur || "").toUpperCase();
    const sym = FX_SYM[c] || (c ? c + " " : "");
    const dec = c === "JPY" || c === "KRW" || c === "CLP" || c === "VND" || c === "IDR" ? 0 : 2;
    return sym + Number(v).toLocaleString(NUM, { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }

  function fmtMoney(v, cur) {
    if (v == null || !isFinite(v)) return T.noData;
    const conv = convertAmt(v, cur, activeTargetCur());
    return fmtMoneyRaw(conv.v, conv.cur);
  }

  function sumCurMap(map) {
    if (!map) return null;
    const entries = Object.entries(map).filter(([, v]) => isFinite(v) && Math.abs(v) >= 0.005);
    if (!entries.length) return null;
    const tc = activeTargetCur();
    if (tc) {
      const rates = getFxRates();
      let sum = 0, allOk = true;
      for (const [rawC, v] of entries) {
        const fc = rawC === "TL" ? "TRY" : rawC;
        if (fc === tc) { sum += v; continue; }
        if (rates && rates[fc] > 0 && rates[tc] > 0) { sum += (v / rates[fc]) * rates[tc]; }
        else { allOk = false; break; }
      }
      if (allOk) return { v: sum, cur: tc, converted: entries.some(([c]) => (c === "TL" ? "TRY" : c) !== tc) };
    }
    if (entries.length === 1) return { v: entries[0][1], cur: entries[0][0] === "TL" ? "TRY" : entries[0][0], converted: false };
    return null;
  }

  function savedLine(txt) {
    const f = document.createDocumentFragment();
    f.append(T.sC2 + ": ", el("span", "sd-yr-money" + (pref.hideMoney ? " is-blur" : ""), txt));
    return f;
  }
  function fmtCurMap(map) {
    if (!map) return T.noData;
    const single = sumCurMap(map);
    if (single) return fmtMoneyRaw(single.v, single.cur);
    const entries = Object.entries(map).filter(([, v]) => isFinite(v) && Math.abs(v) >= 0.005);
    if (!entries.length) return T.noData;
    entries.sort((a, b) => (a[0] === "TRY" ? -1 : b[0] === "TRY" ? 1 : a[0].localeCompare(b[0])));
    return entries.map(([c, v]) => fmtMoneyRaw(v, c)).join(" + ");
  }

  function fxNoteStr() {
    const tc = activeTargetCur();
    if (!tc) return "";
    const rates = getFxRates();
    if (!rates || !(rates[tc] > 0)) return "";
    if (tc === "USD") return T.curFxNote("1 USD = " + fmtMoneyRaw(rates.TRY || 0, "TRY"));
    return T.curFxNote("1 USD = " + fmtMoneyRaw(rates[tc], tc));
  }

  function calcSavedPct(s) {
    if (!s) return 0;
    const oSum = sumCurMap(s.origByCur), fSum = sumCurMap(s.finByCur);
    if (oSum && fSum && oSum.cur === fSum.cur && oSum.v > 0) {
      return Math.max(0, Math.min(99, Math.round(((oSum.v - fSum.v) / oSum.v) * 100)));
    }
    return s.savedPct || 0;
  }

  function currencyOptions() {
    const base = ["TRY", "USD", "EUR", "GBP"];
    const extra = new Set();
    try {
      const cfgCur = cssVar("--sd-try-cur").trim().toUpperCase();
      if (cfgCur && cfgCur.length === 3) extra.add(cfgCur);
    } catch (e) {}
    if (cache.history && Array.isArray(cache.history.rows)) {
      for (const r of cache.history.rows) {
        const c = r.cur === "TL" ? "TRY" : String(r.cur || "").toUpperCase();
        if (c && c.length === 3) extra.add(c);
      }
    }
    const rates = getFxRates();
    const out = base.slice();
    extra.forEach((c) => { if (out.indexOf(c) < 0 && (!rates || rates[c] > 0)) out.push(c); });
    return out;
  }
  function normName(s) {
    return String(s || "").toLowerCase().replace(/[™®©:'"’.,!?–—\-_/\\()[\]]+/g, " ").replace(/\s+/g, " ").trim();
  }
  const yieldFrame = () => new Promise((r) => setTimeout(r, 0));

  const DEF_PREF = { backlog: "auto", hideMoney: false, compare: true, currency: "orig" };
  let pref = Object.assign({}, DEF_PREF);
  try { Object.assign(pref, JSON.parse(localStorage.getItem(PREF_KEY) || "{}") || {}); } catch (e) {}
  function savePref() { try { localStorage.setItem(PREF_KEY, JSON.stringify(pref)); } catch (e) {} }

  let cache = { uid: "", replay: {}, history: null, receipts: {}, cloud: null };
  let cacheLoaded = false;
  async function loadCache() {
    if (cacheLoaded) return cache;
    await CS().ready;
    cacheLoaded = true;
    try {
      const parsed = JSON.parse(CS().getItem(CACHE_KEY) || "null");
      const uid = currentSid();
      if (parsed && typeof parsed === "object" && (!parsed.uid || !uid || parsed.uid === uid)) {
        cache = Object.assign({ uid: uid || parsed.uid || "", replay: {}, history: null, receipts: {}, cloud: null }, parsed);
      } else {
        cache.uid = uid;
      }
    } catch (e) { cache.uid = currentSid(); }
    return cache;
  }
  function saveCache() {
    try {
      cache.uid = currentSid() || cache.uid;
      CS().setItem(CACHE_KEY, JSON.stringify(cache));
    } catch (e) {}
  }

  let reqFn = null, msgWrapper = null;
  function getWrapper() {
    if (msgWrapper) return msgWrapper;
    try {
      const vp = window.sdViteProto;
      if (vp) {
        const w = vp.getWrapper();
        if (w) return (msgWrapper = w);
      }
    } catch (e) {}
    try {
      if (!reqFn) O.webpackChunksteamui.push([[Symbol("sdYrWrap")], {}, (r) => { reqFn = r; }]);
    } catch (e) { return null; }
    if (!reqFn || !reqFn.m) return null;
    const Dummy = class { serializeBinary() { return new Uint8Array(0); } };
    for (const id of Object.keys(reqFn.m)) {
      let s = "";
      try { s = reqFn.m[id].toString(); } catch (e) { continue; }
      if (s.length > 20000 || s.indexOf("static Init(") < 0 || s.indexOf("Body()") < 0 || s.indexOf("GetEResult") < 0) continue;
      let m; try { m = reqFn(id); } catch (e) { continue; }
      for (const k in m) {
        const v = m[k];
        if (!v || typeof v.Init !== "function") continue;
        try { const w = v.Init(Dummy); if (w && typeof w.Body === "function" && w.Body()) { msgWrapper = v; return v; } } catch (e) {}
      }
    }
    return null;
  }
  function getTransport() {
    try { const t = O.g_FriendsUIApp.m_CMInterface.GetServiceTransport(); if (t) return t; } catch (e) {}
    try { const t = O.g_FriendsUIApp.m_CMInterface.m_ServiceTransport; if (t) return t; } catch (e) {}
    try { const t = O.appActivityStore.m_CMInterface.GetServiceTransport(); if (t) return t; } catch (e) {}
    try { return O.App.m_CMInterface.GetServiceTransport(); } catch (e) { return null; }
  }

  function encodeYearReq(sidStr, year) {
    const out = [0x09];
    let x = BigInt(sidStr);
    for (let i = 0; i < 8; i++) { out.push(Number(x & 0xffn)); x >>= 8n; }
    out.push(0x10);
    let y = year >>> 0;
    while (y >= 0x80) { out.push((y & 0x7f) | 0x80); y >>>= 7; }
    out.push(y);
    return new Uint8Array(out);
  }

  function readFields(buf, onField) {
    let i = 0;
    const n = buf.length;
    function varint() {
      let val = 0n, shift = 0n;
      while (i < n) {
        const b = buf[i++];
        val |= BigInt(b & 0x7f) << shift;
        if ((b & 0x80) === 0) break;
        shift += 7n;
      }
      return val <= 9007199254740991n ? Number(val) : val.toString();
    }
    while (i < n) {
      const tag = Number(varint());
      const fn = tag >>> 3, wt = tag & 7;
      if (wt === 0) onField(fn, varint(), 0);
      else if (wt === 1) {
        let v = 0n;
        for (let k = 0; k < 8 && i < n; k++) v |= BigInt(buf[i++]) << BigInt(k * 8);
        onField(fn, v <= 9007199254740991n ? Number(v) : v.toString(), 1);
      } else if (wt === 2) {
        const len = Number(varint());
        const sl = buf.subarray(i, Math.min(n, i + len));
        i += len;
        onField(fn, sl, 2);
      } else if (wt === 5) {
        const dv = new DataView(buf.buffer, buf.byteOffset + i, 4);
        onField(fn, dv.getFloat32(0, true), 5);
        i += 4;
      } else break;
    }
  }

  function parseStatsBlock(buf) {
    const s = { sec: 0, sess: 0, vrSess: 0, deckSess: 0, ctrlSess: 0, linSess: 0, macSess: 0, winSess: 0, pct: 0, vrPct: 0, deckPct: 0, ctrlPct: 0, linPct: 0, macPct: 0, winPct: 0 };
    readFields(buf, (fn, v) => {
      if (fn === 1) s.sec = Number(v) || 0;
      else if (fn === 20) s.sess = Number(v) || 0;
      else if (fn === 21) s.vrSess = Number(v) || 0;
      else if (fn === 22) s.deckSess = Number(v) || 0;
      else if (fn === 23) s.ctrlSess = Number(v) || 0;
      else if (fn === 24) s.linSess = Number(v) || 0;
      else if (fn === 25) s.macSess = Number(v) || 0;
      else if (fn === 26) s.winSess = Number(v) || 0;
      else if (fn === 27) s.pct = (Number(v) || 0) / 100;
      else if (fn === 28) s.vrPct = (Number(v) || 0) / 100;
      else if (fn === 29) s.deckPct = (Number(v) || 0) / 100;
      else if (fn === 30) s.ctrlPct = (Number(v) || 0) / 100;
      else if (fn === 31) s.linPct = (Number(v) || 0) / 100;
      else if (fn === 32) s.macPct = (Number(v) || 0) / 100;
      else if (fn === 33) s.winPct = (Number(v) || 0) / 100;
    });
    return s;
  }

  function parseReplayProto(raw, year) {
    const res = {
      year, at: Date.now(), ok: false,
      total: null, games: [], streak: null, months: [],
      summary: { totalGames: 0, newGames: 0, demos: 0 },
    };
    const mergedGames = new Map();
    readFields(raw, (fn, v, wt) => {
      if (fn !== 1 || wt !== 2) return;
      readFields(v, (sfn, sv, swt) => {
        if (sfn !== 3 || swt !== 2) return;
        readFields(sv, (pfn, pv, pwt) => {
          if (pfn === 1 && pwt === 2) {
            res.total = parseStatsBlock(pv);
            res.ok = res.total.sec > 0 || res.total.sess > 0;
          } else if (pfn === 2 && pwt === 2) {
            const g = { id: 0, sec: 0, sess: 0, pct: 0, ctrlPct: 0, firstTs: 0, streak: 0 };
            readFields(pv, (gfn, gv, gwt) => {
              if (gfn === 1) g.id = Number(gv) || 0;
              else if (gfn === 2 && gwt === 2) {
                const st = parseStatsBlock(gv);
                g.sec = st.sec; g.sess = st.sess; g.pct = st.pct; g.ctrlPct = st.ctrlPct;
              } else if (gfn === 3 && gwt === 2) {
                readFields(gv, (kfn, kv) => { if (kfn === 1) g.streak = Number(kv) || 0; });
              } else if (gfn === 5) g.firstTs = Number(gv) || 0;
            });
            if (g.id) mergedGames.set(g.id, g);
          } else if (pfn === 3 && pwt === 2) {
            const st = { days: 0, startTs: 0, apps: [] };
            readFields(pv, (kfn, kv, kwt) => {
              if (kfn === 1) st.days = Number(kv) || 0;
              else if (kfn === 2) st.startTs = Number(kv) || 0;
              else if (kfn === 3 && kwt === 2) {
                readFields(kv, (afn, av) => { if (afn === 1) st.apps.push(Number(av) || 0); });
              }
            });
            res.streak = st;
          } else if (pfn === 5 && pwt === 2) {
            const mo = { ts: 0, mo: -1, sec: 0, sess: 0, games: [] };
            readFields(pv, (mfn, mv, mwt) => {
              if (mfn === 1) {
                mo.ts = Number(mv) || 0;
                if (mo.ts > 0) mo.mo = new Date(mo.ts * 1000).getUTCMonth();
              } else if (mfn === 2 && mwt === 2) {
                const st = parseStatsBlock(mv);
                mo.sec = st.sec; mo.sess = st.sess;
              } else if (mfn === 4 && mwt === 2) {
                const mg = { id: 0, sec: 0, sess: 0, firstTs: 0 };
                readFields(mv, (gfn, gv, gwt) => {
                  if (gfn === 1) mg.id = Number(gv) || 0;
                  else if (gfn === 2 && gwt === 2) {
                    const st = parseStatsBlock(gv);
                    mg.sec = st.sec; mg.sess = st.sess;
                  } else if (gfn === 5) mg.firstTs = Number(gv) || 0;
                });
                if (mg.id && mg.sec > 0) {
                  mo.games.push({ id: mg.id, sec: mg.sec, sess: mg.sess });
                  const prev = mergedGames.get(mg.id);
                  if (!prev) {
                    mergedGames.set(mg.id, { id: mg.id, sec: mg.sec, sess: mg.sess, pct: 0, ctrlPct: 0, firstTs: mg.firstTs, streak: 0, _fromMo: true });
                  } else if (prev._fromMo) {
                    prev.sec += mg.sec;
                    prev.sess += mg.sess;
                  }
                }
              }
            });
            if (mo.mo >= 0 && mo.mo < 12) {
              mo.games.sort((a, b) => b.sec - a.sec);
              mo.games = mo.games.slice(0, 8);
              res.months.push(mo);
            }
          } else if (pfn === 13 && pwt === 2) {
            readFields(pv, (xfn, xv) => {
              if (xfn === 1) res.summary.totalGames = Number(xv) || 0;
              else if (xfn === 2) res.summary.newGames = Number(xv) || 0;
              else if (xfn === 3) res.summary.demos = Number(xv) || 0;
            });
          }
        });
      });
    });
    const totSec = (res.total && res.total.sec) || 1;
    res.games = [...mergedGames.values()].map((g) => {
      delete g._fromMo;
      if (!g.pct && g.sec > 0) g.pct = Math.round((g.sec / totSec) * 1000) / 10;
      return g;
    });
    res.games.sort((a, b) => b.sec - a.sec);
    res.months.sort((a, b) => a.mo - b.mo);
    return res;
  }

  async function fetchReplayYear(year, force) {
    if (year < 2022) return { ok: false, at: Date.now() };
    await loadCache();
    const curYr = new Date().getFullYear();
    const existing = cache.replay && cache.replay[year];
    if (!force && existing && existing.ok) {
      if (year < curYr || (Date.now() - (existing.at || 0) < TTL_CUR)) return existing;
    }
    const sid = currentSid();
    const tr = getTransport();
    const Wrapper = getWrapper();
    if (!sid || !tr || !Wrapper) return existing || null;
    const reqBytes = encodeYearReq(sid, year);
    const ReqCls = class {
      serializeBinary() { return reqBytes; }
      getClassName() { return "CSaleFeature_GetUserYearInReview_Request"; }
    };
    class RespCls {
      constructor(b) { this._raw = b || new Uint8Array(0); }
      static deserializeBinary(b) { return new RespCls(new Uint8Array(b)); }
      static deserializeBinaryFromReader(msg, reader) {
        const dec = (reader && (reader.decoder_ || (reader.getDecoder && reader.getDecoder()))) || null;
        if (dec && dec.bytes_) {
          msg._raw = new Uint8Array(dec.bytes_.subarray(dec.cursor_ || 0, dec.end_ || dec.bytes_.length));
        }
        return msg;
      }
    }
    try {
      const q = Wrapper.Init(ReqCls);
      const r = await Promise.race([
        tr.SendMsg("SaleFeature.GetUserYearInReview#1", q, RespCls),
        new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 10000)),
      ]);
      const er = r && typeof r.GetEResult === "function" ? r.GetEResult() : 0;
      if (er !== 1) return existing || null;
      const raw = r.Body && r.Body()._raw;
      if (!raw || !raw.length) return existing || null;
      const parsed = parseReplayProto(raw, year);
      if (parsed.ok) {
        cache.replay[year] = parsed;
        saveCache();
        return parsed;
      }
      return existing || null;
    } catch (e) {
      return existing || null;
    }
  }

  function readAchDb() {
    return new Promise((res) => {
      let rq;
      try { rq = indexedDB.open("sd-achpage", 1); } catch (e) { res({}); return; }
      rq.onupgradeneeded = () => { try { rq.transaction.abort(); } catch (e) {} res({}); };
      rq.onerror = rq.onblocked = () => res({});
      rq.onsuccess = () => {
        const d = rq.result;
        if (!d.objectStoreNames.contains("games")) { try { d.close(); } catch (e) {} res({}); return; }
        const out = {};
        try {
          const cur = d.transaction("games", "readonly").objectStore("games").openCursor();
          cur.onsuccess = () => {
            const c = cur.result;
            if (c) { out[c.key] = c.value; c.continue(); }
            else { try { d.close(); } catch (e) {} res(out); }
          };
          cur.onerror = () => { try { d.close(); } catch (e) {} res(out); };
        } catch (e) { try { d.close(); } catch (x) {} res(out); }
      };
    });
  }

  function readJsonCache(key) {
    try {
      const v = JSON.parse(CS().getItem(key) || "null");
      return v && typeof v === "object" ? v : null;
    } catch (e) { return null; }
  }

  function overview(id) { try { return O.appStore && O.appStore.GetAppOverviewByAppID(Number(id)); } catch (e) { return null; } }
  function gameName(id) {
    const ov = overview(id);
    return clean((ov && ov.display_name) || ("App " + id));
  }
  /* The address of a new game's picture is only in the details Steam loads when asked. */
  async function heroArt(id) {
    const ov = overview(id), D = O.appDetailsStore;
    const url = () => { try { return D.GetAppDetails(Number(id)).libraryAssets.strHeroURL || ""; } catch (e) { return ""; } };
    try {
      const cu = ov && O.appStore && O.appStore.GetCustomHeroImageURLs && O.appStore.GetCustomHeroImageURLs(ov);
      if (cu && cu[0]) return /^\//.test(cu[0]) ? "https://steamloopback.host" + cu[0] : cu[0];
    } catch (e) {}
    if (!url()) try { await Promise.race([D.RequestAppDetails(Number(id)), new Promise((ok) => setTimeout(ok, 3000))]); } catch (e) {}
    return url().replace(/^\//, "https://steamloopback.host/") || CDN + id + "/library_hero.jpg";
  }
  function headerArt(id) {
    const ov = overview(id);
    if (ov && ov.header_filename) return CDN + id + "/" + ov.header_filename;
    return CDN + id + "/header.jpg";
  }
  function openGame(id) {
    try {
      close();
      O.SteamClient["URL"].ExecuteSteamURL("steam://nav/games/details/" + Number(id));
    } catch (e) {}
  }

  function getProgressMap() {
    const m = new Map();
    try {
      const mc = O.appAchievementProgressCache && O.appAchievementProgressCache.m_achievementProgress && O.appAchievementProgressCache.m_achievementProgress.mapCache;
      if (mc) mc.forEach((v, k) => m.set(Number(k), { u: Number(v.unlocked) || 0, n: Number(v.total) || 0 }));
    } catch (e) {}
    return m;
  }

  function getOwnedGames() {
    const list = [];
    try {
      const cs = O.collectionStore;
      const c = cs && (cs.allGamesCollection || cs.GetCollection("type-games"));
      const all = (c && Array.isArray(c.allApps)) ? c.allApps : [];
      for (const a of all) {
        if (!a || !a.appid || a.appid >= 0x80000000 || a.app_type !== 1) continue;
        list.push(a);
      }
    } catch (e) {}
    return list;
  }

  function getVisibleOwnedGames() {
    const list = [];
    try {
      const cs = O.collectionStore;
      const c = cs && (cs.allGamesCollection || cs.GetCollection("type-games"));
      const vis = (c && Array.isArray(c.visibleApps)) ? c.visibleApps : [];
      for (const a of vis) {
        if (!a || !a.appid || a.appid >= 0x80000000 || a.app_type !== 1) continue;
        list.push(a);
      }
    } catch (e) {}
    return list.length ? list : getOwnedGames();
  }

  function getUserCollections() {
    const out = [];
    try {
      const ucs = (O.collectionStore && O.collectionStore.userCollections) || [];
      for (const c of ucs) {
        if (!c || !c.id || !c.displayName) continue;
        const src = Array.isArray(c.visibleApps) ? c.visibleApps : (Array.isArray(c.allApps) ? c.allApps : []);
        const apps = src.filter((a) => a && a.appid && (a.app_type === 1 || a.app_type === 1073741824));
        if (apps.length) out.push({ id: String(c.id), name: String(c.displayName), apps });
      }
    } catch (e) {}
    out.sort((a, b) => a.name.localeCompare(b.name));
    return out;
  }

  const CLOUD_VER = 1;
  const CLOUD_CAP = 5000;
  const TTL_CLOUD = 6 * 3600 * 1000;
  let cloudShotsAll = [];
  let cloudHydrated = false, cloudDone = false, cloudHeadChecked = false;

  function thumbFromFull(full) {
    return full && full.indexOf("steamusercontent.com") >= 0 && full.indexOf("?") < 0
      ? full + "?imw=640&imh=360&ima=fit&impolicy=Letterbox" : full;
  }
  function packShot(s) {
    const o = { id: s.pfid, a: s.appid || 0, t: s.ts, u: s.full, v: s.vis || 0 };
    if (s.shortcutname) o.s = s.shortcutname;
    if (s.appName) o.n = s.appName;
    if (s.views) o.w = s.views;
    if (s.cap) o.c = s.cap;
    return o;
  }
  function unpackShot(o) {
    if (!o || !o.t || !o.u) return null;
    return {
      pfid: String(o.id || ""),
      appid: Number(o.a) || 0,
      shortcutname: String(o.s || ""),
      appName: String(o.n || ""),
      ts: Number(o.t) || 0,
      thumb: thumbFromFull(o.u),
      full: o.u,
      vis: o.v != null ? Number(o.v) : 0,
      views: Number(o.w) || 0,
      cap: String(o.c || ""),
    };
  }
  function hydrateCloudCache() {
    if (cloudHydrated) return;
    cloudHydrated = true;
    const c = cache.cloud;
    if (c && c.v === CLOUD_VER && Array.isArray(c.items)) {
      cloudShotsAll = c.items.map(unpackShot).filter(Boolean).slice(0, CLOUD_CAP);
      cloudDone = !!c.complete || cloudShotsAll.length >= CLOUD_CAP;
      cloudHeadChecked = !!(c.at && Date.now() - c.at < TTL_CLOUD);
    }
  }
  function persistCloudCache(checkedHead) {
    const seen = new Set();
    const cleanList = [];
    cloudShotsAll.sort((a, b) => b.ts - a.ts);
    for (const s of cloudShotsAll) {
      const k = s.pfid || (s.appid + ":" + s.ts);
      if (seen.has(k)) continue;
      seen.add(k);
      cleanList.push(s);
      if (cleanList.length >= CLOUD_CAP) break;
    }
    cloudShotsAll = cleanList;
    if (cloudShotsAll.length >= CLOUD_CAP) cloudDone = true;
    cache.cloud = {
      v: CLOUD_VER,
      at: checkedHead ? Date.now() : ((cache.cloud && cache.cloud.at) || Date.now()),
      complete: cloudDone,
      oldestTs: cloudShotsAll.length ? cloudShotsAll[cloudShotsAll.length - 1].ts : 0,
      items: cloudShotsAll.map(packShot),
    };
    saveCache();
  }

  let pfModCache = null;
  function getPfSvc() {
    if (pfModCache !== null) return pfModCache;
    try {
      if (!reqFn) O.webpackChunksteamui.push([[Symbol("sdYrPf")], {}, (r) => { reqFn = r; }]);
    } catch (e) { reqFn = null; }
    if (reqFn && reqFn.m) {
      for (const id of Object.keys(reqFn.m)) {
        let s = "";
        try { s = reqFn.m[id].toString(); } catch (e) { continue; }
        if (s.indexOf('"PublishedFile.GetUserFiles#1"') < 0) continue;
        let m; try { m = reqFn(id); } catch (e) { continue; }
        let svc = null, ReqCls = null;
        for (const k in m) {
          const v = m[k];
          if (v && typeof v === "object" && typeof v.GetUserFiles === "function") svc = v;
          if (typeof v === "function" && v.prototype && typeof v.prototype.getClassName === "function") {
            try { if (new v().getClassName() === "CPublishedFile_GetUserFiles_Request") ReqCls = v; } catch (e) {}
          }
        }
        if (svc && ReqCls) return (pfModCache = { svc, ReqCls });
      }
    }
    const vp = window.sdViteProto;
    if (vp && vp.getWrapper()) {
      return (pfModCache = { rawVite: true });
    }
    return (pfModCache = false);
  }

  function mapCloudDetail(d) {
    const ts = Number(d.time_created) || 0;
    const full = d.file_url || d.image_url || d.preview_url || "";
    if (!ts || !full) return null;
    return {
      pfid: String(d.publishedfileid || ""),
      appid: Number(d.consumer_appid) || 0,
      shortcutname: String(d.shortcutname || "").trim(),
      appName: String(d.app_name || "").trim(),
      ts,
      thumb: thumbFromFull(full) || d.preview_url || full,
      full,
      vis: d.visibility != null ? Number(d.visibility) : 0,
      views: Number(d.views) || 0,
      cap: String(d.short_description || d.title || d.file_description || "").trim(),
    };
  }

  async function fetchCloudPage(pf, Wrapper, tr, sid, pageNum) {
    if (pf && pf.rawVite) {
      const vp = window.sdViteProto;
      if (!vp) return null;
      const bytes = []
        .concat(vp.encFixed64(1, sid))
        .concat(vp.encUInt(4, pageNum))
        .concat(vp.encUInt(5, 50))
        .concat(vp.encStr(6, "myfiles"))
        .concat(vp.encUInt(9, 30))
        .concat(vp.encUInt(14, 4))
        .concat(vp.encBool(24, true))
        .concat(vp.encBool(28, true));
      const res = await vp.sendRaw("PublishedFile.GetUserFiles#1", bytes, "CPublishedFile_GetUserFiles_Request", { timeout: 6000 });
      if (!res || res.er !== 1) return null;
      const list = [];
      vp.readFields(res.raw, (fn, v, wt) => {
        if (fn === 3 && wt === 2) list.push(vp.parsePublishedFile(v));
      });
      return list;
    }
    const withT = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(null), ms))]);
    const q = Wrapper.Init(pf.ReqCls);
    q.Body().set_steamid(sid);
    q.Body().set_filetype(4);
    if (typeof q.Body().set_privacy === "function") q.Body().set_privacy(30);
    if (typeof q.Body().set_return_metadata === "function") q.Body().set_return_metadata(true);
    if (typeof q.Body().set_return_short_description === "function") q.Body().set_return_short_description(true);
    q.Body().set_numperpage(50);
    q.Body().set_page(pageNum);
    const r = await withT(pf.svc.GetUserFiles(tr, q), 6000);
    if (!r || (r.GetEResult && r.GetEResult() !== 1)) return null;
    const obj = r.Body().toObject() || {};
    return obj.publishedfiledetails || [];
  }

  async function ensureCloudShotsUntil(year, force) {
    await loadCache();
    if (force) {
      cloudShotsAll = [];
      cloudDone = false;
      cloudHeadChecked = false;
      cloudHydrated = true;
      cache.cloud = null;
    } else {
      hydrateCloudCache();
    }

    const pf = getPfSvc();
    const Wrapper = getWrapper();
    const tr = getTransport();
    const sid = currentSid();
    if (!pf || !Wrapper || !tr || !sid) return cloudShotsAll;

    let changed = false;
    let didHead = false;

    if (!cloudHeadChecked && cloudShotsAll.length > 0) {
      cloudHeadChecked = true;
      didHead = true;
      const knownIds = new Set(cloudShotsAll.map((s) => s.pfid).filter(Boolean));
      const newestTs = cloudShotsAll[0].ts;
      for (let p = 1; p <= 10; p++) {
        try {
          const dets = await fetchCloudPage(pf, Wrapper, tr, sid, p);
          if (!dets || !dets.length) break;
          let hitKnown = false;
          for (const d of dets) {
            const mapped = mapCloudDetail(d);
            if (!mapped) continue;
            if ((mapped.pfid && knownIds.has(mapped.pfid)) || mapped.ts <= newestTs) {
              hitKnown = true;
              continue;
            }
            cloudShotsAll.push(mapped);
            changed = true;
          }
          if (hitKnown || dets.length < 50) break;
        } catch (e) { break; }
      }
      if (changed) persistCloudCache(true);
      else if (cache.cloud) { cache.cloud.at = Date.now(); saveCache(); }
    }

    const minTs = Math.floor(Date.UTC(year, 0, 1) / 1000);
    let oldest = cloudShotsAll.length ? cloudShotsAll[cloudShotsAll.length - 1].ts : Infinity;
    if (!cloudDone && cloudShotsAll.length < CLOUD_CAP && oldest >= minTs) {
      let pageNum = Math.floor(cloudShotsAll.length / 50);
      const maxPages = Math.ceil(CLOUD_CAP / 50);
      if (pageNum === 0) { cloudHeadChecked = true; didHead = true; }
      while (!cloudDone && pageNum < maxPages && cloudShotsAll.length < CLOUD_CAP) {
        oldest = cloudShotsAll.length ? cloudShotsAll[cloudShotsAll.length - 1].ts : Infinity;
        if (oldest < minTs) break;
        pageNum++;
        try {
          const dets = await fetchCloudPage(pf, Wrapper, tr, sid, pageNum);
          if (dets === null) break;
          if (!dets.length) { cloudDone = true; break; }
          for (const d of dets) {
            const mapped = mapCloudDetail(d);
            if (mapped) { cloudShotsAll.push(mapped); changed = true; }
          }
          if (dets.length < 50 || cloudShotsAll.length >= CLOUD_CAP) { cloudDone = true; break; }
        } catch (e) { break; }
      }
      if (changed || cloudDone) persistCloudCache(didHead);
    }

    return cloudShotsAll;
  }

  function filterCloudForYear(list, year) {
    const out = [];
    const seen = new Set();
    for (const s of list) {
      if (new Date(s.ts * 1000).getFullYear() !== year) continue;
      const k = s.pfid || (s.appid + ":" + s.ts);
      if (seen.has(k)) continue;
      seen.add(k);
      let nm = "";
      if (s.appid > 0) nm = overview(s.appid) ? gameName(s.appid) : (clean(s.appName) || gameName(s.appid));
      else nm = clean(s.shortcutname || s.appName || "");
      out.push(Object.assign({}, s, { name: nm }));
    }
    out.sort((a, b) => a.ts - b.ts);
    return out;
  }

  async function readScreenshotsForYear(year, force) {
    const cld = await ensureCloudShotsUntil(year, force);
    return filterCloudForYear(cld, year);
  }

  let histBusy = false, histErr = false, histStatus = "";
  let achBusy = false, achStatus = "";
  function updateRefBtn() {
    if (!page) return;
    const b = page.querySelector("#sd-yr-ref-btn");
    const busy = loadingReplay || histBusy || achBusy;
    const label = achStatus || histStatus || T.refreshing;
    if (b) {
      if (busy) {
        b.textContent = label;
        b.disabled = true;
        b.classList.remove("is-err");
        b.title = "";
      } else if (histErr) {
        b.textContent = T.readErrBtn;
        b.disabled = false;
        b.classList.add("is-err");
        b.title = T.sErr;
      } else {
        b.textContent = "↻ " + T.refresh;
        b.disabled = false;
        b.classList.remove("is-err");
        b.title = "";
      }
    }
    if (achBusy && (!model || !model.achCount)) {
      page.querySelectorAll("#sd-yr-cal-sub, #sd-yr-ach-sub").forEach((n) => { n.textContent = achStatus || T.achScanning; });
    }
  }
  function hasStartedAchGames() {
    let found = false;
    getProgressMap().forEach((v) => { if (v && v.u > 0) found = true; });
    return found;
  }
  async function reloadAchAndRender() {
    achDbCache = null;
    yearsDetected = false;
    yearModels = {};
    careerBriefs = null;
    if (page) {
      await recomputeAndRender(false);
      loadAllYearsBg();
    }
  }
  async function ensureAchScanned(force) {
    const ap = window.__sdAchPage;
    if (!ap || typeof ap.scan !== "function" || achBusy) return;
    const dbEmpty = !achDbCache || !Object.keys(achDbCache).length;
    const alreadyRunning = typeof ap.isScanning === "function" && ap.isScanning();
    if (!alreadyRunning && !force && !(dbEmpty && hasStartedAchGames())) return;
    achBusy = true;
    const curProg = typeof ap.progress === "function" ? ap.progress() : [0, 0];
    achStatus = curProg[1] > 0 ? T.readAch(curProg[0], curProg[1], Math.round((curProg[0] / curProg[1]) * 100)) : T.refreshing;
    updateRefBtn();
    try {
      await ap.scan(dbEmpty);
    } catch (e) {}
    finally {
      achBusy = false;
      achStatus = "";
      await reloadAchAndRender();
      updateRefBtn();
    }
  }
  document.addEventListener("sd-achpage-step", (e) => {
    const d = e && e.detail;
    if (!d || !d.total) return;
    achStatus = T.readAch(d.done || 0, d.total, Math.min(100, Math.round(((d.done || 0) / d.total) * 100)));
    if (page) updateRefBtn();
  });
  document.addEventListener("sd-achpage-done", () => {
    if (achBusy) return;
    achDbCache = null;
    yearsDetected = false;
    yearModels = {};
    careerBriefs = null;
    if (page) {
      recomputeAndRender(false).then(() => loadAllYearsBg());
    }
  });
  function runOffscreenBv(url, rid, expectOp, timeoutMs, onProgress) {
    return new Promise((resolve) => {
      const SC = O.SteamClient;
      let bid = 0;
      try { bid = window.SteamClient.Browser.GetBrowserID(); } catch (e) { bid = 0; }
      if (!SC || !SC.BrowserView || typeof SC.BrowserView.Create !== "function" || !bid) {
        resolve(null);
        return;
      }
      let bv = null, done = false;
      const finish = (val) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        if (bv) { try { SC.BrowserView.Destroy(bv); } catch (e) {} bv = null; }
        resolve(val);
      };
      const timer = setTimeout(() => finish(null), timeoutMs || 22000);
      try {
        bv = SC.BrowserView.Create({
          parentPopupBrowserID: bid,
          strUserAgentIdentifier: "Valve Steam Client",
          strInitialURL: url,
        });
        bv.SetVisible(false);
        bv.SetBounds(0, 0, 1, 1);
        bv.on("message", (msg, raw) => {
          if (msg !== "sd-yr-hist") return;
          let p = null;
          try { p = JSON.parse(raw); } catch (e) { return; }
          if (!p || p.rid !== rid) return;
          if ((p.op === "progress" || p.op === "rprog") && typeof onProgress === "function") {
            try { onProgress(p); } catch (e) {}
            return;
          }
          if (p.op !== expectOp) return;
          finish(p);
        });
      } catch (e) { finish(null); }
    });
  }

  const HIST_VER = 2;
  async function fetchPurchaseHistory(minYear, force) {
    if (!histEnabled() || histBusy) return;
    await loadCache();
    if (!force && cache.history && cache.history.v === HIST_VER && cache.history.at && Date.now() - cache.history.at < TTL_CUR && cache.history.minYear <= minYear) {
      return;
    }
    histBusy = true;
    histErr = false;
    histStatus = T.readYr(CUR_YEAR, 5);
    updateRefBtn();
    try {
      const rid1 = "h" + Date.now();
      const url1 = "https://store.steampowered.com/account/history/?l=english&sd_yr=1&minYear=" + minYear + "&rid=" + rid1;
      const spanY = Math.max(1, CUR_YEAR - minYear + 1);
      const res1 = await runOffscreenBv(url1, rid1, "history", minYear < 2022 ? 90000 : 45000, (p) => {
        if (p.op === "progress" && p.year) {
          const pct = Math.min(95, Math.max(5, Math.round(((CUR_YEAR - p.year + 0.5) / spanY) * 100)));
          histStatus = T.readYr(p.year, pct);
          updateRefBtn();
        }
      });
      if (!res1 || !res1.ok || !Array.isArray(res1.rows)) {
        histErr = true;
        return;
      }
      cache.history = { v: HIST_VER, at: Date.now(), minYear, rows: res1.rows };
      saveCache();

      const needTids = [];
      for (const r of res1.rows) {
        if ((r.kind === "purchase" || r.kind === "gift") && r.items && r.items.length > 1 && r.tid && !cache.receipts[r.tid]) {
          if (needTids.indexOf(r.tid) < 0) needTids.push(r.tid);
        }
      }
      let doneRecs = 0;
      for (let i = 0; i < needTids.length; i += 15) {
        const batch = needTids.slice(i, i + 15);
        const rid2 = "r" + Date.now() + "_" + i;
        const first = batch[0];
        const more = batch.slice(1).join(",");
        const url2 = "https://help.steampowered.com/en/wizard/HelpWithTransaction?transid=" + first + "&sd_yr=1&rid=" + rid2 + (more ? "&more=" + more : "");
        const baseDone = doneRecs;
        histStatus = T.readRec(baseDone, needTids.length, Math.round((baseDone / Math.max(1, needTids.length)) * 100));
        updateRefBtn();
        const res2 = await runOffscreenBv(url2, rid2, "receipts", 35000, (p) => {
          if (p.op === "rprog") {
            const curD = Math.min(needTids.length, baseDone + (p.done || 0));
            histStatus = T.readRec(curD, needTids.length, Math.round((curD / Math.max(1, needTids.length)) * 100));
            updateRefBtn();
          }
        });
        if (res2 && res2.ok && res2.map) {
          Object.assign(cache.receipts, res2.map);
          saveCache();
          doneRecs += batch.length;
          if (res2.stopped429) { histErr = true; break; }
        } else {
          histErr = true;
          break;
        }
      }
    } finally {
      histBusy = false;
      histStatus = "";
      yearModels = {};
      careerBriefs = null;
      if (page) {
        await recomputeAndRender(false);
        loadAllYearsBg();
      }
    }
  }

  const CUR_YEAR = new Date().getFullYear();
  let MIN_YEAR = 2022;
  let YEARS = [];
  for (let y = CUR_YEAR; y >= 2022; y--) YEARS.push(y);
  let yearsDetected = false;

  let state = {
    year: CUR_YEAR,
    metric: "hours",
    ovMetric: "hours",
    ovRange: "5y",
    selMonth: null,
    gameTab: "top",
    gSortKey: "time",
    gSortDir: -1,
    gBoughtMonth: -1,
    gLimit: 40,
    pickOff: 0,
    memFilter: "all",
    posterAspect: "wide",
    posterHideMoney: true,
  };

  let achDbCache = null;
  let model = null;
  let prevModel = null;
  let nextModel = null;
  let yearModels = {};
  let careerBriefs = null;
  let multiYearLoading = false;
  let loadingReplay = false;
  let memShots = [];

  async function ensureYearsDetected() {
    if (yearsDetected) return;
    if (!achDbCache) achDbCache = await readAchDb();
    let earliest = 2022;
    const owned = getOwnedGames();
    for (const a of owned) {
      const pt = Number(a.rt_purchased_time) || 0;
      if (pt >= 1041379200) {
        const y = new Date(pt * 1000).getFullYear();
        if (y >= 2003 && y < earliest) earliest = y;
      }
      const lp = Number(a.rt_last_time_played) || 0;
      if (lp >= 1041379200) {
        const y = new Date(lp * 1000).getFullYear();
        if (y >= 2003 && y < earliest) earliest = y;
      }
    }
    for (const appKey of Object.keys(achDbCache)) {
      const entry = achDbCache[appKey];
      const list = entry && Array.isArray(entry.a) ? entry.a : [];
      for (const a of list) {
        const ts = Number(a[4]) || 0;
        if (ts > NO_TIME) {
          const y = new Date(ts * 1000).getFullYear();
          if (y >= 2003 && y < earliest) earliest = y;
        }
      }
    }
    MIN_YEAR = Math.max(2003, Math.min(CUR_YEAR, earliest));
    YEARS = [];
    for (let y = CUR_YEAR; y >= MIN_YEAR; y--) YEARS.push(y);
    yearsDetected = true;
  }

  function computeCareerBriefs() {
    const owned = getOwnedGames();
    const ownedById = new Map();
    for (const a of owned) ownedById.set(a.appid, a);
    const progMap = getProgressMap();

    const map = {};
    for (const y of YEARS) {
      const rep = (cache.replay && cache.replay[y]) || null;
      const hasReplay = !!(rep && rep.ok);
      const playedIds = new Set();
      if (hasReplay) rep.games.forEach((g) => playedIds.add(g.id));
      map[y] = {
        year: y, hasReplay,
        totalSec: hasReplay ? rep.total.sec : null,
        replayPlayed: hasReplay ? Math.max((rep.summary && rep.summary.totalGames) || 0, rep.games.length) : 0,
        boughtCount: 0, achCount: 0, perfCount: 0,
        playedIds,
        achByGame: new Map(),
        top1Id: hasReplay && rep.games[0] ? rep.games[0].id : 0,
        top1Sub: hasReplay && rep.games[0] ? (fmtHours(rep.games[0].sec) + " " + T.hr) : "",
        top1IsReplay: !!(hasReplay && rep.games[0]),
        spendNetByCur: {}, spendSavedByCur: {}, hasSpend: false,
      };
    }

    if (achDbCache) {
      for (const appKey of Object.keys(achDbCache)) {
        const entry = achDbCache[appKey];
        const list = entry && Array.isArray(entry.a) ? entry.a : [];
        if (!list.length) continue;
        const appid = Number(appKey);
        let maxTs = 0;
        for (const a of list) {
          const ts = Number(a[4]) || 0;
          if (ts > maxTs) maxTs = ts;
          if (ts <= NO_TIME) continue;
          const y = new Date(ts * 1000).getFullYear();
          const b = map[y];
          if (b) {
            b.achCount++;
            b.playedIds.add(appid);
            b.achByGame.set(appid, (b.achByGame.get(appid) || 0) + 1);
          }
        }
        const p = progMap.get(appid);
        if (p && p.n > 0 && p.u >= p.n && maxTs > NO_TIME) {
          const py = new Date(maxTs * 1000).getFullYear();
          if (map[py]) map[py].perfCount++;
        }
      }
    }

    for (const a of owned) {
      const pt = Number(a.rt_purchased_time) || 0;
      if (pt >= 1041379200) {
        const y = new Date(pt * 1000).getFullYear();
        if (map[y]) map[y].boughtCount++;
      }
      const lp = Number(a.rt_last_time_played) || 0;
      if (lp >= 1041379200) {
        const y = new Date(lp * 1000).getFullYear();
        if (map[y]) map[y].playedIds.add(a.appid);
      }
    }

    for (const y of YEARS) {
      const b = map[y];
      b.playedCount = b.hasReplay ? b.replayPlayed : b.playedIds.size;
      if (!b.top1Id && b.achByGame.size) {
        let bestId = 0, bestA = -1, bestM = -1;
        b.achByGame.forEach((cnt, id) => {
          const ov = ownedById.get(id);
          const mins = (ov && Number(ov.minutes_playtime_forever)) || 0;
          if (cnt > bestA || (cnt === bestA && mins > bestM)) { bestA = cnt; bestM = mins; bestId = id; }
        });
        b.top1Id = bestId;
        if (bestA > 0) b.top1Sub = bestA + " " + T.achShort;
      } else if (!b.top1Id && b.playedIds.size) {
        let bestId = 0, bestM = -1;
        b.playedIds.forEach((id) => {
          const ov = ownedById.get(id);
          const mins = (ov && Number(ov.minutes_playtime_forever)) || 0;
          if (mins > bestM) { bestM = mins; bestId = id; }
        });
        b.top1Id = bestId;
        if (bestM > 0) b.top1Sub = fmtHours(bestM * 60) + " " + T.hr;
      }
      b.top1Name = b.top1Id ? gameName(b.top1Id) : "";
    }

    if (histEnabled() && cache.history && Array.isArray(cache.history.rows)) {
      const isTrCountry = (() => {
        try { return (new URLSearchParams(O.location.search).get("COUNTRY") || "").toUpperCase() === "TR"; } catch (e) { return false; }
      })();
      const TR_TRY_START = 1413849600, TR_USD_SWITCH = 1700438400;
      const curOf = (c, ts) => (c === "TL" ? "TRY" : (c || (isTrCountry && ts >= TR_TRY_START && ts < TR_USD_SWITCH ? "TRY" : "")));
      const gross = {}, ref = {}, orig = {}, fin = {};
      for (const r of cache.history.rows) {
        const b = map[r.y];
        if (!b) continue;
        const c = curOf(r.cur, r.ts);
        if (!c) continue;
        if (r.kind === "refund") {
          ref[r.y] = ref[r.y] || {}; ref[r.y][c] = (ref[r.y][c] || 0) + Math.abs(r.tot || 0);
        } else if (r.kind === "purchase" || r.kind === "gift") {
          gross[r.y] = gross[r.y] || {}; gross[r.y][c] = (gross[r.y][c] || 0) + Math.abs(r.tot || 0);
          if (r.orig != null && r.fin != null && r.orig >= r.fin) {
            orig[r.y] = orig[r.y] || {}; orig[r.y][c] = (orig[r.y][c] || 0) + r.orig;
            fin[r.y] = fin[r.y] || {}; fin[r.y][c] = (fin[r.y][c] || 0) + r.fin;
          }
        }
      }
      for (const y of YEARS) {
        const g = gross[y] || {}, rf = ref[y] || {}, og = orig[y] || {}, fn = fin[y] || {};
        const curs = [...new Set([...Object.keys(g), ...Object.keys(og)])];
        for (const c of curs) {
          const nv = Math.max(0, (g[c] || 0) - (rf[c] || 0));
          const sv = Math.max(0, (og[c] || 0) - (fn[c] || 0));
          if (nv > 0) map[y].spendNetByCur[c] = nv;
          if (sv > 0) map[y].spendSavedByCur[c] = sv;
        }
        map[y].hasSpend = curs.length > 0;
      }
    }

    careerBriefs = map;
    return map;
  }

  async function getYearModel(yr, force) {
    if (!force && yearModels[yr]) return yearModels[yr];
    const m = await computeYear(yr);
    yearModels[yr] = m;
    return m;
  }

  async function computeYear(year) {
    await loadCache();
    if (!achDbCache) achDbCache = await readAchDb();
    await yieldFrame();

    const owned = getOwnedGames();
    const ownedById = new Map();
    const ownedByNorm = new Map();
    for (const a of owned) {
      ownedById.set(a.appid, a);
      const nn = normName(a.display_name);
      if (nn && !ownedByNorm.has(nn)) ownedByNorm.set(nn, a);
    }

    const progMap = getProgressMap();
    const relDb = (readJsonCache("sd-reldates-v1") || {}).d || {};
    const hltbDb = readJsonCache("sd-hltb-v1") || {};

    const rep = (cache.replay && cache.replay[year]) || null;
    const hasReplay = !!(rep && rep.ok);

    const achByMonth = new Array(12).fill(0);
    const achByDay = new Map();
    const unlocks = [];
    const perfectThisYear = [];
    let rareCount = 0;

    let step = 0;
    for (const appKey of Object.keys(achDbCache)) {
      if (++step % 250 === 0) await yieldFrame();
      const entry = achDbCache[appKey];
      const list = entry && Array.isArray(entry.a) ? entry.a : [];
      if (!list.length) continue;
      const appid = Number(appKey);
      let maxTs = 0;
      for (const a of list) {
        const ts = Number(a[4]) || 0;
        if (ts > maxTs) maxTs = ts;
        if (ts <= NO_TIME) continue;
        const dt = new Date(ts * 1000);
        if (dt.getFullYear() !== year) continue;
        const mo = dt.getMonth();
        achByMonth[mo]++;
        const rate = Number(a[3]) || 0;
        const isRare = rate > 0 && rate < 10;
        if (isRare) rareCount++;
        const dk = year + "-" + String(mo + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
        let cell = achByDay.get(dk);
        if (!cell) { cell = { n: 0, rare: 0, games: new Set() }; achByDay.set(dk, cell); }
        cell.n++;
        if (isRare) cell.rare++;
        cell.games.add(appid);
        unlocks.push({ appid, name: a[0] || "", desc: a[1] || "", icon: a[2] || "", rate, ts });
      }
      const p = progMap.get(appid);
      if (p && p.n > 0 && p.u >= p.n && maxTs > NO_TIME && new Date(maxTs * 1000).getFullYear() === year) {
        perfectThisYear.push({ appid, u: p.u, n: p.n, ts: maxTs, mins: (ownedById.get(appid) && ownedById.get(appid).minutes_playtime_forever) || 0 });
      }
    }
    unlocks.sort((a, b) => a.ts - b.ts);
    perfectThisYear.sort((a, b) => b.ts - a.ts);

    const firstAch = unlocks.length ? unlocks[0] : null;
    const lastAch = unlocks.length ? unlocks[unlocks.length - 1] : null;
    const rarestAch = unlocks.filter((u) => u.rate > 0 && u.rate < 10).sort((a, b) => a.rate - b.rate).slice(0, 6);

    let achBestDay = null, achMaxStreak = 0, curStreak = 0, curStreakStart = null, achBestStreak = null;
    const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    const daysInYear = isLeap ? 366 : 365;
    const jan1 = new Date(year, 0, 1);
    for (let i = 0; i < daysInYear; i++) {
      const dt = new Date(jan1.getFullYear(), jan1.getMonth(), jan1.getDate() + i);
      const dk = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
      const c = achByDay.get(dk);
      if (c && c.n > 0) {
        if (curStreak === 0) curStreakStart = dt;
        curStreak++;
        if (curStreak > achMaxStreak) {
          achMaxStreak = curStreak;
          achBestStreak = { days: curStreak, startDt: curStreakStart, endDt: dt, games: c.games };
        }
        if (!achBestDay || c.n > achBestDay.n) achBestDay = { dk, dt, n: c.n, games: c.games };
      } else { curStreak = 0; curStreakStart = null; }
    }

    const addedThisYear = [];
    const addedByMonth = new Array(12).fill(0);
    const addedByDay = new Map();
    const playedAppSet = new Set();
    if (hasReplay) rep.games.forEach((g) => playedAppSet.add(g.id));
    unlocks.forEach((u) => playedAppSet.add(u.appid));

    const rescues = [];
    for (const a of owned) {
      const pt = Number(a.rt_purchased_time) || 0;
      const lp = Number(a.rt_last_time_played) || 0;
      if (lp > 0 && new Date(lp * 1000).getFullYear() === year) playedAppSet.add(a.appid);
      if (pt > 0) {
        const pd = new Date(pt * 1000);
        const py = pd.getFullYear();
        if (py === year) {
          addedThisYear.push(a);
          addedByMonth[pd.getMonth()]++;
          const dk = year + "-" + String(pd.getMonth() + 1).padStart(2, "0") + "-" + String(pd.getDate()).padStart(2, "0");
          let dRec = addedByDay.get(dk);
          if (!dRec) { dRec = { dt: new Date(year, pd.getMonth(), pd.getDate()), apps: [] }; addedByDay.set(dk, dRec); }
          dRec.apps.push(a);
        } else if (py < year && playedAppSet.has(a.appid) && (Number(a.minutes_playtime_forever) || 0) >= 60) {
          rescues.push({ appid: a.appid, boughtYear: py, mins: Number(a.minutes_playtime_forever) || 0, prog: progMap.get(a.appid) || null });
        }
      }
    }
    let biggestHaulDay = null;
    addedByDay.forEach((dRec) => {
      if (!biggestHaulDay || dRec.apps.length > biggestHaulDay.apps.length) biggestHaulDay = dRec;
    });
    addedThisYear.sort((a, b) => (b.rt_purchased_time || 0) - (a.rt_purchased_time || 0));
    rescues.sort((a, b) => b.mins - a.mins);

    let spend = null;
    const paidByAppId = new Map();
    const paidByNorm = new Map();
    if (histEnabled() && cache.history && Array.isArray(cache.history.rows)) {
      const allRows = cache.history.rows;
      const yRows = allRows.filter((r) => r.y === year);
      const isTrCountry = (() => {
        try { return (new URLSearchParams(O.location.search).get("COUNTRY") || "").toUpperCase() === "TR"; } catch (e) { return false; }
      })();
      const TR_TRY_START = 1413849600;
      const TR_USD_SWITCH = 1700438400;
      const curOf = (c, ts) => {
        if (c === "TL") return "TRY";
        if (c) return c;
        if (isTrCountry && ts >= TR_TRY_START && ts < TR_USD_SWITCH) return "TRY";
        return "";
      };

      const addMap = (map, c, val) => {
        if (!c || !(val > 0)) return;
        map[c] = (map[c] || 0) + val;
      };
      const grossByCur = {}, origByCur = {}, finByCur = {}, taxByCur = {}, giftByCur = {}, marketByCur = {}, refundByCur = {};
      const mostExpByCur = {};
      let purchaseCnt = 0, refundCnt = 0;
      let maxDisc = null, minDisc = null;
      const singleItems = [];

      const EDITION_WORDS = "standard|deluxe|digital deluxe|ultimate|premium|gold|complete|goty|game of the year|definitive|collector s|collector|explorer|enhanced|remastered|special|launch|pre purchase|pre order|edition|bundle";
      const EDITION_RE = new RegExp("\\b(" + EDITION_WORDS + ")\\b", "g");
      const EDITION_TEST = new RegExp("\\b(" + EDITION_WORDS + ")\\b");
      const matchApp = (title) => {
        const nn = normName(title);
        if (!nn) return null;
        if (ownedByNorm.has(nn)) return ownedByNorm.get(nn);
        const stripped = nn.replace(EDITION_RE, "").replace(/\s+/g, " ").trim();
        if (stripped && ownedByNorm.has(stripped)) return ownedByNorm.get(stripped);
        const colon = String(title || "").split(":");
        if (colon.length >= 2 && EDITION_TEST.test(normName(colon[colon.length - 1]))) {
          const base = normName(colon.slice(0, -1).join(":"));
          if (base && ownedByNorm.has(base)) return ownedByNorm.get(base);
        }
        return null;
      };

      const recordPaid = (rec) => {
        if (!rec || !(rec.paid > 0)) return;
        if (rec.appid) {
          const prev = paidByAppId.get(rec.appid);
          if (!prev || (rec.y === year && prev.y !== year) || (rec.cur === prev.cur && rec.paid > prev.paid)) {
            paidByAppId.set(rec.appid, rec);
          }
        }
        const kn = normName(rec.name);
        if (kn && !paidByNorm.has(kn)) paidByNorm.set(kn, rec);
      };

      for (const r of allRows) {
        if (r.kind !== "purchase" && r.kind !== "gift") continue;
        const rCur = curOf(r.cur, r.ts);
        const tot = Math.abs(r.tot || 0);
        const split = r.tid && cache.receipts && Array.isArray(cache.receipts[r.tid]) && cache.receipts[r.tid].length ? cache.receipts[r.tid] : null;
        const seenInRow = new Set();
        if (split) {
          for (const li of split) {
            const ov = matchApp(li.n);
            const appid = ov ? ov.appid : 0;
            const dedupKey = appid ? ("id:" + appid) : ("n:" + normName(li.n));
            if (seenInRow.has(dedupKey)) continue;
            seenInRow.add(dedupKey);
            recordPaid({ name: li.n, appid, paid: li.v, disc: r.disc, ts: r.ts, y: r.y, cur: curOf(li.cur || rCur, r.ts) });
          }
        } else if (r.items && r.items.length === 1) {
          const nm = r.items[0];
          const ov = matchApp(nm);
          recordPaid({ name: nm, appid: ov ? ov.appid : 0, paid: tot, disc: r.disc, ts: r.ts, y: r.y, cur: rCur });
        }
      }

      const trackMostExp = (rec) => {
        if (!rec || !rec.cur || !(rec.paid > 0)) return;
        const prev = mostExpByCur[rec.cur];
        if (!prev || rec.paid > prev.paid) mostExpByCur[rec.cur] = rec;
      };

      for (const r of yRows) {
        const rCur = curOf(r.cur, r.ts);
        if (r.kind === "refund") {
          refundCnt++;
          addMap(refundByCur, rCur, Math.abs(r.tot || 0));
          continue;
        }
        if (r.kind === "market") {
          if (r.credit) addMap(marketByCur, rCur, Math.abs(r.tot || 0));
          continue;
        }
        if (r.kind !== "purchase" && r.kind !== "gift") continue;

        const tot = Math.abs(r.tot || 0);
        addMap(grossByCur, rCur, tot);
        addMap(taxByCur, rCur, Math.abs(r.tax || 0));
        if (r.orig != null && r.fin != null && r.orig >= r.fin) {
          addMap(origByCur, rCur, r.orig);
          addMap(finByCur, rCur, r.fin);
        }
        if (r.kind === "gift") addMap(giftByCur, rCur, tot);
        else purchaseCnt++;

        if (r.disc != null && r.disc > 0) {
          const uniq = [...new Set(r.items || [])];
          const label = uniq.length === 1 ? uniq[0] : ((uniq[0] || "") + " +" + (uniq.length - 1));
          const ov0 = uniq.length === 1 ? matchApp(uniq[0]) : null;
          const aid0 = ov0 ? ov0.appid : 0;
          if (!maxDisc || r.disc > maxDisc.disc) maxDisc = { name: label, appid: aid0, disc: r.disc, paid: tot, cur: rCur, ts: r.ts };
          if (!minDisc || r.disc < minDisc.disc) minDisc = { name: label, appid: aid0, disc: r.disc, paid: tot, cur: rCur, ts: r.ts };
        }

        const split = r.tid && cache.receipts && Array.isArray(cache.receipts[r.tid]) && cache.receipts[r.tid].length ? cache.receipts[r.tid] : null;
        const seenInRow = new Set();
        if (split) {
          for (const li of split) {
            const ov = matchApp(li.n);
            const appid = ov ? ov.appid : 0;
            const dedupKey = appid ? ("id:" + appid) : ("n:" + normName(li.n));
            if (r.kind === "gift" && (!appid || seenInRow.has(dedupKey))) continue;
            seenInRow.add(dedupKey);
            const rec = { name: li.n, appid, paid: li.v, disc: r.disc, ts: r.ts, cur: curOf(li.cur || rCur, r.ts) };
            singleItems.push(rec);
            trackMostExp(rec);
          }
        } else if (r.items.length === 1) {
          const nm = r.items[0];
          const ov = matchApp(nm);
          const appid = ov ? ov.appid : 0;
          if (r.kind === "purchase" || appid) {
            const rec = { name: nm, appid, paid: tot, disc: r.disc, ts: r.ts, cur: rCur };
            singleItems.push(rec);
            trackMostExp(rec);
          }
        } else if (r.kind === "purchase" && r.items.length > 1) {
          trackMostExp({ name: r.items[0] + " (+" + (r.items.length - 1) + ")", appid: 0, paid: tot, disc: r.disc, ts: r.ts, cur: rCur });
        }
      }

      const netByCur = {}, savedByCur = {};
      const curs = [...new Set([...Object.keys(grossByCur), ...Object.keys(origByCur)])];
      let pctSum = 0, pctW = 0;
      for (const c of curs) {
        netByCur[c] = Math.max(0, (grossByCur[c] || 0) - (refundByCur[c] || 0));
        const sv = Math.max(0, (origByCur[c] || 0) - (finByCur[c] || 0));
        if (sv > 0) savedByCur[c] = sv;
        if ((origByCur[c] || 0) > 0) {
          pctSum += (sv / origByCur[c]) * 100;
          pctW++;
        }
      }
      const savedPct = pctW === 1 ? Math.round(pctSum) : (curs.length > 1 && pctW > 0 ? Math.round(pctSum / pctW) : 0);
      const singleCur = curs.length === 1 ? curs[0] : "";

      const mostExpList = Object.values(mostExpByCur);
      const mostExp = mostExpList.length === 1 ? mostExpList[0] : (mostExpList.length > 1 ? {
        multi: true,
        valText: mostExpList.map((x) => fmtMoney(x.paid, x.cur)).join(" · "),
        name: mostExpList.map((x) => x.name).join(" / "),
      } : null);

      const valList = [], underList = [];
      for (const it of singleItems) {
        if (!it.appid || !(it.paid > 0) || !it.cur) continue;
        const ov = ownedById.get(it.appid);
        const mins = (ov && Number(ov.minutes_playtime_forever)) || 0;
        const hrs = mins / 60;
        if (hrs >= 2) valList.push({ ...it, hrs, cph: it.paid / hrs });
        else underList.push({ ...it, hrs });
      }
      valList.sort((a, b) => (a.cur === b.cur ? a.cph - b.cph : a.cur.localeCompare(b.cur)));
      underList.sort((a, b) => (a.cur === b.cur ? b.paid - a.paid : a.cur.localeCompare(b.cur)));
      const underByCur = {};
      underList.forEach((u) => addMap(underByCur, u.cur, u.paid));

      spend = {
        cur: singleCur,
        curs,
        netByCur, savedByCur, origByCur, finByCur, taxByCur, giftByCur, marketByCur, refundByCur, underByCur,
        netText: fmtCurMap(netByCur),
        savedText: fmtCurMap(savedByCur),
        origText: fmtCurMap(origByCur),
        finText: fmtCurMap(finByCur),
        savedPct,
        refundCnt, purchaseCnt,
        mostExp, mostExpList, maxDisc, minDisc,
        bestValue: valList.slice(0, 6),
        underplayed: underList.slice(0, 6),
        underText: fmtCurMap(underByCur),
        hasRows: yRows.length > 0 && curs.length > 0,
      };
    }

    const replayMap = new Map();
    if (hasReplay) rep.games.forEach((g) => replayMap.set(g.id, g));

    function hltbMain(appid) {
      const h = hltbDb[appid] && hltbDb[appid].d;
      if (!h) return 0;
      const v = Number(h.comp_main || h.main || h.gameplayMain || 0);
      return v > 200 ? Math.round(v / 3600) : Math.round(v);
    }

    function buildGameRow(appid) {
      const ov = ownedById.get(appid);
      const rg = replayMap.get(appid);
      const p = progMap.get(appid);
      const paid = paidByAppId.get(appid) || (ov && paidByNorm.get(normName(ov.display_name))) || null;
      const yearSec = rg ? rg.sec : 0;
      const totalMins = (ov && Number(ov.minutes_playtime_forever)) || 0;
      const hltb = hltbMain(appid);
      const rel = Number(relDb[appid]) || Number(ov && (ov.rt_original_release_date || ov.rt_steam_release_date)) || 0;
      return {
        id: appid,
        name: gameName(appid),
        yearSec,
        totalMins,
        share: rg ? rg.pct : 0,
        sess: rg ? rg.sess : 0,
        hltb,
        achDone: p ? p.u : 0,
        achTot: p ? p.n : 0,
        isPerfect: !!(p && p.n > 0 && p.u >= p.n),
        buyTs: (ov && Number(ov.rt_purchased_time)) || 0,
        lastTs: (ov && Number(ov.rt_last_time_played)) || 0,
        relYear: rel > 0 ? new Date(rel * 1000).getFullYear() : 0,
        paid,
      };
    }

    const topGames = hasReplay
      ? rep.games.slice(0, 120).map((g) => buildGameRow(g.id))
      : [...playedAppSet].map((id) => buildGameRow(id)).sort((a, b) => b.totalMins - a.totalMins).slice(0, 120);
    const boughtGames = addedThisYear.map((a) => buildGameRow(a.appid));

    let hltbCleared = 0, hltbTracked = 0;
    const hltbIds = hasReplay ? rep.games.map((g) => g.id) : [...playedAppSet];
    for (const id of hltbIds) {
      const hm = hltbMain(id);
      if (hm > 0) {
        const ov = ownedById.get(id);
        const totalH = ((ov && Number(ov.minutes_playtime_forever)) || 0) / 60;
        hltbTracked++;
        if (totalH >= hm) hltbCleared++;
      }
    }

    const funnel = [0, 0, 0, 0];
    for (const a of addedThisYear) {
      const p = progMap.get(a.appid);
      const m = Number(a.minutes_playtime_forever) || 0;
      if (p && p.n > 0 && p.u >= p.n) funnel[0]++;
      else if (m >= 600) funnel[1]++;
      else if (m > 0) funnel[2]++;
      else funnel[3]++;
    }

    const monthSec = new Array(12).fill(0);
    const monthGames = Array.from({ length: 12 }, () => []);
    if (hasReplay) {
      rep.months.forEach((m) => {
        if (m.mo >= 0 && m.mo < 12) {
          monthSec[m.mo] = m.sec;
          monthGames[m.mo] = m.games;
        }
      });
    } else if (unlocks.length) {
      const byMoGame = Array.from({ length: 12 }, () => new Map());
      unlocks.forEach((u) => {
        const mo = new Date(u.ts * 1000).getMonth();
        if (mo >= 0 && mo < 12) byMoGame[mo].set(u.appid, (byMoGame[mo].get(u.appid) || 0) + 1);
      });
      byMoGame.forEach((mp, mo) => {
        monthGames[mo] = [...mp.entries()].map(([id, achCnt]) => ({ id, sec: 0, achCnt })).sort((a, b) => b.achCnt - a.achCnt).slice(0, 8);
      });
    }

    return {
      year, hasReplay, rep,
      totalSec: hasReplay ? rep.total.sec : null,
      totalSess: hasReplay ? rep.total.sess : null,
      playedCount: hasReplay ? Math.max((rep.summary && rep.summary.totalGames) || 0, rep.games.length) : playedAppSet.size,
      boughtCount: addedThisYear.length,
      achCount: unlocks.length,
      rareCount,
      perfectThisYear,
      firstAch, lastAch, rarestAch,
      achByMonth, achByDay, achBestDay, achMaxStreak, achBestStreak,
      addedByMonth, biggestHaulDay, monthSec, monthGames,
      streakDays: hasReplay && rep.streak ? rep.streak.days : achMaxStreak,
      topGames, boughtGames, playedAppSet,
      rescues: rescues.slice(0, 5),
      funnel,
      hltb: { cleared: hltbCleared, tracked: hltbTracked },
      spend,
      owned, hltbDb, progMap,
    };
  }

  let page = null, scrollEl = null, unlisten = null, pageOpener = null, reopenAt = 0, modalEl = null;
  let igObs = null, lightboxNav = null, igAutoStop = null, achPopEl = null;

  function hideAchPop() {
    if (achPopEl) { achPopEl.remove(); achPopEl = null; }
  }
  function showAchPop(ev, anchor) {
    hideAchPop();
    if (!page || !anchor) return;
    const pop = el("div", "sd-yr-ach-pop");
    const top = el("div", "sd-yr-ach-pop-top");
    if (ev.icon) { const ic = el("img", "sd-yr-ig-ico"); ic.src = ev.icon; ic.alt = ""; top.append(ic); }
    const h = el("div", "sd-yr-ach-pop-h");
    h.append(el("b", "", ev.title), el("small", "", ev.sub));
    top.append(h);
    pop.append(top);
    pop.append(el("p", "sd-yr-ach-pop-desc", ev.desc || T.achNoDesc));
    const foot = el("div", "sd-yr-ach-pop-foot sd-yr-num");
    const dtStr = new Date(ev.ts * 1000).toLocaleDateString(NUM, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
    foot.append(el("span", "", dtStr));
    if (ev.rate > 0) foot.append(el("span", "sd-yr-badge is-gold", T.achRarityOf(ev.rate.toFixed(1).replace(".", TR ? "," : "."))));
    pop.append(foot);

    page.appendChild(pop);
    achPopEl = pop;
    const cr = page.getBoundingClientRect();
    const r = anchor.getBoundingClientRect();
    const pr = pop.getBoundingClientRect();
    const pad = 16;
    const relLeft = r.left - cr.left;
    const relTop = r.top - cr.top;
    const relBot = r.bottom - cr.top;
    let left = relLeft + (r.width - pr.width) / 2;
    left = Math.max(pad, Math.min(cr.width - pr.width - pad, left));
    let topPos = relTop - pr.height - 10;
    if (topPos < pad) topPos = relBot + 10;
    topPos = Math.max(pad, Math.min(cr.height - pr.height - pad, topPos));
    pop.style.left = Math.round(left) + "px";
    pop.style.top = Math.round(topPos) + "px";
    requestAnimationFrame(() => { if (achPopEl === pop) pop.classList.add("is-show"); });
  }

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

  function onKey(e) {
    if (!page) return;
    const tag = (e.target && e.target.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    if (e.key === "Escape") {
      e.stopPropagation();
      if (modalEl) { closeModal(); return; }
      close(true);
    } else if (modalEl && lightboxNav) {
      if (e.key === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); lightboxNav.prev(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); e.stopPropagation(); lightboxNav.next(); }
    }
  }
  function onVx(e) {
    if (!page || !e.target) return;
    const hit = e.target.closest && e.target.closest("#sd-vx .sd-vx-head, #sd-vx .sd-vx-page, #sd-vx .sd-vx-recent-item, #sd-vx .sd-vx-dl");
    if (!hit) return;
    const at = Date.now();
    setTimeout(() => { if (page && reopenAt < at) close(); }, 150);
  }
  function closeModal() {
    lightboxNav = null;
    if (modalEl) { modalEl.remove(); modalEl = null; }
  }
  function close(restore) {
    if (!page) return;
    closeModal();
    hideAchPop();
    if (igAutoStop) { try { igAutoStop(); } catch (e) {} igAutoStop = null; }
    if (igObs) { try { igObs.disconnect(); } catch (e) {} igObs = null; }
    const prev = pageOpener;
    pageOpener = null;
    const leaving = page;
    page = scrollEl = null;
    if (window.__sdMotion && typeof window.__sdMotion.leave === "function") window.__sdMotion.leave(leaving);
    else leaving.remove();
    yearModels = {};
    careerBriefs = null;
    root.classList.remove("sd-yr-open");
    if (unlisten) { try { unlisten(); } catch (e) {} unlisten = null; }
    window.removeEventListener("resize", place);
    document.removeEventListener("keydown", onKey, true);
    document.removeEventListener("click", onVx, true);
    if (restore && prev && prev.isConnected && typeof prev.focus === "function") { try { prev.focus(); } catch (e) {} }
  }
  function open() {
    reopenAt = Date.now();
    if (!page) pageOpener = document.activeElement || null;
    let h = null;
    try { h = O.SteamUIStore.WindowStore.MainWindowInstance.m_history; } catch (e) { h = null; }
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
    try { if (window.__sdCal && typeof window.__sdCal.close === "function") window.__sdCal.close(); } catch (e) {}
    try { if (window.__sdFeed && typeof window.__sdFeed.close === "function") window.__sdFeed.close(); } catch (e) {}
    try { if (window.__sdAchPage && typeof window.__sdAchPage.close === "function") window.__sdAchPage.close(); } catch (e) {}
    if (page) { place(); return; }
    page = el("div", "sd-yr");
    page.setAttribute("role", "dialog");
    scrollEl = el("div", "sd-yr-scroll");
    page.append(scrollEl);
    document.body.appendChild(page);
    root.classList.add("sd-yr-open");
    if (pref.currency && pref.currency !== "orig" && !getFxRates()) {
      ensureFxRates().then(() => { if (page) render(); });
    }
    place();
    window.addEventListener("resize", place);
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("click", onVx, true);
    try {
      for (const w of O.SteamUIStore.WindowStore.SteamUIWindows) {
        if (w.BrowserWindow === window && w.m_history) { unlisten = w.m_history.listen(() => close()); break; }
      }
    } catch (e) { unlisten = null; }
    achDbCache = null;
    yearsDetected = false;
    loadYear(state.year, false);
  }

  async function loadYear(year, force) {
    state.year = year;
    state.gBoughtMonth = -1;
    state.gLimit = 40;
    if (year < 2022) state.ovRange = "all";
    if (force) { achDbCache = null; yearsDetected = false; yearModels = {}; careerBriefs = null; }
    loadingReplay = true;
    render();
    await loadCache();
    await ensureYearsDetected();
    await Promise.all([
      fetchReplayYear(year, force),
      year > MIN_YEAR ? fetchReplayYear(year - 1, false) : Promise.resolve(null),
      year < CUR_YEAR ? fetchReplayYear(year + 1, false) : Promise.resolve(null),
    ]);
    hydrateCloudCache();
    memShots = !force && cloudShotsAll.length ? filterCloudForYear(cloudShotsAll, year) : [];
    loadingReplay = false;
    await recomputeAndRender(force);
    loadAllYearsBg();
    ensureAchScanned(force);
    readScreenshotsForYear(year, force).then((shots) => {
      if (!page || state.year !== year) return;
      const prevLen = memShots.length;
      memShots = shots;
      if (force || shots.length !== prevLen) {
        const mSec = page.querySelector("#sd-yr-mems-box");
        if (mSec && model) fillMemories(mSec, model);
      }
    });
    if (histEnabled()) fetchPurchaseHistory(Math.min(year, CUR_YEAR - 1), force);
  }

  async function recomputeAndRender(force) {
    if (!page) return;
    await ensureYearsDetected();
    model = await getYearModel(state.year, force);
    prevModel = state.year > MIN_YEAR ? await getYearModel(state.year - 1, false) : null;
    nextModel = state.year < CUR_YEAR ? await getYearModel(state.year + 1, false) : null;
    if (!model.hasReplay && state.metric === "hours") state.metric = "ach";
    if (!careerBriefs) computeCareerBriefs();
    if (state.selMonth == null) {
      let best = 0;
      const arr = model.hasReplay ? model.monthSec : model.achByMonth;
      arr.forEach((v, i) => { if (v > arr[best]) best = i; });
      state.selMonth = best;
    }
    if (page) render();
  }

  async function loadAllYearsBg() {
    if (multiYearLoading || !page) return;
    const replayMissing = YEARS.filter((y) => y >= 2022 && !(cache.replay && cache.replay[y] && cache.replay[y].ok));
    if (!replayMissing.length && careerBriefs) return;
    multiYearLoading = true;
    try {
      if (replayMissing.length) await Promise.all(replayMissing.map((y) => fetchReplayYear(y, false)));
      computeCareerBriefs();
    } finally {
      multiYearLoading = false;
      if (page) {
        const ov = page.querySelector("#sd-yr-5y");
        if (ov) fillMultiYear(ov);
      }
    }
  }

  function render() {
    if (!scrollEl) return;
    const prevTop = scrollEl.scrollTop;
    scrollEl.textContent = "";

    const m = model;
    const top1 = m && m.topGames && m.topGames[0] ? m.topGames[0] : null;

    const hero = el("header", "sd-yr-hero");
    const heroBg = el("div", "sd-yr-hero-bg");
    if (top1) heroArt(top1.id).then((u) => { heroBg.style.backgroundImage = 'url("' + u + '")'; });
    hero.append(heroBg);

    const hIn = el("div", "sd-yr-hero-inner");
    const hTop = el("div", "sd-yr-hero-top");

    const titles = el("div", "sd-yr-titles");
    const eye = el("div", "sd-yr-eyebrow");
    const isArchYr = state.year < 2022;
    const cNote = el("span", "sd-yr-chip" + (m && m.hasReplay ? " is-accent" : isArchYr ? " is-arch" : " is-accent"));
    const noteTxt = m && m.hasReplay ? T.replayLiveNote(state.year) : (isArchYr ? T.replayArchNote(state.year) : T.replayPreNote(state.year));
    cNote.append(el("span", "sd-yr-dot"), el("span", "", noteTxt));
    eye.append(cNote);
    if (top1) {
      const cTop = el("span", "sd-yr-chip", "#1 " + top1.name + (top1.yearSec ? " · " + fmtHours(top1.yearSec) + " " + T.hr : ""));
      eye.append(cTop);
    }
    const h1 = el("h1");
    h1.append(document.createTextNode(T.title), el("b", "", String(state.year)));
    const sub = el("p", "sd-yr-sub", !m ? T.refreshing : (
      m.hasReplay
        ? (TR ? `${m.playedCount} oyunda ${fmtHours(m.totalSec)} saat, ${m.achCount.toLocaleString(NUM)} başarım ve %100 tamamlanan ${m.perfectThisYear.length} oyun.`
              : `${fmtHours(m.totalSec)} hours across ${m.playedCount} games, ${m.achCount.toLocaleString(NUM)} achievements and ${m.perfectThisYear.length} perfected titles.`)
        : (TR ? `${m.achCount.toLocaleString(NUM)} başarım, ${m.boughtCount} eklenen oyun ve ${m.playedCount} oynanan oyun.`
              : `${m.achCount.toLocaleString(NUM)} achievements, ${m.boughtCount} added games and ${m.playedCount} played games.`)
    ));
    titles.append(eye, h1, sub);

    const ctrls = el("div", "sd-yr-controls");
    const row1 = el("div", "sd-yr-row");
    const replayYrs = YEARS.filter((y) => y >= 2022);
    const pillYrs = replayYrs.slice(0, 5);
    const extraReplayYrs = replayYrs.slice(5);
    const archiveYrs = YEARS.filter((y) => y < 2022);

    const ySeg = el("div", "sd-yr-seg");
    const rTag = el("span", "sd-yr-ytag");
    rTag.append(el("span", "sd-yr-dot"), el("span", "", T.yReplayTag));
    ySeg.append(rTag);
    pillYrs.forEach((yr) => {
      const b = el("button", "sd-yr-pill" + (yr === state.year ? " is-on" : ""), String(yr));
      b.type = "button";
      b.addEventListener("click", () => { if (yr !== state.year) { state.selMonth = null; loadYear(yr, false); } });
      ySeg.append(b);
    });
    row1.append(ySeg);

    if (archiveYrs.length || extraReplayYrs.length) {
      const inDropdown = archiveYrs.indexOf(state.year) >= 0 || extraReplayYrs.indexOf(state.year) >= 0;
      const archSel = el("select", "sd-yr-select sd-yr-yarch" + (inDropdown ? " is-on" : ""));
      const ph = el("option", "", inDropdown ? T.yArchivePick(state.year) : T.yArchiveBtn(archiveYrs[archiveYrs.length - 1] || extraReplayYrs[extraReplayYrs.length - 1], archiveYrs[0] || extraReplayYrs[0]));
      ph.value = "";
      ph.hidden = true;
      archSel.append(ph);
      if (extraReplayYrs.length) {
        const ogR = document.createElement("optgroup");
        ogR.label = T.yReplayGrp;
        extraReplayYrs.forEach((yr) => {
          const o = el("option", "", String(yr) + " · " + T.yReplayTag);
          o.value = String(yr);
          ogR.append(o);
        });
        archSel.append(ogR);
      }
      if (archiveYrs.length) {
        const ogA = document.createElement("optgroup");
        ogA.label = T.yArchiveGrp + " (" + archiveYrs[archiveYrs.length - 1] + "–" + archiveYrs[0] + ")";
        archiveYrs.forEach((yr) => {
          const o = el("option", "", String(yr));
          o.value = String(yr);
          ogA.append(o);
        });
        archSel.append(ogA);
      }
      archSel.value = inDropdown ? String(state.year) : "";
      archSel.addEventListener("change", () => {
        const picked = Number(archSel.value);
        if (picked && picked !== state.year) { state.selMonth = null; loadYear(picked, false); }
      });
      row1.append(archSel);
    }

    const row2 = el("div", "sd-yr-row");
    const cmpLbl = el("label", "sd-yr-chk");
    const cmpIn = el("input"); cmpIn.type = "checkbox"; cmpIn.checked = !!pref.compare;
    cmpIn.addEventListener("change", () => { pref.compare = cmpIn.checked; savePref(); render(); });
    cmpLbl.append(cmpIn, el("span", "", T.compare));
    row2.append(cmpLbl);

    if (histEnabled()) {
      const curSel = el("select", "sd-yr-select sd-yr-cursel" + (pref.currency && pref.currency !== "orig" ? " is-on" : ""));
      curSel.title = fxNoteStr() || T.curLabel;
      const oOrig = el("option", "", T.curOrig); oOrig.value = "orig";
      curSel.append(oOrig);
      currencyOptions().forEach((code) => {
        const sym = (FX_SYM[code] || "").trim();
        const o = el("option", "", (sym && sym !== code ? sym + " " : "") + code);
        o.value = code;
        curSel.append(o);
      });
      curSel.value = pref.currency || "orig";
      curSel.addEventListener("change", () => {
        pref.currency = curSel.value || "orig";
        savePref();
        if (pref.currency !== "orig") {
          render();
          ensureFxRates().then(() => { if (page) render(); });
        } else {
          render();
        }
      });
      row2.append(curSel);
    }

    const privBtn = el("button", "sd-yr-btn" + (pref.hideMoney ? " is-on" : ""), pref.hideMoney ? T.showAmt : T.hideAmt);
    privBtn.type = "button";
    privBtn.addEventListener("click", () => { pref.hideMoney = !pref.hideMoney; savePref(); render(); });
    row2.append(privBtn);

    const refBusy = loadingReplay || histBusy || achBusy;
    const refBtn = el("button", "sd-yr-btn" + (!refBusy && histErr ? " is-err" : ""),
      refBusy ? (achStatus || histStatus || T.refreshing) : (histErr ? T.readErrBtn : "↻ " + T.refresh));
    refBtn.type = "button";
    refBtn.id = "sd-yr-ref-btn";
    refBtn.disabled = refBusy;
    if (!refBusy && histErr) refBtn.title = T.sErr;
    refBtn.addEventListener("click", () => loadYear(state.year, true));
    row2.append(refBtn);

    const shareBtn = el("button", "sd-yr-btn is-accent", T.share);
    shareBtn.type = "button";
    shareBtn.addEventListener("click", openPosterModal);
    row2.append(shareBtn);

    const closeBtn = el("button", "sd-yr-btn", "✕");
    closeBtn.type = "button";
    closeBtn.title = T.close;
    closeBtn.addEventListener("click", () => close(true));
    row2.append(closeBtn);

    ctrls.append(row1, row2);
    hTop.append(titles, ctrls);

    const nav = el("nav", "sd-yr-nav");
    const secIds = ["sd-yr-mems", "sd-yr-rhythm", "sd-yr-games", "sd-yr-ach", "sd-yr-spend", "sd-yr-backlog"];
    T.nav.forEach((lbl, idx) => {
      const b = el("button", "sd-yr-pill", lbl);
      b.type = "button";
      b.addEventListener("click", () => {
        const target = scrollEl && scrollEl.querySelector("#" + secIds[idx]);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      nav.append(b);
    });

    hIn.append(hTop, nav);
    hero.append(hIn);
    scrollEl.append(hero);

    if (!m) {
      const emptyWrap = el("div", "sd-yr-wrap");
      emptyWrap.append(el("div", "sd-yr-empty", T.refreshing));
      scrollEl.append(emptyWrap);
      return;
    }

    const topWrap = el("div", "sd-yr-wrap is-top");
    try { topWrap.append(buildKpis(m, prevModel)); } catch (e) {}
    scrollEl.append(topWrap);

    try { scrollEl.append(buildMemoriesSection(m)); } catch (e) {}

    const wrap = el("div", "sd-yr-wrap");
    const addSec = (fn) => { try { const n = fn(); if (n) wrap.append(n); } catch (e) {} };
    addSec(() => buildRhythmSection(m, prevModel, nextModel));
    addSec(() => buildGamesSection(m));
    addSec(() => buildAchSection(m));
    addSec(() => buildSpendingSection(m));
    addSec(() => buildBacklogSection(m));

    const foot = el("footer", "sd-yr-foot");
    foot.append(el("span", "", T.foot));
    if (state.year >= 2022) {
      const steamBtn = el("button", "sd-yr-link", T.steamOwn);
      steamBtn.type = "button";
      steamBtn.addEventListener("click", () => {
        close();
        try {
          const sid = currentSid();
          const url = sid ? `https://store.steampowered.com/yearinreview/${sid}/${state.year}` : "https://store.steampowered.com/yearinreview/";
          O.SteamClient["URL"].ExecuteSteamURL("steam://openurl/" + url);
        } catch (e) {}
      });
      foot.append(steamBtn);
    }
    wrap.append(foot);
    scrollEl.append(wrap);
    scrollEl.scrollTop = prevTop;
  }

  function deltaBadge(cur, prev) {
    if (!pref.compare || prev == null || cur == null || !(prev > 0)) return null;
    const pct = Math.round(((cur - prev) / prev) * 100);
    return el("span", "sd-yr-badge", (pct >= 0 ? "+" : "") + pct + "%");
  }

  function buildKpis(m, pm) {
    const strip = el("section", "sd-yr-kpis");
    const cell = (label, valNode, subText, badgeNode) => {
      const c = el("div", "sd-yr-kpi");
      const top = el("div", "sd-yr-kpi-top");
      top.append(el("span", "", label));
      if (badgeNode) top.append(badgeNode);
      const sub = el("div", "sd-yr-kpi-sub");
      if (subText != null) sub.append(subText);
      c.append(top, valNode, sub);
      return c;
    };

    const v1 = el("div", "sd-yr-kpi-val");
    if (m.hasReplay) { v1.append(document.createTextNode(fmtHours(m.totalSec) + " "), el("small", "", T.hr)); }
    else { v1.textContent = T.noData; }
    strip.append(cell(T.k1, v1, m.hasReplay ? (m.totalSess.toLocaleString(NUM) + " " + T.sessions) : T.replayMissing, m.hasReplay && pm && pm.hasReplay ? deltaBadge(m.totalSec, pm.totalSec) : null));

    const v2 = el("div", "sd-yr-kpi-val");
    v2.append(document.createTextNode(String(m.playedCount) + " "), el("small", "", "/ " + m.boughtCount));
    strip.append(cell(T.k2, v2, (TR ? `${m.playedCount} oynanan · ${m.boughtCount} eklenen` : `${m.playedCount} played · ${m.boughtCount} added`), pm ? deltaBadge(m.playedCount, pm.playedCount) : null));

    const v3 = el("div", "sd-yr-kpi-val is-gold", m.achCount.toLocaleString(NUM));
    strip.append(cell(T.k3, v3, `${m.rareCount} ${TR ? "nadir" : "rare"} · ${m.perfectThisYear.length} ${TR ? "mükemmel" : "perfect"}`, pm ? deltaBadge(m.achCount, pm.achCount) : null));

    const v6 = el("div", "sd-yr-kpi-val");
    const hltbPct = m.hltb && m.hltb.tracked > 0 ? Math.round((m.hltb.cleared / m.hltb.tracked) * 100) : null;
    if (m.hltb && m.hltb.tracked > 0) {
      v6.append(document.createTextNode(String(m.hltb.cleared) + " "), el("small", "", "/ " + m.hltb.tracked));
    } else {
      v6.textContent = T.noData;
    }
    strip.append(cell(T.k6, v6, T.k6Sub, hltbPct != null ? el("span", "sd-yr-badge is-green", (TR ? "%" + hltbPct : hltbPct + "%")) : null));

    const v4 = el("div", "sd-yr-kpi-val");
    v4.append(document.createTextNode(String(m.achByDay.size) + " "), el("small", "", T.days));
    strip.append(cell(T.k4, v4, T.longestStreak + ": " + m.streakDays + " " + T.days, m.streakDays > 0 ? el("span", "sd-yr-badge", m.streakDays + " " + T.days) : null));

    const v5 = el("div", "sd-yr-kpi-val sd-yr-money" + (pref.hideMoney ? " is-blur" : ""));
    if (m.spend && m.spend.hasRows) {
      const netTxt = fmtCurMap(m.spend.netByCur);
      const savTxt = fmtCurMap(m.spend.savedByCur);
      const spPct = calcSavedPct(m.spend);
      v5.textContent = netTxt;
      if (!sumCurMap(m.spend.netByCur)) v5.style.fontSize = "17px";
      const fxHint = fxNoteStr();
      if (fxHint) v5.title = fxHint;
      strip.append(cell(T.k5, v5, savedLine(savTxt), spPct > 0 ? el("span", "sd-yr-badge is-green", "-" + spPct + "%") : null));
    } else {
      v5.textContent = T.noData;
      strip.append(cell(T.k5, v5, histEnabled() ? (histBusy ? T.refreshing : T.noData) : (TR ? "Harcama bölümünden aç" : "Turn on under Spending"), null));
    }
    return strip;
  }

  function buildRhythmSection(m, pm, nm) {
    const sec = el("section", "");
    sec.id = "sd-yr-rhythm";
    sec.style.display = "flex";
    sec.style.flexDirection = "column";
    sec.style.gap = "14px";

    const row = el("div", "sd-yr-grid-12");

    const cChart = el("div", "sd-yr-card sd-yr-c8");
    const ch = el("div", "sd-yr-card-head");
    const chT = el("div");
    chT.append(el("h2", "", T.mTitle), el("p", "", T.mSub));
    const seg = el("div", "sd-yr-seg");
    [["hours", T.mHours], ["ach", T.mAch], ["bought", T.mBought]].forEach(([k, lbl]) => {
      const b = el("button", "sd-yr-pill" + (state.metric === k ? " is-on" : ""), lbl);
      b.type = "button";
      b.addEventListener("click", () => { state.metric = k; render(); });
      seg.append(b);
    });
    ch.append(chT, seg);
    cChart.append(ch);

    const pickArr = (mod) => !mod ? null : (state.metric === "hours" ? mod.monthSec.map((s) => Math.round(s / 3600))
      : state.metric === "ach" ? mod.achByMonth : mod.addedByMonth);
    const vals = pickArr(m);
    const prevVals = pickArr(pm);
    const nextVals = pickArr(nm);
    const hasChartData = state.metric !== "hours" || m.hasReplay;

    if (!hasChartData) {
      cChart.append(el("div", "sd-yr-empty", T.replayMissing));
    } else {
      const showPrev = !!(pref.compare && prevVals && (state.metric !== "hours" || (pm && pm.hasReplay)));
      const showNext = !!(pref.compare && nextVals && (state.metric !== "hours" || (nm && nm.hasReplay)));
      const maxV = Math.max(4, ...vals, ...(showPrev ? prevVals : [0]), ...(showNext ? nextVals : [0]));
      const mWrap = el("div", "sd-yr-mchart");
      const cols = el("div", "sd-yr-mcols");
      const unit = state.metric === "hours" ? T.hr : state.metric === "ach" ? T.mAch.toLowerCase() : T.games;

      vals.forEach((v, i) => {
        const b = el("button", "sd-yr-mcol" + (i === state.selMonth ? " is-sel" : ""));
        b.type = "button";
        const tipParts = [];
        if (showPrev) tipParts.push((state.year - 1) + ": " + (prevVals[i] || 0));
        tipParts.push(state.year + ": " + v);
        if (showNext) tipParts.push((state.year + 1) + ": " + (nextVals[i] || 0));
        b.title = T.monthsFull[i] + " · " + tipParts.join(" · ") + " " + unit;
        const valSpan = el("span", "sd-yr-num", v > 0 ? String(v) : "–");
        const bw = el("div", "sd-yr-mbar-wrap");
        const bar = el("div", "sd-yr-mbar" + (state.metric === "ach" ? " is-gold" : state.metric === "bought" ? " is-green" : "") + (v === 0 ? " is-zero" : ""));
        bar.style.height = Math.max(v > 0 ? 6 : 2, Math.round((v / maxV) * 100)) + "%";
        bw.append(bar);
        b.append(valSpan, bw, el("span", "", T.months[i]));
        b.addEventListener("click", () => { state.selMonth = i; render(); });
        cols.append(b);
      });
      mWrap.append(cols);

      if (showPrev || showNext) {
        const layer = el("div", "sd-yr-mprev-layer");
        const H = 100;
        const svgNS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(svgNS, "svg");
        svg.setAttribute("viewBox", "0 0 100 " + H);
        svg.setAttribute("preserveAspectRatio", "none");
        svg.setAttribute("class", "sd-yr-mprev-svg");

        const drawSeries = (arr, strokeCol, strokeOp, dotCls) => {
          const coords = arr.map((v, i) => ({
            x: ((i + 0.5) / 12) * 100,
            y: H - (v / maxV) * 92 - 4,
            pctBot: (v / maxV) * 92 + 4,
          }));
          let dPath = "M " + coords[0].x.toFixed(2) + " " + coords[0].y.toFixed(2);
          for (let i = 0; i < coords.length - 1; i++) {
            const p0 = coords[Math.max(0, i - 1)];
            const p1 = coords[i];
            const p2 = coords[i + 1];
            const p3 = coords[Math.min(coords.length - 1, i + 2)];
            const cp1x = p1.x + (p2.x - p0.x) / 6;
            const cp1y = Math.max(2, Math.min(H - 2, p1.y + (p2.y - p0.y) / 6));
            const cp2x = p2.x - (p3.x - p1.x) / 6;
            const cp2y = Math.max(2, Math.min(H - 2, p2.y - (p3.y - p1.y) / 6));
            dPath += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
          }
          const path = document.createElementNS(svgNS, "path");
          path.setAttribute("d", dPath);
          path.setAttribute("fill", "none");
          path.setAttribute("stroke", strokeCol);
          path.setAttribute("stroke-opacity", strokeOp);
          path.setAttribute("stroke-width", "1.75");
          path.setAttribute("stroke-linecap", "round");
          path.setAttribute("stroke-linejoin", "round");
          path.setAttribute("vector-effect", "non-scaling-stroke");
          svg.appendChild(path);
          coords.forEach((pt, i) => {
            const dot = el("span", dotCls + (i === state.selMonth ? " is-sel" : ""));
            dot.style.left = pt.x.toFixed(2) + "%";
            dot.style.bottom = pt.pctBot.toFixed(2) + "%";
            layer.append(dot);
          });
        };

        if (showPrev) drawSeries(prevVals, "currentColor", "0.56", "sd-yr-mprev-dot");
        if (showNext) drawSeries(nextVals, "var(--sd-yr-sky)", "0.86", "sd-yr-mnext-dot");
        layer.prepend(svg);
        mWrap.append(layer);
      }
      cChart.append(mWrap);

      let pk = 0;
      vals.forEach((v, i) => { if (v > vals[pk]) pk = i; });
      const leg = el("span", "sd-yr-mleg");
      if (showPrev) {
        const lp = el("span", "sd-yr-mleg-it");
        lp.append(el("span", "sd-yr-mleg-line"), el("span", "", String(state.year - 1)));
        leg.append(lp);
      }
      const l1 = el("span", "sd-yr-mleg-it");
      l1.append(el("span", "sd-yr-mleg-sw" + (state.metric === "ach" ? " is-gold" : state.metric === "bought" ? " is-green" : "")), el("span", "", String(state.year)));
      leg.append(l1);
      if (showNext) {
        const ln = el("span", "sd-yr-mleg-it");
        ln.append(el("span", "sd-yr-mleg-line is-next"), el("span", "", String(state.year + 1)));
        leg.append(ln);
      }
      if (showPrev || showNext) {
        const si = state.selMonth != null ? state.selMonth : 0;
        const curV = vals[si] || 0;
        const seq = [];
        if (showPrev) seq.push((state.year - 1) + ": " + (prevVals[si] || 0));
        seq.push(state.year + ": " + curV);
        if (showNext) seq.push((state.year + 1) + ": " + (nextVals[si] || 0));
        let suffix = "";
        if (showPrev && !showNext && prevVals[si] > 0) {
          const dp = Math.round(((curV - prevVals[si]) / prevVals[si]) * 100);
          suffix = " (" + (dp >= 0 ? "+" : "") + dp + "%)";
        } else if (!showPrev && showNext && curV > 0) {
          const dn = Math.round((((nextVals[si] || 0) - curV) / curV) * 100);
          suffix = " (" + (dn >= 0 ? "+" : "") + dn + "%)";
        }
        leg.append(el("span", "sd-yr-badge", T.months[si] + " · " + seq.join(" → ") + suffix));
      }
      const foot = el("div", "sd-yr-mfoot");
      foot.append(leg, el("span", "sd-yr-num", T.peakM(T.monthsFull[pk], vals[pk], unit)));
      cChart.append(foot);
    }

    const cInsp = el("div", "sd-yr-card sd-yr-c4");
    const mi = state.selMonth != null ? state.selMonth : 0;
    const ih = el("div", "sd-yr-card-head");
    const ihT = el("div");
    ihT.append(el("p", "", T.mSpot), el("h2", "", T.monthsFull[mi] + " " + state.year));
    ih.append(ihT);
    cInsp.append(ih);

    const mGrid = el("div", "");
    mGrid.style.display = "grid"; mGrid.style.gridTemplateColumns = "repeat(3, minmax(0, 1fr))"; mGrid.style.gap = "8px";
    const mStat = (l, v, gold, prevValStr, curN, prevN, nextValStr, nextN) => {
      const box = el("div", "sd-yr-subcard");
      const lb = el("div", "", l); lb.style.fontSize = "11px"; lb.style.color = "var(--sd-yr-muted)";
      const vl = el("b", "sd-yr-num", v); vl.style.fontSize = "15px"; vl.style.color = gold ? "var(--sd-yr-gold)" : "var(--bx-text)";
      box.append(lb, vl);
      if (pref.compare && pm && prevValStr != null) {
        const dp = prevN > 0 ? Math.round(((curN - prevN) / prevN) * 100) : null;
        box.append(el("span", "sd-yr-mstat-cmp", (state.year - 1) + ": " + prevValStr + (dp != null ? " (" + (dp >= 0 ? "+" : "") + dp + "%)" : "")));
      }
      if (pref.compare && nm && nextValStr != null) {
        const dn = curN > 0 ? Math.round(((nextN - curN) / curN) * 100) : null;
        box.append(el("span", "sd-yr-mstat-cmp is-next", (state.year + 1) + ": " + nextValStr + (dn != null ? " (" + (dn >= 0 ? "+" : "") + dn + "%)" : "")));
      }
      return box;
    };
    mGrid.append(
      mStat(T.mHours, m.hasReplay ? fmtHours(m.monthSec[mi]) + " " + T.hr : T.noData, false,
        pm && pm.hasReplay ? fmtHours(pm.monthSec[mi]) + " " + T.hr : null, m.monthSec[mi], pm ? pm.monthSec[mi] : 0,
        nm && nm.hasReplay ? fmtHours(nm.monthSec[mi]) + " " + T.hr : null, nm ? nm.monthSec[mi] : 0),
      mStat(T.mAch, String(m.achByMonth[mi]), true,
        pm ? String(pm.achByMonth[mi]) : null, m.achByMonth[mi], pm ? pm.achByMonth[mi] : 0,
        nm ? String(nm.achByMonth[mi]) : null, nm ? nm.achByMonth[mi] : 0),
      mStat(T.mBought, String(m.addedByMonth[mi]), false,
        pm ? String(pm.addedByMonth[mi]) : null, m.addedByMonth[mi], pm ? pm.addedByMonth[mi] : 0,
        nm ? String(nm.addedByMonth[mi]) : null, nm ? nm.addedByMonth[mi] : 0)
    );
    cInsp.append(mGrid);

    const mGames = m.monthGames[mi] || [];
    const mList = el("div", "sd-yr-list");
    if (mGames.length) {
      const mTot = m.monthSec[mi] || 1;
      mGames.slice(0, 4).forEach((mg, idx) => {
        const it = el("div", "sd-yr-item is-click");
        const txt = el("div", "sd-yr-item-txt");
        const detail = mg.sec > 0
          ? (fmtHours(mg.sec) + " " + T.hr + " · " + Math.min(100, Math.round((mg.sec / mTot) * 100)) + "%")
          : ("+" + (mg.achCnt || 0) + " " + T.mAch.toLowerCase());
        txt.append(el("b", "", (idx + 1) + ". " + gameName(mg.id)), el("small", "sd-yr-num", detail));
        it.append(txt);
        it.addEventListener("click", () => openGame(mg.id));
        mList.append(it);
      });
    } else {
      mList.append(el("div", "sd-yr-empty", T.noData));
    }
    cInsp.append(mList);

    row.append(cChart, cInsp);
    sec.append(row);

    const calCard = el("div", "sd-yr-card");
    const calH = el("div", "sd-yr-card-head");
    const calT = el("div");
    const calWait = achBusy && !m.achCount;
    const calInfo = el("p", "", calWait ? (achStatus || T.achScanning) : T.hmSub);
    calInfo.id = "sd-yr-cal-sub";
    calT.append(el("h2", "", T.hmTitle + " · " + state.year), calInfo);
    calH.append(calT);
    calCard.append(calH);

    const hmWrap = el("div", "sd-yr-hm-wrap");
    const hmIn = el("div", "sd-yr-hm-inner");
    const hmMonths = el("div", "sd-yr-hm-months");
    T.months.forEach((mn) => hmMonths.append(el("span", "", mn)));
    const hmBody = el("div", "sd-yr-hm-body");
    const hmDays = el("div", "sd-yr-hm-days");
    T.daysShort.forEach((d) => hmDays.append(el("span", "", d)));
    const hmGrid = el("div", "sd-yr-hm-grid");

    const jan1 = new Date(state.year, 0, 1);
    const pad = (jan1.getDay() + 6) % 7;
    for (let p = 0; p < pad; p++) {
      const sp = el("div", "sd-yr-hm-cell");
      sp.style.visibility = "hidden";
      hmGrid.append(sp);
    }
    const isLeap = (state.year % 4 === 0 && state.year % 100 !== 0) || state.year % 400 === 0;
    const totalD = isLeap ? 366 : 365;
    hmGrid.style.setProperty("--weeks", String(Math.ceil((pad + totalD) / 7)));
    const frag = document.createDocumentFragment();
    for (let i = 0; i < totalD; i++) {
      const dt = new Date(state.year, 0, 1 + i);
      const dk = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
      const c = m.achByDay.get(dk);
      const n = c ? c.n : 0;
      const lv = n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 10 ? 3 : 4;
      const cell = el("div", "sd-yr-hm-cell is-l" + lv);
      cell.dataset.dk = dk;
      frag.appendChild(cell);
    }
    hmGrid.appendChild(frag);
    hmGrid.addEventListener("mouseover", (e) => {
      const c = e.target && e.target.closest && e.target.closest(".sd-yr-hm-cell[data-dk]");
      if (!c) return;
      const dk = c.dataset.dk;
      const info = m.achByDay.get(dk);
      const parts = dk.split("-");
      const label = Number(parts[2]) + " " + T.monthsFull[Number(parts[1]) - 1];
      if (!info) { calInfo.textContent = label + " · " + T.hmHoverEmpty; return; }
      const gList = [...info.games].slice(0, 2).map(gameName).join(", ");
      calInfo.textContent = label + " · +" + info.n + " " + T.mAch.toLowerCase() + (gList ? " (" + gList + ")" : "");
    });

    hmBody.append(hmDays, hmGrid);
    hmIn.append(hmMonths, hmBody);
    hmWrap.append(hmIn);
    calCard.append(hmWrap);

    const calF = el("div", "sd-yr-mfoot");
    const bdTxt = m.achBestDay ? (m.achBestDay.dt.toLocaleDateString(NUM, { day: "numeric", month: "short" }) + " (+" + m.achBestDay.n + ")") : T.noData;
    const leg = el("span", "sd-yr-hm-leg");
    leg.append(el("span", "", T.less));
    for (let lv = 0; lv <= 4; lv++) leg.append(el("span", "sd-yr-hm-cell is-l" + lv));
    leg.append(el("span", "", T.more));
    calF.append(
      el("span", "sd-yr-num", `${T.activeDays}: ${m.achByDay.size} · ${T.longestStreak}: ${m.achMaxStreak} ${T.days} · ${T.bestDay}: ${bdTxt}`),
      leg
    );
    calCard.append(calF);
    sec.append(calCard);

    const ovCard = el("div", "sd-yr-card");
    ovCard.id = "sd-yr-5y";
    fillMultiYear(ovCard);
    sec.append(ovCard);
    return sec;
  }

  function fillMultiYear(card) {
    card.textContent = "";
    const allChrono = YEARS.slice().reverse();
    const last5 = allChrono.slice(-5);
    const hasMoreThan5 = allChrono.length > 5;
    const yrs = (hasMoreThan5 && state.ovRange === "all") ? allChrono : last5;
    const isMany = yrs.length > 7;

    const head = el("div", "sd-yr-card-head");
    const hT = el("div");
    hT.append(el("h2", "", T.ovTitle(yrs[0], yrs[yrs.length - 1], yrs.length)), el("p", "", T.ovSub));

    const ctrl = el("div", "sd-yr-row");
    if (hasMoreThan5) {
      const rSeg = el("div", "sd-yr-seg");
      [["5y", T.ovRange5], ["all", T.ovRangeAll + " (" + allChrono.length + ")"]].forEach(([rk, rlbl]) => {
        const b = el("button", "sd-yr-pill" + (state.ovRange === rk ? " is-on" : ""), rlbl);
        b.type = "button";
        b.addEventListener("click", () => {
          state.ovRange = rk;
          if (rk === "all" && state.ovMetric === "hours") state.ovMetric = "ach";
          fillMultiYear(card);
        });
        rSeg.append(b);
      });
      ctrl.append(rSeg);
    }
    const seg = el("div", "sd-yr-seg");
    [["hours", T.mHours], ["ach", T.mAch], ["bought", T.mBought], ["played", T.ovPlayed]].forEach(([k, lbl]) => {
      const b = el("button", "sd-yr-pill" + (state.ovMetric === k ? " is-on" : ""), lbl);
      b.type = "button";
      b.addEventListener("click", () => { state.ovMetric = k; fillMultiYear(card); });
      seg.append(b);
    });
    ctrl.append(seg);
    head.append(hT, ctrl);
    card.append(head);

    if (!careerBriefs) computeCareerBriefs();
    const ready = yrs.map((y) => careerBriefs && careerBriefs[y]).filter(Boolean);
    if (!ready.length) {
      card.append(el("div", "sd-yr-empty", T.ovLoading));
      return;
    }

    let sumSec = 0, repYrs = 0, sumAch = 0, sumPerf = 0, sumBought = 0;
    const uniqPlayed = new Set();
    let peakYr = null, peakVal = -1;
    const spendByCur = {}, savedByCur = {};
    const spendYears = [];

    for (const ym of ready) {
      if (ym.hasReplay && ym.totalSec > 0) {
        sumSec += ym.totalSec;
        repYrs++;
        if (ym.totalSec > peakVal) { peakVal = ym.totalSec; peakYr = ym; }
      }
      sumAch += ym.achCount || 0;
      sumPerf += ym.perfCount || 0;
      sumBought += ym.boughtCount || 0;
      if (ym.playedIds) ym.playedIds.forEach((id) => uniqPlayed.add(id));
      if (ym.hasSpend) {
        spendYears.push(ym.year);
        for (const [c, v] of Object.entries(ym.spendNetByCur || {})) spendByCur[c] = (spendByCur[c] || 0) + v;
        for (const [c, v] of Object.entries(ym.spendSavedByCur || {})) savedByCur[c] = (savedByCur[c] || 0) + v;
      }
    }
    if (!peakYr && ready.length) {
      peakYr = ready.reduce((a, b) => (b.achCount > a.achCount ? b : a), ready[0]);
    }

    const nY = ready.length;
    const stats = el("div", "sd-yr-5y-stats");
    const box = (lbl, val, sub, cls, onClick) => {
      const d = el("div", "sd-yr-subcard" + (onClick ? " is-click" : ""));
      const lEl = el("div", "", lbl); lEl.style.fontSize = "11px"; lEl.style.color = "var(--sd-yr-muted)";
      const vEl = el("b", "sd-yr-num" + (cls ? " " + cls : ""), val); vEl.style.fontSize = "17px"; vEl.style.display = "block"; vEl.style.marginTop = "2px";
      const sEl = el("small", "sd-yr-num"); if (sub != null) sEl.append(sub); sEl.style.fontSize = "11px"; sEl.style.color = "var(--sd-yr-muted)"; sEl.style.display = "block"; sEl.style.marginTop = "2px";
      d.append(lEl, vEl, sEl);
      if (onClick) d.addEventListener("click", onClick);
      return d;
    };

    const avgSec = repYrs > 0 ? sumSec / repYrs : 0;
    const hrsSub = repYrs > 0
      ? (T.ovAvg + " " + fmtHours(avgSec) + " " + T.hr + T.ovPerYr + (repYrs < nY ? " · Replay (" + repYrs + ")" : ""))
      : T.noData;
    stats.append(
      box(T.ovHours, repYrs > 0 ? fmtHours(sumSec) + " " + T.hr : T.noData, hrsSub),
      box(T.ovAch, sumAch.toLocaleString(NUM), T.ovAvg + " " + Math.round(sumAch / nY).toLocaleString(NUM) + T.ovPerYr + " · " + sumPerf + " " + (TR ? "%100" : "100%"), "is-gold"),
      box(T.ovBought, sumBought.toLocaleString(NUM), T.ovAvg + " " + Math.round(sumBought / nY).toLocaleString(NUM) + " " + T.games + T.ovPerYr),
      box(T.ovPeak, peakYr ? String(peakYr.year) : T.noData, peakYr ? (peakYr.hasReplay ? fmtHours(peakYr.totalSec) + " " + T.hr : peakYr.achCount.toLocaleString(NUM) + " " + T.mAch.toLowerCase()) : T.noData, "is-accent", peakYr ? () => { if (peakYr.year !== state.year) { state.selMonth = null; loadYear(peakYr.year, false); } } : null)
    );

    if (histEnabled() && spendYears.length) {
      const span = spendYears.length > 1 ? (spendYears[0] + "–" + spendYears[spendYears.length - 1]) : String(spendYears[0]);
      const netStr = fmtCurMap(spendByCur);
      const savStr = fmtCurMap(savedByCur);
      const fxHint = fxNoteStr();
      const spBox = box(T.ovSpend + " (" + span + ")", netStr, savedLine(savStr), "sd-yr-money" + (pref.hideMoney ? " is-blur" : ""));
      if (!sumCurMap(spendByCur)) spBox.querySelector("b").style.fontSize = "14px";
      if (fxHint) spBox.title = fxHint;
      stats.append(spBox);
    } else {
      const avgPlayed = Math.round(ready.reduce((a, y) => a + (y.playedCount || 0), 0) / nY);
      stats.append(box(T.ovUnique, uniqPlayed.size.toLocaleString(NUM), T.ovAvg + " " + avgPlayed.toLocaleString(NUM) + " " + T.games + T.ovPerYr));
    }
    card.append(stats);

    const unit = state.ovMetric === "hours" ? T.hr : state.ovMetric === "ach" ? "" : T.games;
    const getVal = (ym) => {
      if (!ym) return null;
      if (state.ovMetric === "hours") return ym.hasReplay ? Math.round(ym.totalSec / 3600) : null;
      if (state.ovMetric === "ach") return ym.achCount || 0;
      if (state.ovMetric === "bought") return ym.boughtCount || 0;
      return ym.playedCount || 0;
    };
    const items = yrs.map((y) => ({ y, ym: careerBriefs[y] || null, v: getVal(careerBriefs[y]) }));
    const valid = items.filter((it) => it.v != null);
    const maxV = Math.max(4, ...valid.map((it) => it.v));
    const avgV = valid.length ? Math.round(valid.reduce((a, b) => a + b.v, 0) / valid.length) : 0;

    const chart = el("div", "sd-yr-5y-chart" + (isMany ? " is-many" : ""));
    const cols = el("div", "sd-yr-5y-cols");
    cols.style.gridTemplateColumns = isMany ? ("repeat(" + yrs.length + ", minmax(44px, 1fr))") : ("repeat(" + yrs.length + ", minmax(0, 1fr))");
    const barCls = state.ovMetric === "ach" ? " is-gold" : state.ovMetric === "bought" ? " is-green" : "";

    items.forEach((it, idx) => {
      const isRep = it.y >= 2022;
      const b = el("button", "sd-yr-5y-col" + (it.y === state.year ? " is-sel" : "") + (!isRep ? " is-arch" : ""));
      b.type = "button";
      const valTxt = it.v != null ? (isMany ? it.v.toLocaleString(NUM) : (it.v.toLocaleString(NUM) + (unit ? " " + unit : ""))) : "–";
      const prevIt = idx > 0 ? items[idx - 1] : null;
      let yoyTxt = "–";
      if (it.v != null && prevIt && prevIt.v > 0) {
        const dp = Math.round(((it.v - prevIt.v) / prevIt.v) * 100);
        yoyTxt = (dp >= 0 ? "+" : "") + dp + "%";
      }
      b.title = it.y + (isRep ? " (Steam Replay)" : " (" + (TR ? "Arşiv" : "Archive") + ")") + ": " + (it.v != null ? (it.v.toLocaleString(NUM) + (unit ? " " + unit : "")) : T.noData) + (yoyTxt !== "–" ? " (" + yoyTxt + ")" : "");
      const bw = el("div", "sd-yr-5y-barwrap");
      const bar = el("div", "sd-yr-5y-bar" + barCls + (it.v == null ? " is-zero" : ""));
      bar.style.height = it.v != null ? Math.max(6, Math.round((it.v / maxV) * 100)) + "%" : "4%";
      bw.append(bar);
      const yrLbl = el("div", "sd-yr-5y-yr");
      yrLbl.append(el("b", "", isMany ? ("'" + String(it.y).slice(-2)) : String(it.y)), el("small", "sd-yr-num", yoyTxt));
      b.append(el("span", "sd-yr-num sd-yr-5y-val", valTxt), bw, yrLbl);
      b.addEventListener("click", () => { if (it.y !== state.year) { state.selMonth = null; loadYear(it.y, false); } });
      cols.append(b);
    });
    chart.append(cols);

    if (valid.length >= 2 && avgV > 0) {
      const avgWrap = el("div", "sd-yr-5y-avglayer");
      const line = el("div", "sd-yr-5y-avgline");
      line.style.bottom = Math.min(96, Math.max(4, Math.round((avgV / maxV) * 100))) + "%";
      line.append(el("span", "sd-yr-5y-avgtag sd-yr-num", T.ovAvgLine(avgV.toLocaleString(NUM) + (unit ? " " + unit : ""))));
      avgWrap.append(line);
      chart.append(avgWrap);
    }
    card.append(chart);

    const topItems = items.filter((it) => it.ym && it.ym.top1Name);
    if (topItems.length) {
      const topSec = el("div", "sd-yr-5y-topsec");
      const topHead = el("div", "sd-yr-5y-tophead");
      const thL = el("div", "sd-yr-5y-thtitle");
      thL.append(el("b", "", T.ovTop1), el("span", "", T.ovTop1Sub));
      topHead.append(thL);
      if (multiYearLoading) {
        const note = el("span", "sd-yr-5y-loading", T.ovLoading);
        topHead.append(note);
      }
      const grid = el("div", "sd-yr-5y-topgrid" + (isMany ? " is-many" : ""));
      topItems.forEach((it) => {
        const tile = el("button", "sd-yr-5y-topcard" + (it.y === state.year ? " is-sel" : "") + (!it.ym.top1IsReplay ? " is-arch" : ""));
        tile.type = "button";
        tile.title = it.y + " · " + it.ym.top1Name + (it.ym.top1Sub ? " (" + it.ym.top1Sub + ")" : "");
        const yr = el("span", "sd-yr-5y-tcyr");
        if (it.ym.top1IsReplay) yr.append(el("i", "sd-yr-dot"));
        yr.append(el("b", "", String(it.y)));
        const nm = el("span", "sd-yr-5y-tcnm", it.ym.top1Name);
        tile.append(yr, nm);
        if (it.ym.top1Sub) tile.append(el("small", "sd-yr-num sd-yr-5y-tcsub", it.ym.top1Sub));
        tile.addEventListener("click", () => { if (it.y !== state.year) { state.selMonth = null; loadYear(it.y, false); } });
        grid.append(tile);
      });
      topSec.append(topHead, grid);
      card.append(topSec);
    }
  }

  function buildGamesSection(m) {
    const card = el("section", "sd-yr-card");
    card.id = "sd-yr-games";
    fillGamesCard(card, m);
    return card;
  }

  function fillGamesCard(card, m) {
    card.textContent = "";
    if (state.gameTab !== "top" && state.gameTab !== "bought" && state.gameTab !== "perfect") state.gameTab = "top";
    const isBought = state.gameTab === "bought";

    const head = el("div", "sd-yr-card-head");
    const hT = el("div");
    hT.append(el("h2", "", T.gTitle), el("p", "", T.gSub));
    const seg = el("div", "sd-yr-seg");
    [["top", T.gtTop], ["bought", T.gtBought], ["perfect", T.gtPerf]].forEach(([k, lbl]) => {
      const b = el("button", "sd-yr-pill" + (state.gameTab === k ? " is-on" : ""), lbl);
      b.type = "button";
      b.addEventListener("click", () => {
        state.gameTab = k;
        state.gSortKey = k === "bought" ? "date" : "time";
        state.gSortDir = -1;
        state.gBoughtMonth = -1;
        state.gLimit = 40;
        fillGamesCard(card, m);
      });
      seg.append(b);
    });
    head.append(hT, seg);
    card.append(head);

    const dispMins = (g) => (g.totalMins > 0 ? g.totalMins : g.yearSec / 60);
    const cphVal = (g) => (g.paid && g.totalMins > 0 ? g.paid.paid / (g.totalMins / 60) : null);
    const achRatio = (g) => (g.achTot > 0 ? g.achDone / g.achTot : -1);

    const sortRows = (arr, key, dir) => arr.slice().sort((a, b) => {
      if (key === "name") return dir * a.name.localeCompare(b.name, NUM);
      if (key === "time") return dir * (dispMins(a) - dispMins(b));
      if (key === "ach") {
        const ra = achRatio(a), rb = achRatio(b);
        if (ra !== rb) return dir * (ra - rb);
        return dir * (a.achDone - b.achDone);
      }
      if (key === "date") return dir * ((a.buyTs || 0) - (b.buyTs || 0));
      if (key === "paid") {
        const tc = activeTargetCur();
        const pa = a.paid ? convertAmt(a.paid.paid, a.paid.cur, tc).v : -1;
        const pb = b.paid ? convertAmt(b.paid.paid, b.paid.cur, tc).v : -1;
        if (pa < 0 && pb < 0) return 0;
        if (pa < 0) return 1;
        if (pb < 0) return -1;
        return dir * (pa - pb);
      }
      if (key === "cph") {
        const tc = activeTargetCur();
        const ra = cphVal(a), rb = cphVal(b);
        const ca = ra != null && a.paid ? convertAmt(ra, a.paid.cur, tc).v : null;
        const cb = rb != null && b.paid ? convertAmt(rb, b.paid.cur, tc).v : null;
        if (ca == null && cb == null) return 0;
        if (ca == null) return 1;
        if (cb == null) return -1;
        return dir * (ca - cb);
      }
      return 0;
    });

    const toggleSort = (key) => {
      if (state.gSortKey === key) state.gSortDir = -state.gSortDir;
      else { state.gSortKey = key; state.gSortDir = key === "name" || key === "cph" ? 1 : -1; }
      fillGamesCard(card, m);
    };

    const makeSortTh = (label, key, alignR) => {
      const active = state.gSortKey === key;
      const th = el("th", "sd-yr-th-sort" + (alignR ? " is-r" : "") + (active ? " is-sort" : ""));
      const arrow = active ? (state.gSortDir < 0 ? " ▼" : " ▲") : "";
      th.textContent = label + arrow;
      th.addEventListener("click", () => toggleSort(key));
      return th;
    };

    const addNameBadges = (gm, g, showBoughtTag, showPerfTag) => {
      if (g.relYear === state.year) gm.append(el("span", "sd-yr-badge is-sky", T.gTagRel(state.year)));
      if (showBoughtTag && g.buyTs > 0 && new Date(g.buyTs * 1000).getFullYear() === state.year) {
        gm.append(el("span", "sd-yr-badge is-green", T.gTagBought));
      }
      if (showPerfTag && g.isPerfect) gm.append(el("span", "sd-yr-badge is-gold", TR ? "%100" : "100%"));
    };

    if (isBought) {
      const allBought = m.boughtGames.slice();
      if (!allBought.length) { card.append(el("div", "sd-yr-empty", T.noData)); return; }

      const sStrip = el("div", "sd-yr-g4");
      const miniBox = (lbl, val, sub, cls) => {
        const d = el("div", "sd-yr-subcard");
        const lEl = el("div", "", lbl); lEl.style.fontSize = "11px"; lEl.style.color = "var(--sd-yr-muted)";
        const vEl = el("b", "sd-yr-num" + (cls ? " " + cls : ""), val); vEl.style.fontSize = "17px"; vEl.style.display = "block"; vEl.style.marginTop = "2px"; vEl.style.color = "var(--bx-text)";
        d.append(lEl, vEl);
        if (sub) {
          const sEl = el("small", "sd-yr-num", sub); sEl.style.fontSize = "11px"; sEl.style.color = "var(--sd-yr-muted)"; sEl.style.display = "block"; sEl.style.marginTop = "2px";
          d.append(sEl);
        }
        return d;
      };
      const playedFromAdded = allBought.filter((g) => g.totalMins > 0).length;
      const blurCls = pref.hideMoney ? " sd-yr-money is-blur" : " sd-yr-money";
      sStrip.append(miniBox(T.gtBought, String(allBought.length) + " " + T.games, playedFromAdded + " " + (TR ? "oynandı" : "played")));
      if (m.spend && m.spend.hasRows) {
        const netTxt = fmtCurMap(m.spend.netByCur);
        const savTxt = fmtCurMap(m.spend.savedByCur);
        const spPct = calcSavedPct(m.spend);
        const netSingle = sumCurMap(m.spend.netByCur);
        const spBox = miniBox(T.sC1, netTxt, m.spend.purchaseCnt + " " + (TR ? "işlem" : "purchases"), blurCls);
        if (!netSingle) spBox.querySelector("b").style.fontSize = "14px";
        sStrip.append(
          spBox,
          miniBox(T.sC2, savTxt, spPct > 0 ? ("-" + spPct + "%") : "", blurCls),
          miniBox(T.sAvgHr, m.hasReplay && m.totalSec > 0 && netSingle ? fmtMoneyRaw(netSingle.v / (m.totalSec / 3600), netSingle.cur) + T.perHr : T.noData, m.hasReplay ? fmtHours(m.totalSec) + " " + T.hr : "", blurCls)
        );
      } else {
        const unplayedAdded = allBought.length - playedFromAdded;
        sStrip.append(
          miniBox(T.sC1, T.noData, histEnabled() ? (histBusy ? T.refreshing : T.noData) : (TR ? "Harcama bölümünden aç" : "Turn on under Spending")),
          miniBox(T.bStages[3], String(unplayedAdded) + " " + T.games, Math.round((unplayedAdded / allBought.length) * 100) + "%")
        );
      }
      card.append(sStrip);

      const byMo = Array.from({ length: 12 }, () => []);
      allBought.forEach((g) => {
        const mo = g.buyTs > 0 ? new Date(g.buyTs * 1000).getMonth() : -1;
        if (mo >= 0 && mo < 12) byMo[mo].push(g);
      });
      const mStrip = el("div", "sd-yr-tl-months");
      const bAll = el("button", "sd-yr-pill" + (state.gBoughtMonth === -1 ? " is-on" : ""), T.gAllMonths + " (" + allBought.length + ")");
      bAll.type = "button";
      bAll.addEventListener("click", () => { state.gBoughtMonth = -1; state.gLimit = 40; fillGamesCard(card, m); });
      mStrip.append(bAll);
      byMo.forEach((arr, mo) => {
        const b = el("button", "sd-yr-pill" + (state.gBoughtMonth === mo ? " is-on" : "") + (!arr.length ? " is-zero" : ""), T.months[mo] + (arr.length ? " (" + arr.length + ")" : ""));
        b.type = "button";
        if (arr.length) b.addEventListener("click", () => { state.gBoughtMonth = mo; state.gLimit = 100; fillGamesCard(card, m); });
        mStrip.append(b);
      });
      card.append(mStrip);

      const activeList = state.gBoughtMonth >= 0 ? (byMo[state.gBoughtMonth] || []) : allBought;
      const validKeys = ["name", "date", "paid", "time", "cph"];
      if (validKeys.indexOf(state.gSortKey) < 0) { state.gSortKey = "date"; state.gSortDir = -1; }
      const sorted = sortRows(activeList, state.gSortKey, state.gSortDir);
      const groupByMonth = state.gBoughtMonth === -1 && state.gSortKey === "date";

      const tw = el("div", "sd-yr-table-wrap");
      const tbl = el("table", "sd-yr-table");
      const thead = el("thead");
      const hr = el("tr");
      hr.append(
        makeSortTh(T.colGame, "name", false),
        makeSortTh(T.colDate, "date", true),
        makeSortTh(T.colPaid, "paid", true),
        makeSortTh(T.colTime, "time", true),
        makeSortTh(T.colVal, "cph", true)
      );
      thead.append(hr);
      const tbody = el("tbody");

      const appendBoughtRow = (g) => {
        const tr = el("tr");
        const td1 = el("td");
        const gm = el("div", "sd-yr-gmini");
        const img = el("img"); img.src = headerArt(g.id); img.alt = ""; img.loading = "lazy";
        gm.append(img, el("b", "", g.name));
        addNameBadges(gm, g, false, false);
        td1.append(gm);

        const dtStr = g.buyTs > 0 ? new Date(g.buyTs * 1000).toLocaleDateString(NUM, { day: "numeric", month: "short" }) : "–";
        const tdPaid = el("td", "is-r");
        if (g.paid) {
          tdPaid.append(el("span", "sd-yr-money" + (pref.hideMoney ? " is-blur" : ""), fmtMoney(g.paid.paid, g.paid.cur)));
          if (g.paid.disc > 0) tdPaid.append(document.createTextNode(" "), el("span", "sd-yr-badge is-green", "-" + g.paid.disc + "%"));
        } else tdPaid.textContent = "–";

        const dispSec = g.totalMins > 0 ? g.totalMins * 60 : g.yearSec;
        const tdTime = el("td", "is-r", dispSec > 0 ? fmtHours(dispSec) + " " + T.hr : "–");
        const cph = cphVal(g);
        const tdVal = el("td", "is-r sd-yr-money" + (pref.hideMoney ? " is-blur" : ""), cph != null ? fmtMoney(cph, g.paid.cur) + T.perHr : "–");

        tr.append(td1, el("td", "is-r", dtStr), tdPaid, tdTime, tdVal);
        tr.addEventListener("click", () => openGame(g.id));
        tbody.append(tr);
      };

      const visible = sorted.slice(0, state.gLimit);
      let lastMo = -1;
      visible.forEach((g) => {
        if (groupByMonth && g.buyTs > 0) {
          const mo = new Date(g.buyTs * 1000).getMonth();
          if (mo !== lastMo) {
            lastMo = mo;
            const moList = byMo[mo] || [];
            const moSpent = {};
            moList.forEach((x) => { if (x.paid && x.paid.cur && x.paid.paid > 0) moSpent[x.paid.cur] = (moSpent[x.paid.cur] || 0) + x.paid.paid; });
            const moMoney = fmtCurMap(moSpent);
            const gtr = el("tr", "sd-yr-mgrp");
            const gtd = el("td");
            gtd.colSpan = 5;
            const gRow = el("div", "sd-yr-mgrp-in");
            gRow.append(el("b", "", T.monthsFull[mo] + " " + state.year + " · " + moList.length + " " + T.games));
            if (moMoney !== T.noData) gRow.append(el("span", "sd-yr-num sd-yr-money" + (pref.hideMoney ? " is-blur" : ""), moMoney));
            gtd.append(gRow);
            gtr.append(gtd);
            tbody.append(gtr);
          }
        }
        appendBoughtRow(g);
      });

      tbl.append(thead, tbody);
      tw.append(tbl);
      card.append(tw);

      if (sorted.length > visible.length) {
        const more = el("button", "sd-yr-btn", T.gShowMore(sorted.length - visible.length));
        more.type = "button";
        more.style.alignSelf = "center";
        more.addEventListener("click", () => { state.gLimit += 60; fillGamesCard(card, m); });
        card.append(more);
      }
      return;
    }

    let baseList = state.gameTab === "perfect"
      ? m.topGames.filter((g) => g.isPerfect)
      : m.topGames.slice();
    baseList.sort((a, b) => dispMins(b) - dispMins(a));

    if (!baseList.length) {
      card.append(el("div", "sd-yr-empty", T.noData));
      return;
    }

    const top3 = el("div", "sd-yr-top3");
    baseList.slice(0, 3).forEach((g, idx) => {
      const c = el("div", "sd-yr-gcard");
      const art = el("div", "sd-yr-gcard-art");
      art.style.backgroundImage = 'url("' + headerArt(g.id) + '")';
      heroArt(g.id).then((u) => { art.style.backgroundImage = 'url("' + u + '"), url("' + headerArt(g.id) + '")'; });
      const topBadges = el("div", "sd-yr-row");
      topBadges.append(el("span", "sd-yr-gcard-rank", "#" + (idx + 1) + (g.share ? " · " + g.share.toFixed(1) + "%" : "")));
      if (g.relYear === state.year) topBadges.append(el("span", "sd-yr-badge is-sky", T.gTagRel(state.year)));
      if (g.buyTs > 0 && new Date(g.buyTs * 1000).getFullYear() === state.year) topBadges.append(el("span", "sd-yr-badge is-green", T.gTagBought));
      art.append(topBadges, el("div", "sd-yr-gcard-name", g.name));

      const body = el("div", "sd-yr-gcard-body");
      const r1 = el("div", "");
      r1.style.display = "flex"; r1.style.justifyContent = "space-between"; r1.style.alignItems = "baseline";
      const dispSec = g.totalMins > 0 ? g.totalMins * 60 : g.yearSec;
      const hrsWrap = el("div", "");
      const hrsEl = el("b", "sd-yr-num", fmtHours(dispSec) + " " + T.hr); hrsEl.style.fontSize = "18px"; hrsEl.style.color = "var(--bx-text)";
      hrsWrap.append(hrsEl);
      if (g.yearSec > 0 && g.totalMins > 0 && Math.abs(g.totalMins - g.yearSec / 60) >= 60) {
        const yrNote = el("span", "sd-yr-num", " · " + state.year + ": " + fmtHours(g.yearSec) + " " + T.hr);
        yrNote.style.fontSize = "11px"; yrNote.style.color = "var(--sd-yr-muted)";
        hrsWrap.append(yrNote);
      }
      r1.append(hrsWrap);
      body.append(r1);

      if (g.achTot > 0) {
        const ap = Math.round((g.achDone / g.achTot) * 100);
        const ar = el("div", "");
        ar.style.display = "flex"; ar.style.justifyContent = "space-between"; ar.style.color = "var(--sd-yr-muted)";
        ar.append(el("span", "", T.colAch), el("span", "sd-yr-num", g.achDone + "/" + g.achTot + " (" + ap + "%)"));
        const trk = el("div", "sd-yr-track");
        const fl = el("div", "sd-yr-fill" + (ap === 100 ? " is-gold" : "")); fl.style.width = ap + "%";
        trk.append(fl);
        body.append(ar, trk);
      }
      c.append(art, body);
      c.addEventListener("click", () => openGame(g.id));
      top3.append(c);
    });
    card.append(top3);

    const rest = baseList.slice(3);
    if (rest.length) {
      const validKeys = ["name", "time", "ach"];
      if (validKeys.indexOf(state.gSortKey) < 0) { state.gSortKey = "time"; state.gSortDir = -1; }
      const sortedRest = sortRows(rest, state.gSortKey, state.gSortDir);
      const visible = sortedRest.slice(0, state.gLimit);

      const tw = el("div", "sd-yr-table-wrap");
      const tbl = el("table", "sd-yr-table is-compact");
      const thead = el("thead");
      const hr = el("tr");
      hr.append(
        makeSortTh(T.colGame, "name", false),
        makeSortTh(T.colTime, "time", true),
        makeSortTh(T.colAch, "ach", true)
      );
      thead.append(hr);
      const tbody = el("tbody");
      visible.forEach((g) => {
        const tr = el("tr");
        const td1 = el("td");
        const gm = el("div", "sd-yr-gmini");
        const img = el("img"); img.src = headerArt(g.id); img.alt = ""; img.loading = "lazy";
        gm.append(img, el("b", "", g.name));
        addNameBadges(gm, g, true, true);
        td1.append(gm);

        const dispSec = g.totalMins > 0 ? g.totalMins * 60 : g.yearSec;
        const tdTime = el("td", "is-r", fmtHours(dispSec) + " " + T.hr);
        if (g.yearSec > 0 && g.totalMins > 0 && Math.abs(g.totalMins - g.yearSec / 60) >= 60) {
          tdTime.title = state.year + ": " + fmtHours(g.yearSec) + " " + T.hr + " · " + (TR ? "Toplam: " : "Total: ") + fmtHours(g.totalMins * 60) + " " + T.hr;
        }
        const tdAch = el("td", "is-r", g.achTot > 0 ? (g.achDone + "/" + g.achTot) : "–");
        if (g.isPerfect) tdAch.style.color = "var(--sd-yr-gold)";

        tr.append(td1, tdTime, tdAch);
        tr.addEventListener("click", () => openGame(g.id));
        tbody.append(tr);
      });
      tbl.append(thead, tbody);
      tw.append(tbl);
      card.append(tw);

      if (sortedRest.length > visible.length) {
        const more = el("button", "sd-yr-btn", T.gShowMore(sortedRest.length - visible.length));
        more.type = "button";
        more.style.alignSelf = "center";
        more.addEventListener("click", () => { state.gLimit += 40; fillGamesCard(card, m); });
        card.append(more);
      }
    }
  }

  function buildAchSection(m) {
    const card = el("section", "sd-yr-card");
    card.id = "sd-yr-ach";
    const head = el("div", "sd-yr-card-head");
    const hT = el("div");
    const achWait = achBusy && !m.achCount;
    const achSub = el("p", "", achWait ? (achStatus || T.achScanning) : T.aSub);
    achSub.id = "sd-yr-ach-sub";
    hT.append(el("h2", "", T.aTitle), achSub);
    head.append(hT);
    if (window.__sdAchPage && typeof window.__sdAchPage.open === "function") {
      const btn = el("button", "sd-yr-btn", T.openAch);
      btn.type = "button";
      btn.addEventListener("click", () => { close(); window.__sdAchPage.open(); });
      head.append(btn);
    }
    card.append(head);

    const fl = el("div", "sd-yr-g2");
    const bookend = (lbl, u, gold) => {
      const box = el("div", "sd-yr-subcard");
      const lb = el("div", "", lbl);
      lb.style.fontSize = "12px"; lb.style.fontWeight = "600"; lb.style.marginBottom = "6px";
      lb.style.color = gold ? "var(--sd-yr-gold)" : "var(--sd-yr-accent)";
      box.append(lb);
      if (!u) { box.append(el("div", "", T.noData)); return box; }
      const row = el("div", "sd-yr-item-l");
      if (u.icon) { const ic = el("img", "sd-yr-item-ico"); ic.src = u.icon; ic.alt = ""; ic.loading = "lazy"; row.append(ic); }
      const txt = el("div", "sd-yr-item-txt");
      const ds = new Date(u.ts * 1000).toLocaleDateString(NUM, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
      txt.append(el("b", "", u.name), el("small", "", gameName(u.appid) + " · " + ds + (u.rate > 0 ? " · " + u.rate.toFixed(1) + "%" : "")));
      row.append(txt);
      box.append(row);
      box.style.cursor = "pointer";
      box.addEventListener("click", () => openGame(u.appid));
      return box;
    };
    fl.append(bookend(T.firstAch, m.firstAch, false), bookend(T.lastAch, m.lastAch, true));
    card.append(fl);

    const g12 = el("div", "sd-yr-grid-12");
    const cRare = el("div", "sd-yr-c7 sd-yr-list");
    cRare.append(el("div", "", T.rareHead));
    cRare.firstChild.style.fontSize = "12px"; cRare.firstChild.style.fontWeight = "700"; cRare.firstChild.style.color = "var(--sd-yr-muted)";
    if (!m.rarestAch.length) cRare.append(el("div", "sd-yr-empty", T.noData));
    m.rarestAch.forEach((a) => {
      const it = el("div", "sd-yr-item is-click");
      const l = el("div", "sd-yr-item-l");
      if (a.icon) { const ic = el("img", "sd-yr-item-ico"); ic.src = a.icon; ic.alt = ""; ic.loading = "lazy"; l.append(ic); }
      const txt = el("div", "sd-yr-item-txt");
      txt.append(el("b", "", a.name), el("small", "", gameName(a.appid) + " · " + new Date(a.ts * 1000).toLocaleDateString(NUM, { day: "numeric", month: "short" })));
      l.append(txt);
      it.append(l, el("span", "sd-yr-badge is-gold", a.rate.toFixed(1) + "%"));
      it.addEventListener("click", () => openGame(a.appid));
      cRare.append(it);
    });

    const cPerf = el("div", "sd-yr-c5 sd-yr-list");
    cPerf.append(el("div", "", T.perfHead + " (" + m.perfectThisYear.length + ")"));
    cPerf.firstChild.style.fontSize = "12px"; cPerf.firstChild.style.fontWeight = "700"; cPerf.firstChild.style.color = "var(--sd-yr-muted)";
    if (!m.perfectThisYear.length) cPerf.append(el("div", "sd-yr-empty", T.noData));
    m.perfectThisYear.slice(0, 6).forEach((p) => {
      const it = el("div", "sd-yr-item is-click");
      const txt = el("div", "sd-yr-item-txt");
      txt.append(el("b", "", gameName(p.appid)), el("small", "", new Date(p.ts * 1000).toLocaleDateString(NUM, { day: "numeric", month: "short" }) + " · " + fmtHours(p.mins * 60) + " " + T.hr));
      it.append(txt, el("span", "sd-yr-badge is-gold", p.u + "/" + p.n));
      it.addEventListener("click", () => openGame(p.appid));
      cPerf.append(it);
    });

    g12.append(cRare, cPerf);
    card.append(g12);
    return card;
  }

  function buildSpendingSection(m) {
    const card = el("section", "sd-yr-card");
    card.id = "sd-yr-spend";
    const head = el("div", "sd-yr-card-head");
    const hT = el("div");
    hT.append(el("h2", "", T.sTitle), el("p", "", T.sSub));
    head.append(hT);
    card.append(head);

    const sw = el("button", "sd-yr-btn", histEnabled() ? T.sTurnOff : T.sTurnOn);
    sw.type = "button";
    sw.addEventListener("click", () => {
      pref.hist = !histEnabled();
      savePref();
      yearModels = {};
      if (pref.hist) loadYear(state.year, false); else recomputeAndRender();
    });
    head.append(sw);
    if (!histEnabled()) {
      card.append(el("div", "sd-yr-empty", T.sOff));
      return card;
    }
    if (histBusy && (!m.spend || !m.spend.hasRows)) {
      card.append(el("div", "sd-yr-empty", T.sLoading));
      return card;
    }
    if (histErr && (!m.spend || !m.spend.hasRows)) {
      card.append(el("div", "sd-yr-empty", T.sErr));
      return card;
    }
    const s = m.spend;
    if (!s || !s.hasRows) {
      card.append(el("div", "sd-yr-empty", T.noData));
      return card;
    }

    const blurCls = pref.hideMoney ? " is-blur" : "";
    const fxHint = fxNoteStr();
    if (fxHint) {
      const subP = card.querySelector(".sd-yr-card-head p");
      if (subP) subP.textContent = T.sSub + " · " + fxHint;
    }
    const g4 = el("div", "sd-yr-g4 sd-yr-spend-kpis");
    const kvRow = (k, v, cls) => {
      const r = el("div", "sd-yr-sp-kv");
      r.append(el("span", "", k), el("b", "sd-yr-num" + (cls ? " " + cls : ""), v));
      return r;
    };

    const netTxt = fmtCurMap(s.netByCur);
    const savTxt = fmtCurMap(s.savedByCur);
    const origTxt = fmtCurMap(s.origByCur);
    const finTxt = fmtCurMap(s.finByCur);
    const underTxt = fmtCurMap(s.underByCur);
    const spPct = calcSavedPct(s);

    const c1 = el("div", "sd-yr-subcard sd-yr-sp-card");
    c1.append(el("div", "sd-yr-sp-lbl", T.sC1), el("div", "sd-yr-num sd-yr-sp-val sd-yr-money" + blurCls, netTxt));
    const b1 = el("div", "sd-yr-sp-rows");
    const taxTxt = fmtCurMap(s.taxByCur), giftTxt = fmtCurMap(s.giftByCur), mktTxt = fmtCurMap(s.marketByCur), refTxt = fmtCurMap(s.refundByCur);
    if (taxTxt !== T.noData) b1.append(kvRow(T.sTax, taxTxt, "sd-yr-money" + blurCls));
    if (giftTxt !== T.noData) b1.append(kvRow(T.sGift, giftTxt, "sd-yr-money" + blurCls));
    if (mktTxt !== T.noData) b1.append(kvRow(T.sMarket, mktTxt, "sd-yr-money" + blurCls));
    if (refTxt !== T.noData) b1.append(kvRow(T.sRefund, "-" + refTxt, "sd-yr-money" + blurCls));
    if (b1.children.length) c1.append(b1);

    const c2 = el("div", "sd-yr-subcard sd-yr-sp-card");
    const c2Head = el("div", "sd-yr-sp-top");
    c2Head.append(el("div", "sd-yr-sp-lbl", T.sC2));
    if (spPct > 0) c2Head.append(el("span", "sd-yr-badge is-green", "-" + spPct + "%"));
    c2.append(c2Head, el("div", "sd-yr-num sd-yr-sp-val sd-yr-money" + blurCls, savTxt));
    const b2 = el("div", "sd-yr-sp-rows");
    if (origTxt && origTxt !== T.noData) b2.append(kvRow(T.sListPrice, origTxt, "sd-yr-money" + blurCls));
    if (finTxt && finTxt !== T.noData) b2.append(kvRow(T.sPaidPrice, finTxt, "sd-yr-money" + blurCls));
    if (spPct > 0) b2.append(el("div", "sd-yr-sp-note", T.sOffList(spPct)));
    if (b2.children.length) c2.append(b2);

    const tc = activeTargetCur();
    let topExp = s.mostExp;
    if (tc && s.mostExpList && s.mostExpList.length > 1) {
      topExp = s.mostExpList.slice().sort((a, b) => convertAmt(b.paid, b.cur, tc).v - convertAmt(a.paid, a.cur, tc).v)[0];
    }
    const c3 = el("div", "sd-yr-subcard sd-yr-sp-card" + (topExp && topExp.appid ? " is-click" : ""));
    const mostExpVal = topExp
      ? (topExp.multi ? (s.mostExpList || []).map((x) => fmtMoney(x.paid, x.cur)).join(" · ") : fmtMoney(topExp.paid, topExp.cur))
      : T.noData;
    c3.append(el("div", "sd-yr-sp-lbl", T.sC3), el("div", "sd-yr-num sd-yr-sp-val sd-yr-money" + blurCls, mostExpVal));
    if (topExp) {
      const nm = el("div", "sd-yr-sp-name", topExp.name);
      nm.title = topExp.name;
      c3.append(nm);
      if (topExp.ts) {
        const dtStr = new Date(topExp.ts * 1000).toLocaleDateString(NUM, { day: "numeric", month: "short", year: "numeric" });
        c3.append(el("div", "sd-yr-sp-note", dtStr + (topExp.disc > 0 ? " · -" + topExp.disc + "%" : "")));
      }
      if (topExp.appid) c3.addEventListener("click", () => openGame(topExp.appid));
    } else {
      c3.append(el("div", "sd-yr-sp-note", T.noData));
    }

    const c4 = el("div", "sd-yr-subcard sd-yr-sp-card");
    c4.append(el("div", "sd-yr-sp-lbl", T.sC4));
    const discList = el("div", "sd-yr-sp-discs");
    const addDiscRow = (lbl, rec, cls) => {
      const r = el("div", "sd-yr-sp-drow" + (rec && rec.appid ? " is-click" : ""));
      const headR = el("div", "sd-yr-sp-dhead");
      const rightR = el("div", "sd-yr-sp-dright");
      if (rec && rec.paid != null && rec.cur) {
        rightR.append(el("span", "sd-yr-num sd-yr-sp-dprice sd-yr-money" + blurCls, fmtMoney(rec.paid, rec.cur)));
      }
      rightR.append(el("span", "sd-yr-badge " + cls, rec ? ("-" + rec.disc + "%") : "–"));
      headR.append(el("span", "", lbl), rightR);
      const nameR = el("b", "", rec ? rec.name : T.noData);
      if (rec) nameR.title = rec.name;
      r.append(headR, nameR);
      if (rec && rec.appid) r.addEventListener("click", () => openGame(rec.appid));
      discList.append(r);
    };
    addDiscRow(T.sHighDisc, s.maxDisc, "is-green");
    addDiscRow(T.sLowDisc, s.minDisc, "is-muted");
    c4.append(discList);

    g4.append(c1, c2, c3, c4);
    card.append(g4);

    const g12 = el("div", "sd-yr-grid-12");
    const cBest = el("div", "sd-yr-c7 sd-yr-subcard sd-yr-list");
    cBest.append(el("b", "", T.sBest));
    const bestArr = tc ? s.bestValue.slice().sort((a, b) => convertAmt(a.cph, a.cur, tc).v - convertAmt(b.cph, b.cur, tc).v) : s.bestValue;
    if (!bestArr.length) cBest.append(el("div", "sd-yr-empty", T.noData));
    bestArr.forEach((v, i) => {
      const it = el("div", "sd-yr-item is-click");
      const txt = el("div", "sd-yr-item-txt");
      txt.append(el("b", "", (i + 1) + ". " + v.name), el("small", "sd-yr-num sd-yr-money" + blurCls, fmtMoney(v.paid, v.cur) + " · " + v.hrs.toLocaleString(NUM, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " " + T.hr));
      it.append(txt, el("span", "sd-yr-badge is-green sd-yr-money" + blurCls, fmtMoney(v.cph, v.cur) + T.perHr));
      it.addEventListener("click", () => openGame(v.appid));
      cBest.append(it);
    });

    const cUnder = el("div", "sd-yr-c5 sd-yr-subcard sd-yr-list");
    const uHead = el("div", ""); uHead.style.display = "flex"; uHead.style.justifyContent = "space-between"; uHead.style.alignItems = "center";
    uHead.append(el("b", "", T.sUnder), el("span", "sd-yr-badge is-rose sd-yr-money" + blurCls, underTxt));
    cUnder.append(uHead);
    const underArr = tc ? s.underplayed.slice().sort((a, b) => convertAmt(b.paid, b.cur, tc).v - convertAmt(a.paid, a.cur, tc).v) : s.underplayed;
    if (!underArr.length) cUnder.append(el("div", "sd-yr-empty", T.noData));
    underArr.forEach((u) => {
      const it = el("div", "sd-yr-item is-click");
      const txt = el("div", "sd-yr-item-txt");
      txt.append(el("b", "", u.name), el("small", "sd-yr-num", u.hrs.toLocaleString(NUM, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " " + T.hr));
      it.append(txt, el("span", "sd-yr-num sd-yr-money" + blurCls, fmtMoney(u.paid, u.cur)));
      it.addEventListener("click", () => openGame(u.appid));
      cUnder.append(it);
    });
    const netSingle = sumCurMap(s.netByCur);
    if (m.hasReplay && m.totalSec > 0 && netSingle) {
      const avg = el("div", "sd-yr-mfoot");
      avg.append(el("span", "", T.sAvgHr), el("b", "sd-yr-num sd-yr-money" + blurCls, fmtMoneyRaw(netSingle.v / (m.totalSec / 3600), netSingle.cur) + T.perHr));
      cUnder.append(avg);
    }

    g12.append(cBest, cUnder);
    card.append(g12);
    return card;
  }

  function buildBacklogSection(m) {
    const card = el("section", "sd-yr-card");
    card.id = "sd-yr-backlog";
    const head = el("div", "sd-yr-card-head");
    const hT = el("div");
    hT.append(el("h2", "", T.bTitle), el("p", "", T.bSub));

    const cols = getUserCollections();
    const selWrap = el("div", "sd-yr-row");
    selWrap.append(el("span", "", T.bPick));
    selWrap.firstChild.style.fontSize = "12px"; selWrap.firstChild.style.color = "var(--sd-yr-muted)";
    const sel = el("select", "sd-yr-select");
    const optAuto = el("option", "", T.bAuto); optAuto.value = "auto";
    sel.append(optAuto);
    cols.forEach((c) => {
      const o = el("option", "", c.name + " (" + c.apps.length + ")");
      o.value = c.id;
      sel.append(o);
    });
    if (pref.backlog === "auto") {
      const autoBl = cols.find((c) => /backlog/i.test(c.name));
      if (autoBl) pref.backlog = autoBl.id;
    }
    sel.value = cols.some((c) => c.id === pref.backlog) ? pref.backlog : "auto";
    sel.addEventListener("change", () => { pref.backlog = sel.value; state.pickOff = 0; savePref(); render(); });
    selWrap.append(sel);
    head.append(hT, selWrap);
    card.append(head);

    const pickedCol = cols.find((c) => c.id === sel.value);
    const pool = pickedCol ? pickedCol.apps : getVisibleOwnedGames().filter((a) => !(Number(a.minutes_playtime_forever) > 0));
    const touchedThisYear = pool.filter((a) => m.playedAppSet.has(a.appid)).length;
    const unplayedInPool = pool.filter((a) => !(Number(a.minutes_playtime_forever) > 0));

    const funnelSource = pickedCol ? pool : m.owned.filter((a) => a.rt_purchased_time > 0 && new Date(a.rt_purchased_time * 1000).getFullYear() === state.year);
    const colFunnel = [0, 0, 0, 0];
    for (const a of funnelSource) {
      const p = m.progMap.get(a.appid);
      const mins = Number(a.minutes_playtime_forever) || 0;
      if (p && p.n > 0 && p.u >= p.n) colFunnel[0]++;
      else if (mins >= 600) colFunnel[1]++;
      else if (mins > 0) colFunnel[2]++;
      else colFunnel[3]++;
    }
    const colRescues = pickedCol
      ? pool.filter((a) => {
          const pt = Number(a.rt_purchased_time) || 0;
          return pt > 0 && new Date(pt * 1000).getFullYear() < state.year && m.playedAppSet.has(a.appid) && (Number(a.minutes_playtime_forever) || 0) >= 60;
        }).map((a) => ({ appid: a.appid, boughtYear: new Date(a.rt_purchased_time * 1000).getFullYear(), mins: Number(a.minutes_playtime_forever) || 0 }))
          .sort((a, b) => b.mins - a.mins)
      : m.rescues;

    const candidates = unplayedInPool.filter((a) => a.app_type === 1).map((a) => {
      const h = m.hltbDb[a.appid] && m.hltbDb[a.appid].d;
      const hm = h ? Number(h.comp_main || h.main || h.gameplayMain || 0) : 0;
      const hltbH = hm > 200 ? Math.round(hm / 3600) : Math.round(hm);
      const rs = window.sdRating && window.sdSteamScore ? window.sdSteamScore.of(a) : null, rev = rs ? rs.v : 0;
      const rank = (hltbH > 0 && hltbH <= 18 ? 100 : 0) + rev;
      return { id: a.appid, name: gameName(a.appid), hltb: hltbH, rev, rank };
    }).sort((a, b) => b.rank - a.rank);

    const g12 = el("div", "sd-yr-grid-12");

    const cLeft = el("div", "sd-yr-c6 sd-yr-list");
    const cSum = el("div", "sd-yr-subcard");
    const cRow = el("div", ""); cRow.style.display = "grid"; cRow.style.gridTemplateColumns = "repeat(3, minmax(0, 1fr))"; cRow.style.gap = "8px";
    const kMini = (l, v, col) => {
      const d = el("div", "");
      const ls = el("div", "", l); ls.style.fontSize = "11px"; ls.style.color = "var(--sd-yr-muted)";
      const vs = el("b", "sd-yr-num", String(v)); vs.style.fontSize = "18px"; vs.style.color = col || "var(--bx-text)";
      d.append(ls, vs);
      return d;
    };
    cRow.append(kMini(T.bTotal, pool.length), kMini(T.bCleared, touchedThisYear, "var(--sd-yr-accent)"), kMini(T.bRemain, unplayedInPool.length, "var(--sd-yr-gold)"));
    cSum.append(cRow);
    cLeft.append(cSum);

    const sBox = el("div", "sd-yr-subcard sd-yr-list");
    const sh = el("div", ""); sh.style.display = "flex"; sh.style.justifyContent = "space-between"; sh.style.alignItems = "center";
    sh.append(el("b", "", T.bSuggest));
    const roll = el("button", "sd-yr-btn", T.bRoll);
    roll.type = "button";
    roll.addEventListener("click", () => { state.pickOff = (state.pickOff + 3) % Math.max(1, Math.min(30, candidates.length)); render(); });
    sh.append(roll);
    sBox.append(sh);
    const slice = candidates.slice(state.pickOff, state.pickOff + 3);
    if (!slice.length) sBox.append(el("div", "sd-yr-empty", T.noData));
    slice.forEach((p) => {
      const it = el("div", "sd-yr-item is-click");
      const txt = el("div", "sd-yr-item-txt");
      txt.append(el("b", "", p.name));
      const badges = el("div", "sd-yr-row");
      if (p.hltb > 0) badges.append(el("span", "sd-yr-badge is-muted", "HLTB " + p.hltb + " " + T.hr));
      if (p.rev > 0) {
        const R = window.sdRating, b = el("span", "sd-yr-badge is-muted sd-yr-score");
        b.innerHTML = R.face(R.level(p.rev), false, true);
        b.append(R.paint(el("b", "", R.num(p.rev)), p.rev, false));
        badges.append(b);
      }
      it.append(txt, badges);
      it.addEventListener("click", () => openGame(p.id));
      sBox.append(it);
    });
    cLeft.append(sBox);

    const cRight = el("div", "sd-yr-c6 sd-yr-list");
    const funBox = el("div", "sd-yr-subcard sd-yr-list");
    const fHead = el("div", ""); fHead.style.display = "flex"; fHead.style.justifyContent = "space-between"; fHead.style.fontSize = "12px";
    const funTitle = pickedCol ? (pickedCol.name + " · " + (TR ? "Durum dağılımı" : "Status breakdown")) : T.bFunnelLbl;
    fHead.append(el("span", "", funTitle), el("b", "sd-yr-num", funnelSource.length + " " + T.games));
    const fBar = el("div", "sd-yr-funnel");
    const fCols = ["var(--sd-yr-gold)", "var(--accent, #785589)", "color-mix(in srgb, var(--accent, #785589) 45%, transparent)", "var(--sd-yr-line)"];
    const fTot = funnelSource.length || 1;
    colFunnel.forEach((cnt, i) => {
      const segDiv = el("div");
      segDiv.style.width = ((cnt / fTot) * 100) + "%";
      segDiv.style.background = fCols[i];
      fBar.append(segDiv);
    });
    const fLeg = el("div", "sd-yr-g4");
    colFunnel.forEach((cnt, i) => {
      const it = el("div", "");
      const lb = el("div", "", T.bStages[i]); lb.style.fontSize = "11px"; lb.style.color = "var(--sd-yr-muted)";
      const vl = el("b", "sd-yr-num", String(cnt)); vl.style.color = "var(--bx-text)";
      it.append(lb, vl);
      fLeg.append(it);
    });
    funBox.append(fHead, fBar, fLeg);
    cRight.append(funBox);

    const rBox = el("div", "sd-yr-subcard sd-yr-list");
    rBox.append(el("b", "", T.bRescue));
    if (!colRescues.length) rBox.append(el("div", "sd-yr-empty", T.noData));
    colRescues.slice(0, 3).forEach((r) => {
      const it = el("div", "sd-yr-item is-click");
      const txt = el("div", "sd-yr-item-txt");
      txt.append(el("b", "", gameName(r.appid)), el("small", "", "(" + r.boughtYear + ")"));
      it.append(txt, el("span", "sd-yr-badge", fmtHours(r.mins * 60) + " " + T.hr));
      it.addEventListener("click", () => openGame(r.appid));
      rBox.append(it);
    });
    cRight.append(rBox);

    g12.append(cLeft, cRight);
    card.append(g12);
    return card;
  }

  function visLabel(v) {
    return v === 0 ? T.visPublic : v === 1 ? T.visFriends : v === 2 ? T.visHidden : T.visUnlisted;
  }

  function buildTimelineEvents(m, shots, filter) {
    const evs = [];
    const yr = m.year;
    const add = (ev) => {
      const dt = new Date(ev.ts * 1000);
      ev.mo = dt.getMonth();
      ev.dayLabel = dt.toLocaleDateString(NUM, { day: "numeric", month: "short" });
      evs.push(ev);
    };

    const wantAch = filter === "all" || filter === "ach";
    const wantMs = filter === "all" || filter === "milestone";
    const wantShot = filter === "all" || filter === "shot";

    const usedAchKeys = new Set();
    if (wantAch && m.firstAch) {
      const a = m.firstAch;
      usedAchKeys.add(a.appid + ":" + a.name);
      add({
        kind: "ach", cat: "ach", ts: a.ts, accent: "gold",
        title: a.name, sub: gameName(a.appid), desc: a.desc || "", rate: a.rate || 0,
        tag: T.tlFirstAch,
        badge: a.rate > 0 && a.rate < 10 ? a.rate.toFixed(1) + "%" : "",
        badgeCls: "is-gold", icon: a.icon, appid: a.appid,
      });
    }
    if (wantAch && m.lastAch && (!m.firstAch || m.lastAch.ts !== m.firstAch.ts || m.lastAch.name !== m.firstAch.name)) {
      const a = m.lastAch;
      usedAchKeys.add(a.appid + ":" + a.name);
      add({
        kind: "ach", cat: "ach", ts: a.ts, accent: "gold",
        title: a.name, sub: gameName(a.appid), desc: a.desc || "", rate: a.rate || 0,
        tag: T.tlLastAch,
        badge: a.rate > 0 && a.rate < 10 ? a.rate.toFixed(1) + "%" : "",
        badgeCls: "is-gold", icon: a.icon, appid: a.appid,
      });
    }

    if (wantAch && m.rarestAch && m.rarestAch.length) {
      const rareGames = new Set();
      let addedRare = 0;
      for (const a of m.rarestAch) {
        if (addedRare >= (filter === "ach" ? 10 : 4)) break;
        const k = a.appid + ":" + a.name;
        if (usedAchKeys.has(k)) continue;
        if (filter === "all" && rareGames.has(a.appid)) continue;
        usedAchKeys.add(k);
        rareGames.add(a.appid);
        addedRare++;
        add({
          kind: "ach", cat: "ach", ts: a.ts, accent: "gold",
          title: a.name, sub: gameName(a.appid), desc: a.desc || "", rate: a.rate || 0,
          tag: T.tlRare,
          badge: a.rate.toFixed(1) + "%",
          badgeCls: "is-gold", icon: a.icon, appid: a.appid,
        });
      }
    }

    if (wantMs && m.perfectThisYear && m.perfectThisYear.length) {
      m.perfectThisYear.slice(0, filter === "milestone" ? 12 : 6).forEach((p) => {
        const pid = p.appid || p.id;
        if (!pid) return;
        add({
          kind: "ms", cat: "milestone", ts: p.ts, accent: "gold",
          title: gameName(pid), sub: p.u + "/" + p.n + " " + T.mAch.toLowerCase(),
          tag: T.tlPerf, badge: TR ? "%100" : "100%", badgeCls: "is-gold",
          img: headerArt(pid), appid: pid,
        });
      });
    }

    const anchorGameTs = (appid, fallbackTs) => {
      let bestMo = -1, bestScore = 0;
      if (m.monthGames) {
        m.monthGames.forEach((arr, mo) => {
          const hit = arr.find((x) => x.id === appid);
          const sc = hit ? (hit.sec > 0 ? hit.sec : (hit.achCnt || 0)) : 0;
          if (sc > bestScore) { bestScore = sc; bestMo = mo; }
        });
      }
      if (bestMo >= 0) return Math.floor(new Date(yr, bestMo, 15, 12).getTime() / 1000);
      if (fallbackTs > 0 && new Date(fallbackTs * 1000).getFullYear() === yr) return fallbackTs;
      return Math.floor(new Date(yr, 5, 15, 12).getTime() / 1000);
    };

    const featuredMsGames = new Set();
    if (wantMs && m.topGames && m.topGames[0]) {
      const g0 = m.topGames[0];
      featuredMsGames.add(g0.id);
      const yrH = g0.yearSec > 0 ? fmtHours(g0.yearSec) + " " + T.hr : (fmtHours(g0.totalMins * 60) + " " + T.hr);
      const parts = [];
      if (g0.share > 0) parts.push(g0.share.toFixed(1) + "%");
      if (g0.totalMins > 0) parts.push(fmtHours(g0.totalMins * 60) + " " + T.hr + " " + T.tlTotal);
      add({
        kind: "ms", cat: "milestone", ts: anchorGameTs(g0.id, g0.lastTs), accent: "gold", goty: true,
        title: g0.name, sub: parts.join(" · ") || yrH,
        tag: T.tlGoty, badge: yrH, badgeCls: "is-gold",
        img: headerArt(g0.id), appid: g0.id,
      });
    }

    if (wantMs && m.topGames && m.topGames.length) {
      let big = [];
      if (m.hasReplay) {
        big = m.topGames.filter((g) => !featuredMsGames.has(g.id) && g.yearSec >= 360000);
        if (big.length < 2) big = m.topGames.filter((g) => !featuredMsGames.has(g.id) && g.yearSec >= 180000);
        if (big.length < 2) big = m.topGames.filter((g) => !featuredMsGames.has(g.id) && g.yearSec >= 108000);
      } else {
        big = m.topGames.filter((g) => !featuredMsGames.has(g.id) && g.totalMins >= 6000);
        if (big.length < 2) big = m.topGames.filter((g) => !featuredMsGames.has(g.id) && g.totalMins >= 3000);
      }
      big.slice(0, filter === "milestone" ? 7 : 3).forEach((g) => {
        featuredMsGames.add(g.id);
        const baseHrs = m.hasReplay ? Math.floor(g.yearSec / 3600) : Math.floor(g.totalMins / 60);
        const tier = baseHrs >= 100 ? Math.floor(baseHrs / 50) * 50 : (baseHrs >= 50 ? 50 : 30);
        const subTxt = m.hasReplay
          ? (yr + ": " + fmtHours(g.yearSec) + " " + T.hr + (g.totalMins > 0 && Math.abs(g.totalMins - g.yearSec / 60) >= 60 ? " · " + fmtHours(g.totalMins * 60) + " " + T.hr + " " + T.tlTotal : ""))
          : (fmtHours(g.totalMins * 60) + " " + T.hr + " " + T.tlTotal);
        add({
          kind: "ms", cat: "milestone", ts: anchorGameTs(g.id, g.lastTs), accent: "accent",
          title: g.name, sub: subTxt,
          tag: T.tlHours, badge: tier + "+ " + T.hr, badgeCls: "",
          img: headerArt(g.id), appid: g.id,
        });
      });
    }

    if (wantMs && m.rescues && m.rescues.length) {
      const rPick = m.rescues.find((r) => !featuredMsGames.has(r.appid)) || m.rescues[0];
      if (rPick && !featuredMsGames.has(rPick.appid)) {
        featuredMsGames.add(rPick.appid);
        const ov = overview(rPick.appid);
        const yrsGap = Math.max(1, yr - rPick.boughtYear);
        add({
          kind: "ms", cat: "milestone",
          ts: anchorGameTs(rPick.appid, ov ? Number(ov.rt_last_time_played) : 0),
          accent: "accent",
          title: gameName(rPick.appid),
          sub: rPick.boughtYear + " → " + yr + " · " + fmtHours(rPick.mins * 60) + " " + T.hr,
          tag: T.tlRescue, badge: yrsGap + " " + T.tlYrsLater, badgeCls: "",
          img: headerArt(rPick.appid), appid: rPick.appid,
        });
      }
    }

    if (wantMs && m.hasReplay) {
      let pkMo = 0;
      m.monthSec.forEach((s, i) => { if (s > m.monthSec[pkMo]) pkMo = i; });
      if (m.monthSec[pkMo] > 0) {
        const topG = m.monthGames[pkMo] && m.monthGames[pkMo][0];
        add({
          kind: "ms", cat: "milestone",
          ts: Math.floor(new Date(yr, pkMo, 18, 12).getTime() / 1000),
          accent: "accent",
          title: T.monthsFull[pkMo] + " " + yr,
          sub: topG ? ("#1 " + gameName(topG.id) + " · " + fmtHours(topG.sec) + " " + T.hr) : T.tlPeakMo,
          tag: T.tlPeakMo, badge: fmtHours(m.monthSec[pkMo]) + " " + T.hr, badgeCls: "",
          img: topG ? headerArt(topG.id) : "", appid: topG ? topG.id : 0,
        });
      }
    }

    if (wantMs && m.achBestDay && m.achBestDay.n >= 5) {
      const dayRec = m.achBestDay.games ? m.achBestDay : (m.achByDay && m.achByDay.get(m.achBestDay.dk));
      const gIds = dayRec && dayRec.games ? [...dayRec.games] : [];
      add({
        kind: "ms", cat: "milestone",
        ts: Math.floor(m.achBestDay.dt.getTime() / 1000) + 43200,
        accent: "gold",
        title: gIds.slice(0, 2).map(gameName).join(", ") || T.tlPeakDay,
        sub: m.achBestDay.dt.toLocaleDateString(NUM, { day: "numeric", month: "long" }),
        tag: T.tlPeakDay, badge: "+" + m.achBestDay.n + " " + T.mAch.toLowerCase(), badgeCls: "is-gold",
        img: gIds[0] ? headerArt(gIds[0]) : "", appid: gIds[0] || 0,
      });
    }
    if (wantMs && m.achBestStreak && m.achBestStreak.days >= 4) {
      const st = m.achBestStreak;
      const gIds = st.games ? [...st.games] : [];
      const rangeStr = st.startDt.toLocaleDateString(NUM, { day: "numeric", month: "short" }) + " – " + st.endDt.toLocaleDateString(NUM, { day: "numeric", month: "short" });
      add({
        kind: "ms", cat: "milestone",
        ts: Math.floor(st.endDt.getTime() / 1000) + 50400,
        accent: "gold",
        title: rangeStr,
        sub: gIds.length ? gIds.slice(0, 2).map(gameName).join(", ") : (st.days + " " + T.days),
        tag: T.tlStreak, badge: st.days + " " + T.days, badgeCls: "is-gold",
        img: gIds[0] ? headerArt(gIds[0]) : "", appid: gIds[0] || 0,
      });
    }

    if (wantMs && m.biggestHaulDay && m.biggestHaulDay.apps && m.biggestHaulDay.apps.length >= 4) {
      const hd = m.biggestHaulDay;
      const sorted = hd.apps.slice().sort((a, b) => (Number(b.minutes_playtime_forever) || 0) - (Number(a.minutes_playtime_forever) || 0) || (Number(b.review_percentage) || 0) - (Number(a.review_percentage) || 0));
      const headNames = sorted.slice(0, 2).map((a) => gameName(a.appid)).join(", ");
      const extra = sorted.length > 2 ? (" +" + (sorted.length - 2)) : "";
      add({
        kind: "ms", cat: "milestone",
        ts: Math.floor(hd.dt.getTime() / 1000) + 43200,
        accent: "green",
        title: headNames + extra,
        sub: hd.dt.toLocaleDateString(NUM, { day: "numeric", month: "long" }),
        tag: T.tlHaul, badge: "+" + sorted.length + " " + T.games, badgeCls: "is-green",
        img: sorted[0] ? headerArt(sorted[0].appid) : "", appid: sorted[0] ? sorted[0].appid : 0,
      });
    }
    if (wantMs && m.spend && m.spend.hasRows) {
      let dealName = "";
      if (m.spend.maxDisc && m.spend.maxDisc.disc >= 50 && m.spend.maxDisc.ts && new Date(m.spend.maxDisc.ts * 1000).getFullYear() === yr) {
        const md = m.spend.maxDisc;
        dealName = md.name;
        add({
          kind: "ms", cat: "milestone", ts: md.ts, accent: "green",
          title: md.name,
          sub: pref.hideMoney ? T.tlDeal : fmtMoney(md.paid, md.cur),
          tag: T.tlDeal, badge: "-" + md.disc + "%", badgeCls: "is-green",
          appid: 0, isMoney: true,
        });
      }
      const topBuys = m.spend.mostExpList || (m.spend.mostExp && !m.spend.mostExp.multi ? [m.spend.mostExp] : []);
      const tb = topBuys.find((x) => x && x.ts && new Date(x.ts * 1000).getFullYear() === yr && x.name !== dealName);
      if (tb) {
        add({
          kind: "ms", cat: "milestone", ts: tb.ts, accent: "green",
          title: tb.name,
          sub: pref.hideMoney ? T.tlTopBuy : fmtMoney(tb.paid, tb.cur),
          tag: T.tlTopBuy, badge: pref.hideMoney ? "•••" : fmtMoney(tb.paid, tb.cur), badgeCls: "is-green",
          img: tb.appid ? headerArt(tb.appid) : "", appid: tb.appid || 0, isMoney: true,
        });
      }
    }

    if (wantShot && shots && shots.length) {
      const byMo = Array.from({ length: 12 }, () => []);
      shots.forEach((s, idx) => {
        const mo = new Date(s.ts * 1000).getMonth();
        if (mo >= 0 && mo < 12) byMo[mo].push({ s, idx });
      });
      const perMo = filter === "shot" ? 4 : 2;
      byMo.forEach((arr) => {
        if (!arr.length) return;
        const ranked = arr.slice().sort((a, b) => {
          const sa = (a.s.vis === 0 ? 4 : 0) + (a.s.cap ? 3 : 0) + Math.min(3, a.s.views);
          const sb = (b.s.vis === 0 ? 4 : 0) + (b.s.cap ? 3 : 0) + Math.min(3, b.s.views);
          return sb - sa || a.s.ts - b.s.ts;
        });
        const picks = [];
        const seenGames = new Set();
        for (const it of ranked) {
          const gk = it.s.appid ? ("a:" + it.s.appid) : ("s:" + (it.s.name || it.s.pfid));
          if (!seenGames.has(gk)) { seenGames.add(gk); picks.push(it); }
          if (picks.length >= perMo) break;
        }
        if (picks.length < perMo && arr.length > picks.length) {
          for (const it of ranked) {
            if (picks.indexOf(it) < 0) picks.push(it);
            if (picks.length >= perMo) break;
          }
        }
        picks.forEach(({ s, idx }) => {
          add({
            kind: "shot", cat: "shot", ts: s.ts, accent: "sky",
            title: s.name || s.cap || "",
            sub: "", tag: "", badge: "", badgeCls: "",
            img: s.thumb || s.full, appid: s.appid, shot: s, shotIdx: idx,
          });
        });
      });
    }

    if ((filter === "all" || filter === "milestone") && m.monthGames) {
      const hasMo = new Set(evs.map((e) => e.mo));
      for (let mo = 0; mo < 12; mo++) {
        if (hasMo.has(mo)) continue;
        const topG = m.monthGames[mo] && m.monthGames[mo][0];
        if (!topG || !(topG.sec >= 1800 || topG.achCnt >= 2)) continue;
        add({
          kind: "ms", cat: "milestone",
          ts: Math.floor(new Date(yr, mo, 15, 12).getTime() / 1000),
          accent: topG.sec > 0 ? "accent" : "gold",
          title: gameName(topG.id),
          sub: T.monthsFull[mo] + " " + yr,
          tag: T.tlMonthTop,
          badge: topG.sec > 0 ? (fmtHours(topG.sec) + " " + T.hr) : ("+" + topG.achCnt + " " + T.mAch.toLowerCase()),
          badgeCls: topG.sec > 0 ? "" : "is-gold",
          img: headerArt(topG.id), appid: topG.id,
        });
      }
    }

    evs.sort((a, b) => a.ts - b.ts);
    return evs;
  }

  function buildMemoriesSection(m) {
    const sec = el("section", "sd-yr-mems-full");
    sec.id = "sd-yr-mems";
    const hWrap = el("div", "sd-yr-mems-in");
    const head = el("div", "sd-yr-card-head");
    const hT = el("div");
    hT.append(el("h2", "", T.memTitle), el("p", "", T.memSub));

    const ctrl = el("div", "sd-yr-row");
    const playBtn = el("button", "sd-yr-btn", T.tlPlay);
    playBtn.type = "button";
    playBtn.id = "sd-yr-ig-play";
    const seg = el("div", "sd-yr-seg");
    const box = el("div", "sd-yr-mems-body");
    box.id = "sd-yr-mems-box";

    [["all", T.memFAll], ["milestone", T.memFMilestone], ["ach", T.memFAch], ["shot", T.memFShot]].forEach(([k, lbl]) => {
      const b = el("button", "sd-yr-pill" + (state.memFilter === k ? " is-on" : ""), lbl);
      b.type = "button";
      b.addEventListener("click", () => {
        state.memFilter = k;
        seg.querySelectorAll(".sd-yr-pill").forEach((x) => x.classList.toggle("is-on", x === b));
        fillMemories(box, m);
      });
      seg.append(b);
    });
    ctrl.append(playBtn, seg);
    head.append(hT, ctrl);
    hWrap.append(head);

    sec.append(hWrap, box);
    fillMemories(box, m);
    return sec;
  }

  function openLightbox(s, list, startIdx) {
    if (igAutoStop) { try { igAutoStop(); } catch (e) {} igAutoStop = null; }
    closeModal();
    const arr = Array.isArray(list) && list.length ? list : [s];
    let idx = startIdx != null && startIdx >= 0 && startIdx < arr.length ? startIdx : Math.max(0, arr.indexOf(s));

    const bg = el("div", "sd-yr-modal-bg");
    bg.addEventListener("click", (e) => { if (e.target === bg) closeModal(); });
    const wrap = el("div", "sd-yr-lb-wrap");

    const stage = el("div", "sd-yr-lb-stage");
    const img = el("img", "sd-yr-lightbox");
    const prevBtn = el("button", "sd-yr-lb-nav is-prev", "‹");
    prevBtn.type = "button";
    const nextBtn = el("button", "sd-yr-lb-nav is-next", "›");
    nextBtn.type = "button";
    stage.append(prevBtn, img, nextBtn);

    const bar = el("div", "sd-yr-lb-bar");
    const meta = el("div", "sd-yr-lb-meta");
    const titleEl = el("b", "");
    const subEl = el("small", "");
    meta.append(titleEl, subEl);

    const btns = el("div", "sd-yr-lb-btns");
    const visBadge = el("span", "sd-yr-lb-pill");
    const cntBadge = el("span", "sd-yr-lb-pill is-accent");
    const gameBtn = el("button", "sd-yr-lb-btn", TR ? "Oyunu Aç" : "Open Game");
    gameBtn.type = "button";
    const closeBtn = el("button", "sd-yr-lb-btn", "✕");
    closeBtn.type = "button";
    closeBtn.addEventListener("click", closeModal);
    btns.append(visBadge, cntBadge, gameBtn, closeBtn);
    bar.append(meta, btns);

    let curShot = arr[idx];
    const show = (i) => {
      idx = ((i % arr.length) + arr.length) % arr.length;
      curShot = arr[idx];
      img.src = curShot.full || curShot.thumb;
      img.alt = curShot.name || "";
      const dtStr = new Date(curShot.ts * 1000).toLocaleDateString(NUM, { day: "numeric", month: "long", year: "numeric" });
      titleEl.textContent = curShot.name || curShot.cap || "";
      subEl.textContent = dtStr + (curShot.cap && curShot.cap !== curShot.name ? " · " + curShot.cap : "");
      visBadge.textContent = visLabel(curShot.vis);
      cntBadge.textContent = (idx + 1) + " / " + arr.length;
      cntBadge.style.display = arr.length > 1 ? "" : "none";
      prevBtn.style.display = arr.length > 1 ? "" : "none";
      nextBtn.style.display = arr.length > 1 ? "" : "none";
      gameBtn.style.display = curShot.appid ? "" : "none";
    };

    prevBtn.addEventListener("click", () => show(idx - 1));
    nextBtn.addEventListener("click", () => show(idx + 1));
    gameBtn.addEventListener("click", () => { if (curShot && curShot.appid) { closeModal(); openGame(curShot.appid); } });
    lightboxNav = { prev: () => show(idx - 1), next: () => show(idx + 1) };

    show(idx);
    wrap.append(stage, bar);
    bg.append(wrap);
    document.body.appendChild(bg);
    modalEl = bg;
  }

  function makeIgCard(ev, allShots) {
    const card = el("div", "sd-yr-ig-card is-" + ev.accent + (ev.goty ? " is-goty" : ""));
    if (ev.kind === "shot") {
      const pic = el("div", "sd-yr-ig-pic");
      const img = el("img");
      img.src = ev.img;
      img.alt = "";
      img.loading = "lazy";
      img.addEventListener("error", () => { if (ev.shot && ev.shot.full && img.src !== ev.shot.full) img.src = ev.shot.full; });
      pic.append(img);
      const body = el("div", "sd-yr-ig-body is-shot");
      body.append(el("b", "", ev.title || "—"));
      card.append(pic, body);
      card.addEventListener("click", () => openLightbox(ev.shot, allShots, ev.shotIdx));
    } else if (ev.kind === "ach") {
      card.classList.add("is-ach");
      const top = el("div", "sd-yr-ig-top");
      top.append(el("span", "sd-yr-ig-tag is-gold", ev.tag));
      if (ev.badge) top.append(el("span", "sd-yr-badge " + ev.badgeCls, ev.badge));
      const row = el("div", "sd-yr-ig-ach");
      if (ev.icon) {
        const ico = el("img", "sd-yr-ig-ico");
        ico.src = ev.icon; ico.alt = ""; ico.loading = "lazy";
        row.append(ico);
      }
      const txt = el("div", "sd-yr-ig-txt");
      txt.append(el("b", "", ev.title), el("small", "", ev.sub));
      row.append(txt);
      card.append(top, row);
      card.addEventListener("mouseenter", () => showAchPop(ev, card));
      card.addEventListener("mouseleave", hideAchPop);
      if (ev.appid) card.addEventListener("click", () => { hideAchPop(); openGame(ev.appid); });
    } else {
      const top = el("div", "sd-yr-ig-top is-ms");
      top.append(el("span", "sd-yr-ig-tag is-" + ev.accent, ev.tag));
      if (ev.badge) top.append(el("span", "sd-yr-badge " + ev.badgeCls, ev.badge));
      card.append(top);
      if (ev.img) {
        const ban = el("div", "sd-yr-ig-ban");
        const img = el("img");
        img.src = ev.img; img.alt = ""; img.loading = "lazy";
        ban.append(img);
        card.append(ban);
      }
      const body = el("div", "sd-yr-ig-body");
      const subEl = el("small", "sd-yr-num" + (ev.isMoney && pref.hideMoney ? " sd-yr-money is-blur" : ""), ev.sub);
      body.append(el("b", "", ev.title), subEl);
      card.append(body);
      if (ev.appid) card.addEventListener("click", () => openGame(ev.appid));
    }
    return card;
  }

  function fillMemories(box, m) {
    if (igAutoStop) { try { igAutoStop(); } catch (e) {} igAutoStop = null; }
    if (igObs) { try { igObs.disconnect(); } catch (e) {} igObs = null; }
    box.textContent = "";
    const evs = buildTimelineEvents(m, memShots, state.memFilter);
    if (!evs.length) {
      const empWrap = el("div", "sd-yr-mems-in");
      empWrap.append(el("div", "sd-yr-empty", T.memNone));
      box.append(empWrap);
      return;
    }

    const byMo = Array.from({ length: 12 }, () => []);
    evs.forEach((ev) => { if (ev.mo >= 0 && ev.mo < 12) byMo[ev.mo].push(ev); });

    const stripWrap = el("div", "sd-yr-mems-in");
    const strip = el("div", "sd-yr-tl-months is-min");
    const moBtns = [];
    byMo.forEach((arr, mo) => {
      const b = el("button", "sd-yr-mjump" + (!arr.length ? " is-zero" : ""), T.months[mo]);
      b.type = "button";
      b.dataset.mo = String(mo);
      moBtns.push(b);
      strip.append(b);
    });
    stripWrap.append(strip);
    box.append(stripWrap);

    const stage = el("div", "sd-yr-ig-stage");
    const leftBtn = el("button", "sd-yr-ig-arrow is-left", "‹");
    leftBtn.type = "button";
    const rightBtn = el("button", "sd-yr-ig-arrow is-right", "›");
    rightBtn.type = "button";
    const viewport = el("div", "sd-yr-ig-viewport");
    const canvas = el("div", "sd-yr-ig-canvas");

    const ribbon = el("div", "sd-yr-ig-ribbon");
    canvas.append(ribbon);

    const monthMarkers = new Map();
    const slots = [];
    let alt = 0;

    byMo.forEach((arr, mo) => {
      if (!arr.length) return;
      const mEl = el("div", "sd-yr-ig-month");
      mEl.dataset.mo = String(mo);
      mEl.append(el("span", "sd-yr-ig-chev", "›"), el("span", "sd-yr-ig-mlbl", T.months[mo].toUpperCase()));
      canvas.append(mEl);
      monthMarkers.set(mo, mEl);

      arr.forEach((ev, idxInMo) => {
        const isTop = (alt++ % 2) === 0;
        const slot = el("div", "sd-yr-ig-slot " + (isTop ? "is-top" : "is-bot") + (idxInMo > 0 ? " is-stagger" : ""));
        const card = makeIgCard(ev, memShots);
        const stem = el("div", "sd-yr-ig-stem is-" + ev.accent);
        const pin = el("div", "sd-yr-ig-pin");
        pin.append(el("span", "sd-yr-ig-dot is-" + ev.accent), el("span", "sd-yr-ig-date sd-yr-num", ev.dayLabel));

        const topLane = el("div", "sd-yr-ig-lane is-top-lane");
        const midLane = el("div", "sd-yr-ig-mid");
        const botLane = el("div", "sd-yr-ig-lane is-bot-lane");
        midLane.append(pin);
        if (isTop) topLane.append(card, stem);
        else botLane.append(stem, card);

        slot.append(topLane, midLane, botLane);
        canvas.append(slot);
        slots.push(slot);
      });
    });

    viewport.append(canvas);
    stage.append(leftBtn, viewport, rightBtn);
    box.append(stage);

    const botWrap = el("div", "sd-yr-mems-in");
    const progTrack = el("div", "sd-yr-ig-prog");
    const progFill = el("div", "sd-yr-ig-prog-fill");
    progTrack.append(progFill);
    botWrap.append(progTrack);

    const foot = el("div", "sd-yr-mfoot");
    const fLeft = el("div", "sd-yr-ig-leg");
    fLeft.append(el("span", "sd-yr-num", T.tlSummary(evs.length, memShots.length)));
    [["gold", T.tlLegAch], ["accent", T.tlLegMs], ["sky", T.tlLegShot], ["green", T.tlLegBuy]].forEach(([c, lbl]) => {
      const it = el("span", "sd-yr-ig-leg-it");
      it.append(el("span", "sd-yr-ig-dot is-" + c), el("span", "", lbl));
      fLeft.append(it);
    });
    foot.append(fLeft);
    if (memShots.length) {
      const browseBtn = el("button", "sd-yr-link", T.tlBrowseShots);
      browseBtn.type = "button";
      browseBtn.addEventListener("click", () => openLightbox(memShots[0], memShots, 0));
      foot.append(browseBtn);
    }
    botWrap.append(foot);
    box.append(botWrap);

    const playBtn = (box.parentNode && box.parentNode.querySelector("#sd-yr-ig-play")) || (page && page.querySelector("#sd-yr-ig-play"));
    let rafId = 0, lastTs = 0;
    const stopPlay = () => {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      lastTs = 0;
      if (playBtn) { playBtn.textContent = T.tlPlay; playBtn.classList.remove("is-on"); }
    };
    const startPlay = () => {
      const maxS = viewport.scrollWidth - viewport.clientWidth;
      if (maxS <= 4) return;
      if (viewport.scrollLeft >= maxS - 6) viewport.scrollLeft = 0;
      if (playBtn) { playBtn.textContent = T.tlPause; playBtn.classList.add("is-on"); }
      lastTs = performance.now();
      const step = (now) => {
        if (!page || !viewport.isConnected) { stopPlay(); return; }
        const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
        lastTs = now;
        const limit = viewport.scrollWidth - viewport.clientWidth;
        if (viewport.scrollLeft >= limit - 1) { stopPlay(); return; }
        viewport.scrollLeft += 64 * dt;
        rafId = requestAnimationFrame(step);
      };
      rafId = requestAnimationFrame(step);
    };
    igAutoStop = stopPlay;
    if (playBtn) {
      playBtn.textContent = T.tlPlay;
      playBtn.classList.remove("is-on");
      playBtn.onclick = () => { if (rafId) stopPlay(); else startPlay(); };
    }

    moBtns.forEach((b) => {
      const mo = Number(b.dataset.mo);
      const target = monthMarkers.get(mo);
      if (!target) return;
      b.addEventListener("click", () => {
        stopPlay();
        viewport.scrollTo({ left: Math.max(0, target.offsetLeft - 24), behavior: "smooth" });
      });
    });

    leftBtn.addEventListener("click", () => { stopPlay(); viewport.scrollBy({ left: -Math.max(320, viewport.clientWidth * 0.7), behavior: "smooth" }); });
    rightBtn.addEventListener("click", () => { stopPlay(); viewport.scrollBy({ left: Math.max(320, viewport.clientWidth * 0.7), behavior: "smooth" }); });

    const syncScroll = () => {
      hideAchPop();
      const maxS = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
      const ratio = Math.min(1, Math.max(0, viewport.scrollLeft / maxS));
      progFill.style.transform = "scaleX(" + (0.08 + ratio * 0.92).toFixed(3) + ")";
      leftBtn.classList.toggle("is-dim", viewport.scrollLeft <= 4);
      rightBtn.classList.toggle("is-dim", viewport.scrollLeft >= maxS - 4);
      const curX = viewport.scrollLeft + 96;
      let curMo = -1;
      monthMarkers.forEach((elM, mo) => { if (elM.offsetLeft <= curX) curMo = mo; });
      if (curMo < 0 && monthMarkers.size) curMo = monthMarkers.keys().next().value;
      moBtns.forEach((b) => b.classList.toggle("is-cur", Number(b.dataset.mo) === curMo));
    };
    viewport.addEventListener("scroll", syncScroll, { passive: true });
    requestAnimationFrame(syncScroll);

    viewport.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const maxS = viewport.scrollWidth - viewport.clientWidth;
      if (maxS <= 2) return;
      const atStart = viewport.scrollLeft <= 1 && e.deltaY < 0;
      const atEnd = viewport.scrollLeft >= maxS - 1 && e.deltaY > 0;
      if (atStart || atEnd) return;
      stopPlay();
      e.preventDefault();
      viewport.scrollLeft += e.deltaY * 1.15;
    }, { passive: false });

    let dragX = 0, dragLeft = 0, dragging = false;
    viewport.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || (e.target && e.target.closest && e.target.closest(".sd-yr-ig-card, button"))) return;
      stopPlay();
      dragging = true;
      dragX = e.clientX;
      dragLeft = viewport.scrollLeft;
      viewport.classList.add("is-drag");
    });
    viewport.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      viewport.scrollLeft = dragLeft - (e.clientX - dragX);
    });
    const endDrag = () => { if (dragging) { dragging = false; viewport.classList.remove("is-drag"); } };
    viewport.addEventListener("mouseup", endDrag);
    viewport.addEventListener("mouseleave", endDrag);

    if (typeof IntersectionObserver === "function") {
      igObs = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            igObs && igObs.unobserve(en.target);
          }
        });
      }, { root: viewport, threshold: 0.08 });
      slots.forEach((sl) => igObs.observe(sl));
    } else {
      slots.forEach((sl) => sl.classList.add("is-in"));
    }
  }

  function openPosterModal() {
    if (!model) return;
    closeModal();
    const bg = el("div", "sd-yr-modal-bg");
    bg.addEventListener("click", (e) => { if (e.target === bg) closeModal(); });
    const mod = el("div", "sd-yr-modal");
    const head = el("div", "sd-yr-card-head");
    head.append(el("h2", "", T.posterTitle));

    const ctrl = el("div", "sd-yr-row");
    const hLbl = el("label", "sd-yr-chk");
    const hIn = el("input"); hIn.type = "checkbox"; hIn.checked = state.posterHideMoney || pref.hideMoney;
    hIn.addEventListener("change", () => { state.posterHideMoney = hIn.checked; drawPoster(cv); });
    hLbl.append(hIn, el("span", "", T.posterHide));
    ctrl.append(hLbl);

    const aSeg = el("div", "sd-yr-seg");
    [["wide", "16:9"], ["card", "4:5"]].forEach(([k, lbl]) => {
      const b = el("button", "sd-yr-pill" + (state.posterAspect === k ? " is-on" : ""), lbl);
      b.type = "button";
      b.addEventListener("click", () => {
        state.posterAspect = k;
        aSeg.querySelectorAll(".sd-yr-pill").forEach((x) => x.classList.toggle("is-on", x === b));
        drawPoster(cv);
      });
      aSeg.append(b);
    });
    ctrl.append(aSeg);

    const xBtn = el("button", "sd-yr-btn", "✕"); xBtn.type = "button"; xBtn.addEventListener("click", closeModal);
    ctrl.append(xBtn);
    head.append(ctrl);

    const cv = el("canvas");
    drawPoster(cv);

    const foot = el("div", "sd-yr-row");
    foot.style.justifyContent = "flex-end";
    const copyBtn = el("button", "sd-yr-btn", T.posterCopy);
    copyBtn.type = "button";
    copyBtn.addEventListener("click", () => {
      cv.toBlob((blob) => {
        if (!blob) return;
        try {
          navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]).then(() => {
            copyBtn.textContent = T.posterCopied;
            setTimeout(() => { copyBtn.textContent = T.posterCopy; }, 1800);
          });
        } catch (e) {}
      });
    });
    const saveBtn = el("button", "sd-yr-btn is-accent", T.posterSave);
    saveBtn.type = "button";
    saveBtn.addEventListener("click", () => {
      const a = document.createElement("a");
      a.download = "BAHADEX-YearInReview-" + state.year + ".png";
      a.href = cv.toDataURL("image/png");
      a.click();
    });
    foot.append(copyBtn, saveBtn);

    mod.append(head, cv, foot);
    bg.append(mod);
    document.body.appendChild(bg);
    modalEl = bg;
  }

  function drawPoster(cv) {
    const m = model;
    const isCard = state.posterAspect === "card";
    const W = isCard ? 800 : 1280, H = isCard ? 1000 : 720;
    cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d");
    const cs = getComputedStyle(page || root);
    const bg = cs.getPropertyValue("--bx-window").trim() || "#191919";
    const cardBg = cs.getPropertyValue("--bx-panel").trim() || "#222222";
    const fg = cs.getPropertyValue("--bx-text").trim() || "#ffffff";
    const muted = cs.getPropertyValue("--bx-text-3").trim() || "#9a9ea4";
    const acc = cs.getPropertyValue("--accent").trim() || "#9b7bb8";
    const gold = "#f2bd3a";

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    const grd = ctx.createRadialGradient(W * 0.85, H * 0.1, 20, W * 0.85, H * 0.1, W * 0.65);
    grd.addColorStop(0, acc + "44");
    grd.addColorStop(1, "transparent");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);

    const pad = 56;
    ctx.fillStyle = muted;
    ctx.font = "600 18px sans-serif";
    ctx.fillText("BAHADEX · STEAM " + T.title.toLocaleUpperCase(NUM), pad, pad + 18);

    ctx.fillStyle = fg;
    ctx.font = "800 56px sans-serif";
    ctx.fillText(String(state.year), pad, pad + 82);

    const hideM = state.posterHideMoney || pref.hideMoney;
    const stats = [
      [T.k1, m.hasReplay ? fmtHours(m.totalSec) + " " + T.hr : T.noData, fg],
      [T.k2, m.playedCount + " / " + m.boughtCount, fg],
      [T.k3, m.achCount.toLocaleString(NUM) + " (" + m.perfectThisYear.length + " %100)", gold],
      [!hideM && m.spend && m.spend.hasRows ? T.k5 : T.k4, !hideM && m.spend && m.spend.hasRows ? fmtCurMap(m.spend.netByCur) : (m.streakDays + " " + T.days), fg],
    ];

    const cols = isCard ? 2 : 4;
    const cw = (W - pad * 2 - (cols - 1) * 16) / cols;
    const ch = 104;
    const sy = pad + 120;
    stats.forEach(([l, v, col], idx) => {
      const cx = pad + (idx % cols) * (cw + 16);
      const cy = sy + Math.floor(idx / cols) * (ch + 16);
      ctx.fillStyle = cardBg;
      ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 12); ctx.fill();
      ctx.fillStyle = muted;
      ctx.font = "500 16px sans-serif";
      ctx.fillText(l, cx + 18, cy + 34);
      ctx.fillStyle = col;
      ctx.font = "700 30px sans-serif";
      ctx.fillText(v, cx + 18, cy + 78);
    });

    const ly = sy + (isCard ? 2 : 1) * (ch + 16) + 28;
    ctx.fillStyle = muted;
    ctx.font = "700 18px sans-serif";
    ctx.fillText(T.gtTop.toUpperCase(), pad, ly);

    const listY = ly + 22;
    const maxN = isCard ? 7 : 5;
    const rowH = 58;
    m.topGames.slice(0, maxN).forEach((g, idx) => {
      const y = listY + idx * (rowH + 10);
      ctx.fillStyle = cardBg;
      ctx.beginPath(); ctx.roundRect(pad, y, W - pad * 2, rowH, 10); ctx.fill();
      ctx.fillStyle = acc;
      ctx.font = "800 20px sans-serif";
      ctx.fillText("#" + (idx + 1), pad + 18, y + 36);
      ctx.fillStyle = fg;
      ctx.font = "600 20px sans-serif";
      ctx.fillText(g.name.slice(0, isCard ? 36 : 56), pad + 64, y + 36);
      const hrStr = fmtHours(g.totalMins > 0 ? g.totalMins * 60 : g.yearSec) + " " + T.hr;
      ctx.fillStyle = muted;
      ctx.font = "700 20px sans-serif";
      const tw = ctx.measureText(hrStr).width;
      ctx.fillText(hrStr, W - pad - 18 - tw, y + 36);
    });
  }

  window.__sdYearRev = { open, close };
})();
