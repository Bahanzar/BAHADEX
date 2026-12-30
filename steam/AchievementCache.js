/* Asks Steam for the achievement progress of every game, so covers can show their tier. */
(function () {
    "use strict";
    if (window.__sdAchCache) return;
    window.__sdAchCache = true;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const BATCH = 500;
    const WAIT_MS = 15000;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

    function cache() {
        try { return O.appAchievementProgressCache || null; } catch (e) { return null; }
    }
    function games() {
        try {
            const cs = O.collectionStore;
            const c = cs && (cs.allGamesCollection || cs.GetCollection("type-games"));
            const all = c && Array.isArray(c.allApps) ? c.allApps : [];
            return all.filter((a) => a && a.appid > 0 && a.appid < 0x80000000 && a.app_type !== 1073741824).map((a) => a.appid);
        } catch (e) { return []; }
    }
    async function idle(c) {
        const t = Date.now();
        while (Date.now() - t < WAIT_MS) {
            let busy = false;
            try { busy = (c.m_mapQueuedCacheMisses && c.m_mapQueuedCacheMisses.size > 0) || !!c.m_cacheUpdateTimer; } catch (e) { busy = false; }
            if (!busy) return true;
            await sleep(250);
        }
        return false;
    }

    const report = (state, a, b) => { if (window.sdJobs) window.sdJobs.set("ach", state, a, b); };
    let busy = false;
    async function fill(all) {
        if (busy) return true;
        const c = cache();
        if (!c || typeof c.GetAchievementProgress !== "function") return false;
        const ids = games();
        if (!ids.length) return false;
        let have = null;
        try { have = c.m_achievementProgress && c.m_achievementProgress.mapCache; } catch (e) { have = null; }
        const todo = ids.filter((id) => all || !(have && typeof have.has === "function" && have.has(id)));
        if (!todo.length) { report("ok"); return true; }
        busy = true;
        if (!(await idle(c))) { busy = false; return true; }
        for (let i = 0; i < todo.length; i += BATCH) {
            report("run", i, todo.length);
            todo.slice(i, i + BATCH).forEach((id) => {
                try { if (all && c.QueueCacheUpdate) c.QueueCacheUpdate(id); else c.GetAchievementProgress(id); } catch (e) {}
            });
            await sleep(150);
            if (!(await idle(c))) { busy = false; report("bad"); return true; }
        }
        busy = false;
        report("ok");
        return true;
    }

    (window.sdJobsWith = window.sdJobsWith || []).push((J) => {
        J.retry("ach", () => { fill().catch(() => {}); });
        J.source("ach", { when: () => { let s = 0; cache().m_achievementProgress.mapCache.forEach((v) => { if (v.cache_time > s) s = v.cache_time; }); return { at: s * 1000 }; }, all: async () => {
            while (busy) await sleep(500);
            return fill(true);
        } });
    });
    let tries = 0;
    (function start() {
        let ready = false;
        try { ready = !!cache() && games().length > 0; } catch (e) { ready = false; }
        if (ready) { fill().catch(() => {}); return; }
        if (tries++ < 24) setTimeout(start, 5000);
    })();
})();
