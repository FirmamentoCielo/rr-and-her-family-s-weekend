function winterEllipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function winterLine(ctx, points, color, width) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function winterClamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

const winterPhotoBackdrops = new Map();

// Embedded WebP keeps the photo canvas exportable even when index.html is opened via file://.
function loadWinterPhotoBackdrop(name) {
  if (!winterPhotoBackdrops.has(name)) {
    winterPhotoBackdrops.set(name, new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `art/${name}-photo.js`;
      script.addEventListener("load", () => {
        const image = new Image();
        image.src = script.dataset.image;
        script.remove();
        image.decode().then(() => resolve(image), reject);
      }, { once: true });
      script.addEventListener("error", () => {
        script.remove();
        reject(new Error("Photo background did not load"));
      }, { once: true });
      document.head.append(script);
    }).catch((error) => {
      winterPhotoBackdrops.delete(name);
      throw error;
    }));
  }
  return winterPhotoBackdrops.get(name);
}

function winterPhotoButton(root, canvas, slot, status, capture = () => canvas.toDataURL("image/png")) {
  const button = root.querySelector("[data-winter-photo]");
  let taking = false;
  button.addEventListener("click", async () => {
    if (taking) return;
    taking = true;
    try {
      const source = await capture();
      if (!button.isConnected) return;
      window.previewWeekendPhoto(slot, source, {
        onSave() {
          root.querySelector(".winter-album").hidden = false;
          status.textContent = "照片已经放进 Photos 啦！";
        },
      });
    } catch {
      if (button.isConnected) status.textContent = "照片没拍好，再试一次吧。";
    } finally {
      taking = false;
    }
  });
  return button;
}

function drawWinterSnowman(ctx, options, balls, detail = true) {
  const layers = Number(options.layers);
  const size = Number(options.size);
  if (balls) winterEllipse(ctx, 592, 728, 98 * size, 14 * size, "#626f992b");
  const radii = layers === 2 ? [91, 62] : [94, 67, 47];
  let y = 729;
  for (let index = 0; index < balls; index++) {
    const radius = radii[index] * size;
    const head = index === layers - 1;
    const x = 594 + (head ? Number(options.tilt) * 83 : index * -5);
    y -= radius * (index === 0 ? .94 : .85);
    const snow = ctx.createRadialGradient(x - radius * .32, y - radius * .39, 4, x, y, radius);
    snow.addColorStop(0, "#fffef7");
    snow.addColorStop(.65, "#f8f9f7");
    snow.addColorStop(1, "#c8d5e5");
    winterEllipse(ctx, x, y, radius, radius * .94, snow);
    for (let speck = 0; detail && speck < 44; speck++) {
      const angle = speck * 2.39996;
      const travel = .91 * Math.sqrt(speck / 44) * radius;
      winterEllipse(ctx, x + Math.cos(angle) * travel, y + Math.sin(angle) * travel * .84,
        1 + speck % 3, .9, speck % 2 ? "#829ab526" : "#ffffff88", angle);
    }

    if (!head && index === layers - 2) {
      winterEllipse(ctx, x, y - 4, 5, 5, "#52504f");
      winterEllipse(ctx, x + 1, y + 14, 5, 5, "#52504f");
      if (options.arms !== "none") {
        const rise = options.arms === "up" ? -32 : 21;
        for (const side of [-1, 1]) {
          const tip = x + side * (radius + 39);
          winterLine(ctx, [[x + side * radius * .82, y], [tip - side * 12, y + rise * .6], [tip, y + rise]], "#805a46", 5);
          winterLine(ctx, [[tip - side * 9, y + rise * .78], [tip - side * 3, y + rise - 15]], "#805a46", 3);
        }
      }
    }

    if (head) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Number(options.tilt));
      if (options.scarf !== "none") {
        winterEllipse(ctx, 0, radius * .73, radius * .88, 10 * size, options.scarf);
        ctx.fillStyle = options.scarf;
        ctx.fillRect(radius * .39, radius * .68, 16 * size, 28 * size);
      }
      for (const side of [-1, 1]) {
        winterEllipse(ctx, side * radius * .27, -radius * .13, 4.5 * size, 5.4 * size, "#4c4241");
        winterEllipse(ctx, side * radius * .48, radius * .13, 6.9 * size, 3.5 * size, "#d6968b55");
      }
      if (options.nose === "carrot") {
        ctx.beginPath();
        ctx.moveTo(-1, 2);
        ctx.quadraticCurveTo(radius * .39, 3, radius * .54, 11);
        ctx.quadraticCurveTo(radius * .17, 15, -1, 11);
        ctx.fillStyle = "#d58950";
        ctx.fill();
      } else if (options.nose === "berry") winterEllipse(ctx, 1, 6, 6, 5, "#9e4645");
      for (let dot = -2; dot <= 2; dot++) {
        winterEllipse(ctx, dot * radius * .14, radius * (.46 - .04 * dot * dot), 2.2, 2.2, "#74584a");
      }
      if (options.hat === "knit") {
        winterEllipse(ctx, 0, -radius * .79, radius * .7, radius * .43, "#a94e53");
        winterEllipse(ctx, 0, -radius * .57, radius * .75, radius * .13, "#bc6470");
        winterEllipse(ctx, 1, -radius * 1.22, radius * .16, radius * .15, "#c7787d");
        for (let stripe = -2; stripe <= 2; stripe++) {
          winterLine(ctx, [[stripe * radius * .2, -radius * .82], [stripe * radius * .24, -radius * .64]], "#de9691", 2);
        }
      } else if (options.hat === "bucket") {
        ctx.fillStyle = "#6f8290";
        ctx.beginPath();
        ctx.moveTo(-radius * .62, -radius * .61);
        ctx.lineTo(-radius * .44, -radius * 1.23);
        ctx.lineTo(radius * .47, -radius * 1.23);
        ctx.lineTo(radius * .66, -radius * .61);
        ctx.fill();
        winterEllipse(ctx, 0, -radius * .62, radius * .66, 5 * size, "#9eafbb");
      }
      ctx.restore();
    }
    y -= radius * .71;
  }

}

