/* Game page: the Workshop items you are subscribed to. */
(function () {
    if (window.__sdWorkshop) return;
    window.__sdWorkshop = true;
    const SECTION = "._2PfKaNON59JOghsxPPjc0t";
    const CONTAINER = "._16XMX-NFf5I-";
    const HIGHLIGHT = "._1zmwcbn8AgDTiWuHGyMD2w";
    const SUB_MSG = "._2EgMBzP-mPu3oXKgZHhTJd";
    const BUTTONS = "._2LXfssF4egV9imnrzSZrtx";
    const HIDDEN = "data-sd-ws-hidden";
    const SHOW = 8;
    const CACHE_MS = 60 * 1000;

    const lang = (function () {
        try {
            const w = window.opener || window;
            const q = new URLSearchParams(w.location.search).get("LANGUAGE");
            if (q) return q;
            const l = w.LocalizationManager && w.LocalizationManager.m_rgLocalesToUse;
            if (Array.isArray(l) && l[0]) return l[0];
        } catch (e) {}
        return document.documentElement.lang || navigator.language || "";
    })();
    const TR = /^(turkish|tr)/i.test(lang);
    const NUM = TR ? "tr-TR" : "en-US";
    const T = TR
        ? { head: "Abone olunan öğeler", none: "Abone olunan öğe yok", all: "Tümünü göster", less: "Daha az göster", upd: "Güncellendi", size: "Boyut", items: "öğe", open: "Workshop sayfasını aç", loading: "Yükleniyor…" }
        : { head: "Subscribed items", none: "No subscribed items", all: "Show all", less: "Show less", upd: "Updated", size: "Size", items: "items", open: "Open Workshop page", loading: "Loading…" };

    const cache = new Map();
    const inflight = new Map();
    const expanded = new Set();

    function getFiber(el) {
        if (!el) return null;
        const keys = Object.keys(el);
        for (let i = 0; i < keys.length; i++) {
            if (keys[i].startsWith("__reactFiber$") || keys[i].startsWith("__reactInternalInstance$")) return el[keys[i]];
        }
        return null;
    }

    function appIdOf(section) {
        let f = getFiber(section);
        for (let d = 0; f && d < 40; d++, f = f.return) {
            const p = f.memoizedProps || f.pendingProps;
            if (!p) continue;
            if (p.details && p.details.unAppID) return Number(p.details.unAppID);
            if (p.appid) return Number(p.appid);
        }
        const m = String(window.location.pathname || "").match(/\/app\/(\d+)/);
        return m ? Number(m[1]) : 0;
    }

    function executeSteamUrl(url) {
        try {
            if (window.SteamClient && SteamClient.URL && typeof SteamClient.URL.ExecuteSteamURL === "function") {
                SteamClient.URL.ExecuteSteamURL(url);
                return;
            }
        } catch (e) {}
        try { window.open(url); } catch (e) {}
    }

    function openItem(id) {
        executeSteamUrl("steam://openurl/https://steamcommunity.com/sharedfiles/filedetails/?id=" + id);
    }

    function pick(obj, names) {
        for (let i = 0; i < names.length; i++) {
            const v = obj && obj[names[i]];
            if (v !== undefined && v !== null && v !== "") return v;
        }
        return undefined;
    }

    async function webDetails(ids) {
        const CHUNK = 75;
        const out = [];
        for (let i = 0; i < ids.length; i += CHUNK) {
            const slice = ids.slice(i, i + CHUNK);
            const body = new URLSearchParams();
            body.set("itemcount", String(slice.length));
            slice.forEach(function (id, n) { body.set("publishedfileids[" + n + "]", String(id)); });
            const r = await fetch("https://api.steampowered.com/ISteamRemoteStorage/GetPublishedFileDetails/v1/", { method: "POST", body: body, signal: (typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined) });
            if (!r.ok) throw new Error("web " + r.status);
            const j = await r.json();
            const list = (j && j.response && j.response.publishedfiledetails) || [];
            for (let k = 0; k < list.length; k++) out.push(list[k]);
        }
        return out;
    }

    function hasTitle(d) {
        return !!(d && (d.title || d.strTitle || d.name));
    }

    function workshopApps() {
        const cands = [];
        try { if (window.opener) cands.push(window.opener); } catch (e) {}
        cands.push(window);
        try { if (window.parent && window.parent !== window) cands.push(window.parent); } catch (e) {}
        for (let i = 0; i < cands.length; i++) {
            try {
                const apps = cands[i].SteamClient && cands[i].SteamClient.Apps;
                if (apps && typeof apps.GetSubscribedWorkshopItems === "function") return apps;
            } catch (e) {}
        }
        return null;
    }

    function withTimeout(p, ms, what) {
        return new Promise(function (resolve, reject) {
            const t = setTimeout(function () { reject(new Error(what + ": " + ms / 1000 + " sn içinde cevap yok")); }, ms);
            Promise.resolve(p).then(function (v) { clearTimeout(t); resolve(v); }, function (e) { clearTimeout(t); reject(e); });
        });
    }

    async function fetchItems(appid) {
        const apps = workshopApps();
        if (!apps) throw new Error("GetSubscribedWorkshopItems bulunamadı");
        let subs = await withTimeout(apps.GetSubscribedWorkshopItems(appid), 12000, "GetSubscribedWorkshopItems");
        if (typeof subs === "string") { try { subs = JSON.parse(subs); } catch (e) { subs = []; } }
        if (!Array.isArray(subs)) subs = (subs && (subs.items || subs.rgItems)) || [];
        const ids = subs.map(function (s) { return String(s.publishedfileid); });

        let details = [];
        if (ids.length && typeof apps.GetSubscribedWorkshopItemDetails === "function") {
            try {
                details = await withTimeout(apps.GetSubscribedWorkshopItemDetails(appid, ids), 12000, "GetSubscribedWorkshopItemDetails");
                if (typeof details === "string") details = JSON.parse(details);
                if (!Array.isArray(details)) details = [];
            } catch (e) {
                details = [];
            }
        }
        if (ids.length && !details.some(hasTitle)) {
            try {
                details = await webDetails(ids);
            } catch (e) {
            }
        }

        const byId = new Map();
        details.forEach(function (d) { if (d) byId.set(String(d.publishedfileid), d); });
        const items = subs.map(function (s) {
            const det = byId.get(String(s.publishedfileid)) || s.details || {};
            return { id: String(s.publishedfileid), sub: s, det: det };
        });
        const hasOrder = items.some(function (it) { return typeof it.sub.load_order === "number"; });
        items.sort(function (a, b) {
            if (hasOrder) return (a.sub.load_order || 0) - (b.sub.load_order || 0);
            return (b.sub.time_subscribed || 0) - (a.sub.time_subscribed || 0);
        });
        return items;
    }

    function load(appid) {
        const c = cache.get(appid);
        if (c && Date.now() - c.t < CACHE_MS) return Promise.resolve(c.items);
        if (inflight.has(appid)) return inflight.get(appid);
        const p = fetchItems(appid)
            .then(function (items) {
                cache.set(appid, { t: Date.now(), items: items });
                return items;
            })
            .finally(function () { inflight.delete(appid); });
        inflight.set(appid, p);
        return p;
    }

    try {
        const wa = workshopApps();
        if (wa && wa.RegisterForWorkshopChanges) {
            wa.__sdWsOnChange = function (appid) {
                cache.delete(Number(appid));
                document.querySelectorAll(".sd-ws").forEach(function (el) { el.removeAttribute("data-sig"); });
                schedule();
            };
            if (!wa.__sdWsReg) {
                wa.__sdWsReg = true;
                wa.RegisterForWorkshopChanges(function (appid) {
                    if (wa.__sdWsOnChange) wa.__sdWsOnChange(appid);
                });
            }
        }
    } catch (e) {}

    function fmtDate(sec) {
        const n = Number(sec);
        if (!n) return "";
        try {
            return new Date(n * 1000).toLocaleDateString(NUM, { day: "numeric", month: "short", year: "numeric" });
        } catch (e) { return ""; }
    }

    function fmtSize(b) {
        const n = Number(b);
        if (!n) return "";
        if (n >= 1073741824) return (n / 1073741824).toLocaleString(NUM, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " GB";
        if (n >= 1048576) {
            const d = n >= 104857600 ? 0 : 1;
            return (n / 1048576).toLocaleString(NUM, { minimumFractionDigits: d, maximumFractionDigits: d }) + " MB";
        }
        return Math.max(1, Math.round(n / 1024)).toLocaleString(NUM) + " KB";
    }

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text !== undefined) e.textContent = text;
        return e;
    }

    function itemInfo(it) {
        const d = it.det;
        return {
            title: pick(d, ["title", "strTitle", "name"]) || pick(it.sub, ["title"]) || ("#" + it.id),
            updated: fmtDate(pick(it.sub, ["time_updated"]) || pick(d, ["time_updated", "rtimeUpdated", "time_created"])),
            bytes: Number(pick(it.sub, ["file_size"]) || pick(d, ["file_size", "nFileSize"]) || 0),
        };
    }

    function row(it) {
        const info = itemInfo(it);
        const r = el("div", "sd-ws-row");
        r.setAttribute("role", "link");
        r.tabIndex = 0;
        r.title = T.open;
        r.appendChild(el("div", "sd-ws-c sd-ws-c-name", info.title));
        r.appendChild(el("div", "sd-ws-c sd-ws-c-upd", info.updated));
        r.appendChild(el("div", "sd-ws-c sd-ws-c-size", fmtSize(info.bytes)));
        r.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); openItem(it.id); });
        r.addEventListener("keydown", function (e) { if (e.key === "Enter") openItem(it.id); });
        return r;
    }

    function render(box, appid, items) {
        const open = expanded.has(appid);
        const sig = appid + "|" + (open ? 1 : 0) + "|" + items.map(function (i) { return i.id + ":" + (hasTitle(i.det) ? 1 : 0); }).join(",");
        if (box.getAttribute("data-sig") === sig) return;
        box.setAttribute("data-sig", sig);
        box.textContent = "";
        box.setAttribute("data-state", "ok");

        if (!items.length) {
            box.appendChild(el("div", "sd-ws-empty", T.none));
            return;
        }
        const list = el("div", "sd-ws-list");
        const head = el("div", "sd-ws-row sd-ws-head");
        head.appendChild(el("div", "sd-ws-c sd-ws-c-name", T.head));
        head.appendChild(el("div", "sd-ws-c sd-ws-c-upd", T.upd));
        head.appendChild(el("div", "sd-ws-c sd-ws-c-size", T.size));
        list.appendChild(head);
        (open ? items : items.slice(0, SHOW)).forEach(function (it) { list.appendChild(row(it)); });

        let total = 0;
        items.forEach(function (it) { total += itemInfo(it).bytes; });
        const foot = el("div", "sd-ws-foot", items.length + " " + T.items + (total ? " · " + fmtSize(total) : ""));
        list.appendChild(foot);
        box.appendChild(list);

        if (items.length > SHOW) {
            const more = el("div", "sd-ws-more", open ? T.less : T.all + " (" + items.length + ")");
            more.addEventListener("click", function (e) {
                e.preventDefault();
                e.stopPropagation();
                if (expanded.has(appid)) expanded.delete(appid);
                else expanded.add(appid);
                render(box, appid, items);
            });
            box.appendChild(more);
        }
    }

    function setHidden(node, on) {
        if (!node) return;
        if (on) node.setAttribute(HIDDEN, "1");
        else node.removeAttribute(HIDDEN);
    }

    function run() {
        const section = document.querySelector(SECTION);
        if (!section) return;
        const appid = appIdOf(section);
        if (!appid) return;

        const container = section.querySelector(CONTAINER) || section;
        let box = section.querySelector(".sd-ws");
        if (!box || box.getAttribute("data-app") !== String(appid)) {
            if (box) box.remove();
            box = el("div", "sd-ws");
            box.setAttribute("data-app", String(appid));
            box.setAttribute("data-state", "loading");
            box.appendChild(el("div", "sd-ws-empty", T.loading));
        }
        const buttons = container.querySelector(BUTTONS);
        if (buttons && buttons.parentNode === container) {
            if (box.nextSibling !== buttons || box.parentNode !== container) container.insertBefore(box, buttons);
        } else if (box.parentNode !== container) {
            container.appendChild(box);
        }

        const cached = cache.get(appid);
        if (cached) {
            render(box, appid, cached.items);
            setHidden(section.querySelector(HIGHLIGHT), true);
            setHidden(section.querySelector(SUB_MSG), true);
        }
        if (cached && Date.now() - cached.t < CACHE_MS) return;

        load(appid).then(function (items) {
            const s = document.querySelector(SECTION);
            const b = s && s.querySelector(".sd-ws[data-app='" + appid + "']");
            if (!b) return;
            render(b, appid, items);
            setHidden(s.querySelector(HIGHLIGHT), true);
            setHidden(s.querySelector(SUB_MSG), true);
        }).catch(function (err) {
            const s = document.querySelector(SECTION);
            const b = s && s.querySelector(".sd-ws[data-app='" + appid + "']");
            if (!b) return;
            b.remove();
            if (s) {
                setHidden(s.querySelector(HIGHLIGHT), false);
                setHidden(s.querySelector(SUB_MSG), false);
            }
            try { console.warn("[BAHADEX Workshop]", appid, err); } catch (x) {}
        });
    }

    let pending = false, pendingAt = 0;
    function schedule() {
        const now = performance.now();
        if (pending && now - pendingAt < 2000) return;
        pending = true;
        pendingAt = now;
        let done = false;
        const fire = function () {
            if (done) return;
            done = true;
            pending = false;
            try { run(); } catch (e) {}
        };
        requestAnimationFrame(fire);
        setTimeout(fire, 120);
    }

    function sdOwn(n) { return n.nodeType === 1 && typeof n.className === "string" && /(^| )sd-/.test(n.className); }
    const OWN_SEL = '#sd-vx, #sd-vx-search, [class^="sd-"]:not(html):not(body)';
    function inOwn(t) { return !!(t && t.closest && t.closest(OWN_SEL)); }
    function sdHover(n) {
        return n.nodeType === 1 && ((typeof n.className === "string" && /(^| )sd-box/.test(n.className)) ||
            (n.hasAttribute && n.hasAttribute("data-sd-store-tip")));
    }
    function hasElementChanges(muts) {
        for (let i = 0; i < muts.length; i++) {
            const m = muts[i];
            if (inOwn(m.target)) continue;
            for (let j = 0; j < m.addedNodes.length; j++) if (m.addedNodes[j].nodeType === 1 && !sdOwn(m.addedNodes[j])) return true;
            for (let j = 0; j < m.removedNodes.length; j++) if (m.removedNodes[j].nodeType === 1 && !sdHover(m.removedNodes[j])) return true;
        }
        return false;
    }

    let sdGameAt = Date.now();
    function sdOnGame() {
        let p;
        try { p = (window.opener || window).SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname; } catch (e) { return true; }
        if (typeof p !== "string") return true;
        if (p.indexOf("/library/app/") === 0) { sdGameAt = Date.now(); return true; }
        return Date.now() - sdGameAt < 3000;
    }
    function start() {
        if (!document.body) return setTimeout(start, 200);
        new MutationObserver(function (m) { if (sdOnGame() && hasElementChanges(m)) schedule(); })
            .observe(document.documentElement, {  childList: true, subtree: true });
        schedule();
    }
    start();
})();
