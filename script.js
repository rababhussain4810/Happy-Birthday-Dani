(() => {
  const memories = window.scrapbookMemories || [];
  const groupIds = ["spread-one", "spread-two", "spread-three", "spread-four"];
  const positions = ["photo-pos-1", "photo-pos-2", "photo-pos-3", "photo-pos-4", "photo-pos-5"];
  const colours = ["photo-cobalt", "photo-red", "photo-sky", "photo-yellow", "photo-navy"];
  const tapes = ["tape-red", "tape-yellow", "tape-blue", "tape-white"];

  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[ch]));

  memories.slice(0, 20).forEach((memory, index) => {
    const group = document.getElementById(groupIds[Math.floor(index / 5)]);
    if (!group) return;
    const card = document.createElement("button");
    card.type = "button";
    card.className = `memory-card ${positions[index % 5]} ${colours[index % 5]}`;
    card.setAttribute("aria-label", `Open memory ${index + 1}: ${memory.caption || "A little memory"}`);
    const image = memory.image
      ? `<img src="${esc(memory.image)}" alt="${esc(memory.caption)}" loading="lazy">`
      : `<div class="memory-placeholder"><span>${String(index + 1).padStart(2, "0")}</span><b>YOUR PHOTO<br>GOES HERE</b><i>✳</i></div>`;
    card.innerHTML = `<span class="memory-tape ${tapes[index % 4]}"></span><span class="memory-image">${image}</span><span class="memory-caption">${esc(memory.caption || "A little memory")}</span><span class="memory-date">${esc(memory.date || "DATE / PLACE")}</span><span class="memory-hand">${index % 3 === 0 ? "keep this one" : index % 3 === 1 ? "a favourite ♡" : "remember this?"}</span>`;
    card.addEventListener("click", () => openMemory(index));
    group.appendChild(card);
  });

  const overlay = document.getElementById("memory-lightbox");
  if (!overlay) return;
  const photo = document.getElementById("lightbox-photo");
  const caption = document.getElementById("lightbox-caption");
  const note = document.getElementById("lightbox-note");
  const date = document.getElementById("lightbox-date");
  const count = document.getElementById("lightbox-count");
  let active = 0, previousFocus = null;

  function openMemory(index) {
    active = (index + memories.length) % memories.length;
    const item = memories[active];
    previousFocus = document.activeElement;
    photo.innerHTML = item.image
      ? `<img src="${esc(item.image)}" alt="${esc(item.caption)}">`
      : `<div class="lightbox-placeholder"><span>${String(active + 1).padStart(2, "0")}</span><b>YOUR PHOTO<br>GOES HERE</b></div>`;
    caption.textContent = item.caption || "A little memory";
    note.textContent = item.note || "";
    date.textContent = item.date || "FILED UNDER: US";
    count.textContent = `${String(active + 1).padStart(2, "0")} / ${String(memories.length).padStart(2, "0")}`;
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    overlay.querySelector(".lightbox-close").focus();
  }
  function closeMemory() {
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (previousFocus) previousFocus.focus();
  }
  overlay.querySelector(".lightbox-close").addEventListener("click", closeMemory);
  overlay.addEventListener("click", event => { if (event.target === overlay) closeMemory(); });
  document.getElementById("lightbox-prev").addEventListener("click", () => openMemory(active - 1));
  document.getElementById("lightbox-next").addEventListener("click", () => openMemory(active + 1));
  document.addEventListener("keydown", event => {
    if (!overlay.classList.contains("is-open")) return;
    if (event.key === "Escape") closeMemory();
    if (event.key === "ArrowLeft") openMemory(active - 1);
    if (event.key === "ArrowRight") openMemory(active + 1);
  });
})();