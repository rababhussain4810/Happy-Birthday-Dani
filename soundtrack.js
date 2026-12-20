const tracks = document.getElementById("tracks");
(window.archiveSongs || []).forEach((song, index) => {
  const row = document.createElement("article");
  row.className = "track-row";
  const link = song.link && song.link !== "#" ? song.link : "";
  row.innerHTML = `<span class="track-no">${String(index + 1).padStart(2, "0")}</span><span class="track-disc">♫</span><span class="track-info"><b>${escapeText(song.title)}</b><small>${escapeText(song.artist)} · ${escapeText(song.note)}</small></span>${link ? `<a class="track-open" href="${escapeAttr(link)}" target="_blank" rel="noopener">LISTEN ↗</a>` : `<span class="track-open muted">ADD LINK</span>`}`;
  tracks.appendChild(row);
});
function escapeText(s) { return String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
function escapeAttr(s) { return escapeText(s).replace(/'/g, "&#39;"); }