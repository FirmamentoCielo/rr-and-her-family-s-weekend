function mountDongbeiPie(game, finish) {
  const seam = game.querySelector(".pie-seam");
  const dough = game.querySelector(".pie-dough");
  const step = game.querySelector(".pie-step");
  const message = game.querySelector(".pie-message");
  const action = game.querySelector(".pie-action");
  const segments = [];
  const heat = [0, 0];
  const cookingTime = 4200;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let pinched = 0;
  let pointer;
  let topSide = 0;
  let lastTick;
  let cookingTimer;
  let cookingCue;
  let flipAnimation;

  for (let index = 0; index < 8; index++) {
    const segment = document.createElement("button");
    segment.type = "button";
    segment.className = "pie-segment";
    segment.setAttribute("aria-label", `捏合第 ${index + 1} 段`);
    segment.setAttribute("aria-pressed", "false");
    segment.style.setProperty("--angle", `${index * 45}deg`);
    seam.append(segment);
    segments.push(segment);
  }

  function pinch(segment) {
    if (game.dataset.phase !== "seal" || !segment || segment.getAttribute("aria-pressed") === "true") return;
    segment.setAttribute("aria-pressed", "true");
    if (++pinched < segments.length) {
      message.textContent = `捏好了 ${pinched} 段，还有 ${segments.length - pinched} 段没收口。`;
      return;
    }
    game.dataset.phase = "press";
    seam.hidden = true;
    action.hidden = false;
    action.textContent = "轻轻按扁";
    message.textContent = "收口啦！用手掌轻轻把面团按扁。";
    action.focus();
  }

  seam.addEventListener("click", (event) => pinch(event.target.closest(".pie-segment")));
  seam.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    pointer = event.pointerId;
    seam.setPointerCapture(pointer);
    pinch(event.target.closest(".pie-segment"));
  });
  seam.addEventListener("pointermove", (event) => {
    if (event.pointerId !== pointer) return;
    pinch(document.elementFromPoint(event.clientX, event.clientY)?.closest(".pie-segment"));
  });
  seam.addEventListener("lostpointercapture", () => { pointer = undefined; });
  function pressDough() {
    if (game.dataset.phase === "press") {
      action.click();
      action.focus({ preventScroll: true });
    }
  }
  dough.addEventListener("click", pressDough);
  dough.addEventListener("pointerup", (event) => {
    if (event.pointerType !== "mouse" && event.isPrimary) pressDough();
  });

  function cook(now = performance.now()) {
    const bottomSide = 1 - topSide;
    heat[bottomSide] = Math.min(cookingTime, heat[bottomSide] + now - lastTick);
    lastTick = now;
    dough.style.setProperty("--toast", heat[topSide] / cookingTime);
    dough.style.setProperty("--puff", Math.min(1, heat[bottomSide] / cookingTime));
    const cue = heat[0] === cookingTime && heat[1] === cookingTime ? "plate"
      : heat[bottomSide] === cookingTime ? "turn" : "wait";
    if (cue === cookingCue) return;
    cookingCue = cue;
    action.textContent = cue === "plate" ? "装盘" : "用锅铲翻面";
    message.textContent = {
      wait: "听，锅里滋啦滋啦的。等饼边鼓起来，再翻面。",
      turn: "姥姥说「小羊，底下金黄了，翻个面儿！」",
      plate: "两面都金黄啦！把馅饼装盘吧。",
    }[cue];
  }

  function stopCooking() {
    if (cookingTimer === undefined) return;
    clearInterval(cookingTimer);
    cookingTimer = undefined;
    flipAnimation?.cancel();
    window.weekendSounds?.("sizzle-stop");
  }

  action.addEventListener("click", () => {
    switch (game.dataset.phase) {
      case "fill":
        game.dataset.phase = "seal";
        seam.hidden = false;
        action.hidden = true;
        message.textContent = "沿面皮边缘划一圈，或把八段逐个点合。";
        segments[0].focus();
        break;
      case "press":
        game.dataset.phase = "flat";
        step.textContent = "烙馅饼";
        message.textContent = "饼按好啦，放进平底锅里。";
        action.textContent = "把饼放进锅里";
        break;
      case "flat":
        game.dataset.phase = "cook";
        lastTick = performance.now();
        cook(lastTick);
        cookingTimer = setInterval(cook, 100);
        window.weekendSounds?.("sizzle");
        break;
      case "cook": {
        const now = performance.now();
        cook(now);
        if (cookingCue === "plate") {
          stopCooking();
          finish();
          break;
        }
        topSide = 1 - topSide;
        cook(now);
        if (!reduceMotion.matches) {
          flipAnimation?.cancel();
          flipAnimation = dough.animate(
            [{ transform: "scaleY(1)" }, { transform: "scaleY(.18) translateY(-18%)" }, { transform: "scaleY(1)" }],
            { duration: 240, easing: "ease-in-out" },
          );
        }
        break;
      }
    }
  });

  action.focus({ preventScroll: true });
  return stopCooking;
}
