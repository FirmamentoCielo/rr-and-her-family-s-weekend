(() => {
  "use strict";
  const popup = document.querySelector("#hotpot");
  const table = popup.querySelector(".hotpot-table");
  const menu = popup.querySelector(".hotpot-menu");
  const orderLine = popup.querySelector(".hotpot-orders");
  const message = popup.querySelector(".hotpot-message");
  const pot = popup.querySelector("[data-destination=pot]");
  const bowls = ["lamb", "boy"].map((person) => popup.querySelector("[data-destination=" + person + "]"));
  const plate = popup.querySelector(".hotpot-plate");
  const replay = popup.querySelector(".hotpot-replay");
  const diners = ["小羊", "小羊的男朋友"];
  const cooks = [diners[1], diners[0]];
  const dishes = [
    { id: "beef", name: "肥牛" },
    { id: "shrimp", name: "虾滑" },
    { id: "greens", name: "青菜" },
  ];
  const dishFor = Object.fromEntries(dishes.map((dish) => [dish.id, dish]));
  const destinations = [pot, ...bowls];
  let game;
  let cooking;
  let movingFood = [];
  let dragging = false;
  let returnFocus;

  function token(id) {
    const food = document.createElement("span");
    food.className = "hotpot-food food-" + id;
    food.setAttribute("aria-hidden", "true");
    return food;
  }

  for (const dish of dishes) {
    const choice = document.createElement("button");
    choice.type = "button";
    choice.dataset.dish = dish.id;
    choice.append(token(dish.id), document.createTextNode(dish.name));
    menu.append(choice);
  }

  function show(messageText) {
    const { phase, orders, served, round } = game;
    const current = dishFor[orders[round]];
    table.dataset.phase = phase;
    menu.hidden = phase !== "order";
    replay.hidden = phase !== "done";
    plate.hidden = phase !== "raw";
    plate.draggable = phase === "raw";
    pot.draggable = phase === "ready";
    pot.disabled = phase !== "raw" && phase !== "ready";
    bowls.forEach((bowl) => { bowl.disabled = phase !== "ready"; });
    plate.replaceChildren();
    pot.querySelector(".hotpot-pot-food").replaceChildren();
    if (phase === "raw") {
      plate.append(token(current.id));
      plate.setAttribute("aria-label", "把" + current.name + "下锅");
    }
    if (phase === "simmer" || phase === "ready") {
      pot.querySelector(".hotpot-pot-food").append(token(current.id));
    }
    bowls.forEach((bowl, index) => {
      const bites = bowl.querySelector(".hotpot-bites");
      bites.replaceChildren(...served[index].map(token));
    });
    orderLine.textContent = orders.map((id, index) => diners[index] + "点了" + dishFor[id].name).join("  ·  ");
    message.textContent = messageText;
  }

  function start() {
    clearTimeout(cooking);
    movingFood.forEach((item) => item.remove());
    movingFood = [];
    dragging = false;
    game = { phase: "order", orders: [], served: [[], []], round: 0, slipped: false };
    show("小羊先点一道。");
  }

  function pick(id) {
    if (game.phase !== "order" || !dishFor[id]) return;
    game.orders.push(id);
    if (game.orders.length === 1) {
      show("到小羊的男朋友点菜啦。");
      return;
    }
    game.phase = "raw";
    const shared = game.orders[0] === game.orders[1] ? "两个人点了一样的，各有一份。 " : "";
    show(shared + cooks[0] + "先给小羊煮。点一下菜盘就能下锅，也可以把菜拖进锅里。");
    plate.focus();
  }

  function transfer(id, from, to) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const frame = table.getBoundingClientRect();
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const item = token(id);
    item.classList.add("hotpot-flying");
    const x = a.left - frame.left + a.width / 2;
    const y = a.top - frame.top + a.height / 2;
    const dx = b.left - a.left + (b.width-a.width)/2;
    const dy = b.top - a.top + (b.height-a.height)/2;
    item.style.left = x + "px";
    item.style.top = y + "px";
    table.append(item);
    movingFood.push(item);
    const animation = item.animate([
      { transform: "translate(-50%, -50%)" },
      { transform: "translate(" + (dx*.5-14) + "px," + (dy*.5-36) + "px) rotate(-18deg)", offset: .52 },
      { transform: "translate(" + (dx-14) + "px," + (dy-14) + "px) rotate(9deg)", opacity: .25 },
    ], { duration: 460, easing: "ease-in-out" });
    animation.onfinish = () => {
      item.remove();
      movingFood = movingFood.filter((food) => food !== item);
    };
  }

  function cook() {
    if (game.phase !== "raw") return;
    const dish = dishFor[game.orders[game.round]];
    transfer(dish.id, plate, pot);
    game.phase = "simmer";
    show(dish.name + "下锅啦，等它浮起来。");
    cooking = setTimeout(() => {
      if (!popup.open) return;
      game.phase = "ready";
      show(dish.name + "浮起来了。夹到" + diners[game.round] + "碗里。");
      pot.focus();
    }, 1250);
  }

  function serve(index) {
    if (game.phase !== "ready") return;
    if (index !== game.round) {
      show("这口要夹给" + diners[game.round] + "。");
      return;
    }
    if (!game.slipped) {
      game.slipped = true;
      show("筷子滑了一下，菜掉回锅里啦。再夹一次。");
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        pot.animate([{ scale: 1 }, { scale: 1.1 }, { scale: 1 }], { duration: 260 });
      }
      pot.focus();
      return;
    }
    const id = game.orders[game.round];
    transfer(id, pot, bowls[index]);
    game.served[index].push(id);
    if (game.round === 0) {
      game.round = 1;
      game.phase = "raw";
      show("小羊把碗往前推了推。现在轮到她给男朋友煮啦。");
      plate.focus();
    } else {
      game.phase = "done";
      show("两只小羊都吃到了对方夹的菜。小羊把碗往桌上一放：吃得好舒服呀。");
      replay.focus();
    }
  }

  function accept(destination) {
    if (destination === pot) cook();
    else serve(bowls.indexOf(destination));
  }

  document.addEventListener("click", (event) => {
    const entry = event.target.closest("[data-open-hotpot]");
    if (!entry) return;
    document.querySelector("#meal-picker").close();
    returnFocus = document.querySelector("[data-open-meals]");
    start();
    popup.showModal();
    window.weekendSounds?.("boil-start");
    menu.querySelector("button").focus();
  });

  popup.addEventListener("close", () => {
    window.weekendSounds?.("boil-stop");
    clearTimeout(cooking);
    dragging = false;
    if (returnFocus?.isConnected) returnFocus.focus();
  });

  popup.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.dish) pick(button.dataset.dish);
    if (button === plate) cook();
    if (button === pot) {
      if (game.phase === "raw") cook();
      else if (game.phase === "ready") {
        table.dataset.phase = "lifted";
        message.textContent = "夹起来啦。点" + diners[game.round] + "的碗。";
        bowls[game.round].focus();
      }
    }
    if (bowls.includes(button)) serve(bowls.indexOf(button));
    if (button === replay) {
      start();
      menu.querySelector("button").focus();
    }
  });

  for (const source of [plate, pot]) {
    source.addEventListener("dragstart", (event) => {
      if (!(source === plate ? game.phase === "raw" : game.phase === "ready")) {
        event.preventDefault();
        return;
      }
      dragging = true;
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", "hotpot-bite");
    });
    source.addEventListener("dragend", () => {
      dragging = false;
      destinations.forEach((target) => target.classList.remove("is-drop-target"));
    });
  }
  for (const destination of destinations) {
    destination.addEventListener("dragover", (event) => {
      if (!dragging || (destination === pot ? game.phase !== "raw" : game.phase !== "ready")) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      destination.classList.add("is-drop-target");
    });
    destination.addEventListener("dragleave", (event) => {
      if (!destination.contains(event.relatedTarget)) destination.classList.remove("is-drop-target");
    });
    destination.addEventListener("drop", (event) => {
      if (!dragging) return;
      event.preventDefault();
      dragging = false;
      destination.classList.remove("is-drop-target");
      accept(destination);
    });
  }
})();

