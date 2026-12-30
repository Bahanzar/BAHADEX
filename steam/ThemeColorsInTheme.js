/* Moves the colour picker under the theme setting. */
(function () {
    "use strict";
    if (window.__sdThemeColors) return;
    window.__sdThemeColors = true;

    const O = (() => { try { return window.opener || null; } catch (e) { return null; } })();
    if (!O) return;

    const PATCH = String.raw`
        const THEME = "BAHADEX", ACCENT_VAR = "--accent-custom";
        const NAMES = ["RenderThemeEditor", "RenderColorComponent", "UpdateLocalCondition"];
        const P = Mk.prototype;
        const CSS = ".sd-accent-pick{margin:-4px 0 6px 18px}" +
            ".sd-accent-pick .Field{padding-top:6px!important;padding-bottom:6px!important;min-height:0!important}" +
            ".sd-accent-pick .FieldDescription{display:none!important}" +
            ".sd-accent-pick .FieldLabel{font-size:12px!important;opacity:.8}";
        const ours = (i) => { try { return i.props.theme.data.name === THEME; } catch (e) { return false; } };
        const cond = (i) => { try { return window.PLUGIN_LIST.core.conditionals[i.props.theme.native] || {}; } catch (e) { return {}; } };
        const showAccent = (i) => cond(i)["Accent Color"] === "Custom";

        function element(tpl, type, key, props) { return Object.assign({}, tpl, { type, key, props }); }

        function reshape(i, el) {
            let host = el, parent = null, at = -1;
            if (!(host && host.props && host.props.pages)) {
                const kids = el && el.props && el.props.children;
                const list = Array.isArray(kids) ? kids : [kids];
                at = list.findIndex((k) => k && k.props && k.props.pages);
                if (at < 0) return el;
                parent = el; host = list[at];
            }
            const pages = host.props.pages, sep = pages.indexOf("separator");
            if (sep < 0 || !pages[sep + 1]) return el;
            const colors = pages[sep + 1];
            const rest = pages.filter((p, n) => n !== sep && n !== sep + 1);
            const t = rest.findIndex((p) => p && p.title === "Theme");
            const body = t >= 0 ? rest[t].content : null;
            const pick = colors.content && colors.content.props && colors.content.props.children;
            if (body && body.props && pick) {
                const kids = [].concat(body.props.children);
                const raw = i.__sdRaw_RenderColorComponent;
                if (showAccent(i) && i.__sdAccent && raw) {
                    const at = kids.findIndex((k) => k && (k.key === "Accent Color" || (k.props && k.props.condition === "Accent Color")));
                    const slot = element(el, "div", "sd-accent-pick", { className: "sd-accent-pick", children: element(el, raw, "sd-acc", { color: i.__sdAccent, index: 0 }) });
                    kids.splice(at >= 0 ? at + 1 : kids.length, 0, slot);
                }
                kids.push(element(el, "style", "sd-colors-style", { children: CSS }));
                kids.push(element(el, "div", "sd-colors", { className: "sd-colors", style: { display: "none" }, children: Object.assign({}, pick, { key: "sd-colors-list" }) }));
                rest[t] = { title: rest[t].title, content: Object.assign({}, body, { props: Object.assign({}, body.props, { children: kids }) }) };
            }
            const host2 = Object.assign({}, host, { props: Object.assign({}, host.props, { pages: rest }) });
            if (!parent) return host2;
            const kids = Array.isArray(parent.props.children) ? parent.props.children.slice() : [parent.props.children];
            kids[at] = host2;
            return Object.assign({}, parent, { props: Object.assign({}, parent.props, { children: Array.isArray(parent.props.children) ? kids : kids[0] }) });
        }

        function wrap(i, name, fn) {
            if (name === "RenderThemeEditor") return function () {
                const el = fn.apply(this, arguments);
                if (!ours(i)) return el;
                try { i.__sdTpl = el; return reshape(i, el); } catch (e) { return el; }
            };
            if (name === "RenderColorComponent") return function (p) {
                if (ours(i) && p && p.color && p.color.color === ACCENT_VAR) {
                    const first = !i.__sdAccent;
                    i.__sdAccent = p.color;
                    if (first) setTimeout(() => { try { i.forceUpdate(); } catch (e) {} }, 0);
                    return null;
                }
                return i.__sdTpl ? element(i.__sdTpl, fn, p && p.index != null ? p.index : null, p) : fn(p);
            };
            if (name === "UpdateLocalCondition") return function (c, v) {
                return Promise.resolve(fn.apply(this, arguments)).then((r) => {
                    if (r && ours(i) && (c === "Theme" || c === "Accent Color")) {
                        setTimeout(() => { try { i.forceUpdate(); } catch (e) {} }, 60);
                    }
                    return r;
                });
            };
            return fn;
        }

        if (!P.__sdPatched) {
            P.__sdPatched = true;
            for (const name of NAMES) {
                Object.defineProperty(P, name, {
                    configurable: true,
                    get() { return this["__sd_" + name]; },
                    set(fn) { this["__sdRaw_" + name] = fn; this["__sd_" + name] = typeof fn === "function" ? wrap(this, name, fn) : fn; },
                });
            }
        }
        if (inst && !inst.__sdDone) {
            inst.__sdDone = true;
            for (const name of NAMES) {
                if (!Object.prototype.hasOwnProperty.call(inst, name)) continue;
                const fn = inst[name];
                delete inst[name];
                inst[name] = fn;
            }
            try { inst.forceUpdate(); } catch (e) {}
        }
    `;

    let patch = null;
    try { patch = O.__sdThemeColorsPatch || (O.__sdThemeColorsPatch = new O.Function("Mk", "inst", PATCH)); } catch (e) { return; }

    function editorOf(node) {
        const k = Object.keys(node).find((x) => x.indexOf("__reactFiber") === 0);
        let f = k ? node[k] : null;
        for (let n = 0; f && n < 40; n++, f = f.return) {
            const s = f.stateNode;
            if (s && typeof s === "object" && s.RenderColorsOpts && s.props && s.props.theme) return { Mk: f.type, inst: s };
        }
        return null;
    }

    let patched = false, looking = false;
    function look() {
        if (patched) return true;
        const ed = document.querySelector(".MillenniumDesktopSidebar_Editor");
        if (!ed || ed.__sdSeen) return false;
        const found = editorOf(ed);
        if (!found) return false;
        ed.__sdSeen = true;
        try { patch(found.Mk, found.inst); } catch (e) { return false; }
        patched = true;
        ["pointerup", "keyup"].forEach((ev) => document.removeEventListener(ev, onInput, true));
        return true;
    }

    const LOOK_AT = [60, 150, 300, 600, 1000, 1500];
    function onInput() {
        if (patched || looking) return;
        looking = true;
        const t0 = performance.now();
        let i = 0;
        const step = () => {
            if (look() || i >= LOOK_AT.length) { looking = false; return; }
            setTimeout(step, Math.max(0, LOOK_AT[i++] - (performance.now() - t0)));
        };
        setTimeout(step, 16);
    }

    if (look()) return;
    ["pointerup", "keyup"].forEach((ev) => document.addEventListener(ev, onInput, { capture: true, passive: true }));
})();
