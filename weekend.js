const titles = {
  family: "小羊家",
  rental: "小羊的男朋友的出租屋",
  jingzhou: "小羊的男朋友的家",
  letter: "小羊收",
};

const dialog = document.querySelector(".scene");
const title = document.querySelector("#scene-title");
const content = document.querySelector("#scene-content");
let courtyardGreeting;

function showScene(scene) {
  clearTimeout(courtyardGreeting);
  if (scene === "family" || scene === "rental") {
    document.querySelector('[data-scene="' + scene + '"]').classList.add("is-lit");
  }

  title.textContent = titles[scene];
  content.replaceChildren(document.getElementById(scene).content.cloneNode(true));

  if (dialog.open) {
    dialog.querySelector(".close").focus();
  } else {
    dialog.showModal();
  }
}

document.querySelectorAll("[data-scene]").forEach((button) => {
  button.addEventListener("click", () => showScene(button.dataset.scene));
});

content.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.matches(".grape-trigger")) {
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

    for (const piece of content.querySelectorAll(".grape-piece")) {
      piece.getAnimations().forEach((animation) => animation.cancel());
      piece.hidden = false;
      if (reduceMotion) continue;

      const isFlesh = piece.matches(".grape-flesh");
      piece.animate([
        { left: "37%", top: "85%", opacity: 0 },
        { left: isFlesh ? "52%" : "47%", top: isFlesh ? "62%" : "53%", opacity: 1, offset: 0.48 },
        { left: isFlesh ? "68%" : "56%", top: isFlesh ? "54%" : "44%", opacity: 1, offset: 0.82 },
        { left: isFlesh ? "68%" : "56%", top: isFlesh ? "54%" : "44%", opacity: 0 },
      ], { duration: 760, easing: "ease-out" });
    }

    content.querySelector(".grape-result").textContent = "世界上居然有小羊这样爱吃葡萄皮的人";
    button.querySelector(".paper-button").textContent = "再剥一次";
  }

  if (button.matches(".rental-person")) {
    content.querySelector(".rental-speech").textContent = "小羊要怎么过周末呀";
    content.querySelector(".weekend-options").hidden = false;
    button.setAttribute("aria-expanded", "true");
    return;
  }

  if (button.matches("[data-weekend]")) {
    for (const option of content.querySelectorAll("[data-weekend]")) {
      option.setAttribute("aria-pressed", String(option === button));
    }
    content.querySelector(".weekend-choice").textContent = button.dataset.weekend;
    return;
  }

  if (button.matches(".family-dad")) {
    content.querySelector(".family-speech").textContent = "我们去逛庙会吧";
    content.querySelector(".family-outing").hidden = false;
    button.setAttribute("aria-expanded", "true");
    return;
  }

  if (button.dataset.templeChoice) {
    const dad = content.querySelector(".family-dad");
    content.querySelector(".family-speech").textContent = button.dataset.templeChoice === "yes"
      ? "好，咱们出发！"
      : "好，慢慢想。";
    content.querySelector(".family-outing").hidden = true;
    dad.setAttribute("aria-expanded", "false");
    if (button.dataset.templeChoice === "yes") window.openTempleFair?.(dad);
    else dad.focus();
    return;
  }



  if (button.matches(".rental-letter")) showScene("letter");

  if (button.matches(".courtyard-person")) {
    clearTimeout(courtyardGreeting);
    const speaker = button.dataset.relative;
    const speech = content.querySelector(".courtyard-speech");
    speech.textContent = "";

    for (const person of content.querySelectorAll(".courtyard-person")) {
      person.setAttribute("aria-pressed", String(person === button));
    }
    content.querySelector(".courtyard-name").textContent = speaker;

    courtyardGreeting = setTimeout(() => {
      speech.dataset.speaker = speaker;
      speech.textContent = "小羊你好呀";
    }, 220);
  }

  if (button.matches(".cat")) {
    window.weekendSounds?.("cat");
    const image = button.querySelector("img");
    const currentImage = image.getAttribute("src");
    image.src = image.dataset.alternate;
    image.dataset.alternate = currentImage;
    const wasActive = button.getAttribute("aria-pressed") === "true";
    button.setAttribute("aria-pressed", String(!wasActive));
  }
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
