(function () {
/* =========================================
   OUR MAP — A LITTLE ARCHIVE
========================================= */

const places = [
  // LAHORE
  {
    id: "lums",
    name: "LUMS",
    region: "Lahore",
    lat: 31.4697,
    lng: 74.4112,
    description: "A place with its own little world of memories."
  },
  {
    id: "mad-italian",
    name: "Mad Italian",
    region: "Lahore",
    lat: 31.5205,
    lng: 74.3495,
    description: "A little food stop in Lahore."
  },
  {
    id: "h-block",
    name: "H Block",
    region: "Lahore",
    lat: 31.4695,
    lng: 74.3868,
    description: "H Block Market, DHA Phase 1 area."
  },
  {
    id: "liberty",
    name: "Liberty Market",
    region: "Lahore",
    lat: 31.5118,
    lng: 74.3436,
    description: "Liberty Market, Gulberg."
  },
  {
    id: "nca",
    name: "NCA",
    region: "Lahore",
    lat: 31.5687,
    lng: 74.3081,
    description: "National College of Arts, Mall Road."
  },

  // ISLAMABAD
  {
    id: "daman-e-koh",
    name: "Daman-e-Koh",
    region: "Islamabad",
    lat: 33.7434,
    lng: 73.0551,
    description: "A viewpoint above Islamabad, in the Margalla Hills."
  },

  // NORTHERN AREAS
  {
    id: "hunza",
    name: "Hunza",
    region: "North",
    lat: 36.3167,
    lng: 74.65,
    description: "Karimabad, in the heart of the Hunza Valley."
  },
  {
    id: "fairy-meadows",
    name: "Fairy Meadows",
    region: "North",
    lat: 35.388,
    lng: 74.596,
    description: "The meadows beneath the mighty Nanga Parbat."
  },
  {
    id: "sharan",
    name: "Sharan Forest",
    region: "North",
    lat: 34.895,
    lng: 73.628,
    description: "A forest escape in the Kaghan region."
  },
  {
    id: "shogran",
    name: "Shogran",
    region: "North",
    lat: 34.628,
    lng: 73.497,
    description: "A mountain plateau in the Kaghan Valley."
  },
  {
    id: "kumrat",
    name: "Kumrat Valley",
    region: "North",
    lat: 35.536,
    lng: 72.215,
    description: "A valley of forests, rivers and mountains in Upper Dir."
  },

  // OTHER PLACES
  {
    id: "sialkot",
    name: "Sialkot",
    region: "Other",
    lat: 32.4927,
    lng: 74.531,
    description: "A city in northeastern Punjab."
  },
  {
    id: "kartarpur",
    name: "Kartarpur",
    region: "Other",
    lat: 32.102,
    lng: 75.012,
    description: "Home to Gurdwara Darbar Sahib Kartarpur."
  }
];

/* =========================================
   CONNECTIONS
========================================= */

const supabase = window.archiveSupabase || null;
const BUCKET = "archive-photos";

const $ = id => document.getElementById(id);

let map = null;
let markerLayer = null;
let routeLayer = null;
let activePlace = null;
let activeMarker = null;
let currentFilter = "all";
let currentUser = null;
let travelAnimation = null;
let travelTimeout = null;

let discovered = [];

try {
  discovered = JSON.parse(
    localStorage.getItem("archive-discovered") || "[]"
  );

  if (!Array.isArray(discovered)) discovered = [];
} catch {
  discovered = [];
}

/* =========================================
   MAP INITIALISATION
========================================= */

function initialiseMap() {
  const mapContainer = $("memory-map");

  if (!mapContainer) {
    console.error("The map container #memory-map was not found.");
    return;
  }

  if (!window.L) {
    mapContainer.innerHTML =
      '<div class="map-load-error">The map library could not load. Please refresh the page.</div>';

    console.error("Leaflet did not load.");
    return;
  }

  if (map) {
    map.remove();
    map = null;
  }

  mapContainer.innerHTML = "";

  try {
    map = L.map(mapContainer, {
      zoomControl: true,
      scrollWheelZoom: true
    }).setView([34.2, 73.7], 6);

   L.tileLayer(
  "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  {
    maxZoom: 19,
    attribution: "© OpenStreetMap contributors"
  }
).addTo(map);

    markerLayer = L.layerGroup().addTo(map);
    routeLayer = L.layerGroup().addTo(map);

    createMarkers();
    updateProgress();

    requestAnimationFrame(() => {
      map.invalidateSize(true);
      setTimeout(() => {
        if (map) map.invalidateSize(true);
      }, 500);
    });

  } catch (error) {
    console.error("Map initialisation failed:", error);

    mapContainer.innerHTML =
      '<div class="map-load-error">The map could not be opened. Please refresh the page.</div>';
  }
}

/* =========================================
   OWNER SIGN-IN
========================================= */

function setOwnerInterface(user) {
  currentUser = user || null;

  const isOwner = Boolean(currentUser);

  document.querySelectorAll(".owner-only").forEach(element => {
    element.hidden = !isOwner;
  });

  $("owner-access").hidden = isOwner;
  $("owner-signout").hidden = !isOwner;

  $("owner-status").textContent = isOwner
    ? "SIGNED IN · EDITING MODE"
    : "THE MEMORIES ARE OPEN TO EVERYONE";

  if (activePlace) {
    renderPhotos(activePlace);
    loadPlaceNote(activePlace);
  }
}

async function refreshSession() {
  if (!supabase) {
    setOwnerInterface(null);
    $("owner-status").textContent =
      "VIEWING MODE · ONLINE EDITING NOT CONNECTED";
    return;
  }

  try {
    const { data, error } = await supabase.auth.getSession();

    if (error) throw error;

    setOwnerInterface(data.session?.user || null);

  } catch (error) {
    console.error("Session check failed:", error);
    setOwnerInterface(null);
  }
}

$("owner-access").addEventListener("click", () => {
  if (!supabase) {
    $("owner-login-message").textContent =
      "The online connection is unavailable. Please try again later.";

    $("owner-login").hidden = false;
    return;
  }

  $("owner-login").hidden = !$("owner-login").hidden;

  if (!$("owner-login").hidden) {
    $("owner-email").focus();
  }
});

$("owner-login-cancel").addEventListener("click", () => {
  $("owner-login").hidden = true;
});

$("owner-login").addEventListener("submit", async event => {
  event.preventDefault();

  if (!supabase) {
    $("owner-login-message").textContent =
      "Supabase is not connected.";
    return;
  }

  const submit = $("owner-login-submit");
  const message = $("owner-login-message");

  submit.disabled = true;
  message.textContent = "Signing in…";

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: $("owner-email").value.trim(),
      password: $("owner-password").value
    });

    if (error) throw error;

    $("owner-password").value = "";
    $("owner-login").hidden = true;

    setOwnerInterface(data.user);
    message.textContent = "Signed in.";

    await migrateThisDeviceContent();

  } catch (error) {
    message.textContent =
      error.message || "Sign-in failed. Check your email and password.";

  } finally {
    submit.disabled = false;
  }
});

