/* Asks again for custom covers the browser refused while many were loading. */
(function () {
    "use strict";
    if (window.__sdCoverRetry) return;
    window.__sdCoverRetry = true;

    const MINE = /^https:\/\/steamloopback\.host\/customimages\//;
    const QUIET = 500, AT_ONCE = 4, TRIES = 3;
    const lost = new Map();
    const tries = new WeakMap();
    const queue = [];
    let timer = 0, running = 0;

    document.addEventListener("error", (e) => {
        const im = e.target;
        if (!im || im.tagName !== "IMG" || !MINE.test(im.src)) return;
        const u = im.src, t = tries.get(im);
        const n = t && t.u === u ? t.n + 1 : 1;
        tries.set(im, { u: u, n: n });
        if (n > TRIES) return;
        if (!lost.has(u)) lost.set(u, new Set());
        lost.get(u).add(im);
        clearTimeout(timer);
        timer = setTimeout(start, QUIET * n);
    }, true);

    function start() {
        lost.forEach((ims, u) => queue.push([u, ims, 1]));
        lost.clear();
        go();
    }
    function go() { while (running < AT_ONCE && queue.length) next(); }
    function next() {
        const job = queue.shift();
        if (!job) return;
        const u = job[0], here = Array.from(job[1]).filter((im) => im.isConnected);
        if (!here.length) return;
        running++;
        const probe = new Image();
        const done = () => { running--; go(); };
        probe.onload = () => {
            here.forEach((im) => { if (im.isConnected && im.src !== u) im.src = u; });
            done();
        };
        probe.onerror = () => {
            if (job[2] < TRIES) setTimeout(() => { queue.push([u, here, job[2] + 1]); go(); }, 2000 * job[2]);
            done();
        };
        probe.src = u;
    }
})();
