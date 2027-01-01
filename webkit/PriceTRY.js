/* Shows store prices in another currency. */
(function () {
    "use strict";
    if (window.__sdPriceTry) return;
    window.__sdPriceTry = true;
    /* Never on payment or account pages */
    const PAGE_PATH = String(location.pathname || "");
    if (/^\/(checkout|account|steamaccount|digitalgiftcards|login|join)\b/i.test(PAGE_PATH)) return;
    const IS_CART = /^\/cart\b/i.test(PAGE_PATH);

    const LS_KEY = "sd-fx-rates-v1";
    const CFG_KEY = "sd-fx-cfg-v1";
    const TTL = 4 * 3600 * 1000;
    const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "INPUT", "SELECT", "OPTION", "SVG", "CODE", "PRE", "HEAD", "TITLE"]);

    const lang = (document.documentElement.lang || navigator.language || "").toLowerCase();
    const TR = /^tr\b|turkish/i.test(lang) || /\bSteam_Language=turkish\b/i.test(document.cookie || "");
    const LOC = TR ? "tr-TR" : "en-US";
    const T = TR
        ? {
            save: (v) => v + " tasarruf",
            rate: (src, r, sym) => "1 " + src + " = " + r + " " + sym + " · piyasa kuru",
        }
        : {
            save: (v) => "Save " + v,
            rate: (src, r, sym) => "1 " + src + " = " + r + " " + sym + " · market rate",
        };

    const CUR = {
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

    function mapMode(raw) {
        const s = String(raw || "").trim().toLowerCase();
        if (s === "off") return "off";
        if (s === "replace price" || s === "replace") return "replace";
        if (s === "hover only" || s === "hover") return "hover";
        if (s === "inline everywhere" || s === "inline") return "inline";
        if (s === "hybrid") return "hybrid";
        return "";
    }

    function mapCur(raw) {
        const m = /^([A-Z]{3})\b/.exec(String(raw || "").trim().toUpperCase());
        return m && CUR[m[1]] ? m[1] : "";
    }

    let cfgMode = "";
    let cfgCur = "";
    let cfgReady = false;
    try {
        const c0 = JSON.parse(localStorage.getItem(CFG_KEY) || "null");
        if (c0) {
            if (mapMode(c0.mode)) cfgMode = mapMode(c0.mode);
            if (mapCur(c0.cur)) cfgCur = mapCur(c0.cur);
        }
    } catch (e) {}

    function getMode() {
        const m = rawMode();
        return m === "replace" && IS_CART ? "hybrid" : m;
    }
    function rawMode() {
        if (cfgMode) return cfgMode;
        try {
            const v = getComputedStyle(document.documentElement).getPropertyValue("--sd-try-mode").trim().toLowerCase();
            if (v === "off" || v === "hover" || v === "inline" || v === "hybrid" || v === "replace") return v;
        } catch (e) {}
        return "off";
    }

    function getTargetCur() {
        if (cfgCur) return cfgCur;
        try {
            const v = getComputedStyle(document.documentElement).getPropertyValue("--sd-try-cur").trim().toUpperCase();
            if (v && CUR[v]) return v;
        } catch (e) {}
        return "TRY";
    }

    /* WebTheme.js asks for all scripts of the page */
    async function config(fresh) {
        for (let i = 0; i < 60 && !window.sdConfig; i++) await new Promise((r) => setTimeout(r, 50));
        return window.sdConfig ? window.sdConfig(fresh) : null;
    }
    function syncMillennium(fresh) {
        return config(fresh).then((o) => {
            const t = o && o.themes;
            const conds = t && t.conditions;
            if (!conds) return;
            const c = conds[t.activeTheme] || conds.BAHADEX || Object.values(conds).find((x) => x && (x["Price Conversion"] || x["USD to TRY Prices"]));
            if (!c) return;
            const nextMode = mapMode(c["Price Conversion"] || c["USD to TRY Prices"]) || "off";
            const nextCur = mapCur(c["Target Currency"]) || "TRY";
            const changed = nextMode !== cfgMode || nextCur !== cfgCur;
            cfgMode = nextMode;
            cfgCur = nextCur;
            cfgReady = true;
            try { localStorage.setItem(CFG_KEY, JSON.stringify({ mode: nextMode, cur: nextCur })); } catch (e) {}
            document.documentElement.style.setProperty("--sd-try-mode", nextMode);
            document.documentElement.style.setProperty("--sd-try-cur", nextCur);
            if (changed) {
                resetRendered();
                scheduleScan();
            }
        }).catch(() => {
            cfgReady = true;
        });
    }

    let rates = null, ratesAt = 0, ratesP = null, ratesFailAt = 0;
    try {
        const saved = JSON.parse(localStorage.getItem(LS_KEY) || "null");
        if (saved && saved.rates && typeof saved.rates.TRY === "number") {
            rates = saved.rates;
            ratesAt = saved.at || 0;
        }
    } catch (e) {}
    function ensureRates() {
        if (ratesP || (rates && Date.now() - ratesAt < TTL)) return;
        if (Date.now() - ratesFailAt < 10 * 60 * 1000) return;
        ratesP = fetchRates().then((r) => { if (r !== rates || Date.now() - ratesAt >= TTL) ratesFailAt = Date.now(); })
            .finally(() => { ratesP = null; });
    }

    async function fetchRates() {
        const sources = [
            ["fawaz", "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json", (j) => {
                if (!j || !j.usd) return null;
                const out = { USD: 1 };
                Object.keys(CUR).forEach((k) => { const v = Number(j.usd[k.toLowerCase()]); if (v > 0) out[k] = v; });
                return out;
            }],
            ["frankfurter", "https://api.frankfurter.dev/v1/latest?base=USD", (j) => (j && j.rates ? Object.assign({ USD: 1 }, j.rates) : null)],
        ];
        for (let i = 0; i < sources.length; i++) {
            const [name, url, pick] = sources[i];
            try {
                const opts = { credentials: "omit" };
                if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) opts.signal = AbortSignal.timeout(8000);
                const r = await fetch(url, opts);
                if (!r.ok) continue;
                const j = await r.json();
                const raw = pick(j);
                if (!raw || typeof raw.TRY !== "number" || !(raw.TRY > 1)) continue;
                const compact = { USD: 1 };
                Object.keys(CUR).forEach((k) => {
                    const v = Number(raw[k]);
                    if (isFinite(v) && v > 0) compact[k] = v;
                });
                rates = compact;
                ratesAt = Date.now();
                try { localStorage.setItem(LS_KEY, JSON.stringify({ rates: compact, at: Date.now(), src: name })); } catch (e) {}
                scheduleScan();
                return compact;
            } catch (e) {}
        }
        return rates;
    }

    function parseNum(numStr) {
        const s = numStr.replace(/[\s\u00a0]/g, "");
        if (!s) return null;
        const lastDot = s.lastIndexOf(".");
        const lastCom = s.lastIndexOf(",");
        let norm = s;
        if (lastDot >= 0 && lastCom >= 0) {
            if (lastCom > lastDot) norm = s.replace(/\./g, "").replace(",", ".");
            else norm = s.replace(/,/g, "");
        } else if (lastCom >= 0) {
            const after = s.length - lastCom - 1;
            norm = after === 2 || after === 1 ? s.replace(",", ".") : s.replace(/,/g, "");
        } else if (lastDot >= 0) {
            const after = s.length - lastDot - 1;
            norm = after === 3 && s.indexOf(".") === lastDot && s.length > 4 ? s.replace(/\./g, "") : s;
        }
        const n = parseFloat(norm);
        return isFinite(n) && n > 0 ? n : null;
    }

    const NUM_P = "(\\d{1,3}(?:[.,\\s]\\d{3})*(?:[.,]\\d{1,3})?|\\d+(?:[.,]\\d{1,3})?)";
    const PRE_RULES = [
        ["ARS", /^ARS\$\s*/i], ["CDN", /^CDN\$\s*/i], ["AUD", /^A\$\s*/i], ["NZD", /^NZ\$\s*/i],
        ["HKD", /^HK\$\s*/i], ["SGD", /^S\$\s*/i], ["TWD", /^NT\$\s*/i], ["MXN", /^Mex\$\s*/i],
        ["CLP", /^CLP\$\s*/i], ["COP", /^COL\$\s*/i], ["UYU", /^\$U\s*/i], ["BRL", /^R\$\s*/i],
        ["USD", /^US\$\s*/i], ["USD", /^\$\s*/], ["EUR", /^€\s*/], ["GBP", /^£\s*/],
        ["TRY", /^₺\s*/], ["INR", /^₹\s*/], ["KRW", /^₩\s*/], ["UAH", /^₴\s*/],
        ["PHP", /^₱\s*/], ["THB", /^฿\s*/], ["ILS", /^₪\s*/], ["CRC", /^₡\s*/],
        ["IDR", /^Rp\s*/i], ["MYR", /^RM\s*/i], ["PEN", /^S\/\.\s*/i], ["CHF", /^CHF\s*/i],
        ["ZAR", /^R\s+/], ["CNY", /^CN¥\s*/i], ["JPY", /^¥\s*/],
    ];
    const POST_RULES = [
        ["USD", /\s*USD$/i], ["EUR", /\s*€$/], ["TRY", /\s*(?:₺|TL)$/i], ["PLN", /\s*zł$/i],
        ["RUB", /\s*(?:₽|pуб\.?)$/i], ["UAH", /\s*₴$/], ["KZT", /\s*₸$/], ["VND", /\s*₫$/],
        ["NOK", /\s*kr$/i], ["SAR", /\s*SR$/i], ["QAR", /\s*QR$/i], ["AED", /\s*AED$/i],
        ["KWD", /\s*KD$/i], ["USD", /\s*\$$/],
    ];
    const STRICT_NUM = new RegExp("^" + NUM_P + "$");

    function parsePrice(raw) {
        if (!raw) return null;
        let s = String(raw).replace(/\u00a0/g, " ").trim();
        if (!s || s.length > 28 || !/\d/.test(s)) return null;
        let cur = "";
        for (let i = 0; i < POST_RULES.length; i++) {
            if (POST_RULES[i][1].test(s)) { cur = POST_RULES[i][0]; s = s.replace(POST_RULES[i][1], "").trim(); break; }
        }
        for (let i = 0; i < PRE_RULES.length; i++) {
            if (PRE_RULES[i][1].test(s)) {
                const c = PRE_RULES[i][0] === "CDN" ? "CAD" : PRE_RULES[i][0];
                if (!cur || cur === "USD") cur = c;
                s = s.replace(PRE_RULES[i][1], "").trim();
                break;
            }
        }
        if (!cur) return null;
        if (cur === "JPY" && /schinese|tchinese|zh/i.test(document.cookie || lang)) cur = "CNY";
        if (!STRICT_NUM.test(s)) return null;
        const amount = parseNum(s);
        return amount ? { amount: amount, cur: cur } : null;
    }

    function formatMoney(val, curCode, inlineMode) {
        const [sym, pos, dec, roundAt] = CUR[curCode] || [curCode, "post", 2, 0];
        const useDec = inlineMode && roundAt > 0 && val >= roundAt ? 0 : dec;
        const num = (useDec === 0 ? Math.round(val) : val).toLocaleString(LOC, {
            minimumFractionDigits: useDec,
            maximumFractionDigits: useDec,
        });
        if (pos === "pre") return sym + (sym.length > 1 && /[A-Za-z.]$/.test(sym) ? " " : "") + num;
        return num + " " + sym;
    }

    function convert(amount, srcCur, dstCur) {
        if (!rates || !rates[srcCur] || !rates[dstCur]) return null;
        return amount * (rates[dstCur] / rates[srcCur]);
    }

    function fmtRateVal(v) {
        const dec = v >= 100 ? 0 : v >= 1 ? 2 : 4;
        return v.toLocaleString(LOC, { minimumFractionDigits: dec, maximumFractionDigits: dec });
    }

    const SPACIOUS_SEL = [
        ".game_area_purchase_game",
        ".game_area_purchase_game_wrapper",
        ".game_purchase_action",
        ".sd-sm-buy",
        ".sd-sm-ed",
        ".sd-sm-inc",
        ".sd-sm-dlcs",
        "#gameAreaDLCSection",
        ".game_area_dlc_row",
        ".bundle_package_item",
        ".package_contents",
        ".cart_item",
        ".cart_estimated_total_row",
        "[class*='Cart']",
        "[class*='Wishlist']",
    ].join(", ");

    function isSpacious(el, mode) {
        if (mode === "inline") return true;
        if (mode === "hover" || mode === "off" || mode === "replace") return false;
        const path = String(location.pathname || "");
        if (/^\/(cart|bundle|sub)\b/i.test(path) || /\/wishlist\b/i.test(path)) return true;
        return !!el.closest(SPACIOUS_SEL);
    }

    const SKIP_ROOT_SEL = ".sd-try-tip, .sd-try-ghbar, #global_hover, [data-sd-sp-native='1'], [data-sd-sh-native='1'], [data-sd-wl-native='1'], html.sd-sp:not(.sd-sp-classic) #StoreTemplate, html.sd-wl:not(.sd-wl-classic) #StoreTemplate";
    const FINAL_PRICE_SEL = ".discount_final_price, .sd-sp-final, .sd-t100-now";

    function isCrossedOut(el, cs) {
        if (el.matches(".discount_original_price, s, del, strike") || el.closest(".discount_original_price, s, del, strike")) return true;
        if (el.matches(FINAL_PRICE_SEL)) return false;
        try {
            const style = cs || getComputedStyle(el);
            if ((style.textDecorationLine || "").indexOf("line-through") >= 0) return true;
        } catch (e) {}
        return false;
    }

    function isLeafPriceEl(el) {
        if (!el || el.nodeType !== 1 || SKIP_TAGS.has(el.tagName)) return false;
        if (el.closest(SKIP_ROOT_SEL)) return false;
        if (el.childElementCount > 0) {
            for (let i = 0; i < el.children.length; i++) {
                if (parsePrice(el.children[i].textContent) != null) return false;
            }
        }
        return parsePrice(el.textContent) != null;
    }

    function findSiblingWas(el, amount, cur, origSet) {
        let box = el.closest(".discount_block, .discount_prices, .game_purchase_action_bg, [class*='StoreSalePriceWidgetContainer'], [class*='Price']");
        if (!box) box = el.parentElement;
        if (!box) return 0;
        const cands = box.querySelectorAll("[data-sd-try-orig='1'], .discount_original_price, s, del");
        for (let i = 0; i < cands.length; i++) {
            if (cands[i] === el) continue;
            const p = parsePrice(cands[i].textContent);
            if (p && p.cur === cur && p.amount > amount) return p.amount;
        }
        if (box.classList && (box.classList.contains("sd-sp-rprice") || box.classList.contains("sd-sp-rh-val") || box.classList.contains("sd-t100-price"))) return 0;
        const kids = box.querySelectorAll("*");
        if (kids.length <= 16) {
            for (let i = 0; i < kids.length; i++) {
                const k = kids[i];
                if (k === el || k.contains(el) || el.contains(k)) continue;
                const p = parsePrice(k.textContent);
                if (p && p.cur === cur && p.amount > amount && ((origSet && origSet.has(k)) || isCrossedOut(k))) return p.amount;
            }
        }
        return 0;
    }

    function clearReplace(el) {
        if (el.hasAttribute("data-sd-try-replace")) {
            el.removeAttribute("data-sd-try-replace");
            el.style.removeProperty("font-size");
            el.style.removeProperty("line-height");
        }
    }

    function applyReplace(el, text, metrics) {
        if (!el.dataset.sdTryFs && metrics) {
            if (metrics.fs && parseFloat(metrics.fs) > 0) {
                el.dataset.sdTryFs = metrics.fs;
                el.style.setProperty("--sd-try-fs", metrics.fs);
            }
            if (metrics.lh && metrics.lh !== "0px") {
                el.style.setProperty("--sd-try-lh", metrics.lh);
            }
        }
        el.removeAttribute("data-sd-try-inline");
        el.style.setProperty("font-size", "0", "important");
        el.style.setProperty("line-height", "0", "important");
        if (el.getAttribute("data-sd-try-replace") !== text) {
            el.setAttribute("data-sd-try-replace", text);
        }
    }

    const INLINE_USD_RE = /(?:US)?\$\s*(\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)(?:\s*USD)?/gi;
    function syncSummaryLines(isReplace, dst) {
        document.querySelectorAll(".sd-sm-inchead, .sd-sm-incsum, .sd-sm-verdict, .sd-sm-edsub, .sd-sm-bsave").forEach((el) => {
            if (!isReplace) {
                if (el.dataset.sdTryOrigHtml != null) {
                    el.innerHTML = el.dataset.sdTryOrigHtml;
                    delete el.dataset.sdTryOrigHtml;
                }
                return;
            }
            if (!rates || !rates.USD || !rates[dst] || dst === "USD") return;
            if (el.dataset.sdTryOrigHtml == null) {
                if (!INLINE_USD_RE.test(el.textContent || "")) return;
                INLINE_USD_RE.lastIndex = 0;
                el.dataset.sdTryOrigHtml = el.innerHTML;
            }
            const orig = el.dataset.sdTryOrigHtml;
            const next = orig.replace(INLINE_USD_RE, (m, num) => {
                const amt = parseFloat(num.replace(/,/g, ""));
                if (!isFinite(amt) || amt <= 0) return m;
                const conv = convert(amt, "USD", dst);
                return conv != null ? formatMoney(conv, dst, true) : m;
            });
            if (el.innerHTML !== next) el.innerHTML = next;
        });
    }

    function resetRendered() {
        document.querySelectorAll("[data-sd-try-inline]").forEach((e) => e.removeAttribute("data-sd-try-inline"));
        document.querySelectorAll("[data-sd-try-replace]").forEach(clearReplace);
        document.querySelectorAll("[data-sd-try-tag]").forEach((e) => { delete e.dataset.sdTryTag; });
        syncSummaryLines(false, "");
        removeGhBar();
        hideTip();
    }

    function clearAll() {
        resetRendered();
        document.querySelectorAll("[data-sd-try-amt]").forEach((e) => {
            delete e.dataset.sdTryAmt;
            delete e.dataset.sdTryCur;
            delete e.dataset.sdTryWas;
            delete e.dataset.sdTrySrc;
            delete e.dataset.sdTryOrig;
            delete e.dataset.sdTryTag;
        });
    }

    const CURRENCY_HINT_RE = /[$€£₺₹₩₴₽₱฿₫₪₡₸¥]|zł|Rp|RM|kr|CHF|AED|SAR|QAR|KWD|USD|TL/i;

    function scan(root, noSummary) {
        const mode = getMode();
        if (mode === "off") { clearAll(); return; }
        ensureRates();
        if (!rates || !root) return;
        if (root.closest && root.closest(SKIP_ROOT_SEL)) return;
        const dst = getTargetCur();
        if (!rates[dst]) return;

        const isReplace = mode === "replace";
        const stamp = mode + "|" + dst + "|" + ratesAt;
        const found = [];
        const clearSame = [];
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode: function (node) {
                const v = node.nodeValue;
                if (!v || !CURRENCY_HINT_RE.test(v)) return NodeFilter.FILTER_REJECT;
                const p = node.parentElement;
                if (!p || SKIP_TAGS.has(p.tagName)) return NodeFilter.FILTER_REJECT;
                return NodeFilter.FILTER_ACCEPT;
            },
        });
        const seen = new Set();
        let tn;
        while ((tn = walker.nextNode())) {
            let el = tn.parentElement;
            if (!el || seen.has(el)) continue;
            if (parsePrice(el.textContent) == null && el.parentElement && el.parentElement.childElementCount <= 3 && parsePrice(el.parentElement.textContent) != null) {
                el = el.parentElement;
                if (seen.has(el)) continue;
            }
            seen.add(el);
            if (!isLeafPriceEl(el)) continue;
            const raw = el.textContent.trim();
            const parsed = parsePrice(raw);
            if (!parsed) continue;
            if (parsed.cur === dst) {
                if (el.dataset.sdTryAmt || el.hasAttribute("data-sd-try-replace") || el.hasAttribute("data-sd-try-inline")) clearSame.push(el);
                continue;
            }
            if (el.dataset.sdTrySrc === raw && el.dataset.sdTryTag === stamp) continue;
            found.push({ el, raw, parsed, orig: false, metrics: null, was: 0, spacious: false });
        }

        /* Batch all style reads before any DOM writes to avoid forced recalc thrashing. */
        const origSet = new Set();
        for (let i = 0; i < found.length; i++) {
            const it = found[i];
            let cs = null;
            if (isReplace && !it.el.dataset.sdTryFs) {
                try {
                    cs = getComputedStyle(it.el);
                    it.metrics = { fs: cs.fontSize, lh: cs.lineHeight };
                } catch (e) {}
            }
            it.orig = isCrossedOut(it.el, cs);
            if (it.orig) origSet.add(it.el);
        }
        for (let i = 0; i < found.length; i++) {
            const it = found[i];
            if (it.orig) continue;
            it.was = findSiblingWas(it.el, it.parsed.amount, it.parsed.cur, origSet);
            if (!isReplace) it.spacious = isSpacious(it.el, mode);
        }

        /* Apply all DOM mutations in one write-only pass. */
        for (let i = 0; i < clearSame.length; i++) {
            const el = clearSame[i];
            el.removeAttribute("data-sd-try-inline");
            clearReplace(el);
            delete el.dataset.sdTryAmt;
            delete el.dataset.sdTryTag;
        }
        for (let i = 0; i < found.length; i++) {
            const it = found[i];
            const el = it.el;
            el.dataset.sdTryAmt = String(it.parsed.amount);
            el.dataset.sdTryCur = it.parsed.cur;
            el.dataset.sdTrySrc = it.raw;
            el.dataset.sdTryTag = stamp;
            if (it.orig) {
                el.dataset.sdTryOrig = "1";
                el.removeAttribute("data-sd-try-inline");
            } else {
                el.removeAttribute("data-sd-try-orig");
                if (it.was > it.parsed.amount) el.dataset.sdTryWas = String(it.was);
                else el.removeAttribute("data-sd-try-was");
            }
            if (isReplace) {
                const conv = convert(it.parsed.amount, it.parsed.cur, dst);
                if (conv != null) applyReplace(el, formatMoney(conv, dst, true), it.metrics);
            } else {
                clearReplace(el);
                if (!it.orig && it.spacious) {
                    const conv = convert(it.parsed.amount, it.parsed.cur, dst);
                    if (conv != null) {
                        const badge = "≈ " + formatMoney(conv, dst, true);
                        if (el.getAttribute("data-sd-try-inline") !== badge) {
                            el.setAttribute("data-sd-try-inline", badge);
                        }
                    }
                } else {
                    el.removeAttribute("data-sd-try-inline");
                }
            }
        }
        if (!noSummary) syncSummaryLines(isReplace, dst);
    }

    let scanTimer = 0;
    let fullScan = false;
    const pendingRoots = new Set();
    function runScans() {
        scanTimer = 0;
        if (!cfgReady) return;
        try {
            if (fullScan || pendingRoots.size > 40) {
                fullScan = false;
                pendingRoots.clear();
                scan(document.body);
                return;
            }
            const roots = Array.from(pendingRoots);
            pendingRoots.clear();
            let did = false;
            for (let i = 0; i < roots.length; i++) {
                const r = roots[i];
                if (!r.isConnected) continue;
                let inner = false;
                for (let j = 0; j < roots.length; j++) {
                    if (j !== i && roots[j].isConnected && roots[j] !== r && roots[j].contains(r)) { inner = true; break; }
                }
                if (inner) continue;
                scan(r, true);
                did = true;
            }
            if (did) {
                const mode = getMode();
                if (mode !== "off" && rates) syncSummaryLines(mode === "replace", getTargetCur());
            }
        } catch (e) {}
    }
    function scheduleScan() {
        fullScan = true;
        if (scanTimer) return;
        scanTimer = setTimeout(runScans, 120);
    }
    function scheduleRoot(node) {
        if (!node || node.nodeType !== 1) return;
        pendingRoots.add(node);
        if (scanTimer) return;
        scanTimer = setTimeout(runScans, 120);
    }

    function buildCardContent(container, info, statusText) {
        container.textContent = "";
        const { amt, srcCur, dst, conv, was, raw } = info;

        const main = document.createElement("div");
        main.className = "sd-try-tip-main";
        const tlEl = document.createElement("span");
        tlEl.className = "sd-try-tip-tl";
        tlEl.textContent = "≈ " + formatMoney(conv, dst, false);
        const usdEl = document.createElement("span");
        usdEl.className = "sd-try-tip-usd";
        usdEl.textContent = raw;
        main.appendChild(tlEl);
        main.appendChild(usdEl);
        container.appendChild(main);

        if (was > amt) {
            const convWas = convert(was, srcCur, dst);
            if (convWas != null) {
                const disc = document.createElement("div");
                disc.className = "sd-try-tip-disc";
                const wasEl = document.createElement("span");
                wasEl.className = "sd-try-tip-was";
                wasEl.textContent = formatMoney(convWas, dst, false);
                const saveEl = document.createElement("span");
                saveEl.className = "sd-try-tip-save";
                saveEl.textContent = T.save(formatMoney(convWas - conv, dst, false));
                disc.appendChild(wasEl);
                disc.appendChild(saveEl);
                container.appendChild(disc);
            }
        }

        const unitRate = rates[dst] / rates[srcCur];
        const sym = (CUR[dst] && CUR[dst][0]) || dst;
        const foot = document.createElement("div");
        foot.className = "sd-try-tip-foot";
        const rt = document.createElement("span");
        rt.textContent = T.rate(srcCur, fmtRateVal(unitRate), sym);
        foot.appendChild(rt);
        if (statusText) {
            const st = document.createElement("span");
            st.className = "sd-try-tip-status" + (/wishlist|istek/i.test(statusText) ? " is-wish" : "");
            st.textContent = "✓ " + statusText;
            foot.appendChild(st);
        }
        container.appendChild(foot);
    }

    function readPriceInfo(el) {
        if (!el || !rates) return null;
        const amt = parseFloat(el.dataset.sdTryAmt || "");
        const srcCur = el.dataset.sdTryCur || "USD";
        const dst = getTargetCur();
        if (!isFinite(amt) || amt <= 0 || srcCur === dst) return null;
        const conv = convert(amt, srcCur, dst);
        if (conv == null) return null;
        return {
            amt: amt,
            srcCur: srcCur,
            dst: dst,
            conv: conv,
            was: parseFloat(el.dataset.sdTryWas || "") || 0,
            raw: el.dataset.sdTrySrc || "",
        };
    }

    let lastHoverRowInfo = null;
    let ghObsAttached = false;

    function isGlobalHoverVisible() {
        const gh = document.getElementById("global_hover");
        if (!gh) return false;
        try {
            const cs = getComputedStyle(gh);
            return cs.display !== "none" && cs.visibility !== "hidden" && parseFloat(cs.opacity || "1") > 0.05 && gh.offsetWidth > 40;
        } catch (e) { return false; }
    }

    function removeGhBar() {
        document.querySelectorAll(".sd-try-ghbar").forEach((b) => b.remove());
    }

    function syncGlobalHoverBar() {
        if (getMode() === "off" || !rates) { removeGhBar(); return; }
        const gh = document.getElementById("global_hover");
        if (!gh || !isGlobalHoverVisible()) {
            removeGhBar();
            return;
        }
        hideTip();
        if (!lastHoverRowInfo) { removeGhBar(); return; }
        const body = gh.querySelector(".hover_body, .hover_box");
        if (!body) return;
        let bar = body.querySelector(".sd-try-ghbar");
        if (!bar) {
            bar = document.createElement("div");
            bar.className = "sd-try-ghbar";
            body.appendChild(bar);
        }
        buildCardContent(bar, lastHoverRowInfo, "");
    }

    function watchGlobalHover() {
        if (ghObsAttached) return;
        const gh = document.getElementById("global_hover");
        if (!gh) return;
        ghObsAttached = true;
        new MutationObserver(function (muts) {
            for (let i = 0; i < muts.length; i++) {
                if (muts[i].target && muts[i].target.closest && muts[i].target.closest(".sd-try-ghbar")) return;
            }
            setTimeout(syncGlobalHoverBar, 25);
        }).observe(gh, { attributes: true, attributeFilter: ["style", "class"], childList: true, subtree: true });
    }

    let tip = null;
    let activeEl = null;
    let suppressedTitles = [];

    function restoreTitles() {
        for (let i = 0; i < suppressedTitles.length; i++) {
            const [node, val] = suppressedTitles[i];
            if (node && node.isConnected && !node.getAttribute("title")) node.setAttribute("title", val);
        }
        suppressedTitles = [];
    }

    function suppressAncestorTitles(el) {
        restoreTitles();
        let status = "";
        let cur = el;
        for (let depth = 0; cur && cur !== document.body && depth < 6; depth++, cur = cur.parentElement) {
            const t = cur.getAttribute && cur.getAttribute("title");
            if (t) {
                if (!status && /library|kütüphane|wishlist|istek/i.test(t)) status = t.trim();
                suppressedTitles.push([cur, t]);
                cur.removeAttribute("title");
            }
        }
        return status;
    }

    function ensureTip() {
        if (tip && tip.isConnected) return tip;
        tip = document.createElement("div");
        tip.className = "sd-try-tip";
        document.body.appendChild(tip);
        return tip;
    }

    function showTip(el) {
        if (getMode() === "off" || !rates || !el) return;
        if (isGlobalHoverVisible()) {
            const info = readPriceInfo(el);
            if (info) { lastHoverRowInfo = info; syncGlobalHoverBar(); }
            hideTip();
            return;
        }
        const info = readPriceInfo(el);
        if (!info) return;
        const statusText = suppressAncestorTitles(el);
        const box = ensureTip();
        buildCardContent(box, info, statusText);
        box.classList.add("is-on");

        const anchor = el.closest(".discount_block, .discount_prices") || el;
        const r = anchor.getBoundingClientRect();
        const bw = box.offsetWidth || 190;
        const bh = box.offsetHeight || 62;
        const vw = window.innerWidth || 1280;
        let left = r.left + r.width / 2 - bw / 2;
        left = Math.max(8, Math.min(vw - bw - 8, left));
        let top = r.top - bh - 8;
        if (top < 8) top = r.bottom + 8;
        box.style.left = Math.round(left) + "px";
        box.style.top = Math.round(top) + "px";
    }

    function hideTip() {
        activeEl = null;
        restoreTitles();
        if (tip) tip.classList.remove("is-on");
    }

    const HOVER_ROW_SEL = "[data-ds-appid], [data-ds-bundleid], [data-ds-packageid], .game_area_dlc_row, .sd-sm-drow, .sd-sm-incrow, .sd-sm-brow, .search_result_row, .tab_item";

    document.addEventListener("pointerover", function (e) {
        watchGlobalHover();

        const row = e.target && e.target.closest ? e.target.closest(HOVER_ROW_SEL) : null;
        if (row) {
            const pEl = row.querySelector("[data-sd-try-amt]:not([data-sd-try-orig='1'])") || row.querySelector("[data-sd-try-amt]");
            const rInfo = readPriceInfo(pEl);
            lastHoverRowInfo = rInfo || null;
            if (isGlobalHoverVisible()) syncGlobalHoverBar();
        }

        const t = e.target && e.target.closest && !e.target.closest(".sd-sm-low") ? e.target.closest("[data-sd-try-amt]") : null;
        if (!t) {
            if (activeEl) hideTip();
            return;
        }
        if (row && (row.hasAttribute("data-ds-appid") || row.hasAttribute("data-ds-bundleid") || row.hasAttribute("data-ds-packageid"))) {
            activeEl = t;
            setTimeout(function () {
                if (activeEl !== t) return;
                if (isGlobalHoverVisible()) {
                    syncGlobalHoverBar();
                    hideTip();
                } else {
                    showTip(t);
                }
            }, 90);
            return;
        }
        if (t === activeEl) return;
        activeEl = t;
        showTip(t);
    }, true);

    document.addEventListener("pointerout", function (e) {
        if (!activeEl) return;
        const rel = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest("[data-sd-try-amt]") : null;
        if (!rel) hideTip();
    }, true);

    window.addEventListener("scroll", hideTip, { capture: true, passive: true });
    window.addEventListener("focus", function () { syncMillennium(true); });
    document.addEventListener("sd-setting", function () { syncMillennium(true); });
    document.addEventListener("visibilitychange", function () { if (!document.hidden) syncMillennium(true); });
    window.addEventListener("load", function () { syncMillennium(); scheduleScan(); });
    window.addEventListener("pageshow", function () { syncMillennium(); scheduleScan(); });

    if (document.head) {
        new MutationObserver(scheduleScan).observe(document.head, { childList: true, subtree: true, characterData: true });
    }

    function start() {
        if (!document.body) return;
        watchGlobalHover();
        Promise.race([
            syncMillennium(),
            new Promise((res) => setTimeout(res, 350)),
        ]).finally(() => {
            cfgReady = true;
            scan(document.body);
        });

        new MutationObserver(function (muts) {
            watchGlobalHover();
            if (getMode() === "off") return;
            for (let i = 0; i < muts.length; i++) {
                const m = muts[i];
                const t = m.target && m.target.nodeType === 1 ? m.target : m.target && m.target.parentElement;
                if (!t || t === tip || (t.closest && t.closest(SKIP_ROOT_SEL))) continue;
                if (m.type === "characterData") { scheduleRoot(t); continue; }
                for (let j = 0; j < m.addedNodes.length; j++) {
                    const n = m.addedNodes[j];
                    scheduleRoot(n.nodeType === 1 ? n : t);
                }
            }
        }).observe(document.body, { childList: true, subtree: true, characterData: true });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start, { once: true });
    } else {
        start();
    }
})();