function paintSnowmanYard(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 360);
  sky.addColorStop(0, "#e5d5df");
  sky.addColorStop(.7, "#ffdfbd");
  sky.addColorStop(1, "#f5ebdd");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 560, 465);
  winterEllipse(ctx, 418, 105, 41, 38, "#fff1cc9c");
  const drifts = [
    { y: 229, crest: 168, dip: 304, end: 207, tone: "#cad5e2" },
    { y: 282, crest: 269, dip: 170, end: 258, tone: "#dae4e9" },
    { y: 324, crest: 253, dip: 391, end: 304, tone: "#f3f3ed" },
  ];
  for (const { y, crest, dip, end, tone } of drifts) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(166, crest, 376, dip, 560, end);
    ctx.lineTo(560, 465);
    ctx.lineTo(0, 465);
    ctx.fillStyle = tone;
    ctx.fill();
  }
  for (const [x, y, h] of [[32, 292, 116], [75, 275, 78], [119, 274, 59], [451, 262, 51], [498, 293, 97], [542, 297, 127]]) {
    winterLine(ctx, [[x - 1, y], [x + 3, y - h]], "#887a76", 4);
    for (let layer = 3; layer >= 0; layer--) {
      const level = y - h + layer * h * .18;
      const span = h * (.11 + layer * .045);
      ctx.beginPath();
      ctx.moveTo(x + 3, level);
      ctx.quadraticCurveTo(x + span * .45, level + 18, x + span, level + 27);
      ctx.quadraticCurveTo(x, level + 34, x - span, level + 26);
      ctx.quadraticCurveTo(x - 3, level + 14, x + 3, level);
      ctx.fillStyle = layer % 2 ? "#799494" : "#8ca4a1";
      ctx.fill();
      winterLine(ctx, [[x - span * .67, level + 20], [x - 4, level + 19], [x + span * .58, level + 23]], "#e9eeebbf", 4);
    }
  }
  for (let dot = 0; dot < 240; dot++) {
    const x = (dot * 139 + 17) % 560;
    const y = (dot * 73 + 49) % 463;
    const grain = dot % 5 === 0 ? 2.2 : 1.1;
    winterEllipse(ctx, x, y, grain, grain * .64, dot % 3 ? "#fffdfa66" : "#829fb130");
  }
  for (const side of [-1, 1]) {
    const x = 280 + side * 245;
    winterEllipse(ctx, x, 422, 38, 7, "#c6d6df72", -side * .11);
    winterLine(ctx, [[x - 13, 424], [x - 18, 405], [x - 23, 396]], "#ac9581", 2);
    winterLine(ctx, [[x - 17, 420], [x - 6, 409]], "#ac9581", 2);
    winterLine(ctx, [[x + 11, 426], [x + 19, 407], [x + 21, 397]], "#ac9581", 2);
  }
}

function mountWinterSnowman(root) {
  const canvas = root.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const controls = root.querySelector(".winter-build");
  const status = root.querySelector(".winter-status");
  const roll = root.querySelector("[data-snow-roll]");
  const undo = root.querySelector("[data-snow-undo]");
  let balls = 0;
  const groups = { layers: "body", size: "body", tilt: "face", nose: "face", arms: "face", hat: "clothes", scarf: "clothes" };
  const steps = root.querySelectorAll("[data-snow-step]");
  const selects = Array.from(controls.querySelectorAll("select"));
  const options = Object.fromEntries(selects.map((select) => [select.dataset.snow, select.value]));
  const photo = winterPhotoButton(root, canvas, "snowman", status, async () => {
    const snapshot = { ...options };
    const family = await loadWinterPhotoBackdrop("winter-family");
    const picture = document.createElement("canvas");
    picture.width = 1200;
    picture.height = 800;
    const paint = picture.getContext("2d");
    paint.drawImage(family, 0, 0, picture.width, picture.height);
    drawWinterSnowman(paint, snapshot, Number(snapshot.layers));
    return picture.toDataURL("image/png");
  });

  for (const select of selects) {
    const name = select.dataset.snow;
    const field = document.createElement("fieldset");
    field.dataset.snowGroup = groups[name];
    field.hidden = groups[name] !== "body";
    const legend = document.createElement("legend");
    legend.textContent = select.parentElement.firstChild.textContent.trim();
    field.append(legend);
    for (const option of select.options) {
      const tile = document.createElement("label");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = `snow-${name}`;
      input.value = option.value;
      input.checked = option.selected;
      input.addEventListener("change", () => {
        options[name] = input.value;
        draw();
      });
      const preview = document.createElement("canvas");
      preview.width = 144;
      preview.height = 100;
      preview.setAttribute("aria-hidden", "true");
      const paint = preview.getContext("2d");
      const closeup = ["hat", "scarf", "nose", "tilt"].includes(name);
      const zoom = closeup ? .53 : name === "arms" ? .46 : .25;
      const bottom = closeup ? 605 : name === "arms" ? 720 : 741;
      paint.setTransform(zoom, 0, 0, zoom, 72 - 594 * zoom, 95 - bottom * zoom);
      const sample = { ...options, [name]: option.value };
      drawWinterSnowman(paint, sample, Number(sample.layers), false);
      const caption = document.createElement("span");
      caption.textContent = option.textContent;
      tile.append(input, preview, caption);
      field.append(tile);
    }
    select.parentElement.replaceWith(field);
  }
  for (const step of steps) {
    step.addEventListener("click", () => {
      for (const button of steps) button.setAttribute("aria-pressed", String(button === step));
      for (const field of controls.children) field.hidden = field.dataset.snowGroup !== step.dataset.snowStep;
    });
  }

  const yard = document.createElement("canvas");
  yard.width = canvas.width;
  yard.height = canvas.height;
  paintSnowmanYard(yard.getContext("2d"));

  function draw() {
    if (!canvas.isConnected) return;
    const layers = Number(options.layers);
    balls = Math.min(balls, layers);
    const complete = balls === layers;
    ctx.drawImage(yard, 0, 0);
    const zoom = layers === 2 ? 1.24 : .95;
    ctx.save();
    ctx.translate(canvas.width / 2 - 594 * zoom, 425 - 729 * zoom);
    ctx.scale(zoom, zoom);
    drawWinterSnowman(ctx, options, balls);
    ctx.restore();

    roll.disabled = complete;
    roll.textContent = balls ? "再滚一层" : "滚雪球";
    undo.disabled = !balls;
    photo.disabled = !complete;
    status.textContent = complete ? `雪人堆好啦！${balls} / ${layers} 层` : `已堆 ${balls} / ${layers} 层`;
  }

  roll.addEventListener("click", () => {
    balls++;
    draw();
    if (roll.disabled) steps[1].focus({ preventScroll: true });
  });
  undo.addEventListener("click", () => {
    balls--;
    draw();
    if (undo.disabled) roll.focus({ preventScroll: true });
  });
  draw();
}

