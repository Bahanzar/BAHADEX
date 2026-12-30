/* Steam's Notes window, in the game and in the library: a button that puts screenshots of the game into the note. */
(function () {
    "use strict";
    if (window.__sdNoteShots) return;
    window.__sdNoteShots = true;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const Client = (() => { try { return O.SteamClient && O.SteamClient.Screenshots ? O.SteamClient : window.SteamClient; } catch (e) { return window.SteamClient; } })();
    const TR = /^tr/i.test(document.documentElement.lang || navigator.language || ""), LANG = TR ? "tr-TR" : "en-US";
    const T = TR
        ? { name: "Ekran görüntüleri", title: "Bu oyundan ekran görüntüleri", hint: "İstediğin sırayla seç", add: (n) => (n ? n + " resim ekle" : "Ekle"), edit: "Düzenle", again: "Resmi düzenle", busy: (i, n) => i + " / " + n + " ekleniyor…", close: "Kapat", none: "Bu oyunda henüz ekran görüntün yok. Oyunda F12'ye basınca burada görünür.",
            fail: "Eklenemedi. Biraz sonra yeniden dene.", shot: (w) => "Ekran görüntüsü, " + w, now: "Şimdi", min: (n) => n + " dk önce", yesterday: "Dün" }
        : { name: "Screenshots", title: "Screenshots from this game", hint: "Pick them in the order you want", add: (n) => (n ? "Add " + n + (n === 1 ? " picture" : " pictures") : "Add"), edit: "Edit", again: "Edit picture", busy: (i, n) => "Adding " + i + " of " + n + "…", close: "Close", none: "No screenshots of this game yet. Press F12 in the game and they show up here.",
            fail: "Could not be added. Try again in a moment.", shot: (w) => "Screenshot, " + w, now: "Just now", min: (n) => n + " min ago", yesterday: "Yesterday" };
    /* Longest side of the copy that goes into the note; the screenshot on the disk stays as it is. */
    const SIDE = 1600, MOST = 300;

    function el(tag, cls, text) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }
    function svg(d) {
        const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path");
        s.setAttribute("viewBox", "0 0 24 24");
        s.setAttribute("aria-hidden", "true");
        p.setAttribute("d", d);
        s.append(p);
        return s;
    }
    const PICTURE = "M4 6h16v12H4ZM4 15l4.5-4.5 4 4 3-3L20 16M14.5 9.5h.01", CROSS = "M7 7l10 10M17 7L7 17", PEN = "M5 19l1-4L16 5l3 3L9 18Z";
    function button(cls, label, act) {
        const b = el("button", cls);
        b.type = "button";
        if (label) { b.title = label; b.setAttribute("aria-label", label); }
        /* The place of the cursor in the note must survive the click. */
        b.addEventListener("mousedown", (e) => e.preventDefault());
        b.addEventListener("click", (e) => { e.stopPropagation(); act(e); });
        return b;
    }

    /* What Steam's editor works with: its view, the store of the notes and the game they belong to. */
    function editorOf(pm) {
        /* The box itself is made by the editor, not by React; the search starts at the first element around it that is. */
        let at = pm, k;
        while (at && !(k = Object.keys(at).find((x) => x.startsWith("__reactFiber$")))) at = at.parentElement;
        const out = {};
        for (let f = at && at[k], n = 0; f && n < 200; f = f.return, n++) {
            const p = f.memoizedProps;
            if (!p || typeof p !== "object") continue;
            if (!out.view && p.view && p.view.state && typeof p.view.dispatch === "function") out.view = p.view;
            if (!out.parent && p.noteParent) out.parent = p.noteParent;
            const v = p.value && typeof p.value === "object" ? p.value : p;
            if (!out.store && v.store && typeof v.store.UploadImage === "function") out.store = v.store;
            if (out.view && out.parent && out.store) return out;
        }
        return null;
    }
    function idsOf(parent) {
        const ids = new Set();
        if (parent.appid) ids.add(String(parent.appid));
        else {
            try {
                for (const a of O.appStore.m_mapApps.values()) {
                    if (Number(a.appid) < 2147483648 || String(a.display_name).trim() !== String(parent.shortcut).trim()) continue;
                    ids.add(String(a.appid));
                    if (typeof a.GetGameID === "function") ids.add(String(a.GetGameID()));
                }
            } catch (e) {}
        }
        return ids;
    }
    async function shotsOf(parent) {
        const ids = idsOf(parent), all = await Client.Screenshots.GetAllLocalScreenshots();
        return all.filter((s) => s && s.strUrl && (ids.has(String(s.nAppID)) || ids.has(String(s.strGameID)))).sort((a, b) => b.nCreated - a.nCreated || b.hHandle - a.hHandle).slice(0, MOST);
    }
    const urlOf = (s) => "https://steamloopback.host/" + s.strUrl;
    const thumbOf = (s) => urlOf(s).replace(/([^/]+)$/, "thumbnails/$1");
    function when(sec) {
        const d = new Date(sec * 1000), now = new Date(), min = Math.floor((now - d) / 60000), day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), n = Math.round((day(now) - day(d)) / 864e5);
        if (min < 1) return T.now;
        if (min < 60) return T.min(min);
        if (n === 0) return d.toLocaleTimeString(LANG, { hour: "2-digit", minute: "2-digit" });
        if (n === 1) return T.yesterday;
        return d.toLocaleDateString(LANG, d.getFullYear() === now.getFullYear() ? { day: "numeric", month: "long" } : { day: "numeric", month: "short", year: "numeric" });
    }

    async function copyOf(s) {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 10000);
        try {
            const r = await fetch(urlOf(s), { signal: ctl.signal });
            if (!r.ok) throw new Error("screenshot " + r.status);
            const pic = await createImageBitmap(await r.blob()), k = Math.min(1, SIDE / Math.max(pic.width, pic.height)), c = document.createElement("canvas");
            c.width = Math.round(pic.width * k);
            c.height = Math.round(pic.height * k);
            const x = c.getContext("2d");
            x.imageSmoothingQuality = "high";
            x.drawImage(pic, 0, 0, c.width, c.height);
            pic.close();
            return await new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), "image/jpeg", 0.88));
        } finally { clearTimeout(t); }
    }
    /* Each picture goes in as soon as Steam has it: Steam throws away one that no note mentions. */
    async function add(ed, jobs, lines, tell) {
        const view = ed.view, dir = ed.store.DirectoryForNoteImages(ed.parent), many = jobs.length > 1;
        const doc = () => view.state.doc;
        const $to = view.state.selection.$to;
        let from = $to.depth ? $to.before(1) : doc().content.size, to = $to.depth ? $to.after(1) : from, first = 0;
        const block = $to.depth ? $to.node(1) : null;
        if (!block || block.type.name !== "paragraph" || block.content.size) from = to;
        for (let i = 0; i < jobs.length; i++) {
            tell(i + 1, jobs.length);
            const src = await ed.store.UploadImage(dir, await jobs[i]());
            if (!src) throw new Error("upload");
            const { nodes } = view.state.schema, words = (n) => nodes.paragraph.create(null, n ? view.state.schema.text(n + ". ") : undefined);
            const pic = nodes.paragraph.create(null, nodes.cloudimage.create({ src })), under = lines ? Array.from({ length: lines }, (_, n) => words(n + 1)) : [words(many ? i + 1 : 0)];
            const size = doc().content.size;
            if (from > size) from = to = size;
            view.dispatch(view.state.tr.replaceWith(from, Math.min(to, size), [pic, ...under]));
            if (!first) first = from + pic.nodeSize + under[0].nodeSize - 1;
            from = to = from + [pic, ...under].reduce((n, x) => n + x.nodeSize, 0);
        }
        const Sel = view.state.selection.constructor;
        try { if (typeof Sel.near === "function") view.dispatch(view.state.tr.setSelection(Sel.near(doc().resolve(first))).scrollIntoView()); } catch (e) {}
        view.focus();
    }

    let panel = null;
    function shut() {
        if (!panel) return;
        panel.remove();
        panel = null;
        const b = document.querySelector(".sd-shots-open");
        if (b) b.setAttribute("aria-expanded", "false");
    }
    async function open(pm) {
        if (panel) { shut(); return; }
        const ed = editorOf(pm);
        if (!ed) return;
        const p = panel = el("div", "sd-shots"), head = el("div", "sd-shots-head"), grid = el("div", "sd-shots-grid"), foot = el("div", "sd-shots-foot"), say = el("p");
        p.setAttribute("role", "dialog");
        p.setAttribute("aria-label", T.title);
        say.setAttribute("role", "status");
        say.textContent = T.hint;
        const x = button("sd-shots-x", T.close, shut);
        x.append(svg(CROSS));
        head.append(el("strong", "", T.title), x);
        let busy = false;
        const picked = [];
        const go = button("sd-shots-go", "", async () => {
            if (busy || !picked.length) return;
            busy = true;
            p.classList.add("is-busy");
            go.disabled = edit.disabled = true;
            try {
                await add(ed, picked.map((c) => () => copyOf(c.shot)), 0, (i, n) => { say.textContent = T.busy(i, n); });
                shut();
            } catch (e) {
                console.error("[BAHADEX NoteScreenshots]", e);
                busy = false;
                p.classList.remove("is-busy");
                say.textContent = T.fail;
                mark();
            }
        });
        const edit = button("sd-shots-edit", "", () => {
            if (busy || !picked.length) return;
            window.__sdPictureEditor.open(picked.map((c) => ({ url: urlOf(c.shot), thumb: thumbOf(c.shot) })), (jobs, lines, tell) => add(ed, jobs, lines, tell), (back) => { if (back) p.querySelector(".sd-shots-edit").focus({ preventScroll: true }); else shut(); });
        });
        edit.textContent = T.edit;
        const mark = () => {
            for (const c of grid.children) {
                const i = picked.findIndex((y) => y.cell === c);
                c.setAttribute("aria-pressed", String(i >= 0));
                c.querySelector("i").textContent = i >= 0 ? i + 1 : "";
            }
            go.textContent = T.add(picked.length);
            go.disabled = edit.disabled = !picked.length;
        };
        go.textContent = T.add(0);
        go.disabled = edit.disabled = true;
        foot.append(say);
        if (window.__sdPictureEditor) foot.append(edit);
        foot.append(go);
        p.append(head, grid, foot);
        p.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Escape") { e.preventDefault(); shut(); ed.view.focus(); } });
        const b = document.querySelector(".sd-shots-open");
        if (b) b.setAttribute("aria-expanded", "true");
        pm.parentElement.parentElement.append(p);
        let list = [];
        try { list = await shotsOf(ed.parent); } catch (e) { console.error("[BAHADEX NoteScreenshots]", e); }
        if (panel !== p) return;
        if (!list.length) { grid.replaceWith(el("p", "sd-shots-none", T.none)); foot.remove(); return; }
        for (const s of list) {
            const label = when(s.nCreated), c = button("sd-shots-pic", "", () => {
                if (busy) return;
                const i = picked.findIndex((y) => y.cell === c);
                if (i >= 0) picked.splice(i, 1); else picked.push({ cell: c, shot: s });
                say.textContent = T.hint;
                mark();
            }), box = el("span"), i = el("img");
            i.alt = "";
            i.loading = "lazy";
            i.decoding = "async";
            i.draggable = false;
            i.addEventListener("error", () => { if (i.src !== urlOf(s)) i.src = urlOf(s); }, { once: true });
            i.src = thumbOf(s);
            box.append(i, el("i"));
            c.setAttribute("aria-label", T.shot(label));
            c.append(box, el("small", "", label));
            grid.append(c);
        }
        mark();
    }

    /* A pencil on the picture opens it in the editor again. Steam throws the old one away when it next reads the note. */
    let pen = null, over = null;
    function away() {
        over = null;
        if (pen) pen.remove();
    }
    function nodeAt(view, img) {
        let at = -1;
        view.state.doc.descendants((n, pos) => {
            if (at >= 0) return false;
            if (n.type.name === "cloudimage") { const d = view.nodeDOM(pos); if (d && (d === img || d.contains(img))) at = pos; }
            return true;
        });
        return at;
    }
    async function redo() {
        const img = over, pm = img && img.closest(".ProseMirror"), ed = pm && editorOf(pm), at = ed ? nodeAt(ed.view, img) : -1;
        away();
        if (at < 0) return;
        const view = ed.view, node = view.state.doc.nodeAt(at), old = node.attrs.src;
        shut();
        window.__sdPictureEditor.open([{ url: img.currentSrc || img.src, thumb: img.src }], async (jobs, lines, tell) => {
            tell(1, 1);
            const src = await ed.store.UploadImage(ed.store.DirectoryForNoteImages(ed.parent), await jobs[0]());
            if (!src) throw new Error("upload");
            /* The note may have changed meanwhile, on another device for example. */
            let to = -1;
            view.state.doc.descendants((n, pos) => { if (n.type.name === "cloudimage" && n.attrs.src === old && (to < 0 || Math.abs(pos - at) < Math.abs(to - at))) to = pos; });
            if (to < 0) throw new Error("the picture is gone");
            view.dispatch(view.state.tr.setNodeMarkup(to, null, Object.assign({}, node.attrs, { src })));
        }, () => { try { view.focus(); } catch (e) {} }, true);
    }
    function hover(e) {
        const t = e.target;
        if (pen && pen.contains(t)) return;
        const img = t.localName === "img" && t.closest(".ProseMirror") ? t : null;
        if (img === over) return;
        if (!img || panel || !window.__sdPictureEditor || !img.naturalWidth) { away(); return; }
        const root = img.closest(".ProseMirror").parentElement.parentElement, a = img.getBoundingClientRect(), b = root.getBoundingClientRect(), page = img.closest(".ProseMirror").parentElement.getBoundingClientRect();
        if (a.width < 60 || a.height < 40) { away(); return; }
        over = img;
        if (!pen) {
            pen = button("sd-shots-pen", T.again, redo);
            pen.append(svg(PEN));
        }
        pen.style.left = Math.round(a.right - b.left - 40) + "px";
        pen.style.top = Math.round(Math.max(a.top, page.top) - b.top + 8) + "px";
        root.append(pen);
    }
    document.addEventListener("pointerover", hover, { passive: true });
    document.documentElement.addEventListener("pointerleave", away);
    document.addEventListener("scroll", away, { capture: true, passive: true });
    document.addEventListener("input", away, { capture: true, passive: true });
    window.addEventListener("resize", away, { passive: true });

    function place() {
        const pm = document.querySelector(".ProseMirror");
        if (!pm) { if (panel && !panel.isConnected) panel = null; return; }
        const root = pm.parentElement && pm.parentElement.parentElement, bar = root && root.firstElementChild, row = bar && !bar.contains(pm) && bar.querySelector("button") && bar.querySelector("button").parentElement;
        if (!row || row.querySelector(":scope > .sd-shots-open") || !editorOf(pm)) return;
        document.documentElement.classList.add("sd-notewin");
        const b = button("sd-shots-open", "", () => { const now = document.querySelector(".ProseMirror"); if (now) open(now); });
        b.setAttribute("aria-expanded", "false");
        b.title = T.name;
        b.append(svg(PICTURE), el("span", "", T.name));
        row.append(b);
    }

    /* Steam's Delete does nothing for a note it still calls unsaved, so that mark is taken off first. */
    function unmark(e) {
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        const b = e.target.closest && e.target.closest("button"), k = b && !/^sd-/.test(b.className) && Object.keys(b).find((x) => x.startsWith("__reactFiber$"));
        if (!k) return;
        let note = null, client = null;
        for (let f = b[k], n = 0; f && n < 400 && !client; f = f.return, n++) {
            const p = f.memoizedProps;
            if (!p || typeof p !== "object") continue;
            if (!note && n < 14 && p.note && p.note.id && "bDirty" in p) note = p.note;
            if (!note && n >= 14) return;
            if (p.client && typeof p.client.getQueryCache === "function") client = p.client;
        }
        if (!note || !note.not_persisted || !client) return;
        for (const q of client.getQueryCache().getAll()) {
            const d = q.state.data;
            if (q.queryKey[0] === "GameNotes" && Array.isArray(d) && d.some((x) => x && x.id === note.id)) client.setQueryData(q.queryKey, d.map((x) => { if (x.id !== note.id) return x; const y = Object.assign({}, x); delete y.not_persisted; return y; }));
        }
    }
    document.addEventListener("pointerdown", unmark, true);
    document.addEventListener("keydown", unmark, true);

    /* This file is loaded in every dialog window; all but the Notes window are left alone after a while. */
    let raf = 0;
    const mo = new MutationObserver((l) => {
        if (raf || !l.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && !/^sd-/.test(n.className)))) return;
        raf = requestAnimationFrame(() => { raf = 0; place(); });
    });
    mo.observe(document.documentElement, { subtree: true, childList: true });
    setTimeout(() => { if (!document.querySelector(".ProseMirror, .sd-shots-open")) mo.disconnect(); }, 20000);
    place();
})();
