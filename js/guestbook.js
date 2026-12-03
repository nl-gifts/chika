// Guestbook storage: Google Form (write) + Google Sheet (read).
// Falls back to this device's localStorage when the links are not set yet.
window.GB = (function () {
  const C = window.CONTENT || {};
  const cfg = C.guestbook || {};
  const PENDING_KEY = "gb_pending_v1_" + (C.repo || C.name || "site");

  function parseConfig() {
    const link = (cfg.prefilledLink || "").trim();
    const sheet = (cfg.sheetLink || "").trim();
    if (!link || !sheet) return null;
    const formMatch = link.match(/forms\/d\/e\/([^/]+)/);
    const sheetMatch = sheet.match(/spreadsheets\/d\/([^/]+)/);
    if (!formMatch || !sheetMatch) return null;
    const fields = {};
    const query = link.split("?")[1] || "";
    new URLSearchParams(query).forEach((value, key) => {
      if (key.startsWith("entry.")) fields[value.trim().toUpperCase()] = key;
    });
    if (!fields.PAGE || !fields.NAME || !fields.MESSAGE) return null;
    return { formId: formMatch[1], sheetId: sheetMatch[1], fields };
  }
  const conf = parseConfig();

  function readPending() {
    try { return JSON.parse(localStorage.getItem(PENDING_KEY) || "[]"); } catch (e) { return []; }
  }
  function writePending(list) {
    try { localStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(-200))); } catch (e) {}
  }

  function parseGvizDate(v) {
    const m = /Date\((\d+),(\d+),(\d+)(?:,(\d+),(\d+),(\d+))?\)/.exec(v || "");
    if (!m) return Date.now();
    return new Date(+m[1], +m[2], +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)).getTime();
  }

  async function fetchSheet() {
    const url = `https://docs.google.com/spreadsheets/d/${conf.sheetId}/gviz/tq?tqx=out:json&headers=1&_=${Date.now()}`;
    const res = await fetch(url);
    const text = await res.text();
    const json = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    const cols = json.table.cols.map(c => (c.label || "").trim().toLowerCase());
    const idx = name => cols.findIndex(l => l === name || l.startsWith(name));
    const iTime = cols.findIndex(l => l.includes("time") || l.includes("dấu thời gian"));
    const iPage = idx("page"), iId = idx("id"), iName = idx("name"), iMsg = idx("message"), iReply = idx("reply");
    const cell = (row, i) => (i >= 0 && row.c[i] && row.c[i].v != null ? String(row.c[i].v) : "");
    return (json.table.rows || []).map((row, n) => ({
      time: iTime >= 0 && row.c[iTime] ? parseGvizDate(row.c[iTime].v) : Date.now(),
      page: cell(row, iPage),
      id: cell(row, iId) || "row" + n,
      name: cell(row, iName),
      message: cell(row, iMsg),
      parent: cell(row, iReply) === "-" ? "" : cell(row, iReply)
    })).filter(e => e.name && e.message);
  }

  async function load(page) {
    let remote = [];
    if (conf) {
      try { remote = await fetchSheet(); } catch (e) { console.warn("Guestbook: cannot read sheet", e); }
    }
    const ids = new Set(remote.map(e => e.id));
    // Drop pending items that already arrived in the sheet (or are older than 1 day)
    const pending = readPending().filter(e => !ids.has(e.id) && (!conf || Date.now() - e.time < 864e5));
    writePending(pending);
    return remote.concat(pending)
      .filter(e => e.page === page)
      .sort((a, b) => a.time - b.time);
  }

  async function submit(page, name, message, parent) {
    const entry = {
      id: Math.random().toString(36).slice(2, 10) + Date.now().toString(36),
      time: Date.now(), page, name, message, parent: parent || ""
    };
    if (conf) {
      const body = new URLSearchParams();
      body.append(conf.fields.PAGE, page);
      if (conf.fields.ID) body.append(conf.fields.ID, entry.id);
      body.append(conf.fields.NAME, name);
      body.append(conf.fields.MESSAGE, message);
      if (conf.fields.REPLY) body.append(conf.fields.REPLY, entry.parent || "-");
      await fetch(`https://docs.google.com/forms/d/e/${conf.formId}/formResponse`, {
        method: "POST", mode: "no-cors", body
      });
    }
    const list = readPending(); list.push(entry); writePending(list);
    return entry;
  }

  function formatTime(t) {
    const d = new Date(t);
    const p = n => String(n).padStart(2, "0");
    return `${p(d.getHours())}:${p(d.getMinutes())} · ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  return { load, submit, formatTime, escapeHtml, connected: !!conf };
})();