function winterHold(button, set, signal, allowSecondaryTouch = false) {
  const pointers = new Set();
  let keyHeld = false;
  const update = () => set(keyHeld || pointers.size > 0);
  button.addEventListener("pointerdown", (event) => {
    if ((!event.isPrimary && !(allowSecondaryTouch && event.pointerType === "touch")) || event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    pointers.add(event.pointerId);
    update();
  }, { signal });
  for (const event of ["pointerup", "lostpointercapture", "pointercancel"]) {
    button.addEventListener(event, (pointer) => {
      pointers.delete(pointer.pointerId);
      update();
    }, { signal });
  }
  button.addEventListener("keydown", (event) => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    keyHeld = true;
    update();
  }, { signal });
  button.addEventListener("keyup", (event) => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    keyHeld = false;
    update();
  }, { signal });
  button.addEventListener("blur", () => {
    keyHeld = false;
    update();
  }, { signal });
  window.addEventListener("blur", () => {
    keyHeld = false;
    pointers.clear();
    update();
  }, { signal });
}

function createSledWind() {
  let audio;
  try {
    audio = new AudioContext();
    const wind = audio.createBufferSource();
    const samples = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate);
    const channel = samples.getChannelData(0);
    let gust = 0;
    for (let index = 0; index < channel.length; index++) {
      gust = gust * .93 + (Math.random() * 2 - 1) * .07;
      channel[index] = gust;
    }
    const filter = audio.createBiquadFilter();
    const volume = audio.createGain();
    filter.type = "bandpass";
    filter.Q.value = .55;
    volume.gain.value = 0;
    wind.buffer = samples;
    wind.loop = true;
    wind.connect(filter).connect(volume).connect(audio.destination);
    wind.start();
    audio.resume().catch(() => {});
    return {
      update(speed, now) {
        const pace = speed / 79;
        filter.frequency.setTargetAtTime(240 + pace * 930, audio.currentTime, .12);
        volume.gain.setTargetAtTime(document.hidden ? 0 : (.25 + .75 * pace) * (.78 + .22 * Math.sin(now / 190)), audio.currentTime, .12);
      },
      stop() { audio.close().catch(() => {}); },
    };
  } catch {
    audio?.close().catch(() => {});
  }
}

