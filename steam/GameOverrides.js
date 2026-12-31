/* Your own name, release date and description for a game, on this computer only. */
(function () {
    "use strict";
    if (window.__sdGameOverrides) return;
    window.__sdGameOverrides = true;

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
    const KEY = "sd-game-overrides-v1";
    const MARK = "__sdOrig";
    const T = TR ? {
        name: "Özel Ad", nameDesc: "Kütüphanede oyunun adı yerine bu görünür (yalnız bu bilgisayarda). Boş: Steam'in adı.",
        date: "Çıkış Tarihi", dateDesc: "YYYY-AA-GG ya da yalnız YYYY. Yıl ve çıkış tarihine göre sıralama bunu kullanır. Boş: Steam'in tarihi.",
        desc: "Kısa Açıklama", descDesc: "Temanın oyun sayfasında görünen tanıtım yazısı. Boş: Steam'in yazısı.",
        fr: "Seri", frDesc: "Aynı seri adını verdiğin oyunlar oyun sayfasında birlikte görünür. Boş: Steam'in serisi. -: seri yok.",
        bad: "Tarih YYYY-AA-GG ya da YYYY olmalı",
        pt: "Daha Önce Oynanan Saat", ptDesc: (h) => "BAHADEX'in saydığı süreye eklenir (yalnız bu bilgisayarda). Örnek: 12,5." + (h ? " Şu ana kadar sayılan: " + h + " saat." : ""),
        ptBad: "Saat olarak bir sayı yaz, örneğin 12,5",
        cv: "Kapağın Yeri", cvDesc: "Yalnız bu oyunun sayfasında. Genel: BAHADEX Ayarları'nda seçtiğin düzen.",
        cvs: { "": "Genel", right: "Sağda", end: "Sağda, yazılar sağda", left: "Solda", split: "Solda, yazılar sağda" },
    } : {
        name: "Custom Name", nameDesc: "Shown instead of the game's name in your library (on this computer only). Empty: Steam's name.",
        date: "Release Date", dateDesc: "YYYY-MM-DD or just YYYY. Used for the year and for sorting by release date. Empty: Steam's date.",
        desc: "Short Description", descDesc: "The intro text on the theme's game page. Empty: Steam's text.",
        fr: "Franchise", frDesc: "Games you give the same franchise name are shown together on the game page. Empty: Steam's. -: none.",
        bad: "The date should be YYYY-MM-DD or YYYY",
        pt: "Hours Played Before", ptDesc: (h) => "Added to the time BAHADEX counts (on this computer only). Example: 12.5." + (h ? " Counted so far: " + h + " h." : ""),
        ptBad: "Enter a number of hours, for example 12.5",
        cv: "Cover Position", cvDesc: "Only on this game's page. General: the layout chosen in BAHADEX Settings.",
        cvs: { "": "General", right: "Right", end: "Right, text right", left: "Left", split: "Left, text right" },
    };

    function all() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
    function save(map) { try { localStorage.setItem(KEY, JSON.stringify(map)); } catch (e) {} }
    let data = all();
    window.addEventListener("storage", (e) => { if (e.key === KEY) { data = all(); schedule(); } });

    function dateTs(s) {
        const m = /^(\d{4})(?:-(\d{1,2})-(\d{1,2}))?$/.exec(String(s || "").trim());
        if (!m) return 0;
        const y = +m[1], mo = m[2] ? +m[2] : 1, d = m[3] ? +m[3] : 1;
        if (mo < 1 || mo > 12 || d < 1 || d > 31 || y < 1900 || y > 2100) return 0;
        const ms = Date.UTC(y, mo - 1, d, 12);
        const dt = new Date(ms);
        if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return 0;
        return Math.floor(ms / 1000) || 1;
    }
    function tsDate(t) {
        if (!t || !Number.isFinite(t)) return "";
        const d = new Date(t * 1000);
        return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0");
    }
    function tmHidden() { return (window.sdCssVar ? window.sdCssVar("--sd-tm") : getComputedStyle(root).getPropertyValue("--sd-tm")).trim() === "hide"; }
    function stripTm(s) {
        return String(s).replace(/[™®©]/g, "").replace(/[ \t]{2,}/g, " ").replace(/\s+([:,.!?)])/g, "$1").trim();
    }
    function sortKey(s) {
        return String(s).toLowerCase().replace(/[™®©]/g, "").replace(/^(the|a|an)\s+/, "").replace(/\s{2,}/g, " ").trim();
    }

    function map() { try { return O.appStore && O.appStore.m_mapApps; } catch (e) { return null; } }
    let lastTm = null;
    function want(appid, orig, ov, tm) {
        const o = data[appid];
        const name = o && o.n ? o.n : (tm && /[™®©]/.test(orig.n) ? stripTm(orig.n) : orig.n);
        const ts = o && o.d ? dateTs(o.d) : 0;
        const sort = o && o.n && !ov.custom_sort_as_display ? sortKey(o.n) : orig.s;
        const rel = ts || orig.r;
        return { name, sort, rel, touched: name !== orig.n || sort !== orig.s || rel !== orig.r };
    }

    const hooked = new Set();
    function refill(ov, prev, prevN, prevS, prevR) {
        if (!ov || typeof ov.display_name !== "string") return;
        const tm = lastTm === null ? (lastTm = tmHidden()) : lastTm;
        const orig = {
            n: prev && ov.display_name === prevN ? prev.n : ov.display_name,
            s: prev && ov.sort_as === prevS ? prev.s : ov.sort_as,
            r: prev && ov.rt_original_release_date === prevR ? prev.r : ov.rt_original_release_date,
        };
        const w = want(ov.appid, orig, ov, tm);
        if (w.touched) ov[MARK] = orig; else if (ov[MARK]) delete ov[MARK];
        if (ov.display_name !== w.name) ov.display_name = w.name;
        if (ov.sort_as !== w.sort) ov.sort_as = w.sort;
        if (ov.rt_original_release_date !== w.rel) { ov.rt_original_release_date = w.rel; delete ov.__cachedReleaseYearString; }
    }
    function hook(ov) {
        let p = Object.getPrototypeOf(ov);
        let pi = null, pb = null;
        while (p && p !== Object.prototype && (!pi || !pb)) {
            if (!pi && Object.prototype.hasOwnProperty.call(p, "InitFromProto")) pi = p;
            if (!pb && Object.prototype.hasOwnProperty.call(p, "BHasNonObservableChange")) pb = p;
            p = Object.getPrototypeOf(p);
        }
        if (pi && !hooked.has(pi)) {
            hooked.add(pi);
            pi.__sdOvrRefill = refill;
            const fn = pi.InitFromProto;
            if (typeof fn === "function" && !fn.__sdOvr) {
                const wrapped = function () {
                    const prev = this[MARK], prevN = this.display_name, prevS = this.sort_as, prevR = this.rt_original_release_date;
                    const r = fn.apply(this, arguments);
                    try { if (pi.__sdOvrRefill) pi.__sdOvrRefill(this, prev, prevN, prevS, prevR); } catch (e) {}
                    return r;
                };
                wrapped.__sdOvr = true;
                try { pi.InitFromProto = wrapped; } catch (e) {}
            }
        }
        if (pb) {
            const bfn = pb.BHasNonObservableChange;
            if (typeof bfn === "function" && !bfn.__sdOvr) {
                const bw = function () {
                    const orig = this[MARK];
                    if (!orig) return bfn.apply(this, arguments);
                    const dn = this.display_name, sa = this.sort_as, rd = this.rt_original_release_date;
                    this.display_name = orig.n;
                    this.sort_as = orig.s;
                    this.rt_original_release_date = orig.r;
                    try { return bfn.apply(this, arguments); }
                    finally {
                        this.display_name = dn;
                        this.sort_as = sa;
                        this.rt_original_release_date = rd;
                    }
                };
                bw.__sdOvr = true;
                try { pb.BHasNonObservableChange = bw; } catch (e) {}
            }
        }
    }

    function apply() {
        const m = map();
        if (!m || !m.size) return false;
        const tm = tmHidden();
        lastTm = tm;
        const changes = [];
        let lastProto = null;
        m.forEach((ov, appid) => {
            if (!ov || typeof ov.display_name !== "string") return;
            const pr = Object.getPrototypeOf(ov);
            if (pr !== lastProto) { lastProto = pr; try { hook(ov); } catch (e) {} }
            const orig = ov[MARK] || { n: ov.display_name, s: ov.sort_as, r: ov.rt_original_release_date };
            const { name, sort, rel, touched } = want(appid, orig, ov, tm);
            if (!touched && !ov[MARK]) return;
            if (ov.display_name === name && ov.sort_as === sort && ov.rt_original_release_date === rel && (!!ov[MARK] === touched)) return;
            changes.push([appid, ov, orig, touched, name, sort, rel]);
        });
        if (!changes.length) return true;
        const pairs = changes.map(([appid, ov, orig, touched, name, sort, rel]) => {
            const c = Object.assign(Object.create(Object.getPrototypeOf(ov)), ov);
            if (touched) c[MARK] = orig; else delete c[MARK];
            c.display_name = name;
            c.sort_as = sort;
            c.rt_original_release_date = rel;
            delete c.__cachedReleaseYearString;
            return [appid, c];
        });
        if (typeof m.merge === "function") {
            try { m.merge(pairs); }
            catch (e) { pairs.forEach(([appid, c]) => { try { m.set(appid, c); } catch (x) {} }); }
        } else {
            pairs.forEach(([appid, c]) => { try { m.set(appid, c); } catch (x) {} });
        }
        return true;
    }

    let timer = 0, dirtyHidden = false;
    function schedule() {
        if (document.hidden) { dirtyHidden = true; return; }
        if (timer) return;
        timer = setTimeout(() => { timer = 0; dirtyHidden = false; try { apply(); } catch (e) {} }, 400);
    }
    (function start(n) {
        let ok = false;
        try { ok = apply(); } catch (e) { ok = false; }
        if (!ok && n < 120) { setTimeout(() => start(n + 1), 500); return; }
        try {
            O.__sdOvrSchedule = schedule;
            if (!O.__sdOvrAppReg) {
                const SC = O.SteamClient || window.SteamClient;
                SC.Apps.RegisterForAppOverviewChanges(() => { if (O.__sdOvrSchedule) O.__sdOvrSchedule(); });
                O.__sdOvrAppReg = true;
            }
        } catch (e) {}
    })(0);
    const tmCheck = () => { if (dirtyHidden || tmHidden() !== lastTm) schedule(); };
    setInterval(() => { if (!document.hidden) tmCheck(); }, 2000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) tmCheck(); });

    const wrote = new Map();
    function fixPage() {
        let p = "";
        try { p = O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname || ""; } catch (e) { return; }
        const m = /^\/library\/app\/(\d+)/.exec(p);
        if (!m) return;
        const id = Number(m[1]);
        let ov = null, d = null;
        try { ov = O.appStore.GetAppOverviewByAppID(id); d = O.appDetailsStore.GetAppDetails(id); } catch (e) { return; }
        if (!ov) return;
        const steamName = ov[MARK] ? ov[MARK].n : ov.display_name;
        const want = ov.display_name, ours = wrote.get(id);
        const mine = (v) => v === steamName || (ours != null && v === ours);
        if (d && typeof d.strDisplayName === "string" && d.strDisplayName !== want && mine(d.strDisplayName)) d.strDisplayName = want;
        document.querySelectorAll(".PlayBarGameName").forEach((el) => {
            const tn = Array.prototype.find.call(el.childNodes, (n) => n.nodeType === 3);
            if (tn && tn.nodeValue !== want && mine(tn.nodeValue)) tn.nodeValue = want;
        });
        if (want !== steamName) wrote.set(id, want); else wrote.delete(id);
    }
    setInterval(() => { if (document.hidden) return; try { fixPage(); } catch (e) {} }, 700);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { try { fixPage(); } catch (e) {} } });

    try {
        O.__sdOverride = function (appid) { const o = data[appid]; return o ? Object.assign({}, o) : null; };
    } catch (e) {}

    const OWN = "sd-ovr-field";
    function appIdOf(node) {
        const k = Object.keys(node).find((x) => x.startsWith("__reactFiber"));
        let f = k ? node[k] : null;
        for (let i = 0; f && i < 80; i++) {
            const p = f.memoizedProps;
            if (p && typeof p === "object") {
                const v = p.appId != null ? p.appId : p.appid;
                if (v != null && Number(v) > 0) return Number(v);
            }
            f = f.return;
        }
        return 0;
    }
    function original(appid) {
        let ov = null;
        try { ov = O.appStore.GetAppOverviewByAppID(appid); } catch (e) { ov = null; }
        const orig = (ov && ov[MARK]) || null;
        let snip = "";
        try {
            const ad = O.appDetailsStore.GetAppData(appid);
            snip = (ad && ad.descriptionsData && ad.descriptionsData.strSnippet) || "";
            if (!snip) O.appDetailsStore.RequestDescriptionsData(appid);
        } catch (e) {}
        const box = document.createElement("textarea");
        box.innerHTML = snip;
        return {
            n: orig ? orig.n : (ov && ov.display_name) || "",
            d: tsDate(orig ? (orig.r || (ov && ov.rt_steam_release_date)) : (ov && (ov.rt_original_release_date || ov.rt_steam_release_date))),
            s: box.value.replace(/\s+/g, " ").trim(),
        };
    }
    function store(appid, k, v) {
        data = all();
        const o = Object.assign({}, data[appid] || {});
        if (v) o[k] = v; else delete o[k];
        if (Object.keys(o).length) data[appid] = o; else delete data[appid];
        save(data);
        schedule();
        try { window.dispatchEvent(new CustomEvent("sd-overrides", { detail: { appid } })); } catch (e) {}
    }
    const hoursOf = (m) => (m > 0 ? (Math.round(m / 6) / 10).toLocaleString(TR ? "tr-TR" : "en-US", { maximumFractionDigits: 1, useGrouping: false }) : "");
    function minutesOf(s) {
        const v = String(s).trim().replace(",", ".");
        if (!v) return 0;
        return /^\d{1,5}(\.\d+)?$/.test(v) ? Math.round(Number(v) * 60) : -1;
    }
    function playField(tpl, doc, appid) {
        const P = O.__sdPlay;
        if (!P || !P.isShortcut(appid)) return null;
        return field(tpl, doc, appid, "h", T.pt, T.ptDesc(hoursOf(P.counted(appid))), "0", hoursOf(P.base(appid)), false);
    }
    function field(tpl, doc, appid, k, label, desc, ph, value, multi) {
        const f = tpl.cloneNode(true);
        f.classList.add(OWN);
        f.classList.remove("SortAs");
        f.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"));
        const lab = f.querySelector(".FieldLabel") || f.querySelector("[class*=FieldLabel]");
        if (lab) lab.textContent = label;
        const ds = f.querySelector("[class*=FieldDescription]") || (lab && lab.parentElement && lab.parentElement.nextElementSibling);
        if (ds) ds.textContent = desc;
        const old = f.querySelector("input");
        const inp = doc.createElement(multi ? "textarea" : "input");
        inp.className = (old && old.className) || "DialogInput DialogTextInputBase";
        inp.classList.remove("DialogInputPlaceholder");
        if (!multi) inp.type = "text";
        else { inp.rows = 3; inp.style.resize = "vertical"; inp.style.width = "100%"; inp.style.minWidth = "260px"; inp.style.boxSizing = "border-box"; inp.style.fontFamily = "inherit"; }
        inp.placeholder = ph || "";
        inp.value = value || "";
        if (old) old.replaceWith(inp);
        let t = 0;
        const commit = () => {
            clearTimeout(t);
            const v = inp.value.trim();
            if (k === "d" && v && !dateTs(v)) { inp.style.outline = "1px solid #d9483b"; inp.title = T.bad; return; }
            if (k === "h" && minutesOf(v) < 0) { inp.style.outline = "1px solid #d9483b"; inp.title = T.ptBad; return; }
            inp.style.outline = ""; inp.title = "";
            if (k === "h") { if (v !== hoursOf(O.__sdPlay.base(appid))) O.__sdPlay.setBase(appid, minutesOf(v)); return; }
            store(appid, k, k === "s" ? inp.value.trim() : v);
        };
        inp.addEventListener("input", () => { clearTimeout(t); t = setTimeout(commit, 700); });
        inp.addEventListener("change", commit);
        inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter" && !multi) commit(); });
        return f;
    }
    function coverField(tpl, doc, appid) {
        const f = field(tpl, doc, appid, "c", T.cv, T.cvDesc, "", "", false), inp = f.querySelector("input");
        if (!inp || !window.__sdCoverPic) return null;
        const row = doc.createElement("div");
        row.setAttribute("role", "group");
        row.setAttribute("aria-label", T.cv);
        row.style.cssText = "display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;width:100%";
        const paint = () => {
            const now = (data[appid] || {}).c || "";
            Array.from(row.children).forEach((b) => {
                const on = b.dataset.v === now;
                b.setAttribute("aria-pressed", String(on));
                b.firstChild.style.boxShadow = on ? "0 0 0 2px var(--accent)" : "0 0 0 1px color-mix(in srgb, var(--bx-text) 16%, transparent)";
                b.lastChild.style.fontWeight = on ? "600" : "400";
            });
        };
        ["", "right", "end", "left", "split"].forEach((v) => {
            const b = doc.createElement("button"), pic = doc.createElement("span"), name = doc.createElement("span");
            b.type = "button";
            b.dataset.v = v;
            b.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:7px;margin:0;padding:3px;border:0;background:none;color:var(--bx-text-2);font:inherit;font-size:12px;line-height:1.3;text-align:center;cursor:pointer";
            pic.style.cssText = "display:grid;place-items:center;aspect-ratio:8/5;width:100%;border-radius:6px;overflow:hidden;background:var(--bx-window);font-size:18px";
            if (v) pic.append(window.__sdCoverPic(doc, v.charAt(0).toUpperCase() + v.slice(1))); else pic.textContent = "BAHADEX";
            if (!v) pic.style.fontSize = "11px";
            name.textContent = T.cvs[v];
            b.append(pic, name);
            b.addEventListener("click", () => { store(appid, "c", v); paint(); });
            row.append(b);
        });
        paint();
        inp.replaceWith(row);
        return f;
    }
    function inject(doc) {
        const sort = doc.querySelector(".SortAs.Field");
        if (!sort || sort.parentElement.querySelector(":scope > ." + OWN)) return;
        const appid = appIdOf(sort.querySelector("input") || sort);
        if (!appid) return;
        const og = original(appid);
        const o = data[appid] || {};
        const fs = [
            field(sort, doc, appid, "n", T.name, T.nameDesc, og.n, o.n, false),
            field(sort, doc, appid, "d", T.date, T.dateDesc, og.d, o.d, false),
            field(sort, doc, appid, "s", T.desc, T.descDesc, og.s.length > 120 ? og.s.slice(0, 117) + "…" : og.s, o.s, true),
            field(sort, doc, appid, "f", T.fr, T.frDesc, "", o.f, false),
        ];
        const pf = playField(sort, doc, appid);
        sort.after.apply(sort, fs.concat(pf || [], coverField(sort, doc, appid) || []));
        try {
            const fr = window.__sdFranchise || O.__sdFranchise;
            const inp = fs[3].querySelector("input");
            if (fr && fr.steamOf && inp) fr.steamOf(appid).then((f) => { inp.placeholder = f ? f.name : "–"; }).catch(() => {});
        } catch (e) {}
    }
    const watched = new WeakSet();
    function watch(popup) {
        let w = null;
        try { w = popup && (popup.m_popup || popup.window); } catch (e) { w = null; }
        if (!w || w === window || w === O) return;
        const doc = w.document;
        if (!doc || watched.has(doc) || !doc.body) return;
        if (doc.querySelector(".friendsui-container")) return;
        if (/Menu|Supernav|Tooltip|Toast|Notification/i.test(doc.title || "")) return;
        watched.add(doc);
        let q = 0;
        const mo = new w.MutationObserver(() => {
            if (q) return;
            q = setTimeout(() => { q = 0; try { inject(doc); } catch (e) {} }, 120);
        });
        mo.observe(doc.body, { childList: true, subtree: true });
        w.addEventListener("unload", () => { clearTimeout(q); mo.disconnect(); }, { once: true });
        try { inject(doc); } catch (e) {}
    }
    (function hookPopups(n) {
        let pm = null;
        try { pm = O.g_PopupManager; } catch (e) { pm = null; }
        if (!pm || typeof pm.AddPopupCreatedCallback !== "function") { if (n < 60) setTimeout(() => hookPopups(n + 1), 1000); return; }
        try { Array.from(pm.m_mapPopups ? pm.m_mapPopups.values() : []).forEach((p) => watch(p)); } catch (e) {}
        O.__sdOvrWatchPopup = watch;
        if (!O.__sdOvrPopupReg) {
            O.__sdOvrPopupReg = true;
            pm.AddPopupCreatedCallback((p) => { setTimeout(() => { try { if (O.__sdOvrWatchPopup) O.__sdOvrWatchPopup(p); } catch (e) {} }, 300); });
        }
    })(0);
})();
