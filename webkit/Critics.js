/* Critic scores without a key: OpenCritic from Wikidata, what is missing there and in Steam from PCGamingWiki. */
(function () {
    "use strict";
    if (window.sdCritics) return;

    const LS = "sd-critics-v1", MAX = 600, TTL = 7 * 86400e3, TTL_NONE = 2 * 86400e3, WAIT = 80, PART = 100, PAGES = 50, FAR = 20;
    const store = () => window.sdCache || localStorage;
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

    let mem = null, ready = !window.sdCache, rest = 0, timer = 0;
    if (!ready) Promise.resolve(window.sdCache.ready).then(() => { ready = true; });
    store().removeItem("sd-rs-itad-mc-v1");
    const line = new Map();
    function kept() {
        if (!mem) { try { mem = JSON.parse(store().getItem(LS) || "{}") || {}; } catch (e) { mem = {}; } }
        return mem;
    }
    function keep(rows) {
        const all = kept();
        Object.assign(all, rows);
        const ids = Object.keys(all);
        if (ids.length > MAX) ids.sort((a, b) => all[a].t - all[b].t).slice(0, ids.length - MAX).forEach((id) => delete all[id]);
        try { store().setItem(LS, JSON.stringify(all)); } catch (e) {}
    }
    const fresh = (r) => !!r && Date.now() - r.t < (r.oc || r.mc ? TTL : TTL_NONE);

    async function json(url) {
        if (Date.now() < rest) throw new Error("resting");
        const r = await fetch(url, { credentials: "omit", signal: AbortSignal.timeout(12000) });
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
    async function wiki(games) {
        const out = {};
        for (let i = 0; i < games.length; i += PAGES) {
            const part = games.slice(i, i + PAGES), names = [...new Set(part.map((g) => g.p.replace(/_/g, " ")))];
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
        }
        return out;
    }

    const ocLink = (at) => (/^\d+(\/[\w-]+)?$/.test(at || "") ? "https://opencritic.com/game/" + (at.includes("/") ? at : at + "/-") : "");
    const mcLink = (at) => { const s = String(at || "").replace(/\/+$/, "").split("/").pop(); return /^[\w!-]+$/.test(s) && s !== "link" ? "https://www.metacritic.com/game/" + s + "/" : ""; };

    async function load(part) {
        const ids = part.map((x) => x.id), W = await wikidata(ids);
        const lack = part.filter((x) => W[x.id] && W[x.id].p && (!x.mc || !W[x.id].oc)).map((x) => ({ id: x.id, p: W[x.id].p }));
        let P = {}, whole = true;
        if (lack.length) { try { P = await wiki(lack); } catch (e) { whole = false; } }
        const rows = {};
        part.forEach((x) => {
            const w = W[x.id] || {}, p = P[x.id] || { mc: { at: "", v: 0 }, oc: { at: "", v: 0 } }, r = { t: Date.now(), mc: 0, oc: 0 };
            if (w.oc) Object.assign(r, { oc: w.oc, ocCnt: w.n, ocBy: "wd", ocAt: w.d });
            else if (p.oc.v) Object.assign(r, { oc: p.oc.v, ocBy: "pw" });
            if (r.oc) r.ocUrl = ocLink(r.ocBy === "pw" ? p.oc.at || w.o : w.o);
            if (!x.mc && p.mc.v) Object.assign(r, { mc: p.mc.v, mcBy: "pw" });
            r.mcUrl = mcLink(w.c || p.mc.at);
            /* Two critic averages this far apart mean that one belongs to another game. Steam's own stays. */
            const mc = x.mc || r.mc;
            if (mc && r.oc && Math.abs(mc - r.oc) > FAR) { r.oc = 0; r.mc = 0; }
            rows[x.id] = r;
        });
        if (whole) keep(rows);
        return rows;
    }

    function flush() {
        timer = 0;
        const all = [...line.values()];
        line.clear();
        for (let i = 0; i < all.length; i += PART) {
            const part = all.slice(i, i + PART);
            load(part).then((rows) => part.forEach((x) => x.done(rows[x.id] || null)), () => part.forEach((x) => x.done(null)));
        }
    }
    const waiting = new Map();
    /* mc is Steam's own Metacritic score, 0 if it has none. Null when switched off or unreachable. */
    async function get(appid, mc) {
        const id = Number(appid);
        if (!(id > 0 && id < 2147483648)) return null;
        if (!ready) { await window.sdCache.ready; ready = true; }
        if (!(await allowed())) return null;
        const had = cached(id);
        if (had) return had;
        if (!waiting.has(id)) {
            waiting.set(id, new Promise((done) => line.set(id, { id, mc: mc || 0, done })).finally(() => waiting.delete(id)));
            if (!timer) timer = setTimeout(flush, WAIT);
        }
        return waiting.get(id);
    }
    function cached(appid) { const r = ready && on() && kept()[appid]; return fresh(r) ? r : null; }

    const date = (d) => new Date(d + "T12:00:00").toLocaleDateString(TR ? "tr-TR" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
    const OLD = TR ? "Kaynak: PCGamingWiki, güncel olmayabilir" : "Source: PCGamingWiki, may be out of date";
    const from = (by, at) => (by === "pw" ? OLD : by === "wd" ? (TR ? "Kaynak: Wikidata" : "Source: Wikidata") + (at ? ", " + date(at) : "") : "");
    const say = { oc: (r) => (r && r.oc ? from(r.ocBy, r.ocAt) : ""), mc: (r) => (r && r.mc ? from(r.mcBy) : "") };

    window.sdCritics = { get, cached, on, allowed, say };
    document.dispatchEvent(new CustomEvent("sd-critics"));
})();
