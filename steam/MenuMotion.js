/* Opens Steam's menu windows softly. */
(function () {
    "use strict";
    if (window.__sdMenuMotion) return;
    window.__sdMenuMotion = true;

    const BOX = "body.ContextMenuPopupBody #popup_target > .visible, body.ContextMenuPopupBody #popup_target > .ready, .contextMenu.ready";
    const ROW = '[role="menuitem"], .contextMenuItem, hr';
    const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
    const BOX_MS = 210, ROW_MS = 190, FIRST_MS = 25, STEP_MS = 13, LAST_STEP = 9, RISE = 7;
    const PATIENCE = 400;

    const page = document.documentElement;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let turn = 0;
    let played = null;

    const uncover = () => page.removeAttribute("data-sd-menu");

    function play(box) {
        played = box;
        uncover();
        if (calm.matches) return;
        box.animate({ clipPath: ["inset(0 0 100%)", "inset(0)"] }, { duration: BOX_MS, easing: EASE });
        const list = box.querySelector(ROW);
        if (!list) return;
        [...list.parentElement.children].filter((row) => row.matches(ROW)).forEach((row, i) => {
            row.animate({ opacity: [0, 1], translate: ["0 " + RISE + "px", "0 0"] },
                { duration: ROW_MS, delay: FIRST_MS + Math.min(i, LAST_STEP) * STEP_MS, easing: EASE, fill: "backwards" });
        });
    }

    const swap = new MutationObserver(() => {
        const box = document.querySelector(BOX);
        if (box && box !== played) play(box);
    });

    function shown() {
        const mine = ++turn, end = performance.now() + PATIENCE;
        const look = () => {
            if (mine !== turn) return;
            const box = document.querySelector(BOX);
            if (box) {
                play(box);
                swap.observe(box.parentElement, { childList: true });
            } else if (performance.now() < end) requestAnimationFrame(look);
            else uncover();
        };
        requestAnimationFrame(look);
        setTimeout(() => { if (mine === turn && !played) uncover(); }, PATIENCE + 200);
    }
    function hidden() {
        turn++;
        played = null;
        swap.disconnect();
        page.setAttribute("data-sd-menu", "wait");
    }
    const follow = () => (document.hidden ? hidden() : shown());

    page.setAttribute("data-sd-menu", "wait");
    document.addEventListener("visibilitychange", follow);
    follow();
})();
