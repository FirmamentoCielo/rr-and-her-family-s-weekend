(() => {
  "use strict";
  const tour = document.querySelector("#city-tour");
  const view = tour.querySelector(".tour-view");
  const title = tour.querySelector("#tour-title");
  const back = tour.querySelector(".tour-back");
  const exit = tour.querySelector(".tour-exit");
  const art = window.weekendPixelArt;
  const position = { x: 177, y: 127 };
  const partner = { x: 158, y: 137 };
  const held = new Set();
  const touchDirections = new Map();
  const touchControls = matchMedia("(any-pointer: coarse)");
  const stamps = new Set();
  const directions = { w: [0,-1], a: [-1,0], s: [0,1], d: [1,0] };
  const arrowKeys = { ArrowUp: "w", ArrowLeft: "a", ArrowDown: "s", ArrowRight: "d" };
  const directionPad = '<div class="tour-dpad" role="group" aria-label="散步方向">' +
    '<button type="button" data-walk="w" aria-label="向上走">↑</button>' +
    '<button type="button" data-walk="a" aria-label="向左走">←</button>' +
    '<button type="button" data-walk="s" aria-label="向下走">↓</button>' +
    '<button type="button" data-walk="d" aria-label="向右走">→</button></div>';
  const highlights = {
    palace: [["太和殿", 173], ["屋檐小兽", 260], ["御花园", 94]],
  };
  const exhibits = [
    [["throne", "髹金龙纹宝座", "大殿中央高台上的金色龙椅。"], ["screen", "雕龙屏风", "宝座背后立着宽大的雕龙屏风。"], ["crane", "仙鹤", "宝座两侧的陈设，取仙鹤长寿之意。"]],
    [["immortal", "骑凤仙人", "他骑在凤背上，走在一排小兽最前面。"], ["dragon", "琉璃龙", "仙人身后的第一只走兽。"], ["lion", "琉璃狮子", "数过龙和凤，就到了狮子。"]],
    [["gardenHall", "钦安殿", "在御花园正中，屋顶有上下两重檐。"], ["oldTree", "园中古树", "在亭台之间，抬头就能见到古树。"], ["rock", "山石盆景", "各色山石散落在园中，形状各不相同。"]],
  ];

  const parkSun = [[82, 180], [308, 181]];
  const melody = [392, 440, 523.25, 440, 392, 329.63, 349.23, 392];
  const targets = [0.25, 0.52, 0.77];
  let audio;
  let noiseBuffer;
  let screen = "map";
  let state;
  let canvas;
  let ctx;
  let nearby;
  let animation;
  let previousFrame = 0;
  let facing = 1;

  function setCanvas() {
    canvas = view.querySelector("canvas");
    ctx = canvas.getContext("2d");
    canvas.width = art.width;
    canvas.height = art.height;
  }

  function stopRound() {
    if (screen === "park") window.weekendSounds?.("ducks-stop");
    stopWind();
    for (const tone of state?.tones ?? []) {
      try { tone.stop(); } catch {}
    }
    const note = state?.beatNodes;
    if (note) note.forEach((beat) => beat.classList.remove("is-beat"));
    if (state) {
      state.tones = [];
      state.round = null;
    }
  }

  function stamp() {
    stamps.add(screen);
  }

  function status(message) {
    const output = view.querySelector(".tour-feedback");
    if (output.textContent !== message) output.textContent = message;
  }

  function clearMovement() {
    held.clear();
    touchDirections.clear();
  }

  function mapGuide() {
    if (touchControls.matches) return nearby ? "到门口啦，点按钮进去。" : "按住方向键散步，走近地点就能进去。";
    return nearby ? "到门口啦，按 E 或点按钮进去" : "WASD 控制小羊，走近地点后按 E 进入";
  }

  function showMap() {
    stopRound();
    clearMovement();
    screen = "map";
    state = null;
    nearby = null;
    title.textContent = "北京 city tour";
    back.hidden = true;
    view.innerHTML = '<div class="tour-map-frame"><canvas role="img" aria-label="斜俯瞰像素北京地图，两只小羊在街上散步"></canvas><div class="tour-place-labels"></div></div>' +
      '<div class="tour-map-tools">' + directionPad + '<div class="tour-map-status"><p class="tour-guide" role="status">' +
      mapGuide() + '</p><button type="button" class="tour-enter" hidden></button></div></div>';
    setCanvas();
    const labels = view.querySelector(".tour-place-labels");
    for (const location of art.locations) {
      const label = document.createElement("span");
      label.className = "tour-place-label";
      label.style.left = (location.x / art.width * 100) + "%";
      label.style.top = (location.y / art.height * 100) + "%";
      label.textContent = location.name + (stamps.has(location.id) ? " ✓" : "");
      labels.append(label);
    }
  }

  function move(dx, dy) {
    position.x = Math.max(12, Math.min(art.width - 12, position.x + dx));
    position.y = Math.max(31, Math.min(art.height - 10, position.y + dy));
    if (dx) facing = Math.sign(dx);
  }

  function movement() {
    let dx = 0;
    let dy = 0;
    const activeDirections = touchDirections.size ? new Set([...held, ...touchDirections.values()]) : held;
    for (const key of activeDirections) {
      dx += directions[key][0];
      dy += directions[key][1];
    }
    return [dx, dy];
  }

  function renderMap(delta, time) {
    const [dx, dy] = movement();
    const walking = dx !== 0 || dy !== 0;
    if (walking) {
      const speed = 105 * delta / Math.hypot(dx, dy);
      move(dx * speed, dy * speed);
    }
    const follow = Math.min(1, delta * 7);
    partner.x += (Math.max(11, Math.min(art.width-11, position.x - facing*19)) - partner.x) * follow;
    partner.y += (Math.min(art.height-7, position.y + 10) - partner.y) * follow;
    art.atlas(ctx);
    const step = walking ? Math.floor(time / 125) % 2 : 0;
    art.sheep(ctx, position.x, position.y, "lamb", facing, step, true);
    art.sheep(ctx, partner.x, partner.y, "boy", facing, walking && !step ? 1 : 0);

    const closest = art.locations.find((location) => Math.hypot(location.x-position.x, location.y-position.y) <= 28);
    if (closest !== nearby) {
      nearby = closest;
      const button = view.querySelector(".tour-enter");
      button.hidden = !closest;
      button.textContent = closest ? "进入" + closest.name : "";
      view.querySelector(".tour-guide").textContent = mapGuide();
    }
  }

  function stationTemplate(controls) {
    return '<div class="tour-map-frame"><canvas role="img" aria-label="' + title.textContent + '像素场景"></canvas><div class="tour-targets"></div></div>' +
      '<div class="tour-station-tools">' + controls + '<p class="tour-feedback" role="status"></p></div>';
  }

  function openPark() {
    state = {
      x: 170, y: 197, companionX: 191, companionY: 199, facing: -1,
      sunlit: false, photoTaken: false,
    };
    view.innerHTML = stationTemplate(
      '<div class="park-walk-tools">' + directionPad +
      '<div class="tour-palette"><button type="button" class="park-interact" hidden></button></div></div>' +
      '<figure class="park-photo" hidden><img alt="野餐垫上两只小羊的像素合照"><figcaption>朝阳公园 · 周末合照</figcaption>' +
      '<button type="button" class="park-photo-close">收好照片</button></figure>');
    view.querySelector(".tour-map-frame").append(view.querySelector(".park-photo"));
    view.querySelector(".tour-targets").innerHTML =
      '<span class="park-landmark park-lake-label">湖边</span><span class="park-landmark park-sun-label">晒太阳</span>' +
      '<span class="park-landmark park-picnic-label">野餐垫</span>' +
      '<button type="button" class="park-water" aria-label="点一下湖面" hidden><span>点湖面</span></button>';
    status(touchControls.matches ? "按住方向键散步，走近湖边或野餐垫就能互动。" : "WASD 在公园散步，靠近湖边或野餐垫后按 E。");
  }

  function movePark(dx, dy) {
    state.x = Math.max(18, Math.min(342, state.x + dx));
    state.y = Math.max(153, Math.min(art.height-10, state.y + dy));
    if (dx) state.facing = Math.sign(dx);
  }

  function stepInDirection(key) {
    const [dx, dy] = directions[key];
    if (screen === "map") move(dx * 5, dy * 5);
    else if (screen === "park" && view.querySelector(".park-photo").hidden) movePark(dx * 5, dy * 5);
  }

  function updatePark(delta, time) {
    const photoOpen = !view.querySelector(".park-photo").hidden;
    const [dx, dy] = photoOpen ? [0, 0] : movement();
    const moving = Boolean(dx || dy);
    if (moving) {
      const speed = 69 * delta / Math.hypot(dx, dy);
      movePark(dx * speed, dy * speed);
    }

    const sun = parkSun.some(([x, y]) => Math.hypot(state.x-x, state.y-y) < 24);
    if (sun && !moving) {
      state.sunSince ??= time;
      if (time - state.sunSince >= 2000 && !state.sunlit) {
        state.sunlit = true;
        if (state.photoTaken) stamp();
        status("小羊眯起眼睛，整只羊都暖洋洋的。");
      }
      if (time - state.sunSince >= 3200 && !state.invited) {
        state.invited = true;
        status("小羊朝她的男朋友招手：快过来，这儿好暖和呀。");
      }
    } else {
      state.sunSince = null;
    }
    if (moving && state.invited) state.invited = false;
    state.glow = Boolean(sun && state.sunSince != null && time-state.sunSince >= 2000);

    const atLake = Math.hypot(state.x-174, state.y-155) < 28;
    const atPicnic = Math.hypot(state.x-258, state.y-184) < 29;
    if (!atLake) state.lakeReady = false;
    if (state.ducksSince != null && time - state.ducksSince >= 4800 && !state.ducksSeen) {
      state.ducksSeen = true;
      if (atLake) status("那只鸭子好胖哦");
    }
    const water = view.querySelector(".park-water");
    water.hidden = !atLake || !state.lakeReady;
    water.disabled = state.ducksSince != null && !state.ducksSeen;

    const matReady = state.matStarted != null && time - state.matStarted >= 700;
    const sitting = atPicnic && matReady && !moving;
    const goalX = sitting ? 271 : Math.max(13, Math.min(347, state.x-state.facing*19));
    const goalY = sitting ? 185 : Math.min(art.height-5, state.y+5);
    state.companionX += (goalX-state.companionX) * Math.min(1,delta*7);
    state.companionY += (goalY-state.companionY) * Math.min(1,delta*7);
    if (sitting) {
      state.x += (245-state.x) * Math.min(1,delta*7);
      state.y += (187-state.y) * Math.min(1,delta*7);
    }
    state.sitting = sitting;
    state.step = moving ? Math.floor(time/125)%2 : 0;

    const control = view.querySelector(".park-interact");
    const action = atPicnic ? (matReady && sitting ? "photo" : state.matStarted == null ? "picnic" : "")
      : atLake && !state.lakeReady ? "lake" : "";
    if (control.dataset.parkAction !== action) {
      control.dataset.parkAction = action;
      control.hidden = !action;
      control.textContent = { lake: "看鸭子", picnic: "铺野餐垫", photo: "拍一张合照" }[action] ?? "";
    }
  }

  function parkAction(action) {
    if (action === "lake") {
      state.lakeReady = true;
      status("小羊和她的男朋友在岸边站好。点一下水面吧。");
      const water = view.querySelector(".park-water");
      water.hidden = false;
      if (!water.disabled) water.focus();
    } else if (action === "picnic") {
      state.matStarted = performance.now();
      status("小羊把垫子铺开，拍拍旁边的位置，叫小羊的男朋友过来坐。");
    } else if (action === "photo") {
      clearMovement();
      const photo = view.querySelector(".park-photo");
      const snapshot = document.createElement("canvas");
      snapshot.width = 142;
      snapshot.height = 76;
      snapshot.getContext("2d").drawImage(canvas, 185, 126, 142, 76, 0, 0, 142, 76);
      const source = snapshot.toDataURL();
      photo.querySelector("img").src = source;
      window.saveWeekendPhoto?.("park", source);
      photo.hidden = false;
      view.querySelector(".park-walk-tools").inert = true;
      photo.querySelector("button").focus();
      state.photoTaken = true;
      if (state.sunlit) stamp();
    }
  }


  function enter(location) {
    if (!location) return;
    stopRound();
    clearMovement();
    screen = location.id;
    state = { seen: new Set() };
    title.textContent = location.name;
    back.hidden = false;

    if (screen === "park") {
      openPark();
    } else if (highlights[screen]) {
      const buttons = highlights[screen].map(([label], i) => '<button type="button" data-stop="' + i + '">' + label + '</button>').join("");
      const rest = screen === "palace" ? '<button type="button" class="tour-rest" hidden>陪小羊坐会儿</button>' : "";
      const shelf = screen === "palace" ? '<div class="tour-exhibits" aria-label="这一站看到的东西" hidden></div>' : "";
      view.innerHTML = stationTemplate('<div class="tour-palette">' + buttons + rest + '</div>' + shelf);
      status("小羊的男朋友：你看这个屋顶！");
    } else if (screen === "rides") {
      setupRides("balloons");
    } else {
      view.innerHTML = stationTemplate('<div class="tour-beats" aria-hidden="true">' + "<span></span>".repeat(8) + '</div>' +
        '<div class="tour-palette"><button type="button" class="tour-start-drums">播放音乐</button><button type="button" class="tour-hit" disabled>敲鼓</button></div>');
      state.beatNodes = Array.from(view.querySelectorAll(".tour-beats span"));
      status("跟着亮起的节拍敲鼓，也可以按空格。");
    }
    setCanvas();
    back.focus();
  }

  function revealExhibits(index) {
    const shelf = view.querySelector(".tour-exhibits");
    shelf.replaceChildren();
    exhibits[index].forEach(([sprite, label, detail]) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "tour-exhibit";
      card.dataset.exhibit = detail;
      card.setAttribute("aria-pressed", "false");
      const preview = document.createElement("canvas");
      preview.width = 64;
      preview.height = 40;
      preview.setAttribute("aria-hidden", "true");
      art.exhibitIcon(preview.getContext("2d"), sprite);
      const name = document.createElement("span");
      name.textContent = label;
      card.append(preview, name);
      shelf.append(card);
    });
    shelf.hidden = false;
  }

  function visitStop(button) {
    const i = Number(button.dataset.stop);
    state.seen.add(i);
    state.x = highlights[screen][i][1];
    button.setAttribute("aria-pressed", "true");
    if (screen === "palace") {
      state.detail = i;
      revealExhibits(i);
      const responses = ["小羊的男朋友：想再看一眼太和殿。小羊：慢点走嘛。", "小羊的男朋友：快看屋檐上的小兽！小羊：我腿已经酸了。", "小羊的男朋友：再去看看树吧。小羊：我想坐下啦……"];
      status(responses[i]);
      if (state.seen.size === 3 && !state.rested) {
        view.querySelector(".tour-rest").hidden = false;
        status("小羊：我真的一步都走不动啦，陪我坐会儿。");
      }
    }
  }

  function setupRides(mode) {
    stopRound();
    const cleared = state.cleared ?? new Set();
    state = { cleared, mode, seen: new Set(), progress: 0 };
    const menu = '<div class="tour-palette"><button type="button" data-ride="balloons" aria-pressed="' + (mode === "balloons") +
      '">打气球</button><button type="button" data-ride="coaster" aria-pressed="' + (mode === "coaster") + '">过山车</button></div>';
    view.innerHTML = stationTemplate(menu + (mode === "coaster"
      ? '<div class="tour-coaster-meter" aria-hidden="true"><span></span></div><div class="tour-palette"><button type="button" class="tour-coaster-start">发车</button><button type="button" class="tour-coaster-catch" disabled>接星星</button></div>'
      : '<div class="tour-palette"><button type="button" class="tour-balloons-replay" hidden>再打一次</button></div>'));
    setCanvas();

    if (mode === "balloons") {
      view.querySelector(".tour-targets").innerHTML = ['12%|34%|rose', '30%|20%|gold', '47%|30%|mint']
        .map((value, i) => {
          const [x, y, color] = value.split("|");
          return '<button type="button" data-balloon="' + i + '" class="tour-balloon ' + color + '" style="--x:' + x + ';--y:' + y + '" aria-label="打气球 ' + (i+1) + '"></button>';
        }).join("");
      status("点飞来飞去的气球，让小羊打。小羊的男朋友在旁边笑着看。");
    } else {
      const meter = view.querySelector(".tour-coaster-meter");
      for (const target of targets) {
        const marker = document.createElement("i");
        marker.style.left = (target*100) + "%";
        meter.append(marker);
      }
      status("小车经过亮色区域时，点「接星星」或按空格。");
    }
  }

  function clearRide(mode) {
    state.cleared.add(mode);
    if (state.cleared.size === 2) {
      stamp();
      return "小羊：太好玩了！我们再坐一遍吧。";
    }
    return "";
  }

  function startCoaster() {
    state.seen.clear();
    state.progress = 0;
    state.round = { started: performance.now(), duration: 6700 };
    startWind(state, state.round);
    view.querySelector(".tour-coaster-start").disabled = true;
    view.querySelector(".tour-coaster-catch").disabled = false;
    status("小羊：出发啦！接住三颗星星！");
  }

  function catchStar() {
    if (!state.round || state.mode !== "coaster") return;
    const current = (performance.now() - state.round.started) / state.round.duration;
    const index = targets.findIndex((target,i) => !state.seen.has(i) && Math.abs(current - target) < .072);
    if (index !== -1) {
      state.seen.add(index);
      status("接到了 " + state.seen.size + " 颗星星！");
    } else {
      status("再等等，进亮色区域时按。");
    }
  }

  async function soundContext() {
    try {
      audio ??= new AudioContext();
      if (audio.state === "suspended") await audio.resume();
      return audio;
    } catch {
      return null;
    }
  }

  function noise(context, loop) {
    if (!noiseBuffer) {
      const length = Math.round(context.sampleRate * 1.25);
      noiseBuffer = context.createBuffer(1, length, context.sampleRate);
      const samples = noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1);
    }
    const source = context.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = loop;
    return source;
  }

  async function playPop(current) {
    const context = await soundContext();
    if (!context || !tour.open || tour.dataset.closing || state !== current) return;
    const when = context.currentTime;
    const source = noise(context, false);
    const filter = context.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 950;
    const gain = context.createGain();
    gain.gain.setValueAtTime(.19, when);
    gain.gain.exponentialRampToValueAtTime(.0001, when + .075);
    source.connect(filter).connect(gain).connect(context.destination);
    source.start(when);
    source.stop(when + .09);
    note(context, when, 245, .085, "sine", .18);
  }

  async function startWind(current, round) {
    const context = await soundContext();
    if (!context || !tour.open || tour.dataset.closing || state !== current || current.round !== round) return;
    const source = noise(context, true);
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = .7;
    filter.frequency.value = 340;
    const gain = context.createGain();
    const when = context.currentTime;
    gain.gain.setValueAtTime(.001, when);
    source.connect(filter).connect(gain).connect(context.destination);
    source.start(when);
    source.stop(when + round.duration / 1000 + .3);
    current.wind = { source, filter, gain };
  }

  function updateWind(progress) {
    const wind = state.wind;
    if (!wind) return;
    const time = audio.currentTime;
    const rush = Math.max(.02, Math.sin(progress * Math.PI)) *
      (.5 + .5 * Math.abs(Math.sin(progress * 2.4 * Math.PI)));
    const wobble = Math.sin(progress * 115) * 45;
    wind.filter.frequency.setTargetAtTime(260 + rush * 2400 + wobble, time, .11);
    wind.gain.gain.setTargetAtTime(.012 + rush * .26, time, .11);
  }

  function stopWind() {
    const wind = state?.wind;
    if (!wind) return;
    const when = audio.currentTime;
    wind.gain.gain.setTargetAtTime(.0001, when, .04);
    try { wind.source.stop(when + .17); } catch {}
    state.wind = null;
  }

  function note(context, when, pitch, length, instrument, loudness, tones) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = instrument;
    oscillator.frequency.setValueAtTime(pitch, when);
    if (instrument === "sine") oscillator.frequency.exponentialRampToValueAtTime(pitch * .55, when + length);
    gain.gain.setValueAtTime(.0001, when);
    gain.gain.exponentialRampToValueAtTime(loudness, when + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, when + length);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(when);
    oscillator.stop(when + length + .015);
    tones?.push(oscillator);
  }

  async function startDrums() {
    stopRound();
    const current = state;
    const startButton = view.querySelector(".tour-start-drums");
    startButton.disabled = true;
    view.querySelector(".tour-hit").disabled = false;
    current.seen.clear();
    current.beatNodes.forEach((beat) => beat.classList.remove("is-hit"));
    const context = await soundContext();
    if (!tour.open || tour.dataset.closing || state !== current) return;
    const interval = 660;
    const lead = 1150;
    current.round = { started: performance.now() + lead, interval };
    if (context) {
      const time = context.currentTime + lead/1000;
      melody.forEach((pitch, i) => {
        const then = time + i*interval/1000;
        note(context, then, pitch, .28, "triangle", .22, current.tones);
        note(context, then + .28, pitch * 1.5, .15, "triangle", .10, current.tones);
        note(context, then, i%2 ? 83 : 108, .16, "sine", .15, current.tones);
      });
    }
    status("听第一声，亮起来就敲！");
  }

  function hitDrum() {
    if (!state.round) return;
    const elapsed = performance.now() - state.round.started;
    const index = Math.round(elapsed / state.round.interval);
    const onBeat = index >= 0 && index < 8 && Math.abs(elapsed - index*state.round.interval) <= 250;
    state.flash = performance.now() + 130;
    if (audio?.state === "running") note(audio, audio.currentTime + .003, 104, .18, "sine", .32, state.tones);
    if (onBeat && !state.seen.has(index)) {
      state.seen.add(index);
      state.beatNodes[index].classList.add("is-hit");
      status("敲中了 " + state.seen.size + " 拍！");
    }
  }

  function renderStation(time, delta) {
    if (screen === "park") updatePark(delta, time);
    if (screen === "rides" && state.mode === "coaster" && state.round) {
      state.progress = Math.max(0, Math.min(1, (time-state.round.started)/state.round.duration));
      view.querySelector(".tour-coaster-meter").style.setProperty("--position", (state.progress*100) + "%");
      updateWind(state.progress);
      if (state.progress === 1) {
        stopWind();
        state.round = null;
        view.querySelector(".tour-coaster-start").disabled = false;
        view.querySelector(".tour-coaster-catch").disabled = true;
        const cheer = state.seen.size === targets.length ? clearRide("coaster") : "";
        status(cheer || ("接到了 " + state.seen.size + " / 3 颗星星。"));
      }
    }
    if (screen === "drum" && state.round) {
      const elapsed = time - state.round.started;
      const beat = Math.round(elapsed / state.round.interval);
      state.beatNodes.forEach((node, index) => node.classList.toggle("is-beat", index === beat && Math.abs(elapsed-beat*state.round.interval) < 250));
      if (elapsed > 7*state.round.interval + 420) {
        stopRound();
        view.querySelector(".tour-start-drums").disabled = false;
        view.querySelector(".tour-hit").disabled = true;
        if (state.seen.size >= 5) stamp();
        status("敲中了 " + state.seen.size + " / 8 拍。" + (state.seen.size >= 5 ? " 小羊：好听！" : " 还想再敲一遍吗？"));
      }
    }
    art.station(ctx, screen, { ...state, sunSpots: parkSun, time, flash: time < (state.flash ?? 0) });
  }

  function frame(time) {
    if (!tour.open) return;
    const delta = previousFrame ? Math.min(.03, (time-previousFrame)/1000) : 0;
    previousFrame = time;
    if (screen === "map") renderMap(delta,time);
    else renderStation(time, delta);
    animation = requestAnimationFrame(frame);
  }

  function popBalloon(button, fromKeyboard) {
    const frame = view.querySelector(".tour-map-frame").getBoundingClientRect();
    const bounds = button.getBoundingClientRect();
    const left = (bounds.left + bounds.width / 2 - frame.left) / frame.width;
    const top = (bounds.top + bounds.height / 2 - frame.top) / frame.height;
    state.swing = { started: performance.now(), x: left * art.width };
    state.x = Math.max(35, Math.min(159, state.swing.x - 9));
    state.seen.add(button.dataset.balloon);
    button.hidden = true;
    playPop(state);

    const burst = document.createElement("span");
    burst.className = "tour-pop";
    burst.style.left = (left*100) + "%";
    burst.style.top = (top*100) + "%";
    burst.setAttribute("aria-hidden", "true");
    burst.addEventListener("animationend", () => burst.remove(), { once:true });
    view.querySelector(".tour-targets").append(burst);

    if (state.seen.size === 3) {
      const replay = view.querySelector(".tour-balloons-replay");
      replay.hidden = false;
      if (fromKeyboard) replay.focus();
      status(clearRide("balloons") || "小羊全打中啦！小羊的男朋友在旁边笑得停不下来。");
    } else {
      if (fromKeyboard) view.querySelector("[data-balloon]:not([hidden])").focus();
      status("啪！还剩 " + (3-state.seen.size) + " 个。");
    }
  }

  function closeTour() {
    if (!tour.open || tour.dataset.closing) return;
    clearMovement();
    stopRound();
    tour.dataset.closing = "true";
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animation = tour.animate(reduce
      ? [{opacity: 1}, {opacity: 0}]
      : [{ transform: "scale(1)", opacity: 1 }, { transform: "scale(.23)", opacity: .96, offset: .72 }, { transform: "scale(.008)", opacity: 0 }],
      { duration: reduce ? 120 : 440, easing: "cubic-bezier(.32,.02,.45,1)", fill: "forwards" });
    animation.finished.then(() => { if (tour.open) tour.close(); }).finally(() => {
      animation.cancel();
      delete tour.dataset.closing;
    });
  }

  document.addEventListener("click", (event) => {
    const start = event.target.closest("[data-open-tour]");
    if (!start) return;
    position.x = 177;
    position.y = 127;
    facing = 1;
    partner.x = 158;
    partner.y = 137;
    previousFrame = 0;
    showMap();
    tour.showModal();
    exit.focus();
    animation = requestAnimationFrame(frame);
  });
  back.addEventListener("click", () => { showMap(); exit.focus(); });
  exit.addEventListener("click", closeTour);
  tour.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeTour();
  });
  tour.addEventListener("close", () => {
    cancelAnimationFrame(animation);
    clearMovement();
    stopRound();
  });
  window.addEventListener("blur", clearMovement);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearMovement();
  });

  view.addEventListener("pointerdown", (event) => {
    const button = event.target.closest("[data-walk]");
    if (!button || event.button !== 0 || tour.dataset.closing) return;
    const key = button.dataset.walk;
    button.setPointerCapture(event.pointerId);
    touchDirections.set(event.pointerId, key);
    stepInDirection(key);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    view.addEventListener(type, (event) => touchDirections.delete(event.pointerId));
  }

  view.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || tour.dataset.closing) return;
    if (button.dataset.walk && event.detail === 0) stepInDirection(button.dataset.walk);
    if (button.matches(".tour-enter")) enter(nearby);
    if (button.matches("[data-stop]")) visitStop(button);
    if (button.matches(".park-interact")) parkAction(button.dataset.parkAction);
    if (button.matches(".park-water")) {
      const bounds = canvas.getBoundingClientRect();
      state.ripple = event.detail ? { x: (event.clientX-bounds.left)/bounds.width*art.width, y: (event.clientY-bounds.top)/bounds.height*art.height } : null;
      window.weekendSounds?.("ducks");
      state.ducksSince = performance.now();
      state.ducksSeen = false;
      status("水纹慢慢荡开，鸭子们游过来啦。");
    }
    if (button.matches(".park-photo-close")) {
      view.querySelector(".park-photo").hidden = true;
      view.querySelector(".park-walk-tools").inert = false;
      view.querySelector(".park-interact").focus();
      status("把今天的阳光也一起收好啦。");
    }
    if (button.matches("[data-exhibit]")) {
      for (const exhibit of view.querySelectorAll("[data-exhibit]")) {
        exhibit.setAttribute("aria-pressed", String(exhibit === button));
      }
      status(button.dataset.exhibit);
    }
    if (button.matches(".tour-rest")) {
      state.rested = true;
      state.x = 35;
      stamp();
      button.hidden = true;
      status("小羊的男朋友陪她坐下。她把脑袋靠过来：终于能歇会儿了。");
    }
    if (button.matches("[data-ride]")) {
      const mode = button.dataset.ride;
      setupRides(mode);
      view.querySelector('[data-ride="' + mode + '"]').focus();
    }
    if (button.matches("[data-balloon]")) popBalloon(button, event.detail === 0);
    if (button.matches(".tour-balloons-replay")) {
      setupRides("balloons");
      view.querySelector("[data-balloon]").focus();
    }
    if (button.matches(".tour-coaster-start")) startCoaster();
    if (button.matches(".tour-coaster-catch")) catchStar();
    if (button.matches(".tour-start-drums")) startDrums();
    if (button.matches(".tour-hit")) hitDrum();
  });

  document.addEventListener("keydown", (event) => {
    if (!tour.open || tour.dataset.closing || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = arrowKeys[event.key] ?? event.key.toLowerCase();
    if (screen === "park" && !view.querySelector(".park-photo").hidden) return;
    if ((screen === "map" || screen === "park") && directions[key]) {
      event.preventDefault();
      held.add(key);
    } else if (screen === "park" && key === "e" && !event.repeat) {
      const action = view.querySelector(".park-interact").dataset.parkAction;
      if (action) parkAction(action);
    } else if (screen === "map" && key === "e" && !event.repeat && nearby) {
      event.preventDefault();
      enter(nearby);
    } else if (!event.repeat && key === " " && (screen === "drum" || screen === "rides" && state.mode === "coaster")) {
      if (!state.round) return;
      event.preventDefault();
      if (screen === "drum") hitDrum();
      else catchStar();
    }
  });
  document.addEventListener("keyup", (event) => held.delete(arrowKeys[event.key] ?? event.key.toLowerCase()));
})();