function mountWinterSled(root) {
  const controller = new AbortController();
  const { signal } = controller;
  const canvas = root.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const status = root.querySelector(".winter-status");
  const start = root.querySelector(".sled-start");
  const distanceMeter = root.querySelector(".sled-distance");
  const readout = root.querySelector(".sled-meters");
  const courseLength = distanceMeter.max;
  const backdrop = new Image();
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const held = new Set();
  const flags = Array.from({ length: 14 }, (_, index) => ({
    z: 74 + index * 64,
    side: index % 2 ? -1 : 1,
  }));
  let distance = 0;
  let lateral = 0;
  let drift = 0;
  let speed = 35;
  let passed = 0;
  let flagIndex = 0;
  let frame;
  let previous;
  let wind;
  let boosting = false;

  function centerAt(z) { return .37 * Math.sin(z / 105) + .34 * Math.sin(z / 61); }
  function project(offset, delta) {
    const depth = 1 / (1 + delta / 36);
    return [450 + (offset - lateral) * 260 * depth, 240 + 350 * depth, depth];
  }

  function draw(now = 0) {
    if (backdrop.complete && backdrop.naturalWidth) ctx.drawImage(backdrop, 0, 0, 900, 600);
    else {
      ctx.fillStyle = "#c7dfed";
      ctx.fillRect(0, 0, 900, 600);
    }
    const depths = [-2, ...Array.from({ length: 28 }, (_, index) => index * 12)];
    const edges = [-1, 1].map((side) => depths.map((d) =>
      project(centerAt(distance + d) + side * .93, d).slice(0, 2)));
    const ice = ctx.createLinearGradient(0, 274, 0, 600);
    ice.addColorStop(0, "#bad7e600");
    ice.addColorStop(.35, "#add0df98");
    ice.addColorStop(1, "#91c1d4b8");
    ctx.beginPath();
    ctx.moveTo(...edges[0][0]);
    for (const point of edges[0].slice(1)) ctx.lineTo(...point);
    for (const point of edges[1].slice().reverse()) ctx.lineTo(...point);
    ctx.fillStyle = ice;
    ctx.fill();

    for (const side of [-1, 1]) {
      const edge = edges[side === -1 ? 0 : 1];
      ctx.beginPath();
      ctx.moveTo(side < 0 ? 0 : 900, 264);
      for (const point of edge.slice().reverse()) ctx.lineTo(...point);
      ctx.lineTo(side < 0 ? 0 : 900, 612);
      ctx.closePath();
      const snow = ctx.createLinearGradient(0, 270, 0, 600);
      snow.addColorStop(0, "#fffaf000");
      snow.addColorStop(.45, "#fffcf2a8");
      snow.addColorStop(1, "#f6f5f0df");
      ctx.fillStyle = snow;
      ctx.fill();
      winterLine(ctx, edge, "#edf5f78c", 4);
    }

    for (let track = Math.floor((distance + 300) / 7) * 7; track >= distance; track -= 7) {
      const center = centerAt(track);
      const offset = Math.sin(track * 1.31) * .65;
      const [x, y, scale] = project(center + offset, track - distance);
      const length = (24 + 33 * Math.abs(Math.cos(track))) * scale;
      winterLine(ctx, [[x - length, y + 3 * scale], [x - 2 * scale, y], [x + length, y + 1]], "#f4fbfa96", 2.4 * scale);
      winterLine(ctx, [[x + length * .15, y], [x + length * .41, y + 9 * scale]], "#587e9b4c", 1.6 * scale);
      for (const side of [-1, 1]) {
        const [sx, sy] = project(center + side * (1.05 + Math.abs(Math.sin(track)) * 2.1), track - distance);
        winterEllipse(ctx, sx, sy, (9 + 15 * Math.abs(Math.cos(track))) * scale, 3.4 * scale, "#a2bed242", -.09 * side);
        winterEllipse(ctx, sx, sy - 4 * scale, 13 * scale, 3 * scale, "#fffdf3ad");
      }
    }
    for (const flag of flags.slice().reverse()) {
      const delta = flag.z - distance;
      if (delta < 0 || delta > 310) continue;
      const [x, y, scale] = project(centerAt(flag.z) + flag.side * .36, delta);
      winterEllipse(ctx, x + 9 * scale, y, 17 * scale, 3.6 * scale, "#496e854f");
      winterLine(ctx, [[x, y], [x - 2 * scale, y - 63 * scale], [x, y - 110 * scale]], "#795e4b", 5 * scale);
      const flutter = Math.sin(now / 150 + flag.z) * 5;
      ctx.beginPath();
      ctx.moveTo(x, y - 110 * scale);
      ctx.quadraticCurveTo(x + flag.side * 25 * scale, y - 115 * scale,
        x + flag.side * 57 * scale, y - (91 + flutter) * scale);
      ctx.quadraticCurveTo(x + flag.side * 27 * scale, y - 92 * scale, x, y - 72 * scale);
      ctx.fillStyle = flag.side > 0 ? "#bd6860" : "#528989";
      ctx.fill();
      winterLine(ctx, [[x + flag.side * 5 * scale, y - 102 * scale],
        [x + flag.side * 28 * scale, y - 99 * scale]], "#ffe8d892", 2 * scale);
    }
    if (courseLength - distance < 190) {
      const end = Math.max(0, courseLength - distance);
      const left = project(centerAt(courseLength) - .82, end);
      const right = project(centerAt(courseLength) + .82, end);
      winterLine(ctx, [left.slice(0, 2), right.slice(0, 2)], "#b45f57", 8 * left[2]);
    }
    if (boosting && !reducedMotion.matches) {
      for (let index = 0; index < 16; index++) {
        const side = index % 2 ? -1 : 1;
        const travel = ((now / (380 + index * 11) + index * .19) % 1);
        const x = 450 + side * (177 + travel * (105 + index * 10));
        const y = 273 + travel * (230 + index * 5);
        winterLine(ctx, [[x, y], [x + side * (10 + travel * 57), y + 31 * travel]],
          `rgba(255,252,243,${Math.sin(travel * Math.PI) * .72})`, 1 + travel * 2);
      }
    }
    ctx.save();
    ctx.translate(450, 550);
    ctx.rotate(drift * .075);
    winterEllipse(ctx, 0, 49, 112, 14, "#46546546");
    for (const side of [-1, 1]) {
      winterLine(ctx, [[side * 74, 76], [side * 69, 7], [side * 57, -18], [side * 53, -26]], "#563e35", 10);
      winterLine(ctx, [[side * 74, 70], [side * 68, 8], [side * 56, -19], [side * 53, -26]], "#b5afb0", 3);
    }
    winterLine(ctx, [[-58, 13], [57, 13]], "#81563f", 15);
    for (let slat = -2; slat <= 2; slat++) {
      const wood = ctx.createLinearGradient(0, -8, 0, 76);
      wood.addColorStop(0, slat % 2 ? "#bc8a65" : "#dbaf80");
      wood.addColorStop(1, "#a56c51");
      winterLine(ctx, [[slat * 21, 75], [slat * 16, -8]], "#78503d", 19);
      winterLine(ctx, [[slat * 21, 75], [slat * 16, -8]], wood, 16);
      winterLine(ctx, [[slat * 17 - 4, 6], [slat * 18 - 2, 23], [slat * 20 - 4, 55]], "#f9d7a87f", 1.5);
      winterEllipse(ctx, slat * 17.5, 14, 2.1, 2, "#74544b");
    }
    ctx.beginPath();
    ctx.moveTo(-49, -8);
    ctx.bezierCurveTo(-22, -46, 19, -47, 49, -8);
    ctx.strokeStyle = "#8b5446";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
  }

  function tick(now) {
    const dt = Math.min(.05, (now - (previous ?? now)) / 1000);
    previous = now;
    const steer = Number(held.has("pointer1") || held.has("ArrowRight")) -
      Number(held.has("pointer-1") || held.has("ArrowLeft"));
    drift = (drift + steer * dt * 4.4) * Math.exp(-dt * 2.3);
    lateral = winterClamp(lateral + drift * dt, -1.35, 1.35);
    const inSnow = Math.abs(centerAt(distance) - lateral) > .94;
    boosting = held.has("ArrowUp") || held.has("pointerboost");
    const targetSpeed = inSnow ? (boosting ? 32 : 23) : (boosting ? 79 : 43);
    speed += (targetSpeed - speed) * dt * 2.2;
    wind?.update(speed, now);
    distance = Math.min(courseLength, distance + dt * speed);
    if (flags[flagIndex] && distance >= flags[flagIndex].z) {
      const flag = flags[flagIndex++];
      if ((lateral - centerAt(flag.z)) * flag.side < .16) passed++;
    }
    const meters = Math.floor(distance);
    if (distanceMeter.value !== meters) {
      distanceMeter.value = meters;
      readout.textContent = `${meters} / ${courseLength} 米`;
    }
    draw(now);
    if (distance >= courseLength) {
      status.textContent = `到终点啦！绕过了 ${passed} 面彩旗。`;
      frame = undefined;
      wind?.stop();
      wind = undefined;
      start.disabled = false;
      start.textContent = "再滑一趟";
      start.focus({ preventScroll: true });
    } else {
      const hint = inSnow ? "滑进松雪啦，转回冰面就能滑快些。" : "左右转向，按住 ↑ 或「加速」就能滑得更快。";
      if (status.textContent !== hint) status.textContent = hint;
      frame = requestAnimationFrame(tick);
    }
  }

  const hold = (key, on) => { if (on) held.add(key); else held.delete(key); };
  for (const button of root.querySelectorAll("[data-steer]")) {
    winterHold(button, (on) => {
      hold(`pointer${button.dataset.steer}`, on);
      button.classList.toggle("is-held", on);
    }, signal, true);
  }
  for (const type of ["keydown", "keyup"]) {
    window.addEventListener(type, (event) => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp"].includes(event.key)) return;
      event.preventDefault();
      hold(event.key, type === "keydown");
    }, { signal });
  }
  window.addEventListener("blur", () => held.clear(), { signal });
  start.addEventListener("click", () => {
    if (frame !== undefined) return;
    distance = lateral = drift = passed = flagIndex = 0;
    speed = 35;
    previous = undefined;
    wind = createSledWind();
    start.disabled = true;
    frame = requestAnimationFrame(tick);
  }, { signal });
  backdrop.addEventListener("load", draw, { once: true, signal });
  backdrop.src = "art/winter-ice.webp";
  draw();
  return () => {
    if (frame !== undefined) cancelAnimationFrame(frame);
    wind?.stop();
    controller.abort();
  };
}