$("owner-signout").addEventListener("click", async () => {
  if (!supabase) return;

  const { error } = await supabase.auth.signOut();

  if (error) {
    alert("Could not sign out. Please try again.");
  } else {
    setOwnerInterface(null);
  }
});

if (supabase) {
  supabase.auth.onAuthStateChange((_event, session) => {
    setOwnerInterface(session?.user || null);
  });
}

/* =========================================
   EXPLORER PROGRESS
========================================= */

function saveDiscovery(id) {
  if (!discovered.includes(id)) {
    discovered.push(id);

    localStorage.setItem(
      "archive-discovered",
      JSON.stringify(discovered)
    );
  }

  updateProgress();
}

function updateProgress() {
  const count = places.filter(place =>
    discovered.includes(place.id)
  ).length;

  const percentage = places.length
    ? (count / places.length) * 100
    : 0;

  $("discovery-count").textContent =
    `${count} / ${places.length} places discovered`;

  $("progress-fill").style.width = `${percentage}%`;

  $("game-status").textContent =
    count === places.length
      ? "ALL PLACES DISCOVERED ✦"
      : count === 0
      ? "THE JOURNEY BEGINS"
      : count < 5
      ? "JUST GETTING STARTED"
      : count < 10
      ? "COLLECTING MEMORIES"
      : "SEASONED EXPLORER";
}

