
/*
  ADDING A LOCATION LATER:
  Copy one location object, change its details and coordinates,
  and add it inside the places array.
*/

const places = [
  // LAHORE
  {
    id: "lums",
    name: "LUMS",
    region: "Lahore",
    lat: 31.4697,
    lng: 74.4112,
    description: "A place with its own little world of memories.",
    note: ""
  },
  {
    id: "mad-italian",
    name: "Mad Italian",
    region: "Lahore",
    lat: 31.5205,
    lng: 74.3495,
    description: "A little food stop in Lahore.",
    note: ""
  },
  {
    id: "h-block",
    name: "H Block",
    region: "Lahore",
    lat: 31.4695,
    lng: 74.3868,
    description: "H Block Market, DHA Phase 1 area.",
    note: ""
  },
  {
    id: "liberty",
    name: "Liberty Market",
    region: "Lahore",
    lat: 31.5118,
    lng: 74.3436,
    description: "Liberty Market, Gulberg.",
    note: ""
  },
  {
    id: "nca",
    name: "NCA",
    region: "Lahore",
    lat: 31.5687,
    lng: 74.3081,
    description: "National College of Arts, Mall Road.",
    note: ""
  },

  // ISLAMABAD
  {
    id: "daman-e-koh",
    name: "Daman-e-Koh",
    region: "Islamabad",
    lat: 33.7434,
    lng: 73.0551,
    description: "A viewpoint above Islamabad, in the Margalla Hills.",
    note: ""
  },

  // NORTHERN AREAS
  {
    id: "hunza",
    name: "Hunza",
    region: "North",
    lat: 36.3167,
    lng: 74.65,
    description: "Karimabad, in the heart of the Hunza Valley.",
    note: ""
  },
  {
    id: "fairy-meadows",
    name: "Fairy Meadows",
    region: "North",
    lat: 35.388,
    lng: 74.596,
    description: "The meadows beneath the mighty Nanga Parbat.",
    note: ""
  },
  {
    id: "sharan",
    name: "Sharan Forest",
    region: "North",
    lat: 34.895,
    lng: 73.628,
    description: "A forest escape in the Kaghan region.",
    note: ""
  },
  {
    id: "shogran",
    name: "Shogran",
    region: "North",
    lat: 34.628,
    lng: 73.497,
    description: "A mountain plateau in the Kaghan Valley.",
    note: ""
  },
  {
    id: "kumrat",
    name: "Kumrat Valley",
    region: "North",
    lat: 35.536,
    lng: 72.215,
    description: "A valley of forests, rivers and mountains in Upper Dir.",
    note: ""
  },

  // OTHER PLACES
  {
    id: "sialkot",
    name: "Sialkot",
    region: "Other",
    lat: 32.4927,
    lng: 74.531,
    description: "A city in northeastern Punjab.",
    note: ""
  },
  {
    id: "kartarpur",
    name: "Kartarpur",
    region: "Other",
    lat: 32.102,
    lng: 75.012,
    description: "Home to Gurdwara Darbar Sahib Kartarpur.",
    note: ""
  }
];

const map = L.map("memory-map", {
  zoomControl: true,
  scrollWheelZoom: true
}).setView([34.2, 73.7], 6);

// Light, detailed terrain map.
L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
  maxZoom: 17,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, map style &copy; <a href="https://opentopomap.org">OpenTopoMap</a>'
}).addTo(map);

const markerLayer = L.layerGroup().addTo(map);
const routeLayer = L.layerGroup().addTo(map);

let activePlace = null;
let activeMarker = null;
let currentFilter = "all";
let travelAnimation = null;

const discovered = JSON.parse(localStorage.getItem("archive-discovered") || "[]");
const savedNotes = JSON.parse(localStorage.getItem("archive-place-notes") || "{}");
const savedPhotos = JSON.parse(localStorage.getItem("archive-place-photos") || "{}");

const pinMarkers = {};

function saveDiscovery(id) {
  if (!discovered.includes(id)) {
    discovered.push(id);
    localStorage.setItem("archive-discovered", JSON.stringify(discovered));
  }
  updateProgress();
}

function updateProgress() {
  const total = places.length;
  const count = places.filter(place => discovered.includes(place.id)).length;
  const percentage = total ? (count / total) * 100 : 0;

  document.getElementById("discovery-count").textContent =
    `${count} / ${total} places discovered`;

  document.getElementById("progress-fill").style.width = `${percentage}%`;

  document.getElementById("game-status").textContent =
    count === total ? "ALL PLACES DISCOVERED ✦" :
    count === 0 ? "THE JOURNEY BEGINS" :
    count < 5 ? "JUST GETTING STARTED" :
    count < 10 ? "COLLECTING MEMORIES" :
    "SEASONED EXPLORER";
}

function makePin(place) {
  const isDiscovered = discovered.includes(place.id);

  return L.divIcon({
    className: "",
    html: `
      <div class="memory-pin ${isDiscovered ? "discovered" : ""}" data-id="${place.id}">
        <div class="pin-head"><span>✦</span></div>
      </div>
    `,
    iconSize: [34, 42],
    iconAnchor: [17, 42]
  });
}

function createMarkers() {
  markerLayer.clearLayers();

  places.forEach(place => {
    if (currentFilter !== "all" && place.region !== currentFilter) return;

    const marker = L.marker([place.lat, place.lng], {
      icon: makePin(place),
      title: place.name,
      riseOnHover: true
    }).addTo(markerLayer);

    marker.on("click", () => travelTo(place, marker));
    pinMarkers[place.id] = marker;
  });
}