const winterFish = [
  { name: "鲫鱼", top: "#637e77", bottom: "#e4ddd0", fin: "#879791", width: .94, depth: 1.18, fork: 9, rest: 1.52, tug: .62, pull: 66 },
  { name: "花鲢", top: "#6f8297", bottom: "#e2e5df", fin: "#8497aa", width: 1.07, depth: 1.18, fork: 29, marks: "mottle", rest: 1.42, tug: .70, pull: 73 },
  { name: "红尾鲤鱼", top: "#ad794d", bottom: "#f3d6a0", fin: "#c17b5f", width: 1.08, depth: 1.03, fork: 20, marks: "barbels", rest: 1.38, tug: .74, pull: 77 },
  { name: "白条鱼", top: "#74899a", bottom: "#fff6db", fin: "#a6b6bf", width: 1.02, depth: .62, fork: 27, marks: "silver", rest: 1.63, tug: .58, pull: 65 },
  { name: "河鲈", top: "#617b56", bottom: "#ece0a4", fin: "#ba794e", width: .96, depth: 1.1, fork: 12, marks: "stripes", rest: 1.37, tug: .69, pull: 75 },
  { name: "鳜鱼", top: "#786c55", bottom: "#e7d3a4", fin: "#ad9d6b", width: 1.04, depth: 1.23, fork: 6, marks: "blotches", rest: 1.31, tug: .79, pull: 80 },
  { name: "虹鳟", top: "#637f77", bottom: "#f0e5d4", fin: "#829787", width: 1.13, depth: .82, fork: 17, marks: "rainbow", rest: 1.30, tug: .68, pull: 82 },
];

