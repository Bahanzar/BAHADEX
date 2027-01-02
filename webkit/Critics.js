/* Critic scores without a key: OpenCritic from Wikidata, missing scores from PCGamingWiki, stored per-game in IndexedDB. */
(function () {
    "use strict";
    if (window.sdCritics) return;

    const DB_NAME = "sd-critics-db", DB_VER = 1, DB_STORE = "scores", LS_OLD = "sd-critics-v1";
    const TTL_SCORED = 30 * 86400e3, TTL_NONE = 10 * 86400e3, TTL_NEW = 3 * 86400e3, NEW_WIN = 90 * 86400e3;
    const WAIT = 60, PART = 100, PAGES = 50, FAR = 20;
    const legacyStore = () => window.sdCache || localStorage;

    /* The switch is on only once its style is there: nothing is asked before that. */
    const on = () => (window.sdCssVar ? window.sdCssVar("--sd-critics") : getComputedStyle(document.documentElement).getPropertyValue("--sd-critics")).trim() === "on";
    const LOAD = 10000;
    let until = Date.now() + LOAD;
    document.addEventListener("sd-setting", (e) => { if (e.detail && e.detail.name === "Critic Scores") until = Date.now() + LOAD; });
    async function allowed() {
        while (!on()) {
            if (Date.now() > until) return false;
            await new Promise((r) => setTimeout(r, 250));
        }
        return true;
    }
    const TR = /^tr/i.test(document.documentElement.lang || (window.opener && new URLSearchParams(window.opener.location.search).get("LANGUAGE")) || "");

    const relMs = (rel) => { const n = Number(rel || 0); return n > 0 ? (n < 1e12 ? n * 1000 : n) : 0; };
    const isNew = (rel) => { const m = relMs(rel); return m > 0 && Date.now() - m < NEW_WIN; };
    const ttlFor = (r, rel) => (isNew(rel || (r && r.rel)) ? TTL_NEW : (r && (r.oc || r.mc) ? TTL_SCORED : TTL_NONE));
    const fresh = (r, rel) => !!r && Date.now() - r.t < ttlFor(r, rel);
    const validId = (v) => { const id = Number(v); return Number.isInteger(id) && id > 0 && id < 2147483648 ? id : 0; };

    /* Per-game IndexedDB backed by an in-memory map for instant synchronous cached() reads. */
    const mem = new Map();
    let dbP = null, ready = false, rest = 0, timer = 0;

    function openDb() {
        return dbP || (dbP = new Promise((res) => {
            try {
                const req = indexedDB.open(DB_NAME, DB_VER);
                req.onupgradeneeded = () => {
                    const d = req.result;
                    if (!d.objectStoreNames.contains(DB_STORE)) d.createObjectStore(DB_STORE, { keyPath: "id" });
                };
                req.onsuccess = () => {
                    const d = req.result;
                    d.onversionchange = () => { try { d.close(); } catch (e) {} dbP = null; };
                    res(d);
                };
                req.onerror = () => res(null);
            } catch (e) { res(null); }
        }));
    }

    async function dbPutBatch(rows) {
        if (!rows || !rows.length) return;
        const d = await openDb();
        if (!d) return;
        return new Promise((res) => {
            try {
                const tx = d.transaction(DB_STORE, "readwrite"), st = tx.objectStore(DB_STORE);
                for (let i = 0; i < rows.length; i++) st.put(rows[i]);
                tx.oncomplete = () => res();
                tx.onerror = () => res();
                tx.onabort = () => res();
            } catch (e) { res(); }
        });
    }

    const readyP = (async () => {
        try { if (window.sdCache && window.sdCache.ready) await window.sdCache.ready; } catch (e) {}
        try { legacyStore().removeItem("sd-rs-itad-mc-v1"); } catch (e) {}
        const d = await openDb();
        if (d) {
            const existing = await new Promise((res) => {
                try {
                    const q = d.transaction(DB_STORE, "readonly").objectStore(DB_STORE).getAll();
                    q.onsuccess = () => res(q.result || []);
                    q.onerror = () => res([]);
                } catch (e) { res([]); }
            });
            for (let i = 0; i < existing.length; i++) {
                const r = existing[i];
                if (r && r.id) mem.set(Number(r.id), r);
            }
        }
        /* One-time silent migration from the legacy 600-game JSON blob into per-game IndexedDB. */
        try {
            const raw = legacyStore().getItem(LS_OLD);
            if (raw) {
                const old = JSON.parse(raw);
                if (old && typeof old === "object") {
                    const migrate = [];
                    Object.keys(old).forEach((k) => {
                        const id = validId(k), r = old[k];
                        if (!id || !r || typeof r !== "object" || !r.t) return;
                        const cur = mem.get(id);
                        if (!cur || cur.t < r.t) {
                            const rec = Object.assign({ id }, r);
                            mem.set(id, rec);
                            migrate.push(rec);
                        }
                    });
                    if (migrate.length) await dbPutBatch(migrate);
                }
                legacyStore().removeItem(LS_OLD);
            }
        } catch (e) {}
        ready = true;
    })();

    function keepBatch(rows) {
        if (!rows || !rows.length) return;
        for (let i = 0; i < rows.length; i++) mem.set(rows[i].id, rows[i]);
        dbPutBatch(rows);
    }

    async function json(url) {
        if (Date.now() < rest) throw new Error("resting");
        const r = await fetch(url, { credentials: "omit", signal: AbortSignal.timeout(15000) });
        if (r.status === 429) rest = Date.now() + 60e3;
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
    }
    const score = (v) => { const m = /^\s*(\d{1,3})(?:\s*\/\s*100)?\s*$/.exec(v || ""), x = m ? +m[1] : 0; return x > 0 && x <= 100 ? x : 0; };
    const day = (d) => (/^\d{4}-\d\d-\d\d/.test(d || "") ? d.slice(0, 10) : "");

    /* Only "Top Critic Average" is a score out of 100; the newest one counts. */
    async function wikidata(ids) {
        const q = "SELECT ?s ?v ?d ?n ?o ?p ?c WHERE{VALUES ?s{" + ids.map((id) => '"' + id + '"').join(" ") + "} ?g wdt:P1733 ?s. " +
            "OPTIONAL{?g p:P444 ?x. ?x ps:P444 ?v; pq:P447 wd:Q21039459; pq:P459 wd:Q114712322 . OPTIONAL{?x pq:P585 ?d} OPTIONAL{?x pq:P7887 ?n}} " +
            "OPTIONAL{?g wdt:P2864 ?o} OPTIONAL{?g wdt:P6337 ?p} OPTIONAL{?g wdt:P1712 ?c}}";
        const out = {};
        for (const b of (await json("https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(q))).results.bindings) {
            const of = (k) => (b[k] ? b[k].value : ""), r = out[of("s")] = out[of("s")] || { oc: 0, n: 0, d: "", o: "", p: "", c: "" };
            const v = score(of("v")), d = day(of("d")), n = Math.round(Number(of("n"))) || 0;
            if (v && (!r.oc || d > r.d || (d === r.d && n > r.n))) { r.oc = v; r.d = d; r.n = n; }
            r.o = r.o || of("o"); r.p = r.p || of("p"); r.c = r.c || of("c");
        }
        return out;
    }

    /* The scores stand in the text of a game's page; the page must name the game's own number. */
    async function wikiPart(part) {
        const out = {}, names = [...new Set(part.map((g) => g.p.replace(/_/g, " ")))];
        const q = (await json("https://www.pcgamingwiki.com/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&rvsection=0&redirects=1&format=json&formatversion=2&origin=*&titles=" +
            encodeURIComponent(names.join("|")))).query || {};
        const to = {}, text = {};
        [].concat(q.normalized || [], q.redirects || []).forEach((r) => { to[r.from] = r.to; });
        (q.pages || []).forEach((p) => { if (p.revisions) text[p.title] = p.revisions[0].slots.main.content || ""; });
        part.forEach((g) => {
            let name = g.p.replace(/_/g, " ");
            for (let k = 0; k < 3 && to[name]; k++) name = to[name];
            const t = text[name] || "";
            if (!new RegExp("\\|\\s*steam appid(?: side)?\\s*=[^\\n|]*\\b" + g.id + "\\b", "i").test(t)) return;
            const row = (src) => { const m = new RegExp("/reception\\s*\\|\\s*" + src + "\\s*\\|([^|}]*)\\|([^|}]*)", "i").exec(t); return m ? { at: m[1].trim(), v: score(m[2]) } : { at: "", v: 0 }; };
            out[g.id] = { mc: row("Metacritic"), oc: row("OpenCritic") };
        });
        return out;
    }

    async function wiki(games) {
        const chunks = [];
        for (let i = 0; i < games.length; i += PAGES) chunks.push(games.slice(i, i + PAGES));
        const out = {}, failed = new Set();
        let idx = 0;
        const worker = async () => {
            while (idx < chunks.length) {
                const part = chunks[idx++];
                try { Object.assign(out, await wikiPart(part)); }
                catch (e) { part.forEach((g) => failed.add(g.id)); }
            }
        };
        await Promise.all(Array.from({ length: Math.min(2, chunks.length) }, worker));
        return { out, failed };
    }

    const ocLink = (at) => (/^\d+(\/[\w-]+)?$/.test(at || "") ? "https://opencritic.com/game/" + (at.includes("/") ? at : at + "/-") : "");
    const mcLink = (at) => { const s = String(at || "").replace(/\/+$/, "").split("/").pop(); return /^[\w!-]+$/.test(s) && s !== "link" ? "https://www.metacritic.com/game/" + s + "/" : ""; };

    async function load(part) {
        const ids = part.map((x) => x.id), W = await wikidata(ids);
        const lack = part.filter((x) => W[x.id] && W[x.id].p && (!x.mc || !W[x.id].oc)).map((x) => ({ id: x.id, p: W[x.id].p }));
        const pw = lack.length ? await wiki(lack) : { out: {}, failed: new Set() };
        const rows = {}, toSave = [];
        part.forEach((x) => {
            const w = W[x.id] || {}, p = pw.out[x.id] || { mc: { at: "", v: 0 }, oc: { at: "", v: 0 } };
            const r = { id: x.id, t: Date.now(), mc: 0, oc: 0 };
            const rm = relMs(x.rel);
            if (rm) r.rel = rm;
            if (w.oc) Object.assign(r, { oc: w.oc, ocCnt: w.n, ocBy: "wd", ocAt: w.d });
            else if (p.oc.v) Object.assign(r, { oc: p.oc.v, ocBy: "pw" });
            if (r.oc) r.ocUrl = ocLink(r.ocBy === "pw" ? p.oc.at || w.o : w.o);
            if (!x.mc && p.mc.v) Object.assign(r, { mc: p.mc.v, mcBy: "pw" });
            r.mcUrl = mcLink(w.c || p.mc.at);
            /* Two critic averages this far apart mean that one belongs to another game. Steam's own stays. */
            const mc = x.mc || r.mc;
            if (mc && r.oc && Math.abs(mc - r.oc) > FAR) { r.oc = 0; r.mc = 0; }
            rows[x.id] = r;
            if (!pw.failed.has(x.id)) toSave.push(r);
        });
        if (toSave.length) keepBatch(toSave);
        return rows;
    }

    const line = new Map(), waiting = new Map();
    function runChunks(items) {
        const chunks = [];
        for (let i = 0; i < items.length; i += PART) chunks.push(items.slice(i, i + PART));
        let idx = 0;
        const worker = async () => {
            while (idx < chunks.length) {
                const part = chunks[idx++];
                try {
                    const rows = await load(part);
                    part.forEach((x) => x.done(rows[x.id] || null));
                } catch (e) {
                    part.forEach((x) => x.done(null));
                }
            }
        };
        return Promise.all(Array.from({ length: Math.min(2, chunks.length) }, worker));
    }

    function flush() {
        timer = 0;
        const all = [...line.values()];
        line.clear();
        if (all.length) runChunks(all);
    }

    /* mc is Steam's own Metacritic score, 0 if it has none. Null when switched off or unreachable. */
    async function get(appid, mc, rel) {
        const id = validId(appid);
        if (!id) return null;
        if (!ready) await readyP;
        if (!(await allowed())) return null;
        const had = cached(id, rel);
        if (had) return had;
        if (!waiting.has(id)) {
            waiting.set(id, new Promise((done) => line.set(id, { id, mc: mc || 0, rel: relMs(rel), done })).finally(() => waiting.delete(id)));
            if (!timer) timer = setTimeout(flush, WAIT);
        }
        return waiting.get(id);
    }

    /* Bulk fetch up to 100 games per Wikidata SPARQL query without waiting for the 60ms single-item timer. */
    async function getMany(items) {
        const out = new Map();
        if (!Array.isArray(items) || !items.length) return out;
        if (!ready) await readyP;
        if (!(await allowed())) return out;
        const toFetch = [], waitPromises = [], seen = new Set();
        for (let i = 0; i < items.length; i++) {
            const raw = items[i];
            const id = validId(typeof raw === "object" && raw ? raw.id : raw);
            if (!id || seen.has(id)) continue;
            seen.add(id);
            const mc = (typeof raw === "object" && raw && raw.mc) || 0;
            const rel = relMs(typeof raw === "object" && raw ? raw.rel : 0);
            const had = cached(id, rel);
            if (had) { out.set(id, had); continue; }
            if (waiting.has(id)) {
                waitPromises.push(waiting.get(id).then((r) => { if (r) out.set(id, r); }));
                continue;
            }
            let resolveFn = null;
            const p = new Promise((res) => { resolveFn = res; }).finally(() => waiting.delete(id));
            waiting.set(id, p);
            toFetch.push({ id, mc, rel, done: (r) => { if (r) out.set(id, r); resolveFn(r); } });
            waitPromises.push(p);
        }
        if (toFetch.length) await runChunks(toFetch);
        if (waitPromises.length) await Promise.all(waitPromises);
        return out;
    }

    function cached(appid, rel) {
        if (!ready || !on()) return null;
        const r = mem.get(Number(appid));
        return fresh(r, rel) ? r : null;
    }

    const date = (d) => new Date(d + "T12:00:00").toLocaleDateString(TR ? "tr-TR" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
    const OLD = TR ? "Kaynak: PCGamingWiki, güncel olmayabilir" : "Source: PCGamingWiki, may be out of date";
    const from = (by, at) => (by === "pw" ? OLD : by === "wd" ? (TR ? "Kaynak: Wikidata" : "Source: Wikidata") + (at ? ", " + date(at) : "") : "");
    const say = { oc: (r) => (r && r.oc ? from(r.ocBy, r.ocAt) : ""), mc: (r) => (r && r.mc ? from(r.mcBy) : "") };

    window.sdCritics = { get, getMany, cached, fresh, on, allowed, say, ready: readyP };
    document.dispatchEvent(new CustomEvent("sd-critics"));
})();
