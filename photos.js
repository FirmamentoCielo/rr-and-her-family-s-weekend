(() => {
  "use strict";
  const slots = new Map(Array.from(document.querySelectorAll("#photos [data-photo]"), (slot) => [slot.dataset.photo, slot]));
  const preview = document.querySelector(".photo-preview");
  const print = preview.querySelector("img");
  const caption = preview.querySelector("figcaption");
  const save = preview.querySelector("[data-photo-save]");
  let pending;

  window.previewWeekendPhoto = (id, source, { title, onSave, onClose } = {}) => {
    const slot = slots.get(id);
    if (!slot || pending) return;
    pending = { slot, source, onSave, onClose };
    print.src = source;
    print.alt = slot.querySelector("img").alt;
    print.classList.toggle("pixel-print", id === "park" || id === "fair");
    caption.textContent = title ?? slot.querySelector("figcaption").firstChild.textContent.trim();
    preview.showModal();
    save.focus();
    window.weekendSounds?.("shutter");
  };

  save.addEventListener("click", () => {
    if (!pending) return;
    const { slot, source, onSave } = pending;
    const image = slot.querySelector("img");
    image.src = source;
    image.hidden = false;
    slot.querySelector(".photo-print span").hidden = true;
    const download = slot.querySelector(".photo-download");
    download.href = source;
    download.hidden = false;
    preview.close();
    onSave?.();
  });
  preview.querySelector("[data-photo-discard]").addEventListener("click", () => preview.close());
  preview.addEventListener("close", () => {
    const closed = pending;
    pending = undefined;
    print.removeAttribute("src");
    closed?.onClose?.();
  });
})();
