
const songs = [
  {
    title: "Dunya Kisi Ke Pyar Mein",
    artist: "Artist to be added",
    spotify: "4pK9BbGyxDtHiXun2LTnhw",
    caption: "A little memory goes here.",
    note: "I'll tell you why this song reminds me of us here.",
    photo: ""
  },
  {
    title: "Song Two",
    artist: "Artist to be added",
    spotify: "6N9711bYuiBu38AWDMRzBf",
    caption: "A little memory goes here.",
    note: "A little note about this song will go here.",
    photo: ""
  },
  {
    title: "Song Three",
    artist: "Artist to be added",
    spotify: "2lp1Tsn8H6mq0bzXgOeLHY",
    caption: "A little memory goes here.",
    note: "A little note about this song will go here.",
    photo: ""
  },
  {
    title: "Song Four",
    artist: "Artist to be added",
    spotify: "1qbmS6ep2hbBRaEZFpn7BX",
    caption: "A little memory goes here.",
    note: "A little note about this song will go here.",
    photo: ""
  },
  {
    title: "Song Five",
    artist: "Artist to be added",
    spotify: "2IVTadJg1X3ZjlHI5dLh9r",
    caption: "A little memory goes here.",
    note: "A little note about this song will go here.",
    photo: ""
  },
  {
    title: "Song Six",
    artist: "Artist to be added",
    spotify: "0NS8u0BRQBxVM4A66VZnvq",
    caption: "A little memory goes here.",
    note: "A little note about this song will go here.",
    photo: ""
  },
  {
    title: "Song Seven",
    artist: "Artist to be added",
    spotify: "",
    caption: "A little memory goes here.",
    note: "A little note about this song will go here.",
    photo: ""
  },
  {
    title: "Song Eight",
    artist: "Artist to be added",
    spotify: "",
    caption: "A little memory goes here.",
    note: "A little note about this song will go here.",
    photo: ""
  },
  {
    title: "Song Nine",
    artist: "Artist to be added",
    spotify: "",
    caption: "A little memory goes here.",
    note: "A little note about this song will go here.",
    photo: ""
  },
  {
    title: "Song Ten",
    artist: "Artist to be added",
    spotify: "",
    caption: "A little memory goes here.",
    note: "A little note about this song will go here.",
    photo: ""
  }
];

document.addEventListener("DOMContentLoaded", () => {
  const trackList = document.getElementById("track-list");
  const overlay = document.getElementById("memory-note-overlay");
  const closeButton = document.getElementById("close-note");
  const backdrop = document.getElementById("note-backdrop");

  if (!trackList) {
    console.error("Soundtrack: #track-list was not found.");
    return;
  }

  let openTrack = null;

  function renderTracks() {
    trackList.innerHTML = "";

    songs.forEach((song, index) => {
      const number = String(index + 1).padStart(2, "0");

      const item = document.createElement("article");
      item.className = "music-track";
      item.dataset.track = index;

      item.innerHTML = `
        <button class="track-trigger" type="button"
          aria-expanded="false" aria-controls="track-details-${index}">

          <span class="track-number">${number}</span>

          <span class="record-wrap">
            <span class="vinyl-record">
              <span class="vinyl-label"></span>
              <span class="vinyl-hole"></span>
            </span>
          </span>

          <span class="track-identity">
            <span class="track-title">${song.title}</span>
            <span class="track-artist">${song.artist}</span>
          </span>

          <span class="track-side-note">SIDE A · ${number}</span>
          <span class="track-open-icon">+</span>
        </button>

        <div class="track-details" id="track-details-${index}" hidden>
          <div class="track-detail-inner">

            <div class="memory-photo-area">
              <div class="photo-print">
                ${
                  song.photo
                    ? `<img src="${song.photo}" alt="Memory for ${song.title}">`
                    : `<div class="photo-placeholder">
                        <span class="photo-placeholder-mark">✳</span>
                        <span>OUR PHOTO GOES HERE</span>
                        <small>A memory to be added</small>
                      </div>`
                }
              </div>
              <p class="photo-caption">${song.caption}</p>
            </div>

            <div class="track-player-area">
              <p class="detail-eyebrow">NOW PLAYING · TRACK ${number}</p>
              <h3>${song.title}</h3>
              <p class="detail-artist">${song.artist}</p>

              ${
                song.spotify
                  ? `<iframe
                      class="spotify-player"
                      src="https://open.spotify.com/embed/track/${song.spotify}?utm_source=generator&theme=0"
                      width="100%"
                      height="152"
                      frameborder="0"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                      title="Spotify player for ${song.title}">
                    </iframe>`
                  : `<div class="spotify-placeholder">
                      Spotify link coming soon.
                    </div>`
              }

              <button class="why-song-button" type="button"
                data-note="${index}">
                <span>✎</span> WHY THIS SONG MATTERS
                <span class="button-arrow">↗</span>
              </button>
            </div>

          </div>
        </div>
      `;

      trackList.appendChild(item);

      const trigger = item.querySelector(".track-trigger");
      const details = item.querySelector(".track-details");

      trigger.addEventListener("click", () => {
        const isAlreadyOpen = !details.hidden;

        document.querySelectorAll(".music-track").forEach(track => {
          track.classList.remove("is-open");
          track.querySelector(".track-details").hidden = true;
          track.querySelector(".track-trigger").setAttribute("aria-expanded", "false");
        });

        if (!isAlreadyOpen) {
          details.hidden = false;
          item.classList.add("is-open");
          trigger.setAttribute("aria-expanded", "true");
          openTrack = index;
        } else {
          openTrack = null;
        }
      });

      item.querySelector(".why-song-button").addEventListener("click", () => {
        openNote(index);
      });
    });
  }

  function openNote(index) {
    const song = songs[index];

    document.getElementById("note-number").textContent =
      `TRACK ${String(index + 1).padStart(2, "0")}`;

    document.getElementById("note-title").textContent = song.title;
    document.getElementById("note-artist").textContent = song.artist;
    document.getElementById("note-text").textContent = song.note;

    overlay.classList.add("is-visible");
    overlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("note-is-open");
  }

  function closeNote() {
    overlay.classList.remove("is-visible");
    overlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("note-is-open");
  }

  closeButton.addEventListener("click", closeNote);
  backdrop.addEventListener("click", closeNote);

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeNote();
  });

  renderTracks();
});
