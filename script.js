(() => {
  const memories = window.scrapbookMemories || [];
  const spreadIds = ["spread-one", "spread-two", "spread-three", "spread-four"];
  const tapeTypes = ["tape-washi-rose", "tape-washi-cream", "tape-washi-blue", "tape-washi-burgundy"];
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[c]));

  memories.slice(0, 20).forEach((memory, index) => {
    const spread = document.getElementById(spreadIds[Math.floor(index / 5)]);
    if (!spread) return;

    const card = document.createElement("button");
    card.type = "button";
    card.className = `memory-card memory-${(index % 5) + 1} memory-global-${index + 1}`;
    card.dataset.memoryIndex = String(index);
    card.setAttribute("aria-label", `Open memory ${index + 1}: ${memory.caption || "A little memory"}`);

    const placeholder = `<div class="memory-placeholder placeholder-tone-${(index % 5) + 1}">
      <span class="placeholder-index">${String(index + 1).padStart(2, "0")}</span>
      <span class="placeholder-label">PHOTOGRAPH<br>TO BE ADDED</span>
      <span class="placeholder-mark">✳</span>
    </div>`;

    const image = memory.image
      ? `<img src="${esc(memory.image)}" alt="${esc(memory.caption || "A memory")}" loading="lazy">`
      : placeholder;

    card.innerHTML = `
      <span class="memory-tape ${tapeTypes[index % tapeTypes.length]}"></span>
      <span class="memory-print">
        <span class="memory-image">${image}</span>
        <span class="memory-caption">${esc(memory.caption || "A little memory")}</span>
        <span class="memory-date">${esc(memory.date || "DATE / PLACE")}</span>
      </span>
      <span class="memory-hand">${index % 4 === 0 ? "keep this one" : index % 4 === 1 ? "remember this?" : index % 4 === 2 ? "a favourite ♡" : "for the archive"}</span>
      <span class="memory-corner-mark">✳</span>`;
    card.addEventListener("click", () => openMemory(index));
    spread.appendChild(card);
  });

  const overlay = document.getElementById("memory-lightbox");
  if (!overlay || !memories.length) return;
  const photo = document.getElementById("lightbox-photo");
  const caption = document.getElementById("lightbox-caption");
  const note = document.getElementById("lightbox-note");
  const date = document.getElementById("lightbox-date");
  const count = document.getElementById("lightbox-count");
  let active = 0;
  let previousFocus = null;

  function openMemory(index) {
    active = (index + memories.length) % memories.length;
    const item = memories[active];
    previousFocus = document.activeElement;
    photo.innerHTML = item.image
      ? `<img src="${esc(item.image)}" alt="${esc(item.caption || "A memory")}">`
      : `<div class="lightbox-placeholder"><span>${String(active + 1).padStart(2, "0")}</span><b>YOUR PHOTO GOES HERE</b></div>`;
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