(function () {
  const C = window.CONTENT;
  const $ = id => document.getElementById(id);
  const esc = GB.escapeHtml;

  // Same password as the main page
  let ok = false;
  try { ok = sessionStorage.getItem("chika_ok") === "1"; } catch (e) {}
  if (!ok) { location.replace("index.html"); return; }

  const id = new URLSearchParams(location.search).get("p");
  const people = C.people || [];
  const p = people.find(x => x.id === id) || people[0];
  document.title = `${p.name} · for ${C.name} 💛`;

  $("p-date").textContent = C.dateText;
  $("p-foot").textContent = C.dateText;
  $("p-sticker").src = p.sticker;
  $("p-sticker").alt = p.name;
  (p.moreStickers || []).forEach((src, i) => {
    const img = document.createElement("img");
    img.src = src; img.alt = ""; img.className = "mini " + (i % 2 ? "r" : "l");
    $("p-sticker").closest(".stk-row").appendChild(img);
  });
  $("p-label").textContent = p.label || "";
  $("p-name").textContent = p.name;
  $("p-sub").textContent = `A little corner for ${C.name}`;
  $("p-talk").textContent = `${C.name}, write something back to ${p.name} — everyone can join in 🐾`;

  // Videos (files in the repo + YouTube links)
  const vids = (p.videos || []).map(src =>
    `<video controls playsinline preload="metadata" poster="${esc(src.replace(/\.mp4(\?.*)?$/i, ".jpg$1"))}" src="${esc(src)}"></video>`);
  (p.youtube || []).forEach(url => {
    const m = String(url).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
    if (m) vids.push(`<iframe src="https://www.youtube-nocookie.com/embed/${m[1]}" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>`);
  });
  if (vids.length) $("p-videos").innerHTML = vids.join("");
  else {
    $("p-video-sec").querySelector("h3").textContent = "A moment for you";
    $("p-videos").innerHTML = `<div class="letter soon in-person">💌<br>${esc(C.noVideoText || "")}</div>`;
  }

  // Written wish
  const wish = (p.wish || []).filter(Boolean);
  if (wish.length) {
    $("p-wish").innerHTML = wish.map(t => `<p>${esc(t)}</p>`).join("") +
      `<p style="text-align:right;font-family:var(--hand);font-weight:600;font-size:28px;margin-top:10px">— ${esc(p.name)}</p>`;
  } else {
    $("p-wish").closest(".section").style.display = "none";
  }


  // Others
  $("p-others").innerHTML = people.map(o =>
    `<a href="person.html?p=${encodeURIComponent(o.id)}" class="${o.id === p.id ? "current" : ""}" title="${esc(o.name)}"><img src="${esc(o.sticker)}" alt="${esc(o.name)}"></a>`).join("");

  // Conversation thread for this person's page
  const form = $("p-form");
  mountThread({ page: p.id, form, list: $("p-list"), newestFirst: false, emptyText: "No messages yet — say hi! 👋" });
})();
