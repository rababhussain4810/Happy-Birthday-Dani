
const songs = [
  {
    title: "Dunya Kisi Ke Pyar Mein",
    artist: "Artist to be added",
    spotify: "4pK9BbGyxDtHiXun2LTnhw",
    photo: "",
    photoCaption: "A memory we'll add here",
    note: "I'll write about why this song means something here."
  },
  {
    title: "Song Two",
    artist: "Artist to be added",
    spotify: "6N9711bYuiBu38AWDMRzBf",
    photo: "",
    photoCaption: "A memory we'll add here",
    note: "Your explanation for this song will go here."
  },
  {
    title: "Song Three",
    artist: "Artist to be added",
    spotify: "2lp1Tsn8H6mq0bzXgOeLHY",
    photo: "",
    photoCaption: "A memory we'll add here",
    note: "Your explanation for this song will go here."
  },
  {
    title: "Song Four",
    artist: "Artist to be added",
    spotify: "1qbmS6ep2hbBRaEZFpn7BX",
    photo: "",
    photoCaption: "A memory we'll add here",
    note: "Your explanation for this song will go here."
  },
  {
    title: "Song Five",
    artist: "Artist to be added",
    spotify: "2IVTadJg1X3ZjlHI5dLh9r",
    photo: "",
    photoCaption: "A memory we'll add here",
    note: "Your explanation for this song will go here."
  },
  {
    title: "Song Six",
    artist: "Artist to be added",
    spotify: "0NS8u0BRQBxVM4A66VZnvq",
    photo: "",
    photoCaption: "A memory we'll add here",
    note: "Your explanation for this song will go here."
  },
  {
    title: "Song Seven",
    artist: "Your next song",
    spotify: "",
    photo: "",
    photoCaption: "A memory we'll add here",
    note: "Your explanation for this song will go here."
  },
  {
    title: "Song Eight",
    artist: "Your next song",
    spotify: "",
    photo: "",
    photoCaption: "A memory we'll add here",
    note: "Your explanation for this song will go here."
  },
  {
    title: "Song Nine",
    artist: "Your next song",
    spotify: "",
    photo: "",
    photoCaption: "A memory we'll add here",
    note: "Your explanation for this song will go here."
  },
  {
    title: "Song Ten",
    artist: "Your next song",
    spotify: "",
    photo: "",
    photoCaption: "A memory we'll add here",
    note: "Your explanation for this song will go here."
  }
];

const trackList = document.getElementById("track-list");
const noteOverlay = document.getElementById("memory-note-overlay");

let openTrackIndex = null;

function createTrack(song, index) {
  const row = document.createElement("article");
  row.className = "music-track";

  const button = document.createElement("button");
  button.className = "music-track-button";
  button.type = "button";
  button.setAttribute("aria-expanded", "false");

  const number = document.createElement("span");
  number.className = "music-track-number";
  number.textContent = String(index + 1).padStart(2, "0");

  const vinyl = document.createElement("span");
  vinyl.className = "music-vinyl";
  vinyl.innerHTML = "<span></span>";

  const info = document.createElement("span");
  info.className = "music-track-info";

  const title = document.createElement("strong");
  title.textContent = song.title;

  const artist = document.createElement("small");
  artist.textContent = song.artist;

  info.append(title, artist);

  const action = document.createElement("span");
  action.className = "music-track-action";
  action.innerHTML = '<span>OPEN TRACK</span><b>＋</b>';

  button.append(number, vinyl, info, action);

  const expanded = document.createElement("div");
  expanded.className = "music-expanded";

  const expandedInner = document.createElement("div");
  expandedInner.className = "music-expanded-inner";

  const memoryLayout = document.createElement("div");
  memoryLayout.className = "music-memory-layout";

  // PHOTO AREA
  const photoFrame = document.createElement("div");
  photoFrame.className = "music-photo-frame";

  if (song.photo) {
    const photo = document.createElement("img");
    photo.src = song.photo;
    photo.alt = "Memory associated with " + song.title;
    photoFrame.appendChild(photo);
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "music-photo-placeholder";
    placeholder.innerHTML = `
      <span class="photo-placeholder-mark">✳</span>
      <span>YOUR PHOTO GOES HERE</span>
      <small>A little memory, saved here</small>
    `;
    photoFrame.appendChild(placeholder);
  }

  const caption = document.createElement("p");
  caption.className = "music-photo-caption";
  caption.textContent = song.photoCaption;

  const photoColumn = document.createElement("div");
  photoColumn.className = "music-photo-column";
  photoColumn.append(photoFrame, caption);

  // PLAYER AND NOTE BUTTON
  const details = document.createElement("div");
  details.className = "music-track-details";

  const listeningLabel = document.createElement("p");
  listeningLabel.className = "music-small-label";
  listeningLabel.textContent = "NOW PLAYING";

  const player = document.createElement("div");
  player.className = "music-spotify-player";

  if (song.spotify) {
    const iframe = document.createElement("iframe");
    iframe.src = `https://open.spotify.com/embed/track/${song.spotify}?utm_source=generator`;
    iframe.title = "Spotify player for " + song.title;
    iframe.width = "100%";
    iframe.height = "152";
    iframe.loading = "lazy";
    iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
    iframe.setAttribute("frameborder", "0");
    player.appendChild(iframe);
  } else {
    player.innerHTML = `
      <div class="music-player-placeholder">
        Spotify link to be added
      </div>
    `;
  }

  const noteButton = document.createElement("button");
  noteButton.type = "button";
  noteButton.className = "music-open-note";
  noteButton.innerHTML = `
    <span>
      <small>THERE'S A REASON</small>
      <strong>Why this song <em>matters.</em></strong>
    </span>
    <b>↗</b>
  `;

  details.append(listeningLabel, player, noteButton);
  memoryLayout.append(photoColumn, details);
  expandedInner.appendChild(memoryLayout);
  expanded.appendChild(expandedInner);

  row.append(button, expanded);

  button.addEventListener("click", () => {
    const wasOpen = row.classList.contains("is-open");

    closeAllTracks();

    if (!wasOpen) {
      row.classList.add("is-open");
      button.setAttribute("aria-expanded", "true");
      openTrackIndex = index;
    }
  });

  noteButton.addEventListener("click", () => openNote(index));

  return row;
}

function renderSongs() {
  trackList.replaceChildren();

  songs.forEach((song, index) => {
    trackList.appendChild(createTrack(song, index));
  });
}

function closeAllTracks() {
  document.querySelectorAll(".music-track").forEach(track => {
    track.classList.remove("is-open");
    track.querySelector(".music-track-button")
      .setAttribute("aria-expanded", "false");
  });

  openTrackIndex = null;
}

function openNote(index) {
  const song = songs[index];

  document.getElementById("note-number").textContent =
    String(index + 1).padStart(2, "0");

  document.getElementById("note-title").textContent = song.title;
  document.getElementById("note-artist").textContent = song.artist;
  document.getElementById("note-text").textContent = song.note;

  noteOverlay.classList.add("is-visible");
  noteOverlay.setAttribute("aria-hidden", "false");
  document.body.classList.add("note-open");
}

function closeNote() {
  noteOverlay.classList.remove("is-visible");
  noteOverlay.setAttribute("aria-hidden", "true");
  document.body.classList.remove("note-open");
}

document.getElementById("memory-note-close")
  .addEventListener("click", closeNote);

document.querySelector("[data-close-note]")
  .addEventListener("click", closeNote);

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeNote();
});

renderSongs();