function travelTo(place, marker) {
  activePlace = place;
  activeMarker = marker;

  if (travelAnimation) cancelAnimationFrame(travelAnimation);

  routeLayer.clearLayers();

  document.querySelectorAll(".memory-pin").forEach(pin => {
    pin.classList.remove("selected");
  });

  const pinElement = marker.getElement()?.querySelector(".memory-pin");
  if (pinElement) pinElement.classList.add("selected");

  const start = map.getCenter();
  const end = L.latLng(place.lat, place.lng);

  // Draw the animated route.
  const route = L.polyline([start, end], {
    color: "#642333",
    weight: 3,
    opacity: .85,
    dashArray: "8 10",
    className: "travel-route"
  }).addTo(routeLayer);

  // The little travelling star.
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

    const lat = start.lat + (end.lat - start.lat) * eased;
    const lng = start.lng + (end.lng - start.lng) * eased;

    traveller.setLatLng([lat, lng]);

    if (raw < 1) {
      travelAnimation = requestAnimationFrame(animate);
    } else {
      map.flyTo(end, place.region === "North" ? 10 : 13, {
        duration: 1.4,
        easeLinearity: .25
      });

      setTimeout(() => {
        routeLayer.clearLayers();
      }, 1800);
    }
  }

  travelAnimation = requestAnimationFrame(animate);

  saveDiscovery(place.id);
  showPlace(place);
}

function showPlace(place) {
  document.getElementById("empty-state").hidden = true;
  document.getElementById("place-content").hidden = false;

  document.getElementById("place-region").textContent =
    place.region === "North" ? "NORTHERN AREAS" : place.region.toUpperCase();

  document.getElementById("place-title").textContent = place.name;
  document.getElementById("place-description").textContent = place.description;
  document.getElementById("place-number").textContent =
    `✳ ${String(places.indexOf(place) + 1).padStart(2, "0")}`;

  document.getElementById("place-note").value =
    savedNotes[place.id] ?? place.note ?? "";

  document.getElementById("discovery-stamp").textContent =
    "✦ PLACE DISCOVERED";

  document.getElementById("save-message").textContent = "";

  renderPhotos(place);
}

function renderPhotos(place) {
  const grid = document.getElementById("photo-grid");
  grid.innerHTML = "";

  const photos = savedPhotos[place.id] || [];

  if (photos.length === 0) {
    grid.innerHTML = `
      <div class="photo-slot"><div class="photo-placeholder">PHOTO 01</div></div>
      <div class="photo-slot"><div class="photo-placeholder">PHOTO 02</div></div>
    `;
    return;
  }

  photos.forEach((photo, index) => {
    const slot = document.createElement("div");
    slot.className = "photo-slot";

    const image = document.createElement("img");
    image.src = photo;
    image.alt = `${place.name} memory ${index + 1}`;

    slot.appendChild(image);
    grid.appendChild(slot);
  });
}

document.getElementById("save-note").addEventListener("click", () => {
  if (!activePlace) return;

  savedNotes[activePlace.id] =
    document.getElementById("place-note").value;

  localStorage.setItem("archive-place-notes", JSON.stringify(savedNotes));

  document.getElementById("save-message").textContent = "Saved on this device ✦";
});

document.getElementById("photo-input").addEventListener("change", async event => {
  if (!activePlace) return;

  const files = Array.from(event.target.files || []);
  const existing = savedPhotos[activePlace.id] || [];

  for (const file of files) {
    if (!file.type.startsWith("image/")) continue;
    if (existing.length >= 8) break;

    const compressed = await compressImage(file);
    existing.push(compressed);
  }

  savedPhotos[activePlace.id] = existing;

  try {
    localStorage.setItem("archive-place-photos", JSON.stringify(savedPhotos));
    renderPhotos(activePlace);
  } catch (error) {
    alert("These photos are too large to save in this browser. Try adding fewer or smaller images.");
  }

  event.target.value = "";
});

function compressImage(file) {
  return new Promise(resolve => {
    const reader = new FileReader();

    reader.onload = event => {
      const image = new Image();

      image.onload = () => {
        const canvas = document.createElement("canvas");
        const maxWidth = 1100;
        const scale = Math.min(1, maxWidth / image.width);

        canvas.width = image.width * scale;
        canvas.height = image.height * scale;

        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL("image/jpeg", .78));
      };

      image.src = event.target.result;
    };

    reader.readAsDataURL(file);
  });
}

document.getElementById("back-to-map").addEventListener("click", () => {
  document.getElementById("place-content").hidden = true;
  document.getElementById("empty-state").hidden = false;

  if (activeMarker) {
    const pinElement = activeMarker.getElement()?.querySelector(".memory-pin");
    if (pinElement) pinElement.classList.remove("selected");
  }

  activePlace = null;
  activeMarker = null;
});

document.querySelectorAll(".filter-button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter-button").forEach(b => b.classList.remove("active"));
    button.classList.add("active");

    currentFilter = button.dataset.filter;
    createMarkers();

    if (currentFilter === "all") {
      map.flyTo([34.2, 73.7], 6, { duration: 1.2 });
    } else {
      const visible = places.filter(p => currentFilter === "all" || p.region === currentFilter);

      if (visible.length) {
        const bounds = L.latLngBounds(visible.map(p => [p.lat, p.lng]));
        map.flyToBounds(bounds, { padding: [55, 55], duration: 1.2, maxZoom: 10 });
      }
    }
  });
});

document.getElementById("reset-map").addEventListener("click", () => {
  document.querySelectorAll(".filter-button").forEach(b => b.classList.remove("active"));
  document.querySelector('[data-filter="all"]').classList.add("active");

  currentFilter = "all";
  createMarkers();
  map.flyTo([34.2, 73.7], 6, { duration: 1.4 });
});

createMarkers();
updateProgress();
