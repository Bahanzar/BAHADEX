/* Switch by time: the Light theme between two hours, a dark theme for the rest of the day. */
(function () {
    "use strict";
    if (window.__sdClock) return;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const KEY = "sd-theme-clock-v1", DARKS = ["Dark", "Oled", "Deep Night"], CHECK = 30000;
    const HOUR = /^([01]\d|2[0-3]):[0-5]\d$/;

    function read() {
        let x = null;
        try { x = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { x = null; }
        x = x && typeof x === "object" ? x : {};
        const s = {
            on: x.on === true,
            from: HOUR.test(x.from) ? x.from : "07:00",
            to: HOUR.test(x.to) ? x.to : "19:00",
            dark: DARKS.indexOf(x.dark) >= 0 ? x.dark : "Dark",
            last: Number(x.last) || 0,
        };
        if (s.from === s.to) { s.from = "07:00"; s.to = "19:00"; }
        return s;
    }
    function write(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }

    function at(now, hour, day) {
        const p = hour.split(":");
        return new Date(now.getFullYear(), now.getMonth(), now.getDate() + day, +p[0], +p[1]).getTime();
    }
    /* The part of the day we are in: the theme it wants and when it began. */
    function part(s, now) {
        const t = now.getTime();
        let best = null;
        [-1, 0].forEach((day) => [[s.from, "Light"], [s.to, s.dark]].forEach((x) => {
            const start = at(now, x[0], day);
            if (start <= t && (!best || start > best.start)) best = { start: start, theme: x[1] };
        }));
        return best;
    }

    function current() {
        try { const c = O.PLUGIN_LIST.core; return c.conditionals[c.activeTheme.native].Theme || ""; } catch (e) { return ""; }
    }
    function playing() { try { return O.SteamUIStore.RunningApps.length > 0; } catch (e) { return false; } }

    /* A theme picked by hand stays until the next change, so each part of the day is applied once. */
    function check() {
        const s = read();
        if (!s.on) return;
        const p = part(s, new Date());
        if (!p || s.last === p.start) return;
        if (current() !== p.theme) {
            if (playing() || !window.__sdSettings) return;
            window.__sdSettings.set("Theme", p.theme);
            if (current() !== p.theme) return;
        }
        s.last = p.start;
        write(s);
    }

    function set(change) {
        const old = read(), s = Object.assign({}, old, change || {});
        if (!HOUR.test(s.from) || !HOUR.test(s.to) || s.from === s.to || DARKS.indexOf(s.dark) < 0) return false;
        const was = part(old, new Date()), now = part(s, new Date());
        const fresh = s.on && (!old.on || was.theme !== now.theme);
        s.last = !s.on ? 0 : fresh ? 0 : now.start;
        if (!write(s)) return false;
        if (fresh && window.__sdSettings && current()) {
            window.__sdSettings.set("Theme", now.theme);
            if (current() === now.theme) { s.last = now.start; write(s); }
        }
        return true;
    }
    function clear() { try { localStorage.removeItem(KEY); } catch (e) {} }

    window.__sdClock = { get: read, set: set, clear: clear, check: check };
    setInterval(check, CHECK);
    let tries = 0;
    const first = setInterval(() => {
        if (++tries > 30 || (current() && window.__sdSettings)) { clearInterval(first); check(); }
    }, 500);
})();
