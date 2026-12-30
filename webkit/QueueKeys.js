/* Discovery Queue keys: right next, left back, W wishlist, I ignore. Each presses Steam's own button. */
(function () {
    "use strict";
    if (window.__sdQueueKeys) return;
    window.__sdQueueKeys = true;

    const start = /^\/explore\/?$/.test(location.pathname);
    const id = Number((/^\/app\/(\d+)/.exec(location.pathname) || [])[1]) || 0;
    if (!start && !(id && /[?&]queue=1\b/.test(location.search))) return;

    const root = document.documentElement;
    const TR = /^tr/i.test(root.lang || "");
    const T = TR
        ? { back: "Önceki oyun (←)", next: "Sıradaki oyun (→)", go: "Kuyruğa dön", on: "Sıradaki oyun", wish: "İstek listesi", wished: "İstek listesinde", ignore: "Yoksay", ignored: "Yoksayıldı" }
        : { back: "Previous game (←)", next: "Next game (→)", go: "Back to the queue", on: "Next game", wish: "Wishlist", wished: "On wishlist", ignore: "Ignore", ignored: "Ignored" };
    const $ = (s, r) => (r || document).querySelector(s);
    const el = (tag, cls, text) => {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    };
    const shown = (e) => !!e && e.getClientRects().length > 0;

    /* The queue forgets a game once you pass it, so the way back is kept here until the window closes. */
    const KEY = "sd-queue-trail";
    const trail = (() => { try { const l = JSON.parse(sessionStorage.getItem(KEY) || "[]"); return Array.isArray(l) ? l.filter((n) => Number.isInteger(n) && n > 0) : []; } catch (e) { return []; } })();
    const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(trail.slice(-60))); } catch (e) {} };

    let leaving = 0, next = null, back = null;
    const actions = {};
    function leave(fn) {
        if (Date.now() - leaving < 8000) return;
        leaving = Date.now();
        const box = $(".sd-qk");
        if (box) box.classList.add("is-going");
        fn();
    }
    addEventListener("pageshow", () => { leaving = 0; const box = $(".sd-qk"); if (box) box.classList.remove("is-going"); });
    const open = (n) => leave(() => { location.href = "https://store.steampowered.com/app/" + n + "/?queue=1"; });

    function button(cls, title, key) {
        const b = el("button", cls);
        b.type = "button";
        b.title = title;
        b.setAttribute("aria-keyshortcuts", key);
        return b;
    }
    /* A key with its word. Steam's button does the work and Steam's button says how it stands. */
    function toggle(key, off, on, isOn, press, watched) {
        const b = button("sd-qk-key", "", key), word = el("span");
        b.append(el("kbd", null, key), word);
        const paint = () => {
            const now = isOn();
            word.textContent = now ? on : off;
            b.classList.toggle("is-on", now);
            b.setAttribute("aria-pressed", now ? "true" : "false");
        };
        let busy = 0;
        const run = () => {
            if (Date.now() - busy < 1500) return;
            busy = Date.now();
            press(isOn());
        };
        b.addEventListener("click", run);
        const mo = new MutationObserver(() => { busy = 0; paint(); });
        watched.forEach((w) => mo.observe(w, { attributes: true, attributeFilter: ["style"] }));
        paint();
        actions[key] = run;
        return b;
    }

    function build() {
        const steam = $("#nextInDiscoveryQueue"), press = steam && $(".btn_next_in_queue_trigger", steam);
        let at = trail.indexOf(id);
        if (press) {
            if (at >= 0) trail.splice(at, 1);
            at = trail.push(id) - 1;
            keep();
        } else if (at < 0) return;

        const box = el("div", "sd-qk"), pair = el("div", "sd-qk-pair");
        const add = $("#add_to_wishlist_area"), added = $("#add_to_wishlist_area_success");
        if (add && added) {
            box.append(toggle("W", T.wish, T.wished, () => added.style.display !== "none", (on) => {
                const a = $("a.add_to_wishlist", on ? added : add);
                if (a) a.click();
            }, [add, added]));
        }
        const ig = $(".queue_btn_ignore"), igOff = ig && $("button.queue_btn_inactive", ig), igOn = ig && $("button.queue_btn_active", ig);
        if (igOff && igOn) box.append(toggle("I", T.ignore, T.ignored, () => igOn.style.display !== "none", (on) => (on ? igOn : igOff).click(), [igOff, igOn]));

        const b = button("sd-qk-back", T.back, "ArrowLeft");
        b.setAttribute("aria-label", T.back);
        b.disabled = at < 1;
        b.addEventListener("click", () => { if (at > 0) open(trail[at - 1]); });
        back = () => b.click();
        pair.append(b);
        box.append(pair);
        if (press) {
            steam.before(box);
            pair.append(steam);
            press.setAttribute("aria-keyshortcuts", "ArrowRight");
            next = () => leave(() => press.click());
        } else {
            const f = button("sd-qk-next", T.next, "ArrowRight");
            f.append(el("span", null, at < trail.length - 2 ? T.on : T.go));
            f.disabled = at >= trail.length - 1;
            f.addEventListener("click", () => open(trail[at + 1]));
            next = () => { if (!f.disabled) f.click(); };
            pair.append(f);
            root.classList.add("sd-sm-has-nextq");
            const home = $(".sd-sm-head") || $("#queueActionsCtn");
            if (home) home.append(box);
        }
    }

    /* Typing, open windows and the screenshots you clicked on keep their keys. */
    const TYPING = "input, textarea, select, [contenteditable=''], [contenteditable='true'], [role='menu'], [role='listbox'], [role='slider']";
    const WINDOWS = ".FullModalOverlay, .newmodal, .app_tag_modal_frame, .sd-sm-menu, .sd-rv-pop.is-on";
    addEventListener("keydown", (e) => {
        if (e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
        const k = e.key, at = document.activeElement;
        const run = k === "ArrowRight" ? next : k === "ArrowLeft" ? back : /^w$/i.test(k) ? actions.W : /^[iıİ]$/i.test(k) ? actions.I : null;
        if (!run && k !== "Escape") return;
        if (at && at.closest(TYPING) || [...document.querySelectorAll(WINDOWS)].some(shown)) return;
        const media = at && at.closest("#game_highlights");
        if (k === "Escape") { if (media) at.blur(); return; }
        if (media && /^Arrow/.test(k)) return;
        e.preventDefault();
        run();
    });

    function go() {
        if (!start) { build(); return; }
        next = () => {
            const b = ["#discovery_queue_start_link", "#refresh_queue_btn"].map((s) => $(s)).find(shown);
            if (b && b.id === "refresh_queue_btn") b.click();
            else if (b) leave(() => b.click());
        };
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go, { once: true });
    else go();
})();
