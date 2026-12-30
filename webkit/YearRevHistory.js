/* Year in Review: reads your purchase history, only when you ask for it. */
(function main(n) {
  "use strict";
  if (window.__sdYrHist) return;
  if (location.search.indexOf("sd_yr=1") < 0) return;

  function sdBus() {
    if (window.__sdBV) return window.__sdBV;
    const bv = window.SteamClient && window.SteamClient.BrowserView;
    if (!bv || typeof bv.PostMessageToParent !== "function" || typeof bv.RegisterForMessageFromParent !== "function") return null;
    const subs = new Set();
    try {
      bv.RegisterForMessageFromParent((msg, raw) => subs.forEach((f) => { try { f(msg, raw); } catch (e) {} }));
    } catch (e) { return null; }
    return (window.__sdBV = { on(f) { subs.add(f); return () => subs.delete(f); }, post(m, d) { bv.PostMessageToParent(m, d); } });
  }

  const bus = sdBus();
  if (!bus) { if (!(n > 100)) setTimeout(() => main((n || 0) + 1), 100); return; }
  window.__sdYrHist = true;

  const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  function parseDate(s) {
    const t = String(s || "").replace(/\s+/g, " ").trim();
    let m = /^(\d{1,2})\s+([A-Za-z]{3}),?\s+(\d{4})$/.exec(t);
    if (m && MONTHS[m[2].toLowerCase()] != null) {
      const y = +m[3], mo = MONTHS[m[2].toLowerCase()], d = +m[1];
      return { y, mo, d, ts: Math.floor(Date.UTC(y, mo, d, 12) / 1000) };
    }
    m = /^([A-Za-z]{3})\s+(\d{1,2}),?\s+(\d{4})$/.exec(t);
    if (m && MONTHS[m[1].toLowerCase()] != null) {
      const y = +m[3], mo = MONTHS[m[1].toLowerCase()], d = +m[2];
      return { y, mo, d, ts: Math.floor(Date.UTC(y, mo, d, 12) / 1000) };
    }
    return null;
  }

  function parseMoney(s) {
    const raw = String(s || "").replace(/\s+/g, " ").trim();
    if (!raw) return null;
    const neg = /^-/.test(raw);
    const curM = raw.match(/\b(USD|EUR|GBP|TRY|TL|CAD|AUD|RUB|BRL|JPY|KRW|PLN|CHF|UAH|CNY|INR|MXN|ARS|CLP|PEN|COP|ZAR|SAR|AED|KWD|QAR|NZD|SGD|HKD|TWD|THB|MYR|IDR|PHP|VND|NOK|SEK|DKK)\b/);
    const symM = raw.match(/[$€£₺¥₹₩₴₫₱฿]/);
    let cur = curM ? curM[1] : (symM ? ({ "$": "USD", "€": "EUR", "£": "GBP", "₺": "TRY", "¥": "JPY", "₹": "INR", "₩": "KRW", "₴": "UAH", "₫": "VND", "₱": "PHP", "฿": "THB" }[symM[0]] || "") : "");
    if (cur === "TL") cur = "TRY";
    const numM = raw.match(/[\d.,]+/);
    if (!numM) return null;
    let n = numM[0];
    if (n.indexOf(",") >= 0 && n.indexOf(".") >= 0) {
      n = n.lastIndexOf(",") > n.lastIndexOf(".") ? n.replace(/\./g, "").replace(",", ".") : n.replace(/,/g, "");
    } else if (n.indexOf(",") >= 0) {
      const parts = n.split(",");
      n = parts[parts.length - 1].length === 2 ? n.replace(",", ".") : n.replace(/,/g, "");
    }
    const v = parseFloat(n);
    if (!isFinite(v)) return null;
    return { v: neg ? -v : v, cur };
  }

  function parseRows(doc) {
    const rows = [];
    doc.querySelectorAll(".wallet_table_row").forEach((tr) => {
      const dt = parseDate(tr.querySelector(".wht_date")?.textContent || "");
      if (!dt) return;
      const typeDiv = tr.querySelector(".wht_type > div:first-child");
      const kindRaw = (typeDiv ? typeDiv.textContent : tr.querySelector(".wht_type")?.textContent || "").replace(/\s+/g, " ").trim();
      let kind = "other";
      if (/^Gift Purchase$/i.test(kindRaw)) kind = "gift";
      else if (/^Purchase$/i.test(kindRaw)) kind = "purchase";
      else if (/^Refund$/i.test(kindRaw)) kind = "refund";
      else if (/Market/i.test(kindRaw)) kind = "market";
      else if (/In-Game/i.test(kindRaw)) kind = "ingame";
      else if (/Wallet/i.test(kindRaw)) kind = "wallet";

      const items = [];
      const itCell = tr.querySelector(".wht_items");
      if (itCell) {
        const divs = [...itCell.children].filter((c) => c.tagName === "DIV" && !c.classList.contains("wth_payment"));
        if (divs.length) {
          divs.forEach((d) => {
            const clone = d.cloneNode(true);
            clone.querySelectorAll(".wht_gift_sent, .wth_payment, span.wht_gift_icon").forEach((x) => x.remove());
            const txt = clone.textContent.replace(/Gift sent to[\s\S]*$/i, "").replace(/\s+/g, " ").trim();
            if (txt) items.push(txt);
          });
        } else {
          const txt = itCell.textContent.replace(/\s+/g, " ").trim();
          if (txt) items.push(txt);
        }
      }

      const bp = tr.querySelector(".wht_base_price");
      let disc = null, orig = null, fin = null;
      if (bp) {
        const dpEl = bp.querySelector(".wht_discount_pct");
        const opEl = bp.querySelector(".wht_original_price");
        const fpEl = bp.querySelector(".wht_discounted_price");
        if (dpEl) {
          const dm = dpEl.textContent.match(/-?(\d+)\s*%/);
          if (dm) disc = parseInt(dm[1], 10);
        }
        if (opEl) orig = parseMoney(opEl.textContent);
        if (fpEl) fin = parseMoney(fpEl.textContent);
        if (!fin && !orig) {
          const plain = parseMoney(bp.textContent);
          if (plain) { fin = plain; orig = plain; disc = 0; }
        }
      }

      const tax = parseMoney(tr.querySelector(".wht_tax")?.textContent || "");
      const totCell = tr.querySelector(".wht_total");
      const isCredit = !!(totCell && /Credit/i.test(totCell.textContent || ""));
      const totFirst = totCell ? (totCell.querySelector("div:first-child")?.textContent || totCell.textContent) : "";
      const total = parseMoney(totFirst);
      const oc = tr.getAttribute("onclick") || "";
      const tm = oc.match(/transid=(\d+)/);

      rows.push({
        y: dt.y, mo: dt.mo, d: dt.d, ts: dt.ts,
        kind, items,
        disc,
        orig: orig ? orig.v : null,
        fin: fin ? fin.v : null,
        tax: tax ? tax.v : 0,
        tot: total ? total.v : 0,
        cur: (total && total.cur) || (fin && fin.cur) || (orig && orig.cur) || "",
        credit: isCredit,
        tid: tm ? tm[1] : ""
      });
    });
    return rows;
  }

  function parseReceipt(doc) {
    const out = [];
    doc.querySelectorAll(".purchase_line_items > div").forEach((div) => {
      const name = (div.querySelector(".purchase_detail_field")?.textContent || "").replace(/\s+/g, " ").trim();
      const valTxt = (div.querySelector(".refund_value")?.textContent || "").replace(/\s+/g, " ").trim();
      const m = parseMoney(valTxt);
      if (name && m) out.push({ n: name, v: m.v, cur: m.cur });
    });
    return out;
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function fetchWithTimeout(url, opts, ms) {
    const o = Object.assign({}, opts || {});
    if (typeof AbortSignal !== "undefined" && AbortSignal.timeout) o.signal = AbortSignal.timeout(ms || 12000);
    return fetch(url, o);
  }

  async function runHistory() {
    const params = new URLSearchParams(location.search);
    const minYear = parseInt(params.get("minYear") || String(new Date().getFullYear()), 10) || new Date().getFullYear();
    const reqId = params.get("rid") || "";
    const all = parseRows(document);
    let cursor = typeof window.g_historyCursor === "object" ? window.g_historyCursor : null;
    const sid = typeof window.g_sessionID === "string" ? window.g_sessionID : "";
    let pages = 0;

    while (cursor && sid && pages < 140) {
      const oldest = all.length ? all[all.length - 1].y : 9999;
      if (oldest < minYear) break;
      pages++;
      bus.post("sd-yr-hist", JSON.stringify({ rid: reqId, op: "progress", year: oldest < 9999 ? oldest : new Date().getFullYear(), page: pages, minYear }));
      const body = new URLSearchParams();
      for (const k of Object.keys(cursor)) body.append("cursor[" + k + "]", String(cursor[k]));
      body.append("sessionid", sid);
      body.append("l", "english");
      try {
        const r = await fetchWithTimeout("https://store.steampowered.com/account/AjaxLoadMoreHistory/", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
          body: body.toString()
        }, 12000);
        if (r.status === 429) { await sleep(1500); break; }
        if (!r.ok) break;
        const j = await r.json();
        if (!j || !j.html) break;
        const d = new DOMParser().parseFromString("<table><tbody>" + j.html + "</tbody></table>", "text/html");
        const more = parseRows(d);
        if (!more.length) break;
        all.push(...more);
        cursor = j.cursor || null;
        await sleep(160);
      } catch (e) { break; }
    }

    const filtered = all.filter((r) => r.y >= minYear);
    bus.post("sd-yr-hist", JSON.stringify({ rid: reqId, op: "history", ok: true, rows: filtered }));
  }

  async function runReceipts() {
    const params = new URLSearchParams(location.search);
    const reqId = params.get("rid") || "";
    const firstTid = params.get("transid") || "";
    const extra = (params.get("more") || "").split(",").map((s) => s.trim()).filter((s) => /^\d+$/.test(s));
    const map = {};
    if (firstTid) {
      const parsed = parseReceipt(document);
      if (parsed.length) map[firstTid] = parsed;
    }
    let stopped429 = false;
    let doneCnt = firstTid ? 1 : 0;
    const totCnt = doneCnt + extra.length;
    for (const tid of extra) {
      if (map[tid]) continue;
      await sleep(180);
      try {
        const r = await fetchWithTimeout("https://help.steampowered.com/en/wizard/HelpWithTransaction?transid=" + encodeURIComponent(tid), { credentials: "include" }, 12000);
        if (r.status === 429) { stopped429 = true; break; }
        if (!r.ok) continue;
        const html = await r.text();
        const d = new DOMParser().parseFromString(html, "text/html");
        const parsed = parseReceipt(d);
        if (parsed.length) map[tid] = parsed;
        doneCnt++;
        bus.post("sd-yr-hist", JSON.stringify({ rid: reqId, op: "rprog", done: doneCnt, total: totCnt }));
      } catch (e) {}
    }
    bus.post("sd-yr-hist", JSON.stringify({ rid: reqId, op: "receipts", ok: true, map, stopped429 }));
  }

  function start() {
    if (/^https:\/\/store\.steampowered\.com\/account\/history/i.test(location.href)) runHistory();
    else if (/^https:\/\/help\.steampowered\.com\/.*HelpWithTransaction/i.test(location.href)) runReceipts();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