function paintWinterFishingBank(ctx, backdrop) {
  ctx.fillStyle = "#dce7ee";
  ctx.fillRect(0, 0, 900, 600);
  if (backdrop.naturalWidth) ctx.drawImage(backdrop, 0, 0, 900, 600);
  const wash = ctx.createLinearGradient(0, 326, 0, 600);
  wash.addColorStop(0, "#e5f1f400");
  wash.addColorStop(1, "#d1e3ebbb");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 326, 900, 274);

  for (let index = 0; index < 55; index++) {
    const x = (index * 139 + 57) % 900;
    const y = 350 + (index * 71) % 242;
    const length = 5 + index % 8 * 5;
    winterLine(ctx, [[x, y], [x + length * .6, y - 3], [x + length, y - 2]], "#fdfff7a2", 1 + index % 3);
    winterEllipse(ctx, x + length * .38, y + 3, length * .38, 1.6, "#729caf35");
  }
  winterLine(ctx, [[31, 547], [105, 523], [142, 528], [202, 497], [251, 491]], "#90afc268", 2);
  winterLine(ctx, [[828, 565], [768, 540], [748, 514], [686, 497]], "#95b1c675", 2);
  winterLine(ctx, [[767, 542], [709, 552], [662, 536]], "#f8fcf7ac", 2);
  for (const [x, y] of [[219, 554], [188, 512], [159, 472], [127, 431], [101, 396]]) {
    winterEllipse(ctx, x, y, 13, 5, "#86a3b14d", .6);
    winterEllipse(ctx, x - 1, y - 2, 10, 3, "#e9f1f4c2", .6);
  }
  winterEllipse(ctx, 449, 462, 165, 59, "#597b9050", -.023);
  ctx.beginPath();
  for (let index = 0; index < 68; index++) {
    const angle = index / 68 * Math.PI * 2;
    const uneven = 1 + .019 * Math.sin(index * 2.4) + .015 * Math.cos(angle * 7);
    const x = 446 + Math.cos(angle) * 163 * uneven;
    const y = 453 + (Math.sin(angle) * 57 - Math.cos(angle) * 3) * uneven;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = "#f8f8ed";
  ctx.fill();
  winterEllipse(ctx, 447, 456, 150, 48, "#9dbac9", -.023);
  winterEllipse(ctx, 447, 453, 143, 42, "#7595a9", -.023);
  const water = ctx.createLinearGradient(0, 416, 0, 500);
  water.addColorStop(0, "#213c4f");
  water.addColorStop(.64, "#416c7a");
  water.addColorStop(1, "#69949c");
  winterEllipse(ctx, 449, 455, 137, 37, water, -.023);
  for (let index = 0; index < 29; index++) {
    const angle = index * 2.39996;
    const distance = 1.03 + (index % 5) * .09;
    const x = 448 + Math.cos(angle) * 153 * distance;
    const y = 454 + Math.sin(angle) * 56 * distance;
    winterEllipse(ctx, x, y + 1.9, 3 + index % 4, 2.2, "#81a8bc80", angle);
    winterEllipse(ctx, x - 1, y, 3 + index % 4, 1.7, "#f8fbf5cc", angle);
  }
  for (let index = 0; index < 43; index++) {
    const angle = index * 2.39996;
    const x = 448 + Math.cos(angle) * (151 + index % 8);
    const y = 453 + Math.sin(angle) * (44 + index % 8);
    winterEllipse(ctx, x, y, 2.4 + index % 3, 1.2, index % 2 ? "#fdfbf699" : "#7099ab62", angle);
  }
}

function drawWinterFishing(ctx, bank, phase, now, tugging) {
  ctx.drawImage(bank, 0, 0);
  const lineDown = phase !== "ready";
  const fighting = phase === "fight" || phase === "landed";
  const ripple = phase === "bite" || fighting;
  const bob = Math.sin(now / (phase === "nibble" ? 64 : 255));
  const tipX = 458 + (fighting ? bob * (tugging ? 11 : 4) : 0);
  const tipY = 272 + (fighting ? 21 + bob * (tugging ? 13 : 4) : 0);
  const floatY = 442 + bob * (phase === "nibble" ? 6 : 2.5);
  const floatUp = phase === "waiting" || phase === "nibble";

  for (let ring = 0; ring < (ripple ? 3 : 2); ring++) {
    const spread = ripple ? ((now / 630 + ring / 3) % 1) : .22 + ring * .39;
    ctx.beginPath();
    ctx.ellipse(448, 451, 15 + spread * 103, 3 + spread * 21, -.02, ripple ? 0 : .18, ripple ? Math.PI * 2 : 2.97);
    ctx.strokeStyle = `rgba(221,245,241,${(1 - spread) * (ripple ? .83 : .41)})`;
    ctx.lineWidth = ripple ? 2.2 : 1.3;
    ctx.stroke();
  }
  if (lineDown) {
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.quadraticCurveTo(fighting ? 449 : 466, 363, 448, floatUp ? floatY - 18 : 450);
    ctx.lineWidth = 2;
    ctx.strokeStyle = fighting ? "#3f586e" : "#607989";
    ctx.stroke();
  }
  if (floatUp) {
    winterEllipse(ctx, 448, floatY + 5, 13, 2, "#1e435e73");
    winterLine(ctx, [[448, floatY - 19], [448, floatY]], "#8d4a4a", 3);
    winterEllipse(ctx, 448, floatY - 5, 7.2, 9.3, "#fff3cf");
    winterEllipse(ctx, 448, floatY - 10, 6.6, 5.9, "#bd5551");
    winterEllipse(ctx, 446, floatY - 12, 1.7, 2.2, "#ffd3b4");
  }
  if (ripple) {
    for (let drop = 0; drop < 5; drop++) {
      const travel = (now / 510 + drop * .26) % 1;
      winterEllipse(ctx, 449 + (drop - 2) * travel * 28,
        450 - Math.sin(travel * Math.PI) * (12 + drop * 3), 2.4, 4 * (1 - travel) + 1, "#eaf8f5be", .28);
    }
  }

  ctx.beginPath();
  ctx.moveTo(829, 544);
  ctx.bezierCurveTo(695, 456, 551, 307, tipX, tipY);
  ctx.strokeStyle = "#735443";
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(824, 539);
  ctx.bezierCurveTo(690, 451, 550, 306, tipX, tipY - 1);
  ctx.strokeStyle = "#bb9061";
  ctx.lineWidth = 3;
  ctx.stroke();
  winterLine(ctx, [[750, 488], [790, 520], [835, 552]], "#77564a", 24);
  winterLine(ctx, [[750, 484], [790, 516], [835, 548]], "#a37658", 15);
  for (let wrap = 0; wrap < 9; wrap++) {
    const x = 754 + wrap * 9;
    const y = 490 + wrap * 7;
    winterLine(ctx, [[x + 4, y - 9], [x - 4, y + 4]], "#e1b0809e", 2);
  }
  winterEllipse(ctx, 749, 520, 22, 18, "#4d6670", -.56);
  winterEllipse(ctx, 745, 516, 17, 14, "#a9b8b7", -.56);
  winterEllipse(ctx, 745, 516, 9, 7, "#5d737a", -.56);
  winterLine(ctx, [[746, 517], [727, 527], [717, 523]], "#465e69", 4);
  winterEllipse(ctx, 716, 521, 6, 4.6, "#ad7770", -.45);
}

