/* Marks library covers gold, silver or bronze by achievement completion. */
(function () {
    if (window.__sdAchTiers) return;
    window.__sdAchTiers = true;

    const BOX = ".WYgDg9NyCcMIVuMyZ_NBC";
    const SUB = "._1LJqx_qFOC8199RBQO5kU8";
    const ALL = ["_1fddiVOLgn9nNxAEDjyV4k", "_31wTtQjCH2ZSKgMiMZLhAM"];
    const isAll = (sub) => ALL.some((c) => sub.classList.contains(c));

    let cachedLimits = null, limitsAt = 0, dimOn = false;
    function cssVar(name) {
        return (window.sdCssVar ? window.sdCssVar(name) : getComputedStyle(document.documentElement).getPropertyValue(name)).trim();
    }
    function num(name, def) {
        const v = parseInt(cssVar(name), 10);
        return isFinite(v) ? v : def;
    }
    function limits() {
        const now = Date.now();
        if (cachedLimits && now - limitsAt < 3000) return cachedLimits;
        const silver = Math.min(99, Math.max(1, num("--sd-ach-silver", 70)));
        let bronze = num("--sd-ach-bronze", 40);
        if (bronze >= silver) bronze = silver - 5;
        cachedLimits = { silver: silver, bronze: Math.max(0, bronze) };
        dimOn = cssVar("--sd-dim") === "on";
        limitsAt = now;
        return cachedLimits;
    }
    function tierOf(pct, L) {
        if (pct == null || pct < 0) return "";
        if (pct >= 100) return "gold";
        if (pct >= L.silver) return "silver";
        if (pct >= L.bronze) return "bronze";
        return "";
    }

    function progressMap() {
        const c = [];
        try { if (window.opener) c.push(window.opener); } catch (e) {}
        c.push(window);
        for (let i = 0; i < c.length; i++) {
            try {
                const p = c[i].appAchievementProgressCache;
                const m = p && p.m_achievementProgress && p.m_achievementProgress.mapCache;
                if (m && typeof m.get === "function") return m;
            } catch (e) {}
        }
        return null;
    }

    function fiberOf(el) {
        for (const k in el) if (k.indexOf("__reactFiber$") === 0) return el[k];
        return null;
    }
    function capsuleOf(el) {
        let f = fiberOf(el);
        for (let d = 0; f && d < 12; d++, f = f.return) {
            const p = f.memoizedProps;
            const a = p && p.app;
            if (a && a.appid) return { appid: Number(a.appid), sort: Number(p.sortByType) || 0, app: a };
        }
        return { appid: 0, sort: 0, app: null };
    }

    const SORT_STEAM_REVIEW = 11;
    function ourTag(box, cls) {
        for (let n = box.nextElementSibling, d = 0; n && d < 2; d++, n = n.nextElementSibling) {
            if (n.classList.contains(cls)) return n;
            if (!n.classList.contains("sd-review-tag") && !n.classList.contains("sd-inst-tag") && !n.classList.contains("sd-fr-tag")) break;
        }
        return null;
    }
    function reviewTag(box, info) {
        let tag = ourTag(box, "sd-review-tag");
        const R = window.sdRating, S = window.sdSteamScore;
        const r = R && S && info.sort === SORT_STEAM_REVIEW ? S.of(info.app) : null;
        if (!r) { if (tag) tag.remove(); return; }
        if (!tag) {
            tag = document.createElement("div");
            tag.className = "sd-review-tag";
            box.after(tag);
        }
        const txt = R.num(r.v);
        if (tag.textContent === txt) return;
        tag.textContent = txt;
        tag.style.setProperty("--sd-rt", R.color(R.level(r.v)));
    }
    const SORT_METACRITIC = 9;
    function scoreDot(tag, info) {
        const R = window.sdRating, v = info.sort === SORT_METACRITIC && info.app ? Number(info.app.metacritic_score) || 0 : 0;
        const c = R && v > 0 ? R.color(R.level(v)) : "";
        if (tag.style.getPropertyValue("--sd-bdot") === c) return;
        if (c) tag.style.setProperty("--sd-bdot", c); else tag.style.removeProperty("--sd-bdot");
    }
    const SHORTCUT = 1073741824;
    function dim(box, info) {
        const off = dimOn && !!info.app && info.app.installed !== true && info.app.app_type !== SHORTCUT;
        if (box.hasAttribute("data-sd-off") !== off) box.toggleAttribute("data-sd-off", off);
    }
    const SORT_ALPHA = 1;
    const HOME = "._3Sb2o_mQ30IDRh0C72QUUu";
    const INST_TXT = /^tr/i.test(document.documentElement.lang || navigator.language || "") ? "Yüklü" : "Installed";
    function instTag(box, info) {
        let tag = ourTag(box, "sd-inst-tag");
        const on = info.sort === SORT_ALPHA && !!info.app && info.app.installed === true && !box.closest(HOME);
        if (!on) { if (tag) tag.remove(); return; }
        if (!tag) {
            tag = document.createElement("div");
            tag.className = "sd-inst-tag";
            box.after(tag);
        }
        if (tag.textContent !== INST_TXT) tag.textContent = INST_TXT;
    }
    /* How many friends play it, in the "Friends Playing" order. */
    const SORT_FRIENDS = 10;
    function friendTag(box, info) {
        let tag = ourTag(box, "sd-fr-tag");
        const F = info.sort === SORT_FRIENDS ? window.__sdFriendsPlay : null, t = F && F.tag(info.appid);
        if (!t) { if (tag) tag.remove(); return; }
        if (!tag) {
            tag = document.createElement("div");
            tag.className = "sd-fr-tag";
            box.after(tag);
        }
        if (tag.textContent !== t.text) tag.textContent = t.text;
        if (tag.classList.contains("is-now") !== t.now) tag.classList.toggle("is-now", t.now);
    }
    function pctFromCache(map, appid) {
        if (!map || !appid) return null;
        let e = null;
        try { e = map.get(appid); } catch (x) { e = null; }
        if (!e || !(e.total > 0)) return null;
        if (e.unlocked >= e.total) return 100;
        return Math.floor(Number(e.percentage) || 0);
    }
    function isAchTag(sub) {
        return isAll(sub) || /\d{1,3}\s*%|%\s*\d{1,3}/.test(sub.textContent);
    }
    function pctFromTag(sub) {
        if (isAll(sub)) return 100;
        const m = sub.textContent.match(/(\d{1,3})\s*%|%\s*(\d{1,3})/);
        return m ? Number(m[1] || m[2]) : null;
    }

    function set(el, tier) {
        if ((el.getAttribute("data-sd-tier") || "") === tier) return;
        if (tier) el.setAttribute("data-sd-tier", tier);
        else el.removeAttribute("data-sd-tier");
    }

    function tagOf(box) {
        let p = box.parentElement;
        for (let d = 0; p && d < 3; d++, p = p.parentElement) {
            const s = p.querySelector(SUB);
            if (s) return p.querySelectorAll(BOX).length === 1 ? s : null;
        }
        return null;
    }

    window.__sdTiers = { limits: limits, tierOf: tierOf, progressMap: progressMap, pctFromCache: pctFromCache };

    let L = limits();
    let map = null;
    function one(box) {
        if (!box.isConnected) return "";
        const info = capsuleOf(box);
        reviewTag(box, info);
        instTag(box, info);
        friendTag(box, info);
        dim(box, info);
        if (window.sdEarly) window.sdEarly.mark(box, info.appid);
        const tag = tagOf(box);
        if (tag) scoreDot(tag, info);
        const achTag = !!tag && isAchTag(tag);
        let pct = achTag ? pctFromTag(tag) : null;
        if (pct == null) pct = pctFromCache(map, info.appid);
        const t = tierOf(pct, L);
        set(box, t);
        if (tag) set(tag, achTag ? t : "");
        return t;
    }

    function pass() {
        const boxes = document.querySelectorAll(BOX);
        if (!boxes.length && !document.querySelector(SUB)) return;
        L = limits();
        map = progressMap();
        boxes.forEach(one);
        document.querySelectorAll(SUB + ":not([data-sd-tier])").forEach(function (tag) {
            set(tag, tierOf(pctFromTag(tag), L));
        });
    }

    function boxesIn(node, out) {
        if (!node || node.nodeType !== 1) {
            const p = node && node.parentElement;
            if (p && p.closest(SUB)) boxesIn(p.closest(SUB), out);
            return;
        }
        if (node.matches(BOX)) { out.add(node); return; }
        if (node.matches(SUB)) {
            let p = node.parentElement;
            for (let d = 0; p && d < 3; d++, p = p.parentElement) {
                const bs = p.querySelectorAll(BOX);
                if (bs.length) { if (bs.length === 1) out.add(bs[0]); else set(node, tierOf(pctFromTag(node), L)); return; }
            }
            set(node, tierOf(pctFromTag(node), L));
            return;
        }
        if (node.firstElementChild) node.querySelectorAll(BOX + "," + SUB).forEach(function (n) { boxesIn(n, out); });
    }

    let full = false, frame = 0;
    const pending = new Set();
    function run() {
        frame = 0;
        if (document.hidden) return;
        try {
            if (full) { full = false; pending.clear(); pass(); return; }
            const list = Array.from(pending);
            pending.clear();
            list.forEach(one);
        } catch (e) {}
    }
    function queue(all) {
        if (all) full = true;
        if (!frame) frame = requestAnimationFrame(run);
    }

    function onLib() {
        try {
            const p = (window.opener || window).SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname || "";
            return !p || /^\/library(\/|$)/.test(p);
        } catch (e) { return true; }
    }
    function start() {
        if (!document.body) { setTimeout(start, 200); return; }
        new MutationObserver(function (muts) {
            if (document.hidden || !onLib()) return;
            let any = false;
            for (let i = 0; i < muts.length; i++) {
                const m = muts[i];
                for (let k = 0; k < m.addedNodes.length; k++) boxesIn(m.addedNodes[k], pending);
            }
            if (pending.size) any = true;
            if (any) queue(false);
        }).observe(document.documentElement, {  childList: true, subtree: true });
        document.addEventListener("visibilitychange", function () { if (!document.hidden) queue(true); });
        setInterval(function () { if (!document.hidden && onLib()) queue(true); }, 3000);
        document.addEventListener("sd-early", function () { queue(true); });
        document.addEventListener("sd-setting", function (e) {
            if (!e.detail || !/^Dim Uninstalled Games$|Tier From$/.test(e.detail.name)) return;
            [150, 700].forEach(function (ms) { setTimeout(function () { limitsAt = 0; queue(true); }, ms); });
        });
        queue(true);
    }
    start();
})();
