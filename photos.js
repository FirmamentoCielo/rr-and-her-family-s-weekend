(() => {
  "use strict";
  const slots = new Map(Array.from(document.querySelectorAll("#photos [data-photo]"), (slot) => [slot.dataset.photo, slot]));

  window.saveWeekendPhoto = (id, source) => {
    const slot = slots.get(id);
    if (!slot) return;
    window.weekendSounds?.("shutter");
    const image = slot.querySelector("img");
    image.src = source;
    image.hidden = false;
    slot.querySelector(".photo-print span").hidden = true;
    const download = slot.querySelector(".photo-download");
    download.href = source;
    download.hidden = false;
  };
})();
