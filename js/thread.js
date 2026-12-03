// Renders a list of wishes (with one level of replies) and wires up the form.
window.mountThread = function (opts) {
  const { page, form, list, newestFirst = true, emptyText = "Be the first to leave a wish ✨" } = opts;
  const esc = GB.escapeHtml;
  let entries = [];
  const NAME_KEY = "gb_name";
  const savedName = () => { try { return localStorage.getItem(NAME_KEY) || ""; } catch (e) { return ""; } };
  const saveName = n => { try { localStorage.setItem(NAME_KEY, n); } catch (e) {} };

  if (form && form.name && !form.name.value) form.name.value = savedName();

  function card(e, small) {
    const bdayName = ((window.CONTENT || {}).name || "").toLowerCase();
    const isBday = bdayName && String(e.name).toLowerCase().includes(bdayName);
    return `<article class="wish${isBday ? " bday" : ""}" data-id="${esc(e.id)}">
      <header><b>${esc(e.name)}${isBday ? " 🐱" : ""}</b><time>${GB.formatTime(e.time)}</time></header>
      <p>${esc(e.message)}</p>
      ${small ? "" : `<button class="reply-btn" type="button">Reply</button><div class="replies"></div>`}
    </article>`;
  }

  function render() {
    const roots = entries.filter(e => !e.parent || !entries.some(p => p.id === e.parent));
    const ordered = newestFirst ? roots.slice().reverse() : roots;
    if (!ordered.length) { list.innerHTML = `<p class="empty">${emptyText}</p>`; return; }
    list.innerHTML = ordered.map(e => card(e)).join("");
    list.querySelectorAll(".wish[data-id]").forEach(el => {
      const kids = entries.filter(r => r.parent === el.dataset.id);
      const box = el.querySelector(":scope > .replies");
      if (!box) return;
      if (kids.length) box.innerHTML = kids.map(k => card(k, true)).join("");
      else box.remove();
    });
  }

  async function refresh() {
    entries = await GB.load(page);
    // Keep any open reply form while refreshing
    if (!list.querySelector(".reply-form")) render();
  }

  list.addEventListener("click", ev => {
    const btn = ev.target.closest(".reply-btn");
    if (!btn) return;
    const art = btn.closest(".wish");
    const open = art.querySelector(".reply-form");
    if (open) { open.remove(); return; }
    list.querySelectorAll(".reply-form").forEach(f => f.remove());
    const f = document.createElement("form");
    f.className = "reply-form";
    f.innerHTML = `<input class="field" name="name" placeholder="Your name*" maxlength="60" required value="${esc(savedName())}">
      <textarea class="field" name="message" rows="3" placeholder="Write a reply…*" maxlength="2000" required></textarea>
      <div class="gb-actions"><button class="btn ghost" type="button" data-cancel>Cancel</button><button class="btn" type="submit">Send reply</button></div>`;
    btn.after(f);
    f.message.focus();
    f.querySelector("[data-cancel]").onclick = () => { f.remove(); render(); };
    f.onsubmit = async e => {
      e.preventDefault();
      const name = f.name.value.trim(), msg = f.message.value.trim();
      if (!name || !msg) return;
      saveName(name);
      f.querySelector("[type=submit]").disabled = true;
      const entry = await GB.submit(page, name, msg, art.dataset.id);
      entries.push(entry);
      f.remove();
      render();
    };
  });

  if (form) {
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const name = form.name.value.trim(), msg = form.message.value.trim();
      const note = form.querySelector(".note");
      if (!name || !msg) { if (note) note.textContent = "Please add your name and a wish 💛"; return; }
      saveName(name);
      const btn = form.querySelector("[type=submit]");
      btn.disabled = true;
      try {
        const entry = await GB.submit(page, name, msg, "");
        entries.push(entry);
        form.message.value = "";
        if (note) note.textContent = "Sent — thank you! ✨";
        render();
        if (opts.onSent) opts.onSent();
      } catch (err) {
        if (note) note.textContent = "Oops, could not send. Please try again.";
      }
      btn.disabled = false;
    });
  }

  refresh();
  setInterval(refresh, 30000);
  return { refresh };
};
