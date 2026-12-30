/* Store game page: the reviews panel. */
(function () {
  "use strict";
  if (window.__sdStoreRev) return; // Millennium can inject store scripts twice
  const APPID = +((location.pathname.match(/\/app\/(\d+)/) || [])[1] || 0);
  if (!APPID) return;

  const root = document.documentElement;
  const TR = /^tr/i.test(root.lang || "");
  const L = (en, tr) => (TR ? tr : en);
  const LOC = TR ? "tr-TR" : "en-US";
  const $ = (s, e) => (e || document).querySelector(s);
  const $$ = (s, e) => Array.from((e || document).querySelectorAll(s));
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const N = (n) => (+n || 0).toLocaleString(LOC);
  const svg = (d, cls) => '<svg class="' + (cls || "sd-rv-ic") + '" viewBox="0 0 24 24" aria-hidden="true">' + d.split("|").map((p) => '<path d="' + p + '"></path>').join("") + "</svg>";
  const I = {
    up: "M7 10v11|M15 5.9 14 10h5.8a2 2 0 0 1 1.9 2.6l-2.3 7A2 2 0 0 1 17.5 21H7V10l4.3-7a2.1 2.1 0 0 1 3.7 1.9z",
    down: "M17 14V3|M9 18.1 10 14H4.2a2 2 0 0 1-1.9-2.6l2.3-7A2 2 0 0 1 6.5 3H17v11l-4.3 7A2.1 2.1 0 0 1 9 19.1z",
    clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z|M12 7v5l3 2",
    chev: "M6 9l6 6 6-6",
    x: "M6 6l12 12|M18 6 6 18",
    pc: "M4 5h16v11H4z|M9 20h6|M12 16v4",
    deck: "M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z|M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
    ext: "M7 17 17 7|M9 7h8v8",
    star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
    people: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z|M2.5 20a6.5 6.5 0 0 1 13 0|M16 4.3a3.5 3.5 0 0 1 0 6.4|M18 14a6 6 0 0 1 3.5 6",
    info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z|M12 11v5|M12 8h.01",
  };

  const SCORE = {
    9: ["Overwhelmingly Positive", "Son Derece Olumlu"], 8: ["Very Positive", "Çok Olumlu"], 7: ["Positive", "Olumlu"],
    6: ["Mostly Positive", "Çoğunlukla Olumlu"], 5: ["Mixed", "Karışık"], 4: ["Mostly Negative", "Çoğunlukla Olumsuz"],
    3: ["Negative", "Olumsuz"], 2: ["Very Negative", "Çok Olumsuz"], 1: ["Overwhelmingly Negative", "Son Derece Olumsuz"],
  };
  const scoreName = (n, total) => (total ? (SCORE[n] ? L(SCORE[n][0], SCORE[n][1]) : L("Too few reviews", "Yetersiz inceleme")) : L("No reviews", "İnceleme yok"));
  const scoreOf = (pos, n) => {
    const p = n ? (pos / n) * 100 : 0;
    if (n < 10) return 0;
    if (p >= 80) return p >= 95 && n >= 500 ? 9 : n >= 50 ? 8 : 7;
    if (p >= 70) return 6;
    if (p >= 40) return 5;
    if (p >= 20) return 4;
    return n >= 500 ? 1 : n >= 50 ? 2 : 3;
  };
  const LANG = {
    english: ["English", "İngilizce"], turkish: ["Turkish", "Türkçe"], schinese: ["Chinese (Simplified)", "Çince (Basit)"],
    tchinese: ["Chinese (Traditional)", "Çince (Geleneksel)"], brazilian: ["Portuguese (Brazil)", "Portekizce (Brezilya)"],
    portuguese: ["Portuguese", "Portekizce"], russian: ["Russian", "Rusça"], spanish: ["Spanish (Spain)", "İspanyolca (İspanya)"],
    latam: ["Spanish (Latin America)", "İspanyolca (Latin Amerika)"], french: ["French", "Fransızca"], german: ["German", "Almanca"],
    koreana: ["Korean", "Korece"], japanese: ["Japanese", "Japonca"], polish: ["Polish", "Lehçe"], italian: ["Italian", "İtalyanca"],
    ukrainian: ["Ukrainian", "Ukraynaca"], thai: ["Thai", "Tayca"], czech: ["Czech", "Çekçe"], swedish: ["Swedish", "İsveççe"],
    dutch: ["Dutch", "Felemenkçe"], vietnamese: ["Vietnamese", "Vietnamca"], finnish: ["Finnish", "Fince"], danish: ["Danish", "Danca"],
    hungarian: ["Hungarian", "Macarca"], norwegian: ["Norwegian", "Norveççe"], romanian: ["Romanian", "Rumence"], greek: ["Greek", "Yunanca"],
    bulgarian: ["Bulgarian", "Bulgarca"], arabic: ["Arabic", "Arapça"], indonesian: ["Indonesian", "Endonezce"],
  };
  const langName = (k) => (LANG[k] ? L(LANG[k][0], LANG[k][1]) : k);
  const CODE = { english: "EN", turkish: "TR", schinese: "ZH", tchinese: "ZH-TW", brazilian: "PT-BR", portuguese: "PT", russian: "RU", spanish: "ES",
    latam: "ES-419", french: "FR", german: "DE", koreana: "KO", japanese: "JA", polish: "PL", italian: "IT", ukrainian: "UK", thai: "TH", czech: "CS",
    swedish: "SV", dutch: "NL", vietnamese: "VI", finnish: "FI", danish: "DA", hungarian: "HU", norwegian: "NO", romanian: "RO", greek: "EL",
    bulgarian: "BG", arabic: "AR", indonesian: "ID" };
  const short = (n) => (+n || 0).toLocaleString(LOC, { notation: "compact", maximumFractionDigits: 1 });

  const hours = (min) => {
    const h = (+min || 0) / 60;
    return (h >= 100 ? Math.round(h).toLocaleString(LOC) : h.toLocaleString(LOC, { maximumFractionDigits: 1 })) + L(" h", " sa");
  };
  const hoursOpt = (min) => ((+min || 0) > 0 ? hours(min) : "");
  const join = (...xs) => xs.filter(Boolean).join(" · ");
  const day = (ts) => {
    const d = new Date(ts * 1000), now = new Date();
    if (now - d < 864e5 && d.getDate() === now.getDate()) return L("Today", "Bugün");
    return d.toLocaleDateString(LOC, d.getFullYear() === now.getFullYear() ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" });
  };
  const avatar = (hash) => (hash && /^[0-9a-f]{40}$/i.test(hash) ? "https://avatars.fastly.steamstatic.com/" + hash + "_medium.jpg" : "");

  function bb(raw) {
    let s = esc(String(raw || "").replace(/\r\n?/g, "\n"));
    s = s.replace(/\[noparse\]([\s\S]*?)\[\/noparse\]/gi, (m, x) => x.replace(/\[/g, "&#91;"));
    s = s.replace(/\n*\[(\/?)(list|olist)\]\n*/gi, (m, c, t) => (c ? (t.toLowerCase() === "olist" ? "</ol>" : "</ul>") : (t.toLowerCase() === "olist" ? "<ol>" : "<ul>")));
    s = s.replace(/\[\*\]\s*([\s\S]*?)(?=\[\*\]|<\/ul>|<\/ol>)/gi, (m, x) => "<li>" + x.replace(/\n+$/, "") + "</li>");
    s = s.replace(/\n*\[h([1-3])\]([\s\S]*?)\[\/h\1\]\n*/gi, (m, n, x) => '<b class="sd-rv-h">' + x + "</b>");
    s = s.replace(/\n*\[quote(?:=[^\]]*)?\]([\s\S]*?)\[\/quote\]\n*/gi, "<blockquote>$1</blockquote>");
    s = s.replace(/\[code\]([\s\S]*?)\[\/code\]/gi, "<code>$1</code>");
    s = s.replace(/\n*\[hr\]\[\/hr\]\n*|\n*\[hr\]\n*/gi, "<hr>");
    [["b", "b"], ["i", "i"], ["u", "u"], ["s", "s"], ["strike", "s"]].forEach(([t, h]) => {
      s = s.replace(new RegExp("\\[" + t + "\\]([\\s\\S]*?)\\[\\/" + t + "\\]", "gi"), "<" + h + ">$1</" + h + ">");
    });
    s = s.replace(/\[spoiler\]([\s\S]*?)\[\/spoiler\]/gi, '<span class="sd-rv-spoil" tabindex="0" role="button" title="' + esc(L("Spoiler · click to show", "Spoiler · göstermek için tıkla")) + '">$1</span>');
    const link = (href, text) => (/^https?:\/\/[^\s"<>]+$/i.test(href) ? '<a href="' + href + '" target="_blank" rel="noopener noreferrer">' + text + "</a>" : text);
    s = s.replace(/\[url=([^\]]+)\]([\s\S]*?)\[\/url\]/gi, (m, h, x) => link(h.replace(/&quot;|&#39;/g, ""), x));
    s = s.replace(/\[url\]([\s\S]*?)\[\/url\]/gi, (m, h) => link(h, h));
    s = s.replace(/\[\/?(table|tr|td|th|img|previewyoutube|emoticon)[^\]]*\]/gi, "");
    return s.replace(/\n{3,}/g, "\n\n").replace(/^\n+|\n+$/g, "").replace(/\n/g, "<br>");
  }
  const plain = (raw) => String(raw || "").replace(/\[spoiler\][\s\S]*?\[\/spoiler\]/gi, "…").replace(/\[\/?[a-z0-9*]+(=[^\]]*)?\]/gi, " ").replace(/\s+/g, " ").trim();

  const CFG = (() => { try { return JSON.parse($("#application_config").dataset.config || "{}"); } catch (e) { return {}; } })();
  const LANGUAGE = CFG.LANGUAGE || "english";
  const PROPS = (() => { try { return JSON.parse($('[data-featuretarget="appreviews"]').getAttribute("data-props") || "{}"); } catch (e) { return {}; } })();
  const MY_LANGS = (() => { try { return Array.isArray(window.g_Languages) && window.g_Languages.length ? window.g_Languages.slice() : [LANGUAGE]; } catch (e) { return [LANGUAGE]; } })();
  const memo = new Map();
  function get(url, label) {
    if (memo.has(url)) return memo.get(url);
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), 15000);
    const p = fetch(url, { credentials: "include", signal: ac.signal })
      .then((r) => { if (!r.ok) throw new Error(label + " " + r.status); return r.json(); })
      .then((j) => { if (!j || (j.success !== 1 && j.success !== true)) throw new Error(label + " failed"); return j; })
      .finally(() => clearTimeout(t));
    memo.set(url, p);
    p.catch(() => memo.delete(url));
    return p;
  }
  const BASE = {
    filter: "summary", date_range_type: "all", day_range: 30, start_date: -1, end_date: -1, filter_offtopic_activity: 1,
    playtime_filter_max: 0, playtime_filter_min: 0, playtime_type: "all", purchase_type: "all", review_type: "all",
    hardware_os: "all", hardware_cpu: "all", hardware_gpu: "all", hardware_device_type: "all", use_review_quality: 1,
  };
  function reviews(q, cursor) {
    const p = new URLSearchParams(Object.assign({}, BASE, q, { cursor: cursor || "*", l: LANGUAGE, origin: location.origin }));
    return get("/ajaxappreviews/" + APPID + "?" + p, "ajaxappreviews");
  }
  const histogram = () => get("/appreviewhistogram/" + APPID + "?l=" + LANGUAGE + "&review_score_preference=0", "appreviewhistogram");
  function curators() {
    return get("/curators/ajaxgetcurators/render/?query=&start=0&count=50&filter=mycurators&appid=" + APPID, "curators").then((j) => {
      const m = String(j.results_html || "").match(/g_rgTopCurators\s*=\s*(\[[\s\S]*?\]);\s*\n/);
      const arr = m ? JSON.parse(m[1]) : [];
      return arr.map((c) => {
        const rec = (c.m_rgAppRecommendations || []).find((x) => +x.appid === APPID);
        return rec && { name: c.name, av: c.strAvatarHash, link: c.link, followers: c.total_followers, state: +rec.recommendation_state, t: rec.time_recommended, blurb: rec.blurb || "", url: rec.link_url || "" };
      }).filter(Boolean).sort((a, b) => b.followers - a.followers);
    });
  }
  const curatorCount = () => $$(".recommendation_reasons .friend_block_holder.curator").length;

  const S = {
    open: false, tab: "all", lang: "mine", play: 0, sort: "summary", range: null, chart: "recent", side: "friends",
    list: [], cursor: null, more: false, busy: false, seq: 0, friends: null, recent: null,
  };
  const langParam = () => (S.lang === "mine" ? MY_LANGS.join(",") : S.lang);
  function query(withType) {
    const q = { language: langParam(), filter: S.sort };
    if (S.play) q.playtime_filter_min = S.play;
    if (S.range) Object.assign(q, { date_range_type: "include", start_date: S.range.a, end_date: S.range.b });
    if (withType && S.tab === "pos") q.review_type = "positive";
    if (withType && S.tab === "neg") q.review_type = "negative";
    return q;
  }

  let panel = null, els = {};
  const block = () => $(".sd-sm-reviews");

  function build() {
    panel = el("section", "sd-rv");
    panel.setAttribute("aria-label", L("User reviews", "Kullanıcı incelemeleri"));
    panel.innerHTML =
      '<div class="sd-rv-top">' +
        '<div class="sd-rv-card sd-rv-score"></div>' +
        '<div class="sd-rv-card sd-rv-trend"><div class="sd-rv-trhead"><div><b>' + esc(L("Review trend", "Zaman içinde inceleme eğilimi")) + "</b><span>" +
          esc(L("Click a bar to read that period · positive / negative", "Bir sütuna tıklayarak o döneme odaklan · olumlu / olumsuz")) + '</span></div>' +
          '<div class="sd-rv-seg" role="group"><button type="button" data-ch="recent">' + esc(L("Last 30 days", "Son 30 gün")) + '</button><button type="button" data-ch="year">' + esc(L("Last year", "Son 1 yıl")) + '</button><button type="button" data-ch="all">' +
          esc(L("All time", "Tüm zamanlar")) + "</button></div></div>" +
          '<div class="sd-rv-chart"></div><div class="sd-rv-axis"></div></div>' +
      "</div>" +
      '<div class="sd-rv-bar">' +
        '<div class="sd-rv-tabs" role="tablist"></div>' +
        '<div class="sd-rv-range"></div>' +
        '<div class="sd-rv-menus"></div>' +
      "</div>" +
      '<div class="sd-rv-body"><div class="sd-rv-list" aria-live="polite"></div><aside class="sd-rv-side"></aside></div>' +
      '<button type="button" class="sd-rv-close">' + svg(I.chev) + "<span>" + esc(L("Close reviews", "İncelemeleri kapat")) + "</span></button>";
    els = {
      score: $(".sd-rv-score", panel), trend: $(".sd-rv-trend", panel), chart: $(".sd-rv-chart", panel), axis: $(".sd-rv-axis", panel),
      seg: $(".sd-rv-seg", panel), tabs: $(".sd-rv-tabs", panel), range: $(".sd-rv-range", panel), menus: $(".sd-rv-menus", panel),
      list: $(".sd-rv-list", panel), side: $(".sd-rv-side", panel),
    };
    $(".sd-rv-close", panel).addEventListener("click", () => toggle(false));
    els.seg.addEventListener("click", (e) => { const b = e.target.closest("[data-ch]"); if (b) { S.chart = b.dataset.ch; drawChart(); } });
    panel.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$(".sd-rv-pop.is-on", panel)) toggle(false); });
    panel.addEventListener("click", (e) => {
      const sp = e.target.closest(".sd-rv-spoil");
      if (sp) { sp.classList.add("is-on"); return; }
      if (!e.target.closest(".sd-rv-menu")) closeMenus();
    });
    menus();
  }

  function scoreRows() {
    const so = PROPS.summary_options || {}, fo = PROPS.filter_options || {};
    const rows = [];
    const mine = MY_LANGS.map((k) => [k, (fo.rgLanguageOutliers || []).find((x) => x.strLanguage === k)]).filter((x) => x[1]);
    if (S.lang !== "mine" && mine.length > 1) {
      const n = mine.reduce((t, x) => t + x[1].nReviews, 0), p = mine.reduce((t, x) => t + x[1].nReviewsPositive, 0);
      rows.push({ k: MY_LANGS.map((k) => CODE[k] || k).join(" + "), c: n, s: scoreOf(p, n), n, p, on: false, act: () => setLang("mine") });
    }
    mine.forEach(([k, o]) => rows.push({ k: langName(k), c: o.nReviews, s: o.eReviewScore, n: o.nReviews, p: o.nReviewsPositive, on: S.lang === k, act: () => setLang(k) }));
    const r = so.summaryRecent;
    if (r && r.nReviews) rows.push({ k: L("Last 30 days", "Son 30 gün"), c: r.nReviews, s: r.eReviewScore, n: r.nReviews, p: r.nReviewsPositive, act: () => setRange(last30()) });
    const g = so.summaryGlobalNoOutliers || so.summaryDisplayed;
    if (g && g.nReviews) rows.push({ k: L("All languages", "Tüm diller"), c: g.nReviews, s: g.eReviewScore, n: g.nReviews, p: g.nReviewsPositive, on: S.lang === "all", act: () => setLang("all") });
    return rows;
  }
  let lastQs = null;
  const share = (p, n) => L(p + "% positive of " + N(n), N(n) + " incelemenin %" + p + " kadarı olumlu");
  function ten(p, n) {
    const R = window.sdRating;
    if (!R || !n) return "<b>–</b>";
    const v = R.steam(p, n);
    return R.face(v > 0 ? R.level(v) : 1, R.few(n), true) + "<b" + (R.kind() === "cat" ? "" : ' style="color:' + R.ink(R.few(n) ? 0 : v > 0 ? R.level(v) : 1) + '"') + ">" + (p > 0 ? R.num(v) : R.num(0)) + "</b>";
  }
  ["sd-rating", "sd-rating-face"].forEach((k) => document.addEventListener(k, () => { if (els.score && lastQs) drawScore(lastQs); }));
  function drawScore(qs) {
    const box = els.score;
    if (qs) lastQs = qs;
    const pos = qs ? qs.total_positive || 0 : 0, neg = qs ? qs.total_negative || 0 : 0, tot = pos + neg;
    const pct = tot ? Math.floor((pos / tot) * 100) : null;
    box.innerHTML = '<div class="sd-rv-shead"' + (tot ? ' title="' + esc(share(pct, tot)) + '"' : "") + "><b>" + esc(qs ? (tot ? qs.review_score_desc || scoreName(qs.review_score, tot) : scoreName(0, 0)) : "…") + "</b>" +
      '<span class="sd-rv-ten">' + ten(pct, tot) + "</span></div>" +
      '<div class="sd-rv-scount">' + (qs ? esc(N(tot) + " " + L("reviews", "inceleme")) : "&nbsp;") + "</div>" +
      '<div class="sd-rv-split"><span style="transform:scaleX(' + (tot ? pos / tot : 0) + ')"></span></div>' +
      '<div class="sd-rv-pn"><span class="pos">' + svg(I.up) + N(pos) + " " + esc(L("positive", "olumlu")) + '</span><span class="neg">' + svg(I.down) + N(neg) + " " + esc(L("negative", "olumsuz")) + "</span></div>";
    const rows = el("div", "sd-rv-srows");
    scoreRows().forEach((r) => {
      const p = r.n ? Math.floor((r.p / r.n) * 100) : null;
      const b = el("button", "sd-rv-srow" + (r.on ? " is-on" : ""));
      b.type = "button";
      b.title = scoreName(r.s, r.n) + (r.n ? " · " + share(p, r.n) : "");
      b.innerHTML = "<span>" + esc(r.k) + " · " + esc(short(r.c)) + '</span><span class="sd-rv-ten">' + ten(p, r.n) + "</span>";
      b.addEventListener("click", r.act);
      rows.appendChild(b);
    });
    if (rows.children.length) box.appendChild(rows);
  }

  const last30 = () => { const b = Math.floor(Date.now() / 1000); return { a: b - 30 * 86400, b, label: L("Last 30 days", "Son 30 gün") }; };
  async function drawChart() {
    $$("button", els.seg).forEach((b) => b.classList.toggle("is-on", b.dataset.ch === S.chart));
    let h;
    try { h = (await histogram()).results; } catch (e) { els.chart.innerHTML = '<div class="sd-rv-empty">' + esc(L("The chart couldn't be loaded.", "Grafik yüklenemedi.")) + "</div>"; return; }
    const recent = S.chart === "recent" && h.recent && h.recent.length;
    const yearAgo = Math.floor(Date.now() / 1000) - 365 * 86400;
    const data = (recent ? h.recent : h.rollups || []).map((x, i, a) => ({
      a: x.date, b: a[i + 1] ? a[i + 1].date - 1 : recent ? x.date + 86399 : h.end_date || Math.floor(Date.now() / 1000), up: x.recommendations_up, down: x.recommendations_down,
    })).filter((d) => S.chart !== "year" || d.b >= yearAgo);
    if (!recent && S.chart === "recent") S.chart = "all";
    const unit = recent ? "day" : h.rollup_type || "month";
    const fmt = (ts) => new Date(ts * 1000).toLocaleDateString(LOC, unit === "day" ? { day: "numeric", month: "short" } : unit === "week" ? { day: "numeric", month: "short", year: "2-digit" } : { month: "short", year: "numeric" });
    const max = Math.max(1, ...data.map((d) => Math.max(d.up, d.down * 1.6)));
    els.chart.innerHTML = "";
    els.chart.style.setProperty("--n", data.length);
    data.forEach((d) => {
      const b = el("button", "sd-rv-col");
      b.type = "button";
      b.title = fmt(d.a) + " · " + N(d.up) + " " + L("positive", "olumlu") + " · " + N(d.down) + " " + L("negative", "olumsuz");
      b.innerHTML = '<span class="u" style="transform:scaleY(' + (d.up / max).toFixed(4) + ')"></span><span class="d" style="transform:scaleY(' + Math.min(1, (d.down * 1.6) / max).toFixed(4) + ')"></span>';
      if (S.range && S.range.a === d.a) b.classList.add("is-on");
      b.addEventListener("click", () => setRange(S.range && S.range.a === d.a ? null : { a: d.a, b: d.b, label: fmt(d.a) }));
      els.chart.appendChild(b);
    });
    els.chart.classList.toggle("has-sel", !!$(".sd-rv-col.is-on", els.chart));
    const mid = data[Math.floor(data.length / 2)];
    const marks = data.length ? [fmt(data[0].a), data.length > 2 && mid ? fmt(mid.a) : "", data.length > 1 ? fmt(data[data.length - 1].a) : ""] : [];
    els.axis.innerHTML = marks.map((m, i) => "<span>" + esc(marks.indexOf(m) === i ? m : "") + "</span>").join("");
    els.axis.classList.toggle("is-one", data.length === 1);
  }

  function drawTabs(qs) {
    const T = [["all", L("All", "Tümü"), ""], ["pos", L("Positive", "Olumlu"), I.up], ["neg", L("Negative", "Olumsuz"), I.down]];
    if (!els.tabs.children.length) {
      T.forEach(([k, t, ic]) => {
        const b = el("button", "sd-rv-tab " + k);
        b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", "false"); b.dataset.k = k;
        b.innerHTML = (ic ? svg(ic) : "") + "<span>" + esc(t) + "</span><i></i>";
        b.addEventListener("click", () => { if (S.tab !== k) { S.tab = k; load(true); } });
        els.tabs.appendChild(b);
      });
    }
    els.tabs.classList.toggle("is-busy", !qs);
    const pos = qs ? qs.total_positive || 0 : null, neg = qs ? qs.total_negative || 0 : null;
    const n = { all: pos == null ? null : pos + neg, pos, neg };
    $$(".sd-rv-tab", els.tabs).forEach((b) => {
      const k = b.dataset.k, on = S.tab === k;
      if (b.classList.contains("is-on") !== on) { b.classList.toggle("is-on", on); b.setAttribute("aria-selected", String(on)); }
      const c = $("i", b);
      if (n[k] != null && c.textContent !== N(n[k])) c.textContent = N(n[k]);
    });
  }
  function drawRange() {
    els.range.innerHTML = "";
    if (S.tab === "friends") {
      const f = el("button", "sd-rv-chip");
      f.type = "button";
      f.innerHTML = svg(I.people) + "<span>" + esc(L("Friends' reviews", "Arkadaş incelemeleri")) + "</span>" + svg(I.x);
      f.title = L("Back to all reviews", "Tüm incelemelere dön");
      f.addEventListener("click", () => { S.tab = "all"; S.focus = null; load(true); });
      els.range.appendChild(f);
    }
    if (!S.range) return;
    const c = el("button", "sd-rv-chip");
    c.type = "button";
    c.innerHTML = "<span>" + esc(S.range.label) + "</span>" + svg(I.x);
    c.title = L("Clear the date filter", "Tarih süzgecini kaldır");
    c.addEventListener("click", () => setRange(null));
    els.range.appendChild(c);
  }
  const MENU = {
    lang: { label: L("Language", "Dil"), opts: () => {
      const fo = PROPS.filter_options || {};
      const o = [["mine", L("Your languages", "Senin dillerin") + " (" + MY_LANGS.map((k) => langName(k)).join(", ") + ")"], ["all", L("All languages", "Tüm diller")]];
      (fo.rgLanguageOutliers || []).forEach((x) => o.push([x.strLanguage, langName(x.strLanguage) + " · " + N(x.nReviews)]));
      return o;
    }, short: () => (S.lang === "mine" ? MY_LANGS.map((k) => CODE[k] || k).join(" + ") : S.lang === "all" ? L("All", "Tümü") : langName(S.lang)), get: () => S.lang, set: (v) => setLang(v) },
    play: { label: L("Playtime", "Süre"), opts: () => [[0, L("Any", "Tümü")], [1, L("Over 1 hour", "1 saatten fazla")], [10, L("Over 10 hours", "10 saatten fazla")], [100, L("Over 100 hours", "100 saatten fazla")]],
      short: () => (S.play ? S.play + L(" h+", " sa+") : L("Any", "Tümü")), get: () => S.play, set: (v) => { S.play = +v; load(true); } },
    sort: { label: L("Sort", "Sırala"), opts: () => [["summary", L("Featured", "Öne çıkan")], ["all", L("Most helpful", "En yararlı")], ["recent", L("Newest", "En yeni")], ["funny", L("Funny", "Komik")]],
      short: () => ({ summary: L("Featured", "Öne çıkan"), all: L("Most helpful", "En yararlı"), recent: L("Newest", "En yeni"), funny: L("Funny", "Komik") }[S.sort]), get: () => S.sort, set: (v) => { S.sort = v; load(true); } },
  };
  function menus() {
    els.menus.innerHTML = "";
    Object.keys(MENU).forEach((k) => {
      const m = MENU[k];
      const w = el("div", "sd-rv-menu");
      const b = el("button", "sd-rv-mbtn");
      b.type = "button"; b.setAttribute("aria-haspopup", "listbox"); b.setAttribute("aria-expanded", "false");
      b.innerHTML = "<span>" + esc(m.label) + ":</span><b>" + esc(m.short()) + "</b>" + svg(I.chev);
      const pop = el("div", "sd-rv-pop");
      pop.setAttribute("role", "listbox");
      b.addEventListener("click", () => {
        const on = !pop.classList.contains("is-on");
        closeMenus();
        if (!on) return;
        pop.innerHTML = "";
        m.opts().forEach(([v, t]) => {
          const o = el("button", "sd-rv-opt" + (String(m.get()) === String(v) ? " is-on" : ""));
          o.type = "button"; o.setAttribute("role", "option"); o.textContent = t;
          o.addEventListener("click", () => { closeMenus(); if (String(m.get()) !== String(v)) m.set(v); });
          pop.appendChild(o);
        });
        pop.classList.add("is-on"); b.setAttribute("aria-expanded", "true");
        const cur = $(".sd-rv-opt.is-on", pop); (cur || pop.firstChild).focus();
      });
      pop.addEventListener("keydown", (e) => {
        if (e.key === "Escape") { e.stopPropagation(); closeMenus(); b.focus(); }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const all = $$(".sd-rv-opt", pop), i = all.indexOf(document.activeElement);
          (all[(i + (e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length] || all[0]).focus();
        }
      });
      w.append(b, pop);
      els.menus.appendChild(w);
    });
  }
  function closeMenus() {
    if (!panel) return;
    $$(".sd-rv-pop.is-on", panel).forEach((p) => p.classList.remove("is-on"));
    $$(".sd-rv-mbtn", panel).forEach((b) => b.setAttribute("aria-expanded", "false"));
  }
  function setLang(v) { S.lang = v; load(true); }
  function setRange(r) { S.range = r; drawChart(); load(true); }

  function who(a) {
    try { return a.steamid ? ' data-sd-user="' + (BigInt(a.steamid) & 0xffffffffn) + '"' : ""; } catch (e) { return ""; }
  }
  function hw(h) {
    if (!h) return "";
    const gpu = String(h.adapter_description || "").replace(/^(NVIDIA|AMD|Intel\(R\))\s+/i, "").replace(/\s+/g, " ").trim();
    const cpu = String(h.cpu_name || "").replace(/\((R|TM)\)/gi, "").replace(/\s*(CPU\s*)?@.*$/i, "").replace(/\s+\d+-Core Processor/i, "").replace(/\s+(Processor|with Radeon.*)$/i, "").replace(/\s+/g, " ").trim();
    const ram = +h.system_ram ? Math.round(+h.system_ram / 1024) + " GB RAM" : "";
    const parts = [gpu, cpu, ram].filter(Boolean);
    return parts.length ? '<div class="sd-rv-hw" title="' + esc(String(h.os || "")) + '">' + svg(I.pc) + "<span>" + esc(parts.join(" · ")) + "</span></div>" : "";
  }
  function card(r, compact) {
    const a = r.author || {};
    const up = !!r.voted_up;
    const c = el("article", "sd-rv-rev " + (up ? "pos" : "neg") + (compact ? " is-compact" : ""));
    const av = avatar(a.avatar);
    const prof = /^https:\/\/steamcommunity\.com\//.test(a.profile_url || "") ? a.profile_url : "https://steamcommunity.com/profiles/" + esc(a.steamid) + "/";
    const name = a.personaname || L("Steam user", "Steam kullanıcısı");
    const flags = [];
    if (r.received_for_free) flags.push(L("Received for free", "Ücretsiz aldı"));
    if (r.written_during_early_access) flags.push(L("Early Access review", "Erken Erişimde yazıldı"));
    if (r.steam_purchase === false) flags.push(L("Not bought on Steam", "Steam dışından aldı"));
    if (r.timestamp_updated && r.timestamp_updated - r.timestamp_created > 86400) flags.push(L("Updated ", "Güncellendi: ") + day(r.timestamp_updated));
    if (r.language && r.language !== LANGUAGE && S.lang !== r.language) flags.push(langName(r.language));
    c.innerHTML =
      '<header><a class="sd-rv-av"' + who(a) + ' href="' + esc(prof) + '" tabindex="-1">' + (av ? '<img src="' + av + '" alt="" loading="lazy">' : "<i>" + esc(name.charAt(0).toUpperCase()) + "</i>") + "</a>" +
        '<div class="sd-rv-who"><div><a class="sd-rv-name"' + who(a) + ' href="' + esc(prof) + '">' + esc(name) + "</a>" +
          (r.primarily_steam_deck ? '<span class="sd-rv-deck">' + svg(I.deck) + "Deck</span>" : "") + "</div>" +
          "<span>" + esc(N(a.num_games_owned) + " " + L("games", "oyun") + " · " + N(a.num_reviews) + " " + L("reviews", "inceleme") + " · " + day(r.timestamp_created)) + "</span></div>" +
        '<a class="sd-rv-ext" href="https://steamcommunity.com/profiles/' + esc(a.steamid) + "/recommended/" + APPID + '/" title="' + esc(L("Open on Steam", "Steam'de aç")) + '" aria-label="' + esc(L("Open on Steam", "Steam'de aç")) + '">' + svg(I.ext) + "</a>" +
        (hoursOpt(a.playtime_at_review || a.playtime_forever) ? '<span class="sd-rv-time" title="' + esc(L("Total: ", "Toplam: ") + hours(a.playtime_forever)) + '">' + svg(I.clock) + esc(hours(a.playtime_at_review || a.playtime_forever)) + "</span>" : "") +
        '<span class="sd-rv-verdict" title="' + esc(up ? L("Recommended", "Öneriyor") : L("Not recommended", "Önermiyor")) + '" aria-label="' + esc(up ? L("Recommended", "Öneriyor") : L("Not recommended", "Önermiyor")) + '">' + svg(up ? I.up : I.down) + "</span>" +
      "</header>" +
      '<div class="sd-rv-text">' + bb(r.review) + "</div>" +
      '<button type="button" class="sd-rv-more" hidden>' + esc(L("Read more", "Devamını oku")) + "</button>" +
      hw(r.hardware) +
      (flags.length ? "<footer>" + flags.map((f) => "<i>" + esc(f) + "</i>").join("") + "</footer>" : "");
    c.dataset.id = r.recommendationid;
    const more = $(".sd-rv-more", c), text = $(".sd-rv-text", c);
    more.addEventListener("click", () => {
      const on = c.classList.toggle("is-open");
      more.textContent = on ? L("Show less", "Daha az göster") : L("Read more", "Devamını oku");
      if (!on && c.getBoundingClientRect().top < 0) c.scrollIntoView({ block: "start", behavior: "smooth" });
    });
    requestAnimationFrame(() => { if (text.scrollHeight > text.clientHeight + 4) more.hidden = false; });
    return c;
  }
  function skeleton(n) {
    els.list.innerHTML = "";
    for (let i = 0; i < n; i++) els.list.appendChild(el("div", "sd-rv-rev sd-rv-skel", "<header><i></i><div><b></b><b></b></div></header><b></b><b></b><b></b>"));
  }

  function drawSide() {
    const box = els.side;
    box.innerHTML = "";
    const fr = S.friends || [];
    const nCur = curatorCount();
    const cardEl = el("div", "sd-rv-card sd-rv-sidecard");
    const head = el("div", "sd-rv-stabs");
    [["friends", L("Friends", "Arkadaşlar"), fr.length, I.people], ["curators", L("Curators", "Küratörler"), nCur, I.star]].forEach(([k, t, n, ic]) => {
      const b = el("button", "sd-rv-stab" + (S.side === k ? " is-on" : ""));
      b.type = "button";
      b.innerHTML = svg(ic) + "<span>" + esc(t) + "</span>" + (n ? "<i>" + N(n) + "</i>" : "");
      b.addEventListener("click", () => { if (S.side !== k) { S.side = k; drawSide(); } });
      head.appendChild(b);
    });
    cardEl.appendChild(head);
    const inner = el("div", "sd-rv-sbody");
    cardEl.appendChild(inner);
    box.appendChild(cardEl);
    if (S.side === "friends") {
      if (!fr.length) inner.innerHTML = '<p class="sd-rv-none">' + esc(L("None of your friends has reviewed this game.", "Arkadaşlarından henüz inceleme yazan yok.")) + "</p>";
      else {
        const up = fr.filter((r) => r.voted_up).length, dn = fr.length - up;
        inner.appendChild(el("p", "sd-rv-fsum", '<span class="pos">' + svg(I.up) + N(up) + "</span> " + esc(L("recommend", "öneriyor")) +
          (dn ? ' · <span class="neg">' + svg(I.down) + N(dn) + "</span> " + esc(L("don't", "önermiyor")) : "")));
        fr.slice().sort((a, b) => (b.author.playtime_forever || 0) - (a.author.playtime_forever || 0)).forEach((r) => {
          const a = r.author || {};
          const b = el("button", "sd-rv-friend" + (S.tab === "friends" && S.focus === r.recommendationid ? " is-on" : ""));
          b.type = "button";
          const av = avatar(a.avatar);
          b.innerHTML = (av ? "<img" + who(a) + ' src="' + av + '" alt="" loading="lazy">' : "<i></i>") + "<span><b" + who(a) + ">" + esc(a.personaname || "") + "</b><em>" +
            esc(join(hoursOpt(a.playtime_forever), day(r.timestamp_created))) + '</em></span><span class="sd-rv-fv ' + (r.voted_up ? "pos" : "neg") + '">' + svg(r.voted_up ? I.up : I.down) + "</span>";
          b.addEventListener("click", () => { S.tab = "friends"; S.focus = r.recommendationid; load(true); });
          inner.appendChild(b);
        });
      }
    } else {
      inner.innerHTML = '<p class="sd-rv-none">' + esc(L("Loading…", "Yükleniyor…")) + "</p>";
      curators().then((list) => {
        if (S.side !== "curators" || !inner.isConnected) return;
        inner.innerHTML = "";
        if (!list.length) { inner.innerHTML = '<p class="sd-rv-none">' + esc(L("None of the curators you follow has reviewed this game.", "Takip ettiğin küratörlerden bu oyunu inceleyen yok.")) + "</p>"; return; }
        list.forEach((c, i) => {
          const st = c.state === 1 ? ["neg", L("Not recommended", "Önermiyor")] : c.state === 2 ? ["info", L("Informational", "Bilgi")] : ["pos", L("Recommended", "Öneriyor")];
          const it = el("div", "sd-rv-cur");
          const av = avatar(c.av);
          const href = /^https:\/\/store\.steampowered\.com\//.test(c.link) ? c.link : "";
          it.innerHTML = '<div class="sd-rv-curhead">' + (av ? '<img src="' + av + '" alt="" loading="lazy">' : "") +
            '<div><a href="' + esc(href) + '">' + esc(c.name) + "</a><span>" + esc(N(c.followers) + " " + L("followers", "takipçi") + " · " + day(c.t)) + "</span></div>" +
            '<em class="' + st[0] + '">' + esc(st[1]) + "</em></div>" +
            '<p class="sd-rv-blurb">“' + esc(plain(c.blurb)) + "”</p>" +
            (/^https?:\/\//.test(c.url) ? '<a class="sd-rv-curlink" href="' + esc(c.url) + '" target="_blank" rel="noopener noreferrer">' + esc(L("Full review", "Tam inceleme")) + svg(I.ext) + "</a>" : "");
          const p = $(".sd-rv-blurb", it);
          p.addEventListener("click", () => p.classList.toggle("is-open"));
          if (i >= 3) it.hidden = true;
          inner.appendChild(it);
        });
        if (list.length > 3) {
          const all = el("button", "sd-rv-showall", esc(L("Show all " + list.length, "Tümünü göster (" + list.length + ")")));
          all.type = "button";
          all.addEventListener("click", () => { $$(".sd-rv-cur[hidden]", inner).forEach((x) => (x.hidden = false)); all.remove(); });
          inner.appendChild(all);
        }
      }, () => { if (inner.isConnected) inner.innerHTML = '<p class="sd-rv-none">' + esc(L("Curator reviews couldn't be loaded.", "Küratör incelemeleri yüklenemedi.")) + "</p>"; });
    }
    const rec = (S.recent || []).slice(0, 3);
    if (rec.length) {
      const rc = el("div", "sd-rv-card sd-rv-newest");
      rc.appendChild(el("div", "sd-rv-sh", esc(L("Recently posted", "Son gönderilenler"))));
      rec.forEach((r) => {
        const a = r.author || {};
        const it = el("button", "sd-rv-new " + (r.voted_up ? "pos" : "neg"));
        it.type = "button";
        it.innerHTML = '<div><span class="sd-rv-nn"><i class="' + (r.voted_up ? "pos" : "neg") + '">' + svg(r.voted_up ? I.up : I.down) + "</i><b" + who(a) + ">" + esc(a.personaname || "") + "</b></span><span>" + esc(join(hoursOpt(a.playtime_at_review || a.playtime_forever), day(r.timestamp_created))) + "</span></div>" +
          "<p>" + esc(plain(r.review)) + "</p>";
        it.addEventListener("click", () => it.classList.toggle("is-open"));
        rc.appendChild(it);
      });
      box.appendChild(rc);
    }
  }

  function listParams() {
    const q = query(S.tab !== "all");
    if (q.filter === "summary" && S.range) q.filter = "all";
    return q;
  }
  function moreButton() {
    const b = el("button", "sd-rv-loadmore", esc(L("Show more reviews", "Daha fazla inceleme göster")));
    b.type = "button";
    b.addEventListener("click", () => { b.disabled = true; b.textContent = L("Loading…", "Yükleniyor…"); more(); });
    els.list.appendChild(b);
  }
  function nextAfter(q, jl, prev) {
    if (q.filter === "summary") return { filter: "all", cursor: "*" };
    const got = (jl.reviews || []).length;
    const done = !got || !jl.cursor || jl.cursor === "*" || jl.cursor === prev;
    if (!done) return { filter: q.filter, cursor: jl.cursor };
    if (q.filter !== "recent" && !S.triedRecent) { S.triedRecent = true; return { filter: "recent", cursor: "*" }; }
    return null;
  }
  function addPage(jl, q, prev) {
    const seen = new Set(S.list.map((r) => r.recommendationid));
    const add = (jl.reviews || []).filter((r) => !seen.has(r.recommendationid));
    S.list.push(...add);
    S.next = nextAfter(q, jl, prev);
    S.more = !!S.next;
    add.forEach((r) => els.list.appendChild(card(r)));
    return add.length;
  }
  async function pull(seq) {
    for (let k = 0; k < 4 && S.next; k++) {
      const n = S.next;
      const q = Object.assign(query(S.tab !== "all"), { filter: n.filter });
      const jl = await reviews(q, n.cursor);
      if (seq !== S.seq) return false;
      if (addPage(jl, q, n.cursor)) break;
    }
    return true;
  }
  async function load(reset) {
    const seq = ++S.seq;
    if (reset) { S.list = []; S.next = null; S.more = false; S.triedRecent = false; skeleton(3); }
    $$(".sd-rv-mbtn b", panel).forEach((b, i) => { b.textContent = MENU[Object.keys(MENU)[i]].short(); });
    drawRange();
    drawTabs(null);
    const scoreQ = reviews(query(false));
    try {
      if (S.tab === "friends") {
        const j = await scoreQ;
        if (seq !== S.seq) return;
        afterFirst(j);
        drawScore(j.query_summary);
        drawTabs(j.query_summary);
        els.list.innerHTML = "";
        const fl = (S.friends || []).slice().sort((a, b) => (b.recommendationid === S.focus) - (a.recommendationid === S.focus));
        fl.forEach((r) => {
          const c = card(r);
          els.list.appendChild(c);
          if (r.recommendationid === S.focus) requestAnimationFrame(() => { const m = $(".sd-rv-more", c); if (m && !m.hidden) m.click(); c.classList.add("is-focus"); });
        });
        drawSide();
        return;
      }
      const q = listParams();
      const [js, jl] = await Promise.all([scoreQ, reviews(q, "*")]);
      if (seq !== S.seq) return;
      afterFirst(js);
      drawScore(js.query_summary);
      drawTabs(js.query_summary);
      els.list.innerHTML = "";
      if (!addPage(jl, q, "*") && S.next && !(await pull(seq))) return;
      if (!S.list.length) els.list.appendChild(el("div", "sd-rv-empty", esc(L("No reviews match these filters.", "Bu süzgeçlere uyan inceleme yok."))));
      else if (S.more) moreButton();
      drawSide();
    } catch (e) {
      if (seq !== S.seq) return;
      console.warn("[BAHADEX] store reviews", e);
      els.list.innerHTML = "";
      const er = el("div", "sd-rv-empty", esc(L("Reviews couldn't be loaded. ", "İncelemeler yüklenemedi. ")));
      const retry = el("button", "sd-rv-link", esc(L("Try again", "Yeniden dene")));
      retry.type = "button";
      retry.addEventListener("click", () => load(true));
      er.appendChild(retry);
      els.list.appendChild(er);
    }
  }
  async function more() {
    const seq = ++S.seq;
    try {
      if (!(await pull(seq))) return;
      $$(".sd-rv-loadmore", els.list).forEach((x) => x.remove());
      if (S.more) moreButton();
    } catch (e) {
      $$(".sd-rv-loadmore", els.list).forEach((b) => { b.disabled = false; b.textContent = L("Try again", "Yeniden dene"); });
    }
  }
  function afterFirst(j) {
    if (S.range) {
      if (S.friends == null || S.recent == null) {
        reviews({ language: langParam(), filter: "summary" }).then((k) => {
          if (S.friends == null && Array.isArray(k.friendreviews)) S.friends = k.friendreviews;
          if (S.recent == null && Array.isArray(k.recentreviews)) S.recent = k.recentreviews;
          if (panel && panel.isConnected) drawSide();
        }, () => {});
      }
      return;
    }
    if (S.friends == null && Array.isArray(j.friendreviews)) S.friends = j.friendreviews;
    if (S.recent == null && Array.isArray(j.recentreviews)) S.recent = j.recentreviews;
  }

  function toggle(on) {
    const b = block();
    const facts = $(".sd-sm-facts");
    if (!b || !facts) return;
    if (on == null) on = !S.open;
    S.open = on;
    b.classList.toggle("sd-rv-shown", on);
    $$(":is(.sd-sm-rt, .sd-rb-row).is-steam", b).forEach((r) => r.setAttribute("aria-expanded", String(on)));
    if (on) {
      if (!panel) build();
      facts.after(panel);
      panel.classList.remove("is-in");
      void panel.offsetWidth;
      panel.classList.add("is-in");
      const hid = panel.getBoundingClientRect().top - (innerHeight - 420);
      if (hid > 0) window.scrollBy({ top: hid, behavior: "smooth" });
      drawChart();
      load(true);
    } else if (panel) {
      closeMenus();
      const back = panel.getBoundingClientRect().top < 0;
      panel.remove();
      if (back) b.scrollIntoView({ block: "center" });
    }
  }
  function onClick(e) {
    if (e.type !== "click" || !e.target.closest(".sd-sm-reviews :is(.sd-sm-rt, .sd-rb-row).is-steam")) return;
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    toggle();
  }
  function mark() {
    const b = block();
    if (!b || b.dataset.sdRv) return !!b;
    b.dataset.sdRv = "1";
    document.addEventListener("click", onClick, true);
    return true;
  }
  let tries = 0;
  const iv = setInterval(() => { if (mark() || ++tries > 60) clearInterval(iv); }, 500);
  mark();

  window.__sdStoreRev = {
    open: () => toggle(true), close: () => toggle(false),
    destroy() {
      clearInterval(iv);
      document.removeEventListener("click", onClick, true);
      if (panel) panel.remove();
      const b = block();
      if (b) { b.classList.remove("sd-rv-shown"); delete b.dataset.sdRv; }
    },
  };
})();