function drawWinterCatch(ctx, fish) {
  ctx.save();
  ctx.translate(604, 532);
  ctx.rotate(.43);
  ctx.scale(fish.width, fish.depth);
  ctx.shadowColor = "#5c443f73";
  ctx.shadowBlur = 15;
  ctx.shadowOffsetY = 5;
  ctx.beginPath();
  ctx.moveTo(108, -8);
  ctx.quadraticCurveTo(143, -20, 170, -39);
  ctx.quadraticCurveTo(175 - fish.fork, -6, 178, 27);
  ctx.quadraticCurveTo(137, 28, 107, 11);
  ctx.fillStyle = fish.fin;
  ctx.fill();
  if (fish.marks === "stripes" || fish.marks === "blotches") {
    ctx.beginPath();
    ctx.moveTo(-72, -27);
    for (let spine = 0; spine < 9; spine++) {
      ctx.lineTo(-66 + spine * 13, -52 + spine * 2);
      ctx.lineTo(-60 + spine * 13, -40 + spine * 2);
    }
    ctx.lineTo(54, -23);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(-100, -26);
  ctx.quadraticCurveTo(-8, -85, 118, -6);
  ctx.quadraticCurveTo(148, 10, 73, 32);
  ctx.quadraticCurveTo(-13, 66, -105, 33);
  ctx.quadraticCurveTo(-161, 9, -100, -26);
  const scales = ctx.createLinearGradient(0, -49, 0, 48);
  scales.addColorStop(0, fish.top);
  scales.addColorStop(.55, fish.fin);
  scales.addColorStop(1, fish.bottom);
  ctx.fillStyle = scales;
  ctx.fill();
  ctx.shadowBlur = ctx.shadowOffsetY = 0;
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#5e5a51";
  ctx.stroke();
  ctx.save();
  ctx.clip();
  if (fish.marks === "silver" || fish.marks === "rainbow") {
    ctx.beginPath();
    ctx.moveTo(-127, 1);
    ctx.quadraticCurveTo(-6, -18, 130, 11);
    ctx.strokeStyle = fish.marks === "rainbow" ? "#c761788e" : "#f9f1c7be";
    ctx.lineWidth = fish.marks === "rainbow" ? 14 : 5;
    ctx.stroke();
  }
  if (fish.marks === "stripes") {
    for (let stripe = 0; stripe < 6; stripe++) {
      const x = -69 + stripe * 28;
      winterLine(ctx, [[x, -46], [x + 11, -16], [x + 16, 16 - stripe * 2]], "#40544077", 10 - stripe * .7);
    }
  }
  if (["mottle", "blotches", "rainbow"].includes(fish.marks)) {
    const fine = fish.marks === "rainbow";
    for (let spot = 0; spot < (fine ? 47 : 28); spot++) {
      const x = -97 + (spot * 73) % 206;
      const y = -43 + (spot * 19) % (fine ? 43 : 74);
      const radius = fine ? 1.2 + spot % 3 * .38 : 3 + spot % 5;
      winterEllipse(ctx, x, y, radius, radius * .57, fish.marks === "mottle" ? "#4c58686b" : "#56473688", spot * .61);
    }
  }
  for (let row = -2; row <= 2; row++) {
    for (let col = 0; col < 10; col++) {
      const x = -67 + col * 18 + (row % 2 ? 8 : 0);
      const y = row * 16 + 5;
      ctx.beginPath();
      ctx.ellipse(x, y, 12, 9, 0, -1.17, 1.17);
      ctx.strokeStyle = row < 0 ? "#f6f4dc6b" : "#726a5650";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      winterEllipse(ctx, x + 6, y - 2, 1.8, 1, "#fff7d593");
    }
  }
  ctx.restore();
  winterLine(ctx, [[-78, -21], [-68, -3], [-67, 13], [-77, 26]], "#5f5d56", 2);
  winterLine(ctx, [[-131, 13], [-119, 15]], "#665a4c", 2);
  if (fish.marks === "barbels") {
    winterLine(ctx, [[-124, 13], [-135, 21], [-142, 20]], "#91664e", 2);
  }
  winterEllipse(ctx, -107, -5, 10, 9, "#d8cb9d");
  winterEllipse(ctx, -109, -5, 5, 6, "#333431");
  winterEllipse(ctx, -111, -7, 1.8, 1.8, "#fff6d8");
  ctx.beginPath();
  ctx.moveTo(-48, 16);
  ctx.quadraticCurveTo(-11, 17, 22, 34);
  ctx.quadraticCurveTo(-10, 39, -44, 25);
  ctx.fillStyle = fish.fin;
  ctx.fill();
  winterLine(ctx, [[-39, 20], [-8, 31]], "#eee6cf75", 1.5);
  ctx.restore();
}

function mountWinterFishing(root) {
  const controller = new AbortController();
  const { signal } = controller;
  const scene = root.querySelector(".fishing-stage");
  const ice = scene.querySelector("canvas").getContext("2d");
  const bank = document.createElement("canvas");
  bank.width = ice.canvas.width;
  bank.height = ice.canvas.height;
  const backdrop = new Image();
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let artFrame;
  const photoStage = root.querySelector(".fishing-photo");
  const canvas = photoStage.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const status = root.querySelector(".winter-status");
  const meters = root.querySelector(".fishing-meters");
  const tensionMeter = root.querySelector(".fishing-tension");
  const progressMeter = root.querySelector(".fishing-progress");
  const action = root.querySelector(".fishing-action");
  const reel = root.querySelector(".fishing-reel");
  const photo = winterPhotoButton(root, canvas, "ice-fish", status);
  let phase = "ready";
  let fish;
  let fishPool = [];
  let timer;
  let frame;
  let previous;
  let untilChange;
  let slack;
  let tension;
  let progress;
  let pulling = false;
  let tugging = false;

  function renderIce(now) {
    drawWinterFishing(ice, bank, phase, reducedMotion.matches ? 0 : now, tugging);
    artFrame = !reducedMotion.matches && ["waiting", "nibble", "bite", "fight", "landed"].includes(phase)
      ? requestAnimationFrame(renderIce) : undefined;
  }

  function setPhase(next) {
    phase = next;
    scene.dataset.fishing = next;
    cancelAnimationFrame(artFrame);
    if (next !== "caught") renderIce(performance.now());
  }

  function ready(message) {
    setPhase("ready");
    scene.hidden = false;
    photoStage.hidden = true;
    meters.hidden = true;
    reel.hidden = true;
    photo.hidden = true;
    photo.disabled = true;
    action.hidden = false;
    action.textContent = "放下鱼线";
    action.focus({ preventScroll: true });
    status.textContent = message;
  }

  function cast() {
    if (!fish) {
      if (!fishPool.length) fishPool = [...winterFish];
      [fish] = fishPool.splice(Math.floor(Math.random() * fishPool.length), 1);
    }
    setPhase("waiting");
    action.textContent = "提竿";
    status.textContent = "浮漂在轻轻晃，再等等。";
    timer = setTimeout(() => {
      setPhase("nibble");
      status.textContent = "浮漂抖了几下，还没沉。";
      timer = setTimeout(() => {
        setPhase("bite");
        status.textContent = "浮漂沉下去了！现在提竿。";
        timer = setTimeout(() => ready("提晚了，鱼松口游走了。"), 1150 + Math.random() * 400);
      }, 520 + Math.random() * 480);
    }, 1250 + Math.random() * 2000);
  }

  function catchFish() {
    setPhase("caught");
    const landedFish = fish;
    fish = undefined;
    scene.hidden = true;
    meters.hidden = true;
    reel.hidden = true;
    photoStage.hidden = false;
    photo.hidden = false;
    action.hidden = false;
    action.textContent = "再钓一次";
    status.textContent = `钓到一条${landedFish.name}！小羊把鱼抱到怀里啦。`;
    loadWinterPhotoBackdrop("winter-fish").then((pose) => {
      if (signal.aborted || phase !== "caught") return;
      ctx.drawImage(pose, 0, 0, canvas.width, canvas.height);
      drawWinterCatch(ctx, landedFish);
      photo.disabled = false;
      photo.focus({ preventScroll: true });
    }).catch(() => {
      if (!signal.aborted) status.textContent = "鱼钓到了，照片背景没加载上。";
    });
  }

  function fight(now) {
    const dt = Math.min(.05, (now - (previous ?? now)) / 1000);
    previous = now;
    untilChange -= dt;
    if (untilChange <= 0) {
      tugging = !tugging;
      untilChange = (tugging ? fish.tug : fish.rest) * (.89 + Math.random() * .22);
      if (reducedMotion.matches) renderIce(now);
    }
    const change = pulling ? (tugging ? fish.pull : 17) : (tugging ? -39 : -23);
    tension = winterClamp(tension + change * dt, 0, 100);
    if (tension === 100) {
      ready("鱼猛地一挣，鱼线绷断了。下次它发力时松松线。");
      return;
    }
    slack = tension <= 7 ? slack + dt : 0;
    if (slack > .85) {
      ready("鱼线松太久，鱼脱钩啦。松线后记得再收。");
      return;
    }
    if (pulling && !tugging) progress += dt * 25;
    else if (tugging) progress = Math.max(0, progress - dt * 3);
    tensionMeter.value = tension;
    progressMeter.value = Math.min(progress, 100);
    if (progress >= 100) {
      setPhase("landed");
      status.textContent = "鱼拉到冰洞边啦！松手把鱼抱起来。";
      return;
    }
    const hint = tugging ? "鱼在猛挣！松手放一点线。" : "按住收线，别让鱼线松太久。";
    if (status.textContent !== hint) status.textContent = hint;
    frame = requestAnimationFrame(fight);
  }

  action.addEventListener("click", () => {
    if (phase === "ready") {
      cast();
    } else if (phase === "waiting" || phase === "nibble") {
      clearTimeout(timer);
      ready("提早啦，等浮漂沉下去再提竿。");
    } else if (phase === "bite") {
      clearTimeout(timer);
      tension = tensionMeter.value = 35;
      progress = progressMeter.value = slack = 0;
      untilChange = fish.rest;
      pulling = tugging = false;
      previous = undefined;
      setPhase("fight");
      meters.hidden = false;
      reel.hidden = false;
      action.hidden = true;
      reel.focus({ preventScroll: true });
      frame = requestAnimationFrame(fight);
    } else if (phase === "caught") {
      ready("再把鱼线放下去，看看这次能钓到什么。");
    }
  }, { signal });

  winterHold(reel, (on) => {
    pulling = on;
    if (!on && phase === "landed") {
      frame = requestAnimationFrame(() => {
        if (!signal.aborted && phase === "landed") catchFish();
      });
    }
  }, signal);
  function paintBank() {
    paintWinterFishingBank(bank.getContext("2d"), backdrop);
    if (artFrame === undefined && phase !== "caught") renderIce(performance.now());
  }
  backdrop.addEventListener("load", paintBank, { once: true, signal });
  backdrop.src = "art/winter-ice.webp";
  paintBank();
  return () => {
    controller.abort();
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    cancelAnimationFrame(artFrame);
  };
}
