/* Game page: Steam's own notes in the right column, read and written with Steam's functions. Setting "Game Notes". */
(function () {
    "use strict";
    if (window.__sdGameNotes) return;

    const O = (() => { try { return window.opener || window; } catch (e) { return window; } })();
    const root = document.documentElement;
    const LEFT = "._2aor4XVOYzN1PBSREk0UbO", RIGHT = "._1sZgBDTw5NH-yuVDZK1SUU";
    const TR = /^tr/i.test(root.lang || navigator.language || ""), LANG = TR ? "tr-TR" : "en-US";
    const T = TR
        ? { name: "Notlar", add: "Yeni not", write: "Not yaz", hint: "Nerede kaldın?", save: "Kaydet", cancel: "Vazgeç", edit: "Düzenle", editIn: "Steam Notlar'da düzenle", del: "Sil", gone: "Not silindi", undo: "Geri al", more: (n) => n + " not daha", less: "Daralt", all: "Bütün notlar",
            steam: "Steam Notlar'da aç", fail: "Kaydedilemedi. Steam çevrimdışı olabilir; yazdığın burada duruyor.", failDel: "Not silinemedi.", find: (n) => n + " notta ara", none: "Eşleşen not yok", renamed: (n, x) => "Eski adla (“" + x + "”) yazılmış " + n + " notun var. Buraya taşınsın mı?", move: "Taşı", moving: "Taşınıyor…", leave: "Kalsın", failMove: "Taşınamadı. Notların eski adın altında duruyor.", pic: "Resim", video: "Video", today: "Bugün", yesterday: "Dün" }
        : { name: "Notes", add: "New note", write: "Write a note", hint: "Where did you leave off?", save: "Save", cancel: "Cancel", edit: "Edit", editIn: "Edit in Steam Notes", del: "Delete", gone: "Note deleted", undo: "Undo", more: (n) => n + " more", less: "Show less", all: "All notes",
            steam: "Open in Steam Notes", fail: "Could not be saved. Steam may be offline; your text is still here.", failDel: "The note could not be deleted.", find: (n) => "Search " + n + " notes", none: "No matching notes", renamed: (n, x) => "You have " + (n === 1 ? "a note" : n + " notes") + " under this game's old name, “" + x + "”. Move " + (n === 1 ? "it" : "them") + " here?", move: "Move", moving: "Moving…", leave: "Leave", failMove: "Could not be moved. Your notes are still under the old name.", pic: "Picture", video: "Video", today: "Today", yesterday: "Yesterday" };
    const UNDO_MS = 6000;
    /* Up to FEW notes are shown whole; above that one line each. From FIND notes on they can be searched. */
    const FEW = 4, FIND = 8;
    /* EResult: there is no such file. */
    const NONE = 9;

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
    const PLUS = "M12 5.5v13M5.5 12h13", DOWN = "M6.5 9.5 12 15l5.5-5.5", UP = "M6.5 14.5 12 9l5.5 5.5", PEN = "M5 19l1-4L16 5l3 3L9 18Z", FIND_D = "M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0ZM15.5 15.5 20 20", BIN = "M5 7h14M9.5 7V5h5v2M7 7l1 12h8l1-12";
    function button(cls, label, act) {
        const b = el("button", cls);
        b.type = "button";
        if (label) { b.title = label; b.setAttribute("aria-label", label); }
        b.addEventListener("click", (e) => { e.stopPropagation(); act(e); });
        return b;
    }
    const path = () => { try { return O.SteamUIStore.WindowStore.MainWindowInstance.m_history.location.pathname; } catch (e) { return ""; } };
    const onGame = () => /^\/library\/app\/\d+\/?$/.test(path());
    const off = () => (window.sdCssVar ? window.sdCssVar("--sd-notes") : getComputedStyle(root).getPropertyValue("--sd-notes")).trim() === "off";

    /* Steam's own Notes section stays on the page, out of sight: it holds the store of the notes. */
    const fiberOf = (e) => { const k = Object.keys(e).find((x) => x.startsWith("__reactFiber$")); return k ? e[k] : null; };
    function lookIn(section) {
        const found = { section }, stack = [[(fiberOf(section) || {}).child, 0]];
        for (let n = 0; stack.length && n < 300; n++) {
            const [f, d] = stack.pop();
            if (!f) continue;
            const p = f.memoizedProps;
            if (p && typeof p === "object") {
                if (p.overview && p.overview.appid && !found.app) found.app = p.overview;
                if (p.store && typeof p.store.SaveGameNotes === "function" && typeof p.store.GetGameNotesList === "function") { found.store = p.store; found.spell = p.bSpellcheckEnabled !== false; }
            }
            if (found.store && found.app) return found;
            if (f.sibling) stack.push([f.sibling, d]);
            if (f.child && d < 14) stack.push([f.child, d + 1]);
        }
        return null;
    }
    let client = null;
    function clientFrom(section) {
        for (let f = fiberOf(section), n = 0; f && n < 400; f = f.return, n++) {
            const c = f.memoizedProps && f.memoizedProps.client;
            if (c && typeof c.getQueryCache === "function" && typeof c.setQueryData === "function") return c;
        }
        return null;
    }
    function find() {
        for (const s of document.querySelectorAll(LEFT + " > *, " + RIGHT + " > *")) {
            if (/^sd-/.test(s.className)) continue;
            const f = lookIn(s);
            if (f) return f;
        }
        return null;
    }

    /* cur: the game on the page. { app, store, parent, key, section, notes } */
    /* one: the note that is open in the list of lines; undefined for the newest, null for none. */
    let one, query = "", roll = null, finder = null;
    let cur = null, wrap = null, list = null, editor = null, opened = false, edit = null, gone = null, problem = "";
    const drafts = new Map();
    const parentOf = (a) => (a.BIsShortcut && a.BIsShortcut() ? { shortcut: String(a.display_name).trim() } : { appid: a.appid });
    const keyOf = (p) => ("appid" in p ? ["GameNotes", "NotesByAppID", p.appid] : ["GameNotes", "NotesForShortcut", p.shortcut]);
    const same = (a, b) => Array.isArray(a) && a.length === b.length && a.every((x, i) => x === b[i]);

    /* A new name hides a non-Steam game's notes, so names are kept: { appid: { n: names, skip: names left } }. */
    const NAMES = "sd-note-names-v1", MARK = "__sdOrig";
    const namesAll = () => { try { return JSON.parse(localStorage.getItem(NAMES) || "{}") || {}; } catch (e) { return {}; } };
    const namesSave = (all) => { try { localStorage.setItem(NAMES, JSON.stringify(all)); } catch (e) {} };
    const overview = (id) => { try { return O.appStore.GetAppOverviewByAppID(id); } catch (e) { return null; } };
    const shortcuts = () => { try { return Array.from(O.appStore.m_mapApps.values()).filter((a) => a.BIsShortcut && a.BIsShortcut()); } catch (e) { return []; } };
    function learn(apps) {
        const all = namesAll();
        let news = false;
        for (const a of apps) {
            const e = all[a.appid] || (all[a.appid] = { n: [] });
            /* The name of today last; before it the one Steam knows, where the theme shows another. */
            for (const x of [a[MARK] && a[MARK].n, a.display_name]) {
                const name = String(x || "").trim();
                if (!name || e.n[e.n.length - 1] === name) continue;
                if (x !== a.display_name && e.n.includes(name)) continue;
                e.n = e.n.filter((y) => y !== name).concat(name).slice(-6);
                news = true;
            }
        }
        if (news) namesSave(all);
    }
    /* Notes under an earlier name of this game, unless that name belongs to another game now. */
    async function lookBack(c) {
        const now = c.parent.shortcut, file = (x) => c.store.FilenameForNotes({ shortcut: x }).toLowerCase();
        learn([c.app]);
        const e = namesAll()[c.app.appid] || { n: [] }, taken = new Set(shortcuts().filter((a) => a.appid !== c.app.appid).map((a) => file(String(a.display_name).trim())));
        for (const name of e.n.slice().reverse()) {
            if (name === now || file(name) === file(now) || taken.has(file(name)) || (e.skip || []).includes(name)) continue;
            const p = { shortcut: name };
            try {
                const got = await O.SteamClient.GameNotes.GetNotes(c.store.FilenameForNotes(p), c.store.DirectoryForNoteImages(p));
                const list = got.result === 1 ? (JSON.parse(got.notes).notes || []).filter((n) => n && n.id && !blank(n)) : [];
                if (!list.length) continue;
                c.old = { name, parent: p, count: list.length, busy: false };
                if (cur === c) draw();
                return;
            } catch (x) { console.error("[BAHADEX GameNotes]", x); }
        }
    }
    function leaveOld() {
        const all = namesAll(), e = all[cur.app.appid] || (all[cur.app.appid] = { n: [] });
        e.skip = (e.skip || []).concat(cur.old.name);
        namesSave(all);
        cur.old = null;
        problem = "";
        draw();
    }
    /* The pictures lie in a folder with the old name: saved anew, and old notes go once the new ones are read back. */
    async function carry(c) {
        const G = O.SteamClient.GameNotes, from = c.old.parent, dir = c.store.DirectoryForNoteImages(c.parent), fileOld = c.store.FilenameForNotes(from), dirOld = c.store.DirectoryForNoteImages(from);
        const got = await G.GetNotes(fileOld, dirOld);
        if (got.result !== 1) throw new Error("GetNotes " + got.result);
        const old = (JSON.parse(got.notes).notes || []).filter((n) => n && n.id && !blank(n)), now = await patient(() => c.store.GetGameNotesList(c.parent)), paths = new Map();
        for (const n of old) {
            for (const m of String(n.content || "").matchAll(/notes_shortcut_[^"\]\s]+_images\/[a-f0-9]+\.[a-z]+/gi)) {
                if (paths.has(m[0])) continue;
                const res = await fetch("https://steamloopback.host/gamenotes/" + encodeURI(m[0]), { signal: AbortSignal.timeout(15000) });
                /* A picture that is gone already does not hold the notes back. */
                if (!res.ok) { paths.set(m[0], ""); continue; }
                const src = await c.store.UploadImage(dir, await res.blob());
                if (!src) throw new Error("upload");
                paths.set(m[0], src);
            }
        }
        const ids = new Set(now.map((n) => n.id)), moved = old.map((n) => {
            const x = Object.assign({}, n, { shortcut_name: c.parent.shortcut });
            delete x.not_persisted;
            while (ids.has(x.id)) x.id += "0";
            ids.add(x.id);
            for (const [a, b] of paths) if (b) x.content = x.content.split(a).join(b);
            return x;
        }), next = now.concat(moved);
        await patient(async () => { const a = await c.store.SaveGameNotes(c.parent, next); if (a !== 1) throw new Error("SaveNotes " + a); });
        await patient(async () => {
            const back = await G.GetNotes(c.store.FilenameForNotes(c.parent), dir), have = back.result === 1 ? JSON.parse(back.notes).notes || [] : [], pics = new Set(back.images || []);
            if (!moved.every((n) => have.some((x) => x.id === n.id && x.content === n.content)) || ![...paths.values()].every((x) => !x || pics.has(x))) throw new Error("not all there");
        });
        c.local = next;
        c.old = null;
        if (client) client.setQueryData(c.key, next);
        try {
            for (const i of got.images || []) await G.DeleteImage(i);
            await G.DeleteNotes(fileOld);
            if (client) client.removeQueries({ queryKey: keyOf(from) });
            await G.SyncToServer();
        } catch (e) { console.error("[BAHADEX GameNotes]", e); }
    }
    function moveOld() {
        const c = cur;
        if (!c || !c.old || c.old.busy) return;
        c.old.busy = true;
        problem = "";
        draw();
        line = line.then(() => carry(c)).catch((e) => {
            console.error("[BAHADEX GameNotes]", e);
            if (c.old) c.old.busy = false;
            if (cur === c) problem = T.failMove;
        }).then(() => { if (cur === c) draw(); });
    }
    function movedBar() {
        const d = el("div", "sd-notes-old"), row = el("div", "sd-notes-do"), say = el("p", "", problem), no = button("sd-notes-cancel", "", leaveOld), yes = button("sd-notes-save", "", moveOld);
        no.textContent = T.leave;
        yes.textContent = cur.old.busy ? T.moving : T.move;
        no.disabled = yes.disabled = cur.old.busy;
        say.setAttribute("role", "status");
        row.append(say, no, yes);
        d.append(el("p", "", T.renamed(cur.old.count, cur.old.name)), row);
        return d;
    }

    let drop = null;
    function follow() {
        if (drop || !client) return;
        drop = client.getQueryCache().subscribe((e) => {
            if (cur && e && e.type === "updated" && e.query && same(e.query.queryKey, cur.key)) soon();
        });
    }
    window.addEventListener("pagehide", () => { sweep(); if (drop) { try { drop(); } catch (e) {} drop = null; } });

    /* What Steam already holds in memory; until that has arrived, the copy on this computer. */
    function known() {
        const d = client && client.getQueryData(cur.key), all = Array.isArray(d) ? d : cur.local;
        return all && all.filter((n) => n && n.id && !blank(n));
    }
    /* Steam also saves a new note nobody has written in. It stays in Steam, but there is nothing of it to show. */
    const blank = (n) => !textOf(n.content).trim() && !/\[(img|cloudimg|video)[\s=\]]/i.test(n.content || "") && !titleOf(n);
    async function readLocal(c, n = 0) {
        try {
            const r = await O.SteamClient.GameNotes.GetNotes(c.store.FilenameForNotes(c.parent), c.store.DirectoryForNoteImages(c.parent));
            if (r.result !== 1 && r.result !== NONE && n < 5) { setTimeout(() => { if (cur === c) readLocal(c, n + 1); }, 500); return; }
            c.local = r.result === 1 ? (JSON.parse(r.notes).notes || []) : [];
        } catch (e) { c.local = []; }
        if (cur === c) draw();
    }

    /* Every change starts from a fresh copy, so a note written in the game meanwhile is kept. One change at a time. */
    let line = Promise.resolve();
    /* Steam refuses the file for a moment while it copies it to the cloud. */
    async function patient(fn) {
        for (let n = 0; ; n++) {
            try { return await fn(); } catch (e) { if (n >= 4) throw e; }
            await new Promise((go) => setTimeout(go, 400 * (n + 1)));
        }
    }
    function change(c, fn) {
        const run = async () => {
            const now = await patient(() => c.store.GetGameNotesList(c.parent)), next = fn(now.slice());
            if (!next) return;
            await patient(async () => {
                const r = await c.store.SaveGameNotes(c.parent, next);
                if (r !== 1) throw new Error("SaveNotes " + r);
            });
            c.local = next;
            if (client) client.setQueryData(c.key, (old) => next.concat((Array.isArray(old) ? old : []).filter((n) => n.not_persisted && !next.some((x) => x.id === n.id))));
        };
        const p = line.then(run, run);
        line = p.catch(() => {});
        return p;
    }

    /* Notes are kept as BBCode. */
    const TOKEN = /\\([\s\S])|\[(\/?)([a-z0-9*]+)((?:=|\s)[^\]]*)?\]|\r?\n/gi;
    const plain = (s) => !/\[(?!\/?p\])/i.test(String(s).replace(/\\[\s\S]/g, ""));
    function textOf(s) {
        let out = "", last = 0;
        s = String(s || "");
        for (const m of s.matchAll(TOKEN)) {
            out += s.slice(last, m.index);
            last = m.index + m[0].length;
            if (m[1] != null) out += m[1];
            else if (!m[3]) out += "\n";
            else if (m[2] && /^(p|h[1-5]|code)$/i.test(m[3])) out += "\n";
            else if (m[3] === "*") out += "\n";
        }
        return (out + s.slice(last)).replace(/\n+$/, "");
    }
    const toCode = (t) => String(t).replace(/\r/g, "").replace(/\s+$/, "").split("\n").map((l) => "[p]" + l.replace(/[[\\]/g, "\\$&") + "[/p]").join("");
    const TAGS = { p: "p", h1: "h4", h2: "h4", h3: "h4", h4: "h4", h5: "h4", b: "b", i: "i", u: "u", strike: "s", s: "s", list: "ul", olist: "ol", "*": "li", code: "pre", quote: "blockquote" };
    const BLOCK = /^(p|ul|ol|li|h4|pre|blockquote)$/;
    /* Pictures of a note come from Steam's own copy of it; anything else is only named. */
    function picture(args) {
        const f = /src="?(notes_[^"\]\s/]+_images\/[a-f0-9]+\.[a-z]+)"?/i.exec(args || ""), word = el("em", "sd-notes-pic", T.pic);
        if (!f) return word;
        const i = el("img");
        i.alt = T.pic;
        i.addEventListener("error", () => i.replaceWith(word), { once: true });
        i.src = "https://steamloopback.host/gamenotes/" + encodeURI(f[1]);
        return i;
    }
    function body(s) {
        const top = el("div", "sd-notes-text"), open = [top];
        const at = () => open[open.length - 1];
        const close = (tag) => { for (let i = open.length - 1; i > 0; i--) if (open[i].localName === tag) { open.length = i; return; } };
        let last = 0;
        s = String(s || "");
        const put = (t) => { if (t) at().append(t); };
        for (const m of s.matchAll(TOKEN)) {
            put(s.slice(last, m.index));
            last = m.index + m[0].length;
            if (m[1] != null) { put(m[1]); continue; }
            if (!m[3]) { if (at() !== top || top.lastChild) at().append(el("br")); continue; }
            const name = m[3].toLowerCase(), tag = TAGS[name];
            if (/^(img|cloudimg|video)$/.test(name)) { if (!m[2]) at().append(name === "cloudimg" ? picture(m[4]) : el("em", "sd-notes-pic", name === "video" ? T.video : T.pic)); continue; }
            if (!tag) continue;
            if (m[2]) { close(tag); continue; }
            if (tag === "li") close("li");
            const e = el(tag);
            at().append(e);
            open.push(e);
        }
        put(s.slice(last));
        for (const p of top.querySelectorAll("p")) if (!p.firstChild) p.append(el("br"));
        for (const b of top.querySelectorAll("br")) if (b.nextElementSibling && !b.nextSibling.data && BLOCK.test(b.nextElementSibling.localName)) b.remove();
        /* Empty lines around the text are left out. */
        const bare = (e) => e && e.localName === "p" && !e.textContent.trim() && !e.querySelector("img");
        while (bare(top.lastElementChild) && top.lastElementChild === top.lastChild) top.lastChild.remove();
        while (bare(top.firstElementChild) && top.firstElementChild === top.firstChild) top.firstChild.remove();
        return top;
    }
    /* Steam's list shows titles; a note written here is named after its first line. */
    function titleFor(t) {
        const l = (String(t).split("\n").find((x) => x.trim()) || "").trim();
        return l.length > 60 ? l.slice(0, 60).replace(/\s+\S*$/, "") + "…" : l;
    }
    let untitled = null;
    function titleOf(n) {
        const t = String(n.title || "").trim();
        if (untitled == null) { try { untitled = O.LocalizationManager.LocalizeString("#UserGameNotes_UntitledNote_Title") || ""; } catch (e) { untitled = ""; } }
        return !t || t === untitled || t === titleFor(textOf(n.content)) ? "" : t;
    }
    function when(sec) {
        const d = new Date(sec * 1000), day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), now = new Date(), n = Math.round((day(now) - day(d)) / 864e5);
        if (!(sec > 0)) return "";
        if (n <= 0) return T.today;
        if (n === 1) return T.yesterday;
        return d.toLocaleDateString(LANG, d.getFullYear() === now.getFullYear() ? { day: "numeric", month: "long" } : { day: "numeric", month: "long", year: "numeric" });
    }

    /* Steam's own notes window: for one note, or the list of the game. */
    let popups = null;
    async function popupsOf() {
        if (popups) return popups;
        const seen = new Set();
        for (const r of O.performance.getEntriesByType("resource")) {
            if (!/^https:\/\/steamloopback\.host\/[^?]+\.js(\?|$)/.test(r.name) || seen.has(r.name)) continue;
            seen.add(r.name);
            let s = "";
            try { s = await (await fetch(r.name, { signal: AbortSignal.timeout(15000) })).text(); } catch (e) { continue; }
            if (!/\bShowGameNotesPopup\(\w+,\w+,\w+\)\{/.test(s)) continue;
            const m = await O.Function("u", "return import(u)")(r.name);
            for (const k of Object.keys(m)) if (m[k] && typeof m[k] === "object" && typeof m[k].ShowGameNotesPopup === "function") return (popups = m[k]);
        }
        return null;
    }
    async function inSteam(id) {
        const c = cur;
        if (!c) return;
        try {
            const p = await popupsOf();
            if (p) { p.ShowGameNotesPopup(c.parent, c.app.display_name, id); return; }
        } catch (e) { console.error("[BAHADEX GameNotes]", e); }
    }

    function begin(note) {
        problem = "";
        edit = { id: note ? note.id : null, base: note ? note.content : "", text: note ? textOf(note.content) : drafts.get(String(cur.key)) || "" };
        editor = null;
        draw();
        const a = wrap && wrap.querySelector("textarea");
        if (a) { a.focus(); a.setSelectionRange(a.value.length, a.value.length); }
    }
    function end() {
        if (edit && !edit.id && cur) drafts.delete(String(cur.key));
        edit = editor = null;
        problem = "";
        draw();
        const b = wrap && wrap.querySelector(".sd-notes-add, .sd-notes-write");
        if (b) b.focus({ preventScroll: true });
    }
    function save() {
        const c = cur, e = edit;
        if (!c || !e || e.busy) return;
        const text = e.text.replace(/\s+$/, "");
        if (!text.trim() || (e.id && text === textOf(e.base))) { if (e.id || !text.trim()) end(); return; }
        e.busy = true;
        problem = "";
        draw();
        const content = toCode(text), now = Math.floor(Date.now() / 1000);
        change(c, (all) => {
            const i = e.id ? all.findIndex((n) => n.id === e.id) : -1;
            /* Changed or deleted elsewhere since the box was opened: both texts are kept. */
            if (i >= 0 && all[i].content === e.base) {
                const own = !titleOf(all[i]);
                all[i] = Object.assign({}, all[i], { content, time_modified: now }, own ? { title: titleFor(text) } : null);
                return all;
            }
            const n = Object.assign({}, c.store.NewNote(c.parent, titleFor(text)), { content });
            delete n.not_persisted;
            while (all.some((x) => x.id === n.id)) n.id += "0";
            return all.concat(n);
        }).then(() => { drafts.delete(String(c.key)); if (edit === e) { one = e.id || undefined; query = ""; finder = null; end(); } }, (x) => {
            console.error("[BAHADEX GameNotes]", x);
            e.busy = false;
            if (edit === e) { problem = T.fail; draw(); }
        });
    }
    /* A deleted note leaves Steam only when the time for Undo is over. */
    function sweep() {
        const g = gone;
        if (!g) return;
        clearTimeout(g.timer);
        gone = null;
        g.c.leaving = g.id;
        change(g.c, (all) => (all.some((n) => n.id === g.id) ? all.filter((n) => n.id !== g.id) : null)).catch((x) => {
            console.error("[BAHADEX GameNotes]", x);
            if (cur === g.c) problem = T.failDel;
        }).then(() => { g.c.leaving = null; if (cur === g.c) draw(); });
    }
    function remove(id) {
        sweep();
        problem = "";
        gone = { c: cur, id, timer: setTimeout(() => { sweep(); draw(); }, UNDO_MS) };
        draw();
        const b = wrap && wrap.querySelector(".sd-notes-undo");
        if (b) b.focus({ preventScroll: true });
    }

    function box() {
        if (editor && editor.isConnected) {
            editor.querySelector(".sd-notes-save").disabled = !!edit.busy;
            editor.querySelector("p").textContent = problem;
            return editor;
        }
        const e = edit, d = editor = el("div", "sd-notes-edit"), a = el("textarea"), foot = el("div", "sd-notes-do"), say = el("p", "", problem);
        a.value = e.text;
        a.rows = 2;
        a.spellcheck = cur.spell;
        a.placeholder = T.hint;
        a.setAttribute("aria-label", e.id ? T.edit : T.add);
        const fit = () => { a.style.height = "auto"; a.style.height = Math.min(a.scrollHeight + 2, 420) + "px"; };
        a.addEventListener("input", () => { e.text = a.value; if (!e.id && cur) drafts.set(String(cur.key), a.value); fit(); });
        a.addEventListener("keydown", (x) => {
            x.stopPropagation();
            if (x.isComposing) return;
            if (x.key === "Escape") { x.preventDefault(); end(); }
            if (x.key === "Enter" && (x.ctrlKey || x.metaKey)) { x.preventDefault(); save(); }
        });
        const no = button("sd-notes-cancel", "", end), yes = button("sd-notes-save", "", save);
        no.textContent = T.cancel;
        yes.textContent = T.save;
        yes.title = "Ctrl + Enter";
        say.setAttribute("role", "status");
        foot.append(say, no, yes);
        d.append(a, foot);
        requestAnimationFrame(fit);
        return d;
    }
    function foldLine(label, d) {
        const s = el("span", "sd-notes-fold", label);
        s.append(svg(d));
        return s;
    }
    function text(n) {
        const t = titleOf(n), out = [];
        if (t) out.push(el("strong", "sd-notes-title", t));
        out.push(body(n.content));
        return out;
    }
    function row(n) {
        const r = el("div", "sd-notes-row");
        if (gone && gone.id === n.id) {
            const u = button("sd-notes-undo", "", () => { clearTimeout(gone.timer); gone = null; draw(); });
            u.textContent = T.undo;
            r.classList.add("is-gone");
            r.append(el("span", "", T.gone), u);
            return r;
        }
        const foot = el("div", "sd-notes-foot");
        foot.append(el("span", "", when(n.time_modified || n.time_created)), acts(n));
        r.append(...text(n), foot);
        return r;
    }
    function acts(n) {
        const a = el("span", "sd-notes-acts"), here = plain(n.content);
        const pen = button("", here ? T.edit : T.editIn, () => { if (here) begin(n); else inSteam(n.id); }), bin = button("", T.del, () => remove(n.id));
        pen.append(svg(PEN));
        bin.append(svg(BIN));
        a.append(pen, bin);
        return a;
    }

    /* Letter by letter, so that a place in the plain text is the same place in the note. */
    const flat = (t) => Array.from({ length: t.length }, (_, i) => (t[i].normalize("NFD")[0] || t[i]).toLowerCase().replace("ı", "i")[0]).join("");
    const linesOf = (n) => [titleOf(n)].concat(textOf(n.content).split("\n")).map((l) => l.trim()).filter(Boolean);
    const isPicture = (n) => /\[(img|cloudimg)[\s=\]]/i.test(n.content || "");
    function hits(notes) {
        const q = flat(query.trim());
        return q ? notes.filter((n) => linesOf(n).some((l) => flat(l).includes(q))) : notes;
    }
    function marked(t, q) {
        const f = flat(t), out = document.createDocumentFragment();
        let at = 0;
        for (let i = q ? f.indexOf(q) : -1; i >= 0; i = f.indexOf(q, at)) {
            out.append(t.slice(at, i), el("mark", "", t.slice(i, i + q.length)));
            at = i + q.length;
        }
        out.append(t.slice(at));
        return out;
    }
    /* A line shows the first words of the note, or the place where the searched words stand. */
    function lineText(n) {
        const q = flat(query.trim()), all = linesOf(n), s = el("span", "sd-notes-words");
        let l = all[0] || (isPicture(n) ? T.pic : "");
        if (q && !flat(l.slice(0, 40)).includes(q)) {
            const hit = all.find((x) => flat(x).includes(q));
            if (hit) {
                const i = flat(hit).indexOf(q), from = i > 24 ? hit.lastIndexOf(" ", i - 14) + 1 : 0;
                l = (from ? "…" : "") + hit.slice(from);
            }
        }
        s.append(marked(l, q));
        return s;
    }
    function lineRow(n, open) {
        if (gone && gone.id === n.id) return row(n);
        const r = el("div", "sd-notes-line" + (open ? " is-open" : "")), side = el("span", "sd-notes-side", when(n.time_modified || n.time_created));
        side.append(svg(open ? UP : DOWN));
        const b = button("sd-notes-toggle", "", () => {
            one = open ? null : n.id;
            draw();
            const x = roll && roll.querySelector('[data-id="' + CSS.escape(n.id) + '"] .sd-notes-toggle');
            if (x) { x.focus({ preventScroll: true }); x.parentElement.scrollIntoView({ block: "nearest" }); }
        });
        r.dataset.id = n.id;
        b.setAttribute("aria-expanded", String(open));
        if (!open) { b.append(lineText(n), side); r.append(b); return r; }
        const whole = el("div", "sd-notes-whole"), q = flat(query.trim());
        whole.append(...text(n));
        if (q) {
            const w = document.createTreeWalker(whole, NodeFilter.SHOW_TEXT), all = [];
            while (w.nextNode()) if (flat(w.currentNode.data).includes(q)) all.push(w.currentNode);
            all.forEach((x) => x.replaceWith(marked(x.data, q)));
        }
        b.setAttribute("aria-label", T.less);
        b.append(side);
        r.append(whole, b, acts(n));
        return r;
    }
    function search(n) {
        if (finder && finder.isConnected) { finder.firstElementChild.nextElementSibling.placeholder = T.find(n); return finder; }
        const d = finder = el("label", "sd-notes-find"), i = el("input");
        i.type = "text";
        i.value = query;
        i.placeholder = T.find(n);
        i.setAttribute("aria-label", T.find(n));
        i.spellcheck = false;
        i.addEventListener("input", () => { query = i.value; one = query.trim() ? null : undefined; draw(); if (roll) roll.scrollTop = 0; });
        i.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Escape" && i.value) { e.preventDefault(); i.value = ""; i.dispatchEvent(new Event("input")); }
            if (e.key === "ArrowDown") { const b = roll && roll.querySelector("button"); if (b) { e.preventDefault(); b.focus(); } }
        });
        d.append(svg(FIND_D), i);
        return d;
    }
    function fold(to) {
        opened = to;
        one = undefined;
        query = "";
        finder = null;
        draw();
        const b = wrap && wrap.querySelector(to ? ".sd-notes-less" : ".sd-notes-last");
        if (b) b.focus({ preventScroll: true });
    }

    function shell() {
        const w = el("div", "sd-notes"), h = el("h2", "_3A_c3YHYd4YIjA8Y-olnPl Reset _1Q2q_tQ9_Eq8YdEHNAHS3F sd-notes-head"), lab = el("div", "_1SQ30LQnUhED7sXI79rmas");
        lab.append(el("div", "_3i0kopAostOz2IDi9HqmeN", T.name));
        h.append(lab);
        const add = button("sd-notes-add", T.add, () => begin(null));
        add.append(svg(PLUS));
        list = el("div", "sd-notes-card");
        w.append(h, add, list);
        return w;
    }
    function draw() {
        if (!cur) return;
        const all = known();
        if (!all) return;
        const notes = all.filter((n) => n.id !== cur.leaving).sort((a, b) => (b.time_modified || 0) - (a.time_modified || 0) || (b.time_created || 0) - (a.time_created || 0));
        const left = notes.filter((n) => !gone || n.id !== gone.id);
        const mark = JSON.stringify([notes.map((n) => [n.id, n.time_modified, n.title, n.content]), opened, one === undefined ? 0 : one, query, cur.old && [cur.old.name, cur.old.count, cur.old.busy], edit && [edit.id, !!edit.busy], gone && gone.id, problem, when(Date.now() / 1000 - 1), new Date().getDate()]);
        if (!wrap) wrap = shell();
        if (list.dataset.mark === mark && (!edit || (editor && editor.isConnected))) { seat(); return; }
        list.dataset.mark = mark;
        const had = [editor, finder].some((x) => x && x.contains(document.activeElement)) ? document.activeElement : null;
        const parts = [];
        let scroll = 0;
        if (cur.old) parts.push(movedBar());
        if (edit && !edit.id) parts.push(box());
        if (!notes.length && !edit) {
            const b = button("sd-notes-write", "", () => begin(null));
            b.append(svg(PLUS), T.write);
            parts.push(b);
        } else if (notes.length && !opened && left.length && !(edit && edit.id)) {
            const n = left[0], b = button("sd-notes-last", "", () => fold(true)), foot = el("span", "sd-notes-foot");
            b.setAttribute("aria-expanded", "false");
            foot.append(el("span", "", when(n.time_modified || n.time_created)), foldLine(left.length > 1 ? T.more(left.length - 1) : "", DOWN));
            b.append(...text(n), foot);
            b.querySelectorAll("p").forEach((p) => { if (!p.textContent && !p.querySelector("img")) p.remove(); });
            parts.push(b);
        } else if (notes.length) {
            const lines = notes.length > FEW, found = lines ? hits(notes) : notes, at = roll && roll.isConnected ? roll.scrollTop : 0;
            const open = one === undefined && !query.trim() && left[0] ? left[0].id : one;
            roll = el("div", "sd-notes-roll");
            for (const n of found) roll.append(edit && edit.id === n.id ? box() : lines ? lineRow(n, n.id === open) : row(n));
            if (!found.length) roll.append(el("p", "sd-notes-problem", T.none));
            if (notes.length >= FIND) parts.push(search(notes.length));
            parts.push(roll);
            scroll = at;
            const end = el("div", "sd-notes-end"), s = button("", "", () => inSteam()), less = button("sd-notes-less", "", () => fold(false));
            s.textContent = T.steam;
            less.setAttribute("aria-expanded", "true");
            less.append(foldLine(T.less, UP));
            end.append(s, less);
            parts.push(end);
        }
        if (problem && !edit && !cur.old) parts.push(el("p", "sd-notes-problem", problem));
        list.replaceChildren(...parts);
        if (scroll) roll.scrollTop = scroll;
        wrap.classList.toggle("is-bare", !!edit || !notes.length);
        if (had && had.isConnected) had.focus({ preventScroll: true });
        seat();
    }
    /* First in the column, or after the play times. The box behind them stays next to them (ReviewScores.js). */
    function seat() {
        const col = document.querySelector(RIGHT);
        if (!col) return;
        const times = col.querySelector(":scope > .sd-progress");
        if (wrap.parentElement === col) {
            let e = wrap.previousElementSibling, after = !times;
            while (e && /^sd-/.test(e.className)) { if (e === times) after = true; e = e.previousElementSibling; }
            if (!e && after) return;
        }
        const had = wrap.contains(document.activeElement) ? document.activeElement : null;
        if (times) (times.nextElementSibling && times.nextElementSibling.matches(".sd-reviews") ? times.nextElementSibling : times).after(wrap); else col.insertBefore(wrap, col.firstChild);
        if (had) had.focus({ preventScroll: true });
    }

    function leave() {
        sweep();
        if (cur && cur.section) cur.section.classList.remove("sd-notes-steam");
        if (wrap) wrap.remove();
        cur = wrap = list = editor = edit = roll = finder = null;
        one = undefined;
        query = "";
        opened = false;
        problem = "";
    }
    let raf = 0;
    const soon = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; place(); }); };
    function place() {
        if (!onGame() || off()) { if (cur) leave(); return; }
        const id = Number(path().split("/")[3]);
        if (cur && cur.app.appid === id && cur.parent.shortcut != null) {
            const a = overview(id);
            if (a && String(a.display_name).trim() !== cur.parent.shortcut) leave();
        }
        if (cur && cur.app.appid === id && cur.section.isConnected) { if (!cur.section.classList.contains("sd-notes-steam")) cur.section.classList.add("sd-notes-steam"); draw(); return; }
        const f = find();
        if (f && f.app.appid === id) f.app = overview(id) || f.app;
        if (!f || f.app.appid !== id) { if (cur && cur.app.appid !== id) leave(); return; }
        client = client || clientFrom(f.section);
        follow();
        if (cur && cur.app.appid === id) { cur.section = f.section; f.section.classList.add("sd-notes-steam"); draw(); return; }
        leave();
        const parent = parentOf(f.app);
        cur = { app: f.app, store: f.store, parent, key: keyOf(parent), section: f.section, spell: f.spell, local: null, leaving: null, old: null };
        f.section.classList.add("sd-notes-steam");
        if (drafts.get(String(cur.key))) edit = { id: null, base: "", text: drafts.get(String(cur.key)) };
        if (known()) draw(); else readLocal(cur);
        if (parent.shortcut != null) lookBack(cur);
    }

    new MutationObserver((l) => {
        if (!onGame()) { if (!cur) return; soon(); return; }
        for (const m of l) {
            if (wrap && wrap.contains(m.target)) continue;
            for (const n of m.addedNodes) if (n.nodeType === 1 && n !== wrap) { if (!cur || !wrap || !wrap.isConnected || !cur.section.isConnected) soon(); return; }
        }
    }).observe(document.body, { subtree: true, childList: true });
    try { O.SteamUIStore.WindowStore.MainWindowInstance.m_history.listen(soon); } catch (e) {}
    document.addEventListener("sd-setting", (e) => {
        if (!e.detail || e.detail.name !== "Game Notes") return;
        [60, 400, 1200].forEach((ms) => setTimeout(place, ms));
    });
    setInterval(() => { if (!document.hidden && onGame()) place(); }, 2000);

    /* Names are noted down once Steam has settled, so a later change is seen even if the game's page was never open. */
    setTimeout(() => learn(shortcuts()), 20000);
    window.__sdGameNotes = { place };
    place();
})();
