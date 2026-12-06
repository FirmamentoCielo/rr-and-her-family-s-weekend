(() => {
  "use strict";
  const picker = document.querySelector("#meal-picker");
  const sushi = document.querySelector("#sushi");
  const pizza = document.querySelector("#pizza");
  const screen = sushi.querySelector(".sushi-screen");
  const menu = sushi.querySelector(".sushi-menu");
  const table = sushi.querySelector(".sushi-table");
  const belt = sushi.querySelector(".sushi-belt");
  const sushiStatus = sushi.querySelector(".sushi-message");
  const nextOrder = sushi.querySelector(".sushi-again");
  const pizzaStatus = pizza.querySelector(".pizza-message");
  const board = pizza.querySelector(".pizza-board canvas");
  const cutButton = pizza.querySelector(".pizza-cut");
  const paint = board.getContext("2d");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const food = {
    burger: "汉堡肉寿司",
    ramen: "味噌拉面",
    roast: "慢烤牛肉寿司",
    salmon: "三文鱼刺身",
  };
  const notes = {
    open: [440, 587], order: [520, 690], belt: [170, 215, 280, 650],
    serve: [330, 523, 660], bite: [270, 405], drop: [300, 165],
    ready: [580, 780], slip: [270, 130], lift: [400, 520],
    done: [392, 523, 659], close: [450, 330],
  };
  let audio;
  let entry;
  let delivery;
  let cuts = new Set();
  let startPoint;
  let dragPoint;

  // The shutter is synthesized. The other clips are CC0 Freesound recordings: 814892, 644490, 717648, 370217, and 272223.
  const recordings = {
    cat: ["cat.mp3", .14],
    blanket: ["blanket.mp3", .55],
    ducks: ["ducks.wav", .62],
    boil: ["boil.mp3", .40],
    sizzle: ["pie-sizzle.wav", .24],
    crunch: ["crunch.wav", .69],
    shutter: ["camera-shutter.wav", .45],
  };
  const clips = new Map();

  window.weekendSounds = (kind) => {
    const name = kind === "boil-start" ? "boil" : kind.replace(/-stop$/, "");
    const stopping = kind.endsWith("-stop");
    let sound = clips.get(name);
    if (!sound) {
      if (stopping || !Object.hasOwn(recordings, name)) return;
      const [file, volume] = recordings[name];
      sound = new Audio("./audio/" + file);
      sound.volume = volume;
      sound.loop = name === "boil" || name === "sizzle";
      clips.set(name, sound);
    }
    sound.pause();
    sound.currentTime = 0;
    if (!stopping) sound.play().catch(() => {});
  };



  window.mealSound = (sound) => {
    try {
      audio ??= new AudioContext();
      if (audio.state === "suspended") audio.resume().catch(() => {});
      notes[sound].forEach((pitch, i) => {
        const time = audio.currentTime + i*(sound === "belt" ? .13 : .068);
        const tone = audio.createOscillator();
        const volume = audio.createGain();
        tone.type = "triangle";
        tone.frequency.setValueAtTime(pitch, time);
        if (sound === "drop") tone.frequency.exponentialRampToValueAtTime(pitch*.62, time+.09);
        volume.gain.setValueAtTime(.0001, time);
        volume.gain.exponentialRampToValueAtTime(.095, time+.013);
        volume.gain.exponentialRampToValueAtTime(.0001, time+.11);
        tone.connect(volume).connect(audio.destination);
        tone.start(time);
        tone.stop(time+.12);
      });
    } catch {
      // The games also work when audio is unavailable.
    }
  };

  function makeDish(id) {
    const icon = document.createElement("span");
    icon.className = "sushi-icon sushi-" + id;
    icon.setAttribute("aria-hidden", "true");
    icon.append(document.createElement("i"));
    return icon;
  }

  for (const [id, name] of Object.entries(food)) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.sushiOrder = id;
    button.append(makeDish(id), document.createTextNode(name));
    menu.append(button);
  }

  function resetSushi() {
    clearTimeout(delivery);
    screen.hidden = false;
    table.hidden = true;
    nextOrder.hidden = true;
    belt.replaceChildren();
    sushiStatus.textContent = "在屏幕上点一道菜。";
  }

  function sendOrder(id) {
    if (screen.hidden || !food[id]) return;
    window.mealSound("order");
    screen.hidden = true;
    table.hidden = false;
    sushiStatus.textContent = food[id] + "正在送过来。";
    const dish = document.createElement("button");
    dish.type = "button";
    dish.className = "sushi-delivery";
    dish.dataset.dish = id;
    dish.setAttribute("aria-label", "拿起" + food[id]);
    dish.disabled = true;
    dish.append(makeDish(id));
    belt.replaceChildren(dish);
    window.mealSound("belt");
    delivery = setTimeout(() => {
      if (!sushi.open) return;
      if (id === "salmon") {
        dish.classList.add("sushi-to-boy");
        window.mealSound("serve");
        sushiStatus.textContent = "三文鱼刺身送到旁边啦，小羊的男朋友接住了。";
        nextOrder.hidden = false;
        nextOrder.focus();
      } else {
        window.mealSound("ready");
        dish.disabled = false;
        sushiStatus.textContent = food[id] + "到啦，点盘子拿下来。";
        dish.focus();
      }
    }, reduceMotion.matches ? 300 : 1900);
  }

  function drawCuts() {
    paint.clearRect(0, 0, board.width, board.height);
    paint.lineCap = "round";
    for (const angle of cuts) {
      const x = Math.cos(angle) * 179;
      const y = Math.sin(angle) * 179;
      line(300-x, 195-y, 300+x, 195+y, "#793925", 4);
      line(300-x, 196-y, 300+x, 196+y, "#fce6b3", 1);
    }
    if (startPoint && dragPoint) line(startPoint.x, startPoint.y, dragPoint.x, dragPoint.y, "#fff1c8", 3);
  }

  function line(x1,y1,x2,y2,color,width) {
    paint.strokeStyle = color;
    paint.lineWidth = width;
    paint.beginPath();
    paint.moveTo(x1,y1);
    paint.lineTo(x2,y2);
    paint.stroke();
  }

  function resetPizza() {
    cuts = new Set();
    startPoint = dragPoint = null;
    cutButton.textContent = "切一刀";
    pizzaStatus.textContent = "从披萨一侧拖过中心切一刀，也可以点「切一刀」。";
    drawCuts();
  }

  function addCut(angle) {
    if (cuts.size === 4 || cuts.has(angle)) {
      if (cuts.size !== 4) pizzaStatus.textContent = "这一刀切过啦，换个方向。";
      return;
    }
    cuts.add(angle);
    drawCuts();
    window.weekendSounds("crunch");
    if (cuts.size === 4) {
      pizzaStatus.textContent = "切好啦！八块披萨，两只小羊一起吃。";
      cutButton.textContent = "再切一个";
      setTimeout(() => { if (pizza.open && cuts.size === 4) window.mealSound("done"); }, 190);
    } else {
      pizzaStatus.textContent = "已经切了 " + cuts.size + " 刀。";
    }
  }

  const angles = [0, Math.PI/4, Math.PI/2, 3*Math.PI/4];
  function point(event) {
    const rect = board.getBoundingClientRect();
    return { x: (event.clientX-rect.left)*board.width/rect.width, y: (event.clientY-rect.top)*board.height/rect.height };
  }

  board.addEventListener("pointerdown", (event) => {
    if (cuts.size === 4 || event.button !== 0) return;
    startPoint = point(event);
    board.setPointerCapture(event.pointerId);
  });
  board.addEventListener("pointermove", (event) => {
    if (!startPoint) return;
    dragPoint = point(event);
    drawCuts();
  });
  board.addEventListener("pointercancel", () => { startPoint = dragPoint = null; drawCuts(); });
  board.addEventListener("pointerup", (event) => {
    if (!startPoint) return;
    const last = point(event);
    const dx = last.x-startPoint.x;
    const dy = last.y-startPoint.y;
    const length = Math.hypot(dx,dy);
    const ax = startPoint.x-300;
    const ay = startPoint.y-195;
    const projection = -(ax*dx+ay*dy)/(length*length);
    const cross = Math.abs(ax*dy-ay*dx)/length;
    startPoint = dragPoint = null;
    drawCuts();
    if (length >= 140 && cross <= 42 && projection > .18 && projection < .82) {
      const index = ((Math.round(Math.atan2(dy,dx)/(Math.PI/4)) % 4)+4)%4;
      addCut(angles[index]);
    } else {
      pizzaStatus.textContent = "把刀从一侧拖过披萨中心。";
    }
  });

  document.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.hasAttribute("data-open-meals")) {
      entry = button;
      window.mealSound("open");
      picker.showModal();
      picker.querySelector("[data-open-hotpot]").focus();
    } else if (button.hasAttribute("data-open-sushi")) {
      picker.close();
      resetSushi();
      sushi.showModal();
      menu.querySelector("button").focus();
      window.mealSound("open");
    } else if (button.hasAttribute("data-open-pizza")) {
      picker.close();
      resetPizza();
      pizza.showModal();
      cutButton.focus();
      window.mealSound("open");
    } else if (sushi.open && button.dataset.sushiOrder) sendOrder(button.dataset.sushiOrder);
    else if (sushi.open && button === nextOrder) {
      resetSushi();
      menu.querySelector("button").focus();
      window.mealSound("open");
    } else if (sushi.open && button.matches(".sushi-delivery:not(:disabled)")) {
      button.disabled = true;
      button.classList.add("sushi-to-lamb");
      sushiStatus.textContent = "小羊吃到了" + food[button.dataset.dish] + "。";
      nextOrder.hidden = false;
      nextOrder.focus();
      window.mealSound("bite");
    } else if (pizza.open && button === cutButton) {
      if (cuts.size === 4) resetPizza();
      else addCut(angles.find((angle) => !cuts.has(angle)));
    }
    if (button.matches(".hotpot-close") && ["sushi","pizza"].includes(button.closest("dialog")?.id)) window.mealSound("close");
  });

  sushi.addEventListener("close", () => clearTimeout(delivery));
  for (const dialog of [sushi,pizza]) dialog.addEventListener("close", () => entry?.focus());
})();