/* =========================================
   MAP PINS
========================================= */

function makePin(place) {
  const isDiscovered = discovered.includes(place.id);

  return L.divIcon({
    className: "",
    html: `
      <div class="memory-pin ${isDiscovered ? "discovered" : ""}">
        <div class="pin-head"><span>✦</span></div>
      </div>
    `,
    iconSize: [34, 42],
    iconAnchor: [17, 42]
  });
}

function createMarkers() {
  if (!map || !markerLayer) return;

  markerLayer.clearLayers();

  places.forEach(place => {
    if (
      currentFilter !== "all" &&
      place.region !== currentFilter
    ) return;

    const marker = L.marker(
      [place.lat, place.lng],
      {
        icon: makePin(place),
        title: place.name,
        riseOnHover: true
      }
    ).addTo(markerLayer);

    marker.on("click", () => travelTo(place, marker));
  });
}

/* =========================================
   TRAVEL ANIMATION
========================================= */

function travelTo(place, marker) {
  if (!map || !routeLayer) return;

  activePlace = place;
  activeMarker = marker;

  if (travelAnimation) {
    cancelAnimationFrame(travelAnimation);
    travelAnimation = null;
  }

  if (travelTimeout) {
    clearTimeout(travelTimeout);
    travelTimeout = null;
  }

  routeLayer.clearLayers();

  document.querySelectorAll(".memory-pin").forEach(pin => {
    pin.classList.remove("selected");
  });

  const pinElement = marker.getElement()?.querySelector(".memory-pin");

  if (pinElement) {
    pinElement.classList.add("selected");
  }

  const start = map.getCenter();
  const end = L.latLng(place.lat, place.lng);

  L.polyline([start, end], {
    color: "#642333",
    weight: 3,
    opacity: 0.85,
    dashArray: "8 10",
    className: "travel-route"
  }).addTo(routeLayer);

  const traveller = L.marker(start, {
    interactive: false,
    icon: L.divIcon({
      className: "",
      html: '<div class="traveller-icon">✦</div>',
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    })
  }).addTo(routeLayer);

  const duration = 1050;
  const startTime = performance.now();

  function animate(now) {
    const raw = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - raw, 3);

    traveller.setLatLng([
      start.lat + (end.lat - start.lat) * eased,
      start.lng + (end.lng - start.lng) * eased
    ]);

    if (raw < 1) {
      travelAnimation = requestAnimationFrame(animate);
    } else {
      travelAnimation = null;

      map.flyTo(end, place.region === "North" ? 10 : 13, {
        duration: 1.4,
        easeLinearity: 0.25
      });

      travelTimeout = setTimeout(() => {
        if (routeLayer) routeLayer.clearLayers();
        travelTimeout = null;
      }, 1800);
    }
  }

  travelAnimation = requestAnimationFrame(animate);

  saveDiscovery(place.id);
  showPlace(place);
}

/* =========================================
   LOCATION JOURNAL
========================================= */

function showPlace(place) {
  $("empty-state").hidden = true;
  $("place-content").hidden = false;

  $("place-region").textContent =
    place.region === "North"
      ? "NORTHERN AREAS"
      : place.region.toUpperCase();

  $("place-title").textContent = place.name;
  $("place-description").textContent = place.description;

  $("place-number").textContent =
    `✳ ${String(places.indexOf(place) + 1).padStart(2, "0")}`;

  $("save-message").textContent = "";
  $("place-note").value = "";
  $("public-note").textContent = "Loading note…";

  loadPlaceNote(place);
  renderPhotos(place);
}

async function loadPlaceNote(place) {
  if (!supabase) {
    $("public-note").textContent =
      "Online notes are not connected yet.";
    return;
  }

  try {
    const { data, error } = await supabase
      .from("map_place_notes")
      .select("note")
      .eq("place_id", place.id)
      .maybeSingle();

    if (error) throw error;

    if (!activePlace || activePlace.id !== place.id) return;

    const note = data?.note || "";

    $("public-note").textContent =
      note || "No note added yet.";

    if (currentUser) {
      $("place-note").value = note;
    }

  } catch (error) {
    console.error("Could not load note:", error);

    $("public-note").textContent =
      "This note couldn't be loaded right now.";
  }
}

