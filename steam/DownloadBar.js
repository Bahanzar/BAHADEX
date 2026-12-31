/* Download progress at the bottom of the window. */
(function () {
    if (window.__sdDownloadBar) return;
    window.__sdDownloadBar = true;

    const lang = (function () {
        try {
            const w = window.opener || window;
            const q = new URLSearchParams(w.location.search).get("LANGUAGE");
            if (q) return q;
            const l = w.LocalizationManager && w.LocalizationManager.m_rgLocalesToUse;
            if (Array.isArray(l) && l[0]) return l[0];
        } catch (e) {}
        return document.documentElement.lang || navigator.language || "en";
    })();
    const TR = /^(turkish|tr)/i.test(lang);
    const S = TR ? {
        paused: "Duraklatıldı", open: "İndirmeler sayfasını aç",
        left: "kaldı", sec: "sn", min: "dk", hr: "sa", perSec: "/sn", queue: "sırada",
        states: { Downloading: "İndiriliyor", Staging: "Hazırlanıyor", Committing: "Kaydediliyor", Verifying: "Doğrulanıyor",
            Validating: "Doğrulanıyor", Preallocating: "Yer ayrılıyor", Installing: "Kuruluyor", Unpacking: "Açılıyor",
            Patching: "Yamanıyor", Updating: "Güncelleniyor", Finalizing: "Tamamlanıyor", Preloading: "Ön yükleniyor",
            Transferring: "Aktarılıyor", Reconfiguring: "Yapılandırılıyor", None: "Bekliyor" },
    } : {
        paused: "Paused", open: "Open the Downloads page",
        left: "left", sec: "s", min: "min", hr: "h", perSec: "/s", queue: "queued",
        states: { Downloading: "Downloading", Staging: "Staging", Committing: "Committing", Verifying: "Verifying",
            Validating: "Validating", Preallocating: "Allocating", Installing: "Installing", Unpacking: "Unpacking",
            Patching: "Patching", Updating: "Updating", Finalizing: "Finalizing", Preloading: "Preloading",
            Transferring: "Transferring", Reconfiguring: "Reconfiguring", None: "Waiting" },
    };

    const LOCAL = "0";

    function ctx() {
        try { if (window.opener && window.opener.downloadsStore) return window.opener; } catch (e) {}
        return window.downloadsStore ? window : null;
    }

    const num = (n, d) => n.toLocaleString(TR ? "tr-TR" : "en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
    function bytes(b) {
        if (!(b > 0)) return "0 B";
        const u = ["B", "KB", "MB", "GB", "TB"];
        let i = 0;
        while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
        return num(b, i >= 3 ? 1 : 0) + " " + u[i];
    }
    function eta(s) {
        if (!(s > 0)) return "";
        if (s < 60) return Math.ceil(s) + " " + S.sec;
        if (s < 3600) return Math.ceil(s / 60) + " " + S.min;
        const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60);
        return h + " " + S.hr + (m ? " " + m + " " + S.min : "");
    }

    const lastPct = {};
    function read() {
        const c = ctx();
        if (!c) return null;
        const store = c.downloadsStore;
        let ov = null;
        try { ov = store.m_DownloadOverview && store.m_DownloadOverview.get(LOCAL); } catch (e) { ov = null; }
        if (!ov) { try { ov = store.LocalDownloadOverview; } catch (e) { ov = null; } }
        if (!ov) return null;

        let queued = [];
        try { queued = (store.m_DownloadItems.get(LOCAL) || []).filter((i) => !i.completed && i.queue_index !== -1 && !i.deferred_time); } catch (e) { queued = []; }
        queued.sort((a, b) => a.queue_index - b.queue_index);

        let appid = ov.update_appid || 0;
        const paused = !!ov.paused;
        if (!appid && paused && queued.length) appid = queued[0].appid;
        if (!appid) return null;

        let name = "";
        try {
            const app = c.appStore && c.appStore.GetAppOverviewByAppID(appid);
            if (app) name = app.display_name || "";
        } catch (e) {}

        const item = (() => {
            try { return (store.m_DownloadItems.get(LOCAL) || []).find((i) => i.appid === appid) || null; } catch (e) { return null; }
        })();
        const fin = (n) => typeof n === "number" && isFinite(n);
        let done = 0, total = 0;
        const rows = [];
        if (item && item.update_type_info) item.update_type_info.forEach((u) => (u.progress || []).forEach((p) => rows.push(p)));
        if (!rows.length && ov.update_appid === appid) (ov.progress || []).forEach((p) => rows.push(p));
        rows.forEach((p) => { if (p && p.bytes_total > total) { total = p.bytes_total; done = p.bytes_in_progress; } });

        let pct = NaN;
        const running = !paused && ov.update_appid === appid;
        if (running && fin(ov.overall_percent_complete)) pct = ov.overall_percent_complete;
        else if (item && fin(item.overall_percent_complete) && item.overall_percent_complete > 0) pct = item.overall_percent_complete;
        else if (lastPct[appid] !== undefined) pct = lastPct[appid];
        else if (total) pct = (100 * done) / total;
        if (!fin(pct)) pct = 0;
        pct = Math.max(0, Math.min(100, pct));
        if (running) lastPct[appid] = pct;

        return {
            appid, name: name || "App " + appid, paused,
            state: ov.update_state || "None",
            pct, done, total,
            speed: ov.update_network_bytes_per_second || 0,
            eta: ov.overall_estimated_time_remaining_sec,
            queued: Math.max(0, queued.length - (ov.update_appid ? 1 : 0)),
        };
    }

    function pending(running) {
        const c = ctx();
        if (!c) return null;
        const store = c.downloadsStore;
        let all = null;
        try {
            if (Array.isArray(store.QueuedTransfers) && Array.isArray(store.ScheduledTransfers)) {
                all = [].concat(store.QueuedTransfers, store.UnqueuedTransfers || [], store.ScheduledTransfers);
            }
        } catch (e) { all = null; }
        if (!all) {
            try { all = (store.m_DownloadItems.get(LOCAL) || []).filter((i) => !i.active); } catch (e) { all = []; }
        }
        const seen = new Set();
        const names = [];
        all.forEach((i) => {
            if (!i || i.completed || seen.has(i.appid) || (running && i.appid === running)) return;
            seen.add(i.appid);
            let n = "";
            try { const app = c.appStore && c.appStore.GetAppOverviewByAppID(i.appid); n = (app && app.display_name) || ""; } catch (e) {}
            names.push(n || "App " + i.appid);
        });
        return names.length ? { n: names.length, names } : null;
    }

    let line = null, lineFill = null, last = "";
    function build() {
        line = document.createElement("div");
        line.className = "sd-dlline";
        line.setAttribute("role", "progressbar");
        lineFill = document.createElement("div");
        lineFill.className = "sd-dlline-fill";
        line.append(lineFill);
        document.body.append(line);
        line.addEventListener("click", () => {
            try { SteamClient.URL.ExecuteSteamURL("steam://open/downloads"); } catch (x) {}
        });
    }

    function show(el, on) {
        if (on === el.classList.contains("is-on")) return;
        if (on) { void el.offsetWidth; el.classList.add("is-on"); }
        else el.classList.remove("is-on");
    }

    function render(s) {
        if (!s) {
            if (line) show(line, false);
            last = "";
            return;
        }
        if (!line || !line.isConnected) {
            build();
        }
        const meta = [];
        meta.push(s.paused ? S.paused : S.states[s.state] || s.state);
        if (s.total) meta.push(bytes(s.done) + " / " + bytes(s.total));
        if (!s.paused && s.speed > 0) meta.push(bytes(s.speed) + S.perSec);
        if (!s.paused && s.eta > 0) meta.push(eta(s.eta) + " " + S.left);
        if (s.queued > 0) meta.push("+" + s.queued + " " + S.queue);
        const key = [s.appid, s.paused, meta.join(" · "), Math.floor(s.pct)].join("|");
        if (key !== last) {
            last = key;
            lineFill.style.transform = "scaleX(" + s.pct / 100 + ")";
            line.classList.toggle("is-paused", s.paused);
            line.title = s.name + " — " + Math.floor(s.pct) + "%  ·  " + meta.join("  ·  ") + "\n" + S.open;
            line.setAttribute("aria-valuenow", String(Math.floor(s.pct)));
        }
        show(line, true);
    }

    const HIDE = ["._2EQ7ghgqIdjKv9jsQC0Zq9", "._2foCkpRXhqq0UGVE50BWqj"];
    function hideButtons() {
        HIDE.forEach((sel) => {
            const els = document.querySelectorAll(sel);
            els.forEach((el) => { if (el.style.getPropertyValue("display") !== "none") el.style.setProperty("display", "none", "important"); });
        });
    }
    let timer = 0, vxCheckAt = 0, vxActive = true, hidOnce = false;
    function isVertexOn() {
        const now = Date.now();
        if (now - vxCheckAt > 5000) {
            vxCheckAt = now;
            try { vxActive = document.documentElement.classList.contains("sd-vx") || (window.sdCssVar ? window.sdCssVar("--sd-vx") : getComputedStyle(document.documentElement).getPropertyValue("--sd-vx")).trim() === "on"; } catch (e) {}
        }
        return vxActive;
    }
    function tick() {
        clearTimeout(timer);
        let s = null;
        try { s = read(); }
        catch (e) {}
        window.__sdDownload = s;
        try { window.__sdDownloadPending = s ? null : pending(0); } catch (e) { window.__sdDownloadPending = null; }
        try { document.dispatchEvent(new CustomEvent("sd-download")); } catch (e) {}
        if (!isVertexOn()) {
            try { render(s); } catch (e) {}
        }
        if (!hidOnce) {
            try { hideButtons(); hidOnce = true; } catch (e) {}
        }
        if (!document.hidden) timer = setTimeout(tick, s ? 1000 : 3000);
    }
    document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); else clearTimeout(timer); });

    (function start() {
        if (!document.body) { setTimeout(start, 200); return; }
        tick();
    })();
})();
