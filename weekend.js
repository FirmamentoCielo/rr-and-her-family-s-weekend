const titles = {
  family: "小羊家",
  rental: "小羊的男朋友的出租屋",
  jingzhou: "小羊的男朋友的家",
  "winter-check": "小羊！你穿上你的厚厚羽绒服和你的暖暖大棉裤了吗！",
  "dongbei-visit": "到姥姥家啦",
  "dongbei-pie": "和姥姥做酸菜馅饼",
  "dongbei-dumpling-pot": "姥姥的饺子锅",
  "dongbei-dumpling-plate": "找幸运饺子",
  "dongbei-dumpling-family": "找到幸运硬币啦！",
  "winter-outdoors": "到雪地上玩",
  "winter-sled": "冰湖爬犁",
  "winter-snowman": "堆雪人",
  "winter-fishing": "冰钓",
  dongbei: "东北老家",
  letter: "小羊收",
};

const dialog = document.querySelector(".scene");
const title = document.querySelector("#scene-title");
const content = document.querySelector("#scene-content");
const winterHome = dialog.querySelector(".winter-home");
const mapClose = dialog.querySelector(".close");
const outdoorGames = {
  "winter-sled": (root) => mountWinterSled(root),
  "winter-snowman": (root) => mountWinterSnowman(root),
  "winter-fishing": (root) => mountWinterFishing(root),
};
let courtyardGreeting;
let stopScene;
let winterMeal;

function showScene(scene, heading = titles[scene]) {
  stopScene?.();
  stopScene = undefined;
  clearTimeout(courtyardGreeting);
  if (scene === "family" || scene === "rental") {
    document.querySelector('[data-scene="' + scene + '"]').classList.add("is-lit");
  }

  dialog.classList.toggle("winter-check", scene === "winter-check");
  const outdoors = scene === "winter-outdoors" || Object.hasOwn(outdoorGames, scene);
  winterHome.hidden = !outdoors;
  mapClose.parentElement.hidden = outdoors;
  dialog.dataset.currentScene = scene;
  title.textContent = heading;
  content.replaceChildren(document.getElementById(scene).content.cloneNode(true));
  if (content.querySelector(".winter-mom")) {
    content.append(document.querySelector("#winter-invitation").content.cloneNode(true));
  }
  dialog.scrollTop = 0;

  if (dialog.open) {
    (outdoors ? winterHome : mapClose).focus();
  } else {
    dialog.showModal();
  }
  if (scene === "winter-check") content.querySelector('[data-winter-choice="ready"]').focus();
  if (Object.hasOwn(outdoorGames, scene)) stopScene = outdoorGames[scene](content);
}

document.querySelectorAll("[data-scene]").forEach((button) => {
  button.addEventListener("click", () => showScene(button.dataset.scene));
});

content.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.winterChoice) {
    if (button.dataset.winterChoice === "ready") showScene("dongbei-visit");
    else dialog.close();
    return;
  }

  if (button.matches("[data-dongbei-reply]")) {
    content.querySelector(".dongbei-line strong").textContent = "小羊";
    content.querySelector(".dongbei-line span").textContent = button.textContent;
    button.hidden = true;
    const next = content.querySelector("[data-dongbei-ask]");
    next.hidden = false;
    next.focus();
    return;
  }

  if (button.matches("[data-dongbei-ask]")) {
    content.querySelector(".dongbei-line strong").textContent = "姥姥";
    content.querySelector(".dongbei-line span").textContent = "那好 想吃点啥呀小羊";
    button.hidden = true;
    const foods = content.querySelectorAll("[data-dongbei-food]");
    for (const food of foods) food.hidden = false;
    foods[0].focus();
    return;
  }

  if (button.matches("[data-dongbei-food]")) {
    if (button.dataset.dongbeiFood === "pie") {
      showScene("dongbei-pie");
      stopScene = mountDongbeiPie(content.querySelector(".pie-game"), () => showScene("dongbei"));
    } else {
      showScene("dongbei-dumpling-pot");
      mountDongbeiDumplingPot(content, (lucky) => {
        showScene("dongbei-dumpling-plate");
        mountDongbeiDumplingPlate(content, lucky, () => showScene("dongbei-dumpling-family"));
      });
    }
    return;
  }

  if (button.matches(".winter-mom")) {
    const invitation = content.querySelector(".winter-invitation");
    invitation.hidden = false;
    invitation.querySelector(".winter-mom-speech").textContent = "妈妈：咱出去逛会儿啊";
    invitation.querySelector(".winter-outing-answers").hidden = false;
    button.setAttribute("aria-expanded", "true");
    invitation.querySelector('[data-winter-outing="yes"]').focus();
    return;
  }

  if (button.dataset.winterOuting === "yes") {
    winterMeal = dialog.dataset.currentScene;
    showScene("winter-outdoors");
    return;
  }

  if (button.dataset.winterOuting === "no") {
    content.querySelector(".winter-mom-speech").textContent = "妈妈：那就在炕上再暖会儿。";
    content.querySelector(".winter-outing-answers").hidden = true;
    const mom = content.querySelector(".winter-mom");
    mom.setAttribute("aria-expanded", "false");
    mom.focus();
    return;
  }

  if (button.dataset.winterGame) {
    showScene(button.dataset.winterGame);
    return;
  }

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
  if (event.target !== dialog) return;
  if (winterHome.hidden) dialog.close();
  else showScene(winterMeal);
});

content.addEventListener("click", (event) => {
  if (event.target.closest(".winter-album")) dialog.close();
});

winterHome.addEventListener("click", () => showScene(winterMeal));
dialog.addEventListener("cancel", (event) => {
  if (winterHome.hidden) return;
  event.preventDefault();
  showScene(winterMeal);
});

dialog.addEventListener("close", () => {
  if (dialog.open) return;
  stopScene?.();
  stopScene = undefined;
});