/* =========================================
   PHOTO COMPRESSION
========================================= */

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => {
      reject(new Error("Could not read this image."));
    };

    reader.onload = event => {
      const image = new Image();

      image.onerror = () => {
        reject(new Error("This file is not a readable image."));
      };

      image.onload = () => {
        const canvas = document.createElement("canvas");
        const maxDimension = 1800;

        const scale = Math.min(
          1,
          maxDimension / Math.max(image.width, image.height)
        );

        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        canvas.getContext("2d").drawImage(
          image,
          0,
          0,
          canvas.width,
          canvas.height
        );

        canvas.toBlob(
          blob => blob
            ? resolve(blob)
            : reject(new Error("Could not prepare this image.")),
          "image/jpeg",
          0.84
        );
      };

      image.src = event.target.result;
    };

    reader.readAsDataURL(file);
  });
}

/* =========================================
   SHARED PHOTOS
========================================= */

async function getPhotosForPlace(placeId) {
  if (!supabase) {
    throw new Error("The online photo service is not connected.");
  }

  const { data, error } = await supabase
    .from("map_photos")
    .select("id, place_id, storage_path, caption, sort_order, created_at")
    .eq("place_id", placeId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw error;

  return (data || []).map(photo => {
    const { data: publicData } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(photo.storage_path);

    return {
      ...photo,
      publicUrl: publicData.publicUrl
    };
  });
}

async function renderPhotos(place) {
  const grid = $("photo-grid");

  grid.innerHTML =
    '<p class="photo-loading">Opening the photo album…</p>';

  if (!supabase) {
    grid.innerHTML =
      '<p class="photo-loading">The online photo album is not connected yet.</p>';
    return;
  }

  try {
    const photos = await getPhotosForPlace(place.id);

    if (!activePlace || activePlace.id !== place.id) return;

    grid.innerHTML = "";

    if (!photos.length) {
      grid.innerHTML = `
        <div class="photo-slot">
          <div class="photo-placeholder">YOUR FIRST PHOTO</div>
        </div>
        <div class="photo-slot">
          <div class="photo-placeholder">A MEMORY GOES HERE</div>
        </div>
      `;
      return;
    }

    photos.forEach((photo, index) => {
      const slot = document.createElement("figure");
      slot.className = "photo-slot";

      const image = document.createElement("img");
      image.src = photo.publicUrl;
      image.alt = photo.caption || `${place.name} memory ${index + 1}`;
      image.loading = "lazy";

      slot.appendChild(image);

      if (currentUser) {
        const removeButton = document.createElement("button");
        removeButton.className = "photo-remove";
        removeButton.type = "button";
        removeButton.textContent = "×";
        removeButton.setAttribute("aria-label", "Remove photo");

        removeButton.addEventListener("click", () => {
          removePhoto(photo);
        });

        slot.appendChild(removeButton);

        const captionInput = document.createElement("input");
        captionInput.className = "photo-caption-edit";
        captionInput.type = "text";
        captionInput.maxLength = 180;
        captionInput.placeholder = "Add a caption…";
        captionInput.value = photo.caption || "";

        const captionSave = document.createElement("button");
        captionSave.className = "caption-save";
        captionSave.type = "button";
        captionSave.textContent = "SAVE CAPTION";

        captionSave.addEventListener("click", async () => {
          captionSave.disabled = true;

          try {
            const { error } = await supabase
              .from("map_photos")
              .update({ caption: captionInput.value.trim() })
              .eq("id", photo.id);

            if (error) throw error;

            captionSave.textContent = "SAVED ✓";

          } catch (error) {
            console.error(error);
            alert("The caption couldn't be saved. Please try again.");

          } finally {
            captionSave.disabled = false;
          }
        });

        slot.append(captionInput, captionSave);

      } else if (photo.caption) {
        const caption = document.createElement("figcaption");
        caption.className = "photo-caption";
        caption.textContent = photo.caption;
        slot.appendChild(caption);
      }

      grid.appendChild(slot);
    });

  } catch (error) {
    console.error("Could not load photos:", error);

    grid.innerHTML =
      '<p class="photo-loading">Photos could not be opened right now. Please try again later.</p>';
  }
}

async function uploadPhotos(placeId, files) {
  for (const file of files) {
    const blob = await compressImage(file);
    const filePath = `${placeId}/${crypto.randomUUID()}.jpg`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(filePath, blob, {
        contentType: "image/jpeg",
        upsert: false,
        cacheControl: "3600"
      });

    if (uploadError) throw uploadError;

    const { error: rowError } = await supabase
      .from("map_photos")
      .insert({
        place_id: placeId,
        storage_path: filePath,
        caption: "",
        sort_order: Math.floor(Date.now() / 1000)
      });

    if (rowError) {
      await supabase.storage.from(BUCKET).remove([filePath]);
      throw rowError;
    }
  }
}

async function removePhoto(photo) {
  if (!confirm("Remove this photo from this location?")) return;

  try {
    const { error: storageError } = await supabase.storage
      .from(BUCKET)
      .remove([photo.storage_path]);

    if (storageError) throw storageError;

    const { error: rowError } = await supabase
      .from("map_photos")
      .delete()
      .eq("id", photo.id);

    if (rowError) throw rowError;

    if (activePlace) {
      renderPhotos(activePlace);
    }

  } catch (error) {
    console.error(error);
    alert("This photo couldn't be removed. Please try again.");
  }
}

/* =========================================
   SAVE LOCATION NOTE
========================================= */

$("save-note").addEventListener("click", async () => {
  if (!activePlace || !currentUser || !supabase) return;

  const button = $("save-note");
  button.disabled = true;
  $("save-message").textContent = "Saving online…";

  try {
    const note = $("place-note").value;

    const { error } = await supabase
      .from("map_place_notes")
      .upsert(
        {
          place_id: activePlace.id,
          note,
          updated_at: new Date().toISOString()
        },
        { onConflict: "place_id" }
      );

    if (error) throw error;

    $("public-note").textContent =
      note.trim() || "No note added yet.";

    $("save-message").textContent = "Saved online ✦";

  } catch (error) {
    console.error(error);

    $("save-message").textContent =
      "Couldn't save. Please try again.";

  } finally {
    button.disabled = false;
  }
});

/* =========================================
   UPLOAD PHOTOS
========================================= */

$("photo-input").addEventListener("change", async event => {
  if (!activePlace || !currentUser || !supabase) return;

  const placeAtUpload = activePlace;

  const files = Array.from(event.target.files || [])
    .filter(file => file.type.startsWith("image/"));

  if (!files.length) return;

  const uploadLabel = document.querySelector(".photo-upload span");
  const originalLabel = uploadLabel.textContent;

  uploadLabel.textContent = "ADDING PHOTOS…";

  try {
    await uploadPhotos(placeAtUpload.id, files);

    if (activePlace?.id === placeAtUpload.id) {
      await renderPhotos(placeAtUpload);
    }

  } catch (error) {
    console.error(error);

    alert(
      `The photos couldn't be uploaded. ${error.message || "Please try again."}`
    );

  } finally {
    uploadLabel.textContent = originalLabel;
    event.target.value = "";
  }
});

/* =========================================
   IMPORT OLD DEVICE PHOTOS AND NOTES
========================================= */

function openLegacyPhotoDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("little-archive-map-photos", 1);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function migrateThisDeviceContent() {
  if (
    !currentUser ||
    !supabase ||
    localStorage.getItem("archive-supabase-device-migrated-v1") === "yes"
  ) return;

  try {
    const localNotes = JSON.parse(
      localStorage.getItem("archive-place-notes") || "{}"
    );

    for (const [placeId, note] of Object.entries(localNotes)) {
      const { data: existing, error: readError } = await supabase
        .from("map_place_notes")
        .select("place_id")
        .eq("place_id", placeId)
        .maybeSingle();

      if (readError) throw readError;

      if (!existing && typeof note === "string" && note.trim()) {
        const { error } = await supabase
          .from("map_place_notes")
          .insert({ place_id: placeId, note });

        if (error) throw error;
      }
    }

    let legacyPhotos = [];

    try {
      const database = await openLegacyPhotoDatabase();

      legacyPhotos = await new Promise((resolve, reject) => {
        const transaction = database.transaction("photos", "readonly");
        const request = transaction.objectStore("photos").getAll();

        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
      });

    } catch (error) {
      console.warn("No older photo database was found:", error);
    }

    for (const photo of legacyPhotos) {
      if (!photo.blob || !photo.placeId) continue;

      const path = `${photo.placeId}/${crypto.randomUUID()}.jpg`;

      const blob = await compressImage(
        new File([photo.blob], "old-photo", {
          type: photo.blob.type || "image/jpeg"
        })
      );

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, blob, {
          contentType: "image/jpeg",
          upsert: false
        });

      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase
        .from("map_photos")
        .insert({
          place_id: photo.placeId,
          storage_path: path,
          caption: "",
          sort_order: Math.floor(
  Number(photo.createdAt || Date.now()) > 1000000000000
    ? Number(photo.createdAt || Date.now()) / 1000
    : Number(photo.createdAt || Date.now())
)
        });

      if (insertError) throw insertError;
    }

    localStorage.setItem(
      "archive-supabase-device-migrated-v1",
      "yes"
    );

    if (activePlace) {
      await loadPlaceNote(activePlace);
      await renderPhotos(activePlace);
    }

    if (legacyPhotos.length || Object.keys(localNotes).length) {
      alert(
        "Your older map notes and photos have been copied online. The originals are still kept on this device."
      );
    }

  } catch (error) {
    console.error("Migration did not finish:", error);

    alert(
      "Some older photos or notes could not be copied online. The originals are still saved on this device."
    );
  }
}

