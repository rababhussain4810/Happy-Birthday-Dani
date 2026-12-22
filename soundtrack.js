
const songs = [
  {
    title: "Duniya Kisie Ke Pyar Mein",
    artist: "Mehdi Hassan",
    spotify: "4pK9BbGyxDtHiXun2LTnhw",
    cover: "",
    photo: "",
    caption: "A little memory goes here.",
    note: "I'll tell you why this song reminds me of us here."
  },
  {
    title: "Anmol",
    artist: "Ahsan Javed, Usamasutra",
    spotify: "6N9711bYuiBu38AWDMRzBf",
    cover: "",
    photo: "",
    caption: "A little memory goes here.",
    note: "A little note about this song will go here."
  },
  {
    title: "O Yaara",
    artist: "Abdul Hannan, Kaavish",
    spotify: "2lp1Tsn8H6mq0bzXgOeLHY",
    cover: "",
    photo: "",
    caption: "A little memory goes here.",
    note: "A little note about this song will go here."
  },
  {
    title: "Man I Need",
    artist: "Olivia Dean",
    spotify: "1qbmS6ep2hbBRaEZFpn7BX",
    cover: "",
    photo: "",
    caption: "A little memory goes here.",
    note: "A little note about this song will go here."
  },
  {
    title: "Longing",
    artist: "Nusrat Fateh Ali Khan, Michael Brook",
    spotify: "2IVTadJg1X3ZjlHI5dLh9r",
    cover: "",
    photo: "",
    caption: "A little memory goes here.",
    note: "A little note about this song will go here."
  },
  {
    title: "Wo Koun Thi",
    artist: "Vital Signs",
    spotify: "0NS8u0BRQBxVM4A66VZnvq",
    cover: "",
    photo: "",
    caption: "A little memory goes here.",
    note: "A little note about this song will go here."
  },
  {
    title: "Song Seven",
    artist: "Artist to be added",
    spotify: "",
    cover: "",
    photo: "",
    caption: "A little memory goes here.",
    note: "A little note about this song will go here."
  },
  {
    title: "Song Eight",
    artist: "Artist to be added",
    spotify: "",
    cover: "",
    photo: "",
    caption: "A little memory goes here.",
    note: "A little note about this song will go here."
  },
  {
    title: "Song Nine",
    artist: "Artist to be added",
    spotify: "",
    cover: "",
    photo: "",
    caption: "A little memory goes here.",
    note: "A little note about this song will go here."
  },
  {
    title: "Song Ten",
    artist: "Artist to be added",
    spotify: "",
    cover: "",
    photo: "",
    caption: "A little memory goes here.",
    note: "A little note about this song will go here."
  }
];

document.addEventListener("DOMContentLoaded", () => {
  const trackList = document.getElementById("track-list");
  const overlay = document.getElementById("memory-note-overlay");
  const closeButton = document.getElementById("close-note");
  const backdrop = document.getElementById("note-backdrop");

  if (!trackList || !overlay || !closeButton || !backdrop) {
    console.error("Soundtrack page elements are missing.");
    return;
  }

  let spotifyAPI = null;
  let activeController = null;
  let activeTrack = null;
  let pendingTrack = null;
  let apiRequested = false;

  function loadSpotifyAPI() {
    if (apiRequested) return;
    apiRequested = true;

    window.onSpotifyIframeApiReady = API => {
      spotifyAPI = API;

      if (pendingTrack !== null) {
        createSpotifyPlayer(pendingTrack);
      }
    };

    const script = document.createElement("script");
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    document.body.appendChild(script);
  }

  function createSpotifyPlayer(index) {
    const song = songs[index];
    const playerElement = document.getElementById(`spotify-player-${index}`);

    if (!spotifyAPI || !playerElement || !song.spotify) return;

    if (activeController) {
      activeController.destroy();
      activeController = null;
    }

    playerElement.innerHTML = "";
    playerElement.classList.remove("player-loading");

    const options = {
      width: "100%",
      height: "152",
      uri: `spotify:track:${song.spotify}`
    };

    spotifyAPI.createController(playerElement, options, controller => {
      activeController = controller;
      activeTrack = index;

      controller.addListener("playback_started", () => {
        setVinylPlaying(index, true);
      });

      controller.addListener("playback_update", event => {
        setVinylPlaying(index, !event.data.isPaused);
      });
    });

    pendingTrack = null;
  }

  function setVinylPlaying(index, isPlaying) {
    const item = document.querySelector(`[data-track="${index}"]`);
    if (!item) return;

    item.classList.toggle("is-playing", isPlaying);
  }

  function stopAllVinyls() {
    document.querySelectorAll(".music-track").forEach(track => {
      track.classList.remove("is-playing");
    });
  }

  function renderTracks() {
    trackList.innerHTML = "";

    songs.forEach((song, index) => {
      const number = String(index + 1).padStart(2, "0");

      const item = document.createElement("article");
      item.className = "music-track";
      item.dataset.track = index;

      const coverHTML = song.cover
        ? `<img src="${song.cover}" alt="${song.title} album artwork">`
        : `<span class="cover-placeholder">♪</span>`;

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
            <span class="cover-art">${coverHTML}</span>
            <span class="track-copy">
              <span class="track-title">${song.title}</span>
              <span class="track-artist">${song.artist}</span>
            </span>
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
                  ? `<div class="spotify-player player-loading"
                      id="spotify-player-${index}">
                      Loading Spotify player...
                    </div>`
                  : `<div class="spotify-placeholder">
                      Spotify link coming soon.
                    </div>`
              }

              <button class="why-song-button" type="button">
                <span>✎</span> OPEN THIS MEMORY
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
        const wasOpen = !details.hidden;

        if (activeController) {
          activeController.destroy();
          activeController = null;
        }

        stopAllVinyls();

        document.querySelectorAll(".music-track").forEach(track => {
          track.classList.remove("is-open");
          track.querySelector(".track-details").hidden = true;
          track.querySelector(".track-trigger")
            .setAttribute("aria-expanded", "false");
        });

        if (!wasOpen) {
          details.hidden = false;
          item.classList.add("is-open");
          trigger.setAttribute("aria-expanded", "true");

          if (song.spotify) {
            pendingTrack = index;
            loadSpotifyAPI();

            if (spotifyAPI) {
              createSpotifyPlayer(index);
            }
          }
        } else {
          pendingTrack = null;
          activeTrack = null;
        }
      });

      item.querySelector(".why-song-button").addEventListener("click", () => {
        openMemory(index);
      });
    });
  }

  function openMemory(index) {
    const song = songs[index];
    const photoContent = document.getElementById("memory-photo-content");

    document.getElementById("note-number").textContent =
      `TRACK ${String(index + 1).padStart(2, "0")}`;

    document.getElementById("note-title").textContent = song.title;
    document.getElementById("note-artist").textContent = song.artist;
    document.getElementById("note-text").textContent = song.note;
    document.getElementById("memory-photo-caption").textContent = song.caption;

    if (song.photo) {
      photoContent.innerHTML =
        `<img src="${song.photo}" alt="Memory for ${song.title}">`;
    } else {
      photoContent.innerHTML = `
        <span class="photo-placeholder-mark">✳</span>
        <span>OUR MEMORY GOES HERE</span>
        <small>A photograph to be added</small>
      `;
    }

    overlay.classList.add("is-visible");
    overlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("note-is-open");
  }

  function closeMemory() {
    overlay.classList.remove("is-visible");
    overlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("note-is-open");
  }

  closeButton.addEventListener("click", closeMemory);
  backdrop.addEventListener("click", closeMemory);

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMemory();
  });

  renderTracks();
});
