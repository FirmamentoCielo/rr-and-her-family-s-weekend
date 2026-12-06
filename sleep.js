(() => {
  "use strict";
  const dialog = document.querySelector("#sleep");
  const room = dialog.querySelector(".sleep-picture");
  const curtain = dialog.querySelector(".sleep-curtain");
  const lamp = dialog.querySelector(".sleep-lamp");
  const quilt = dialog.querySelector(".sleep-quilt");
  const asleep = dialog.querySelector(".sleep-asleep");
  const hint = dialog.querySelector(".sleep-hint");
  const voice = dialog.querySelector(".sleep-voice");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let entry;
  let settling;
  let dragStart;

  function show(phase, message, next) {
    room.dataset.phase = phase;
    for (const control of [curtain, quilt, lamp, asleep]) control.hidden = control !== next;
    hint.textContent = message;
    if (next) (next.querySelector("button") ?? next).focus();
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-open-sleep]");
    if (!button) return;
    entry = button;
    clearTimeout(settling);
    dragStart = null;
    room.style.removeProperty("--quilt-scale");
    voice.preload = "auto";
    dialog.showModal();
    show("curtain", "先拉上窗帘。", curtain);
  });

  curtain.addEventListener("click", () => {
    if (room.dataset.phase !== "curtain") return;
    show("quilt", "点一下被角，或者把被角往上拉。", quilt);
  });

  function pullQuilt() {
    if (room.dataset.phase !== "quilt") return;
    show("snuggle", "小羊把被子拉了过来。男朋友轻轻拉回一点点。");
    window.weekendSounds?.("blanket");
    settling = setTimeout(() => {
      if (dialog.open) show("lamp", "被子盖好了。关掉床头灯吧。", lamp);
    }, reduced.matches ? 150 : 1180);
  }

  lamp.addEventListener("click", () => {
    if (room.dataset.phase !== "lamp") return;
    show("asleep", "", asleep);
    window.weekendSounds?.("blanket-stop");
    if (voice.getAttribute("src")) voice.play().catch(() => {});
  });

  quilt.addEventListener("click", pullQuilt);
  quilt.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    dragStart = event.clientY;
    quilt.setPointerCapture(event.pointerId);
  });
  quilt.addEventListener("pointermove", (event) => {
    if (dragStart == null) return;
    const distance = Math.max(0, Math.min(45, dragStart-event.clientY));
    room.style.setProperty("--quilt-scale", String(1+distance*.0018));
  });
  quilt.addEventListener("pointerup", (event) => {
    if (dragStart == null) return;
    const distance = dragStart-event.clientY;
    dragStart = null;
    if (distance > 12) pullQuilt();
    else room.style.removeProperty("--quilt-scale");
  });
  quilt.addEventListener("pointercancel", () => {
    dragStart = null;
    room.style.removeProperty("--quilt-scale");
  });

  dialog.addEventListener("close", () => {
    clearTimeout(settling);
    window.weekendSounds?.("blanket-stop");
    if (voice.getAttribute("src")) { voice.pause(); voice.currentTime = 0; }
    entry?.focus();
  });
})();