/* =========================================
   EXPANDABLE JOURNAL
========================================= */

const memoryPanel = $("memory-panel");

function expandJournal() {
  memoryPanel.classList.add("expanded");
  document.body.classList.add("journal-open");
  $("close-panel").focus();
}

function closeJournal() {
  memoryPanel.classList.remove("expanded");
  document.body.classList.remove("journal-open");
}

$("expand-panel").addEventListener("click", expandJournal);
$("close-panel").addEventListener("click", closeJournal);

document.addEventListener("keydown", event => {
  if (
    event.key === "Escape" &&
    memoryPanel.classList.contains("expanded")
  ) {
    closeJournal();
  }
});

$("back-to-map").addEventListener("click", () => {
  closeJournal();

  $("place-content").hidden = true;
  $("empty-state").hidden = false;

  if (activeMarker) {
    activeMarker.getElement()
      ?.querySelector(".memory-pin")
      ?.classList.remove("selected");
  }

  activePlace = null;
  activeMarker = null;
});

/* =========================================
   FILTERS
========================================= */

document.querySelectorAll(".filter-button").forEach(button => {
  button.addEventListener("click", () => {
    if (!map) return;

    document.querySelectorAll(".filter-button").forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");
    currentFilter = button.dataset.filter;

    createMarkers();

    if (currentFilter === "all") {
      map.flyTo([34.2, 73.7], 6, { duration: 1.2 });

    } else {
      const visible = places.filter(place =>
        place.region === currentFilter
      );

      if (visible.length) {
        map.flyToBounds(
          L.latLngBounds(
            visible.map(place => [place.lat, place.lng])
          ),
          {
            padding: [55, 55],
            duration: 1.2,
            maxZoom: 10
          }
        );
      }
    }
  });
});

$("reset-map").addEventListener("click", () => {
  if (!map) return;

  document.querySelectorAll(".filter-button").forEach(button => {
    button.classList.remove("active");
  });

  document
    .querySelector('[data-filter="all"]')
    .classList.add("active");

  currentFilter = "all";
  createMarkers();

  map.flyTo([34.2, 73.7], 6, { duration: 1.4 });
});

/* =========================================
   START THE PAGE
========================================= */

initialiseMap();
refreshSession();
})();
