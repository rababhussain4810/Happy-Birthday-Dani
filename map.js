const placeNotes = {
  Islamabad: { title: "Islamabad", note: "Add the story behind this pin — a favourite spot, a long drive, or a day that deserves its own little paragraph." },
  Lahore: { title: "Lahore", note: "A place, a plan, a meal, or a memory. Replace this note with your own." },
  Hunza: { title: "Hunza", note: "If this is one of your places, add the moment you want to remember here." },
  Skardu: { title: "Skardu", note: "A placeholder for a real memory. You can rename or remove this pin in map.html." }
};
document.querySelectorAll(".map-pin").forEach(pin => {
  const activate = () => {
    const place = placeNotes[pin.dataset.place];
    document.querySelectorAll(".map-pin").forEach(p => p.classList.remove("selected"));
    pin.classList.add("selected");
    document.getElementById("place-title").textContent = place.title;
    document.getElementById("place-copy").textContent = place.note;
  };
  pin.addEventListener("click", activate);
  pin.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); activate(); }
  });
});