/* What's New: the mouse wheel scrolls the row. */
(function () {
    if (window.__sdWhatsNew) return;
    window.__sdWhatsNew = true;

    const UPDATES = "._17uEBe5Ri8TMsnfELvs8-N";
    const CARD = "._3YO5BpDmZERh_G8kaWbaSJ";
    const SUMMARY = "._2MKO5j24KqDdD-92hH5FXi";
    const SUMMARY_ROW = "._30OZKo30O8GHw5FK12Zu8V";

    function scroller(box) {
        if (box.__sdScroller && box.__sdScroller.isConnected && box.contains(box.__sdScroller)) return box.__sdScroller;
        const card = box.querySelector(CARD);
        for (let el = card && card.parentElement; el && el !== box.parentElement; el = el.parentElement) {
            if (el.scrollWidth > el.clientWidth + 2) {
                const ox = getComputedStyle(el).overflowX;
                if (ox === "auto" || ox === "scroll" || ox === "hidden") {
                    box.__sdScroller = el;
                    return el;
                }
            }
        }
        return null;
    }

    function summaryStep(row) {
        const pics = row.querySelectorAll("img");
        let a = null, b = null;
        for (let i = 0; i < pics.length && !b; i++) {
            const r = pics[i].getBoundingClientRect();
            if (r.width < 40) continue;
            if (!a) a = r; else if (Math.abs(r.left - a.left) > 20) b = r;
        }
        if (a && b) return Math.abs(b.left - a.left);
        if (a) return a.width + 20;
        return Math.max(200, row.clientWidth / 2);
    }

    let target = null, settle = 0, lastRow = null;
    function onWheel(e) {
        if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        const t = e.target && e.target.closest ? e.target : null;
        if (!t) return;
        let row = null, first = null, summary = false;
        const box = t.closest(UPDATES);
        if (box) {
            row = scroller(box);
            first = row && row.querySelector(CARD);
        } else {
            const sum = t.closest(SUMMARY);
            if (sum) {
                row = sum.matches(SUMMARY_ROW) ? sum : sum.querySelector(SUMMARY_ROW) || t.closest(SUMMARY_ROW);
                if (row && !(row.scrollWidth > row.clientWidth + 2)) row = null;
                if (row) summary = true;
            }
        }
        if (!row) return;
        if (row !== lastRow) { target = null; lastRow = row; }
        const max = row.scrollWidth - row.clientWidth;
        const from = target === null ? row.scrollLeft : target;
        const cardStep = summary ? summaryStep(row) : first ? first.getBoundingClientRect().width + 16 : 304;
        const unit = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? row.clientWidth : 1;
        const dy = e.deltaY * unit;
        const move = Math.abs(dy) >= (summary ? 30 : 50) ? Math.sign(dy) * cardStep : dy * 1.5;
        const to = Math.max(0, Math.min(max, from + move));
        if (Math.abs(to - row.scrollLeft) < 1 && Math.abs(to - from) < 1) return;
        e.preventDefault();
        target = to;
        row.scrollTo({ left: to, behavior: "smooth" });
        clearTimeout(settle);
        settle = setTimeout(function () { target = null; }, 400);
    }
    const hooked = new WeakSet();
    document.addEventListener("mouseover", function (e) {
        const t = e.target && e.target.closest ? e.target : null;
        if (!t) return;
        const box = t.closest(UPDATES) || t.closest(SUMMARY);
        if (!box || hooked.has(box)) return;
        hooked.add(box);
        box.addEventListener("wheel", onWheel, { passive: false, capture: true });
    }, { passive: true, capture: true });
})();
