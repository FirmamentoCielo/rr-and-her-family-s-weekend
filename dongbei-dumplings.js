const dongbeiDumplingShapes = {
  crescent: "弯月形饺子",
  round: "圆圆的饺子",
  triangle: "三角形饺子",
  fan: "扇子形饺子",
  pillow: "方枕形饺子",
  leaf: "叶子形饺子",
  pouch: "收口的小福袋饺子",
  ingot: "两头翘起的元宝饺子",
  oblong: "横着捏褶的长圆饺子",
  rosette: "玫瑰卷形饺子",
  horseshoe: "中间有缺口的马蹄形饺子",
  blossom: "四个角收在中央的花形饺子",
};
const dongbeiDumplingOrder = Object.keys(dongbeiDumplingShapes);

function makeDongbeiDumpling(shape) {
  const index = dongbeiDumplingOrder.indexOf(shape);
  const dumpling = document.createElement("span");
  dumpling.className = "dumpling-shape";
  dumpling.dataset.shape = shape;
  dumpling.setAttribute("aria-hidden", "true");
  dumpling.style.setProperty("--sprite-column", index % 4);
  dumpling.style.setProperty("--sprite-row", Math.floor(index / 4));
  return dumpling;
}

function showDongbeiDumplingClue(root, lucky) {
  const clue = root.querySelector(".dumpling-clue");
  clue.textContent = "幸运饺子长这样";
  clue.setAttribute("aria-label", `幸运饺子长这样：${dongbeiDumplingShapes[lucky]}`);
  clue.setAttribute("role", "img");
  clue.append(makeDongbeiDumpling(lucky));
}

function mountDongbeiDumplingPot(root, start) {
  const grandma = root.querySelector(".dumpling-grandma");
  const speech = root.querySelector(".dumpling-pot-speech");
  const panel = root.querySelector(".dumpling-clue-panel");
  const startButton = root.querySelector(".dumpling-start");
  const lucky = dongbeiDumplingOrder[Math.floor(Math.random() * dongbeiDumplingOrder.length)];
  showDongbeiDumplingClue(root, lucky);

  grandma.addEventListener("click", () => {
    grandma.setAttribute("aria-expanded", "true");
    grandma.hidden = true;
    speech.hidden = false;
    panel.hidden = false;
    startButton.focus({ preventScroll: true });
  });
  startButton.addEventListener("click", () => start(lucky));
  grandma.focus({ preventScroll: true });
}

function mountDongbeiDumplingPlate(root, lucky, finish) {
  const plate = root.querySelector(".dumpling-plate");
  const result = root.querySelector(".dumpling-result");
  const shapes = [...dongbeiDumplingOrder];
  let remaining = shapes.length;

  for (let index = shapes.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [shapes[index], shapes[other]] = [shapes[other], shapes[index]];
  }

  for (const shape of shapes) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "dumpling-pick";
    button.setAttribute("aria-label", `尝尝${dongbeiDumplingShapes[shape]}`);
    button.append(makeDongbeiDumpling(shape));
    button.addEventListener("click", () => {
      if (shape === lucky) {
        finish();
        return;
      }
      button.disabled = true;
      result.textContent = `这只吃掉啦！盘里还有 ${--remaining} 只饺子。`;
      plate.querySelector("button:enabled").focus({ preventScroll: true });
    });
    plate.append(button);
  }
  plate.querySelector("button").focus({ preventScroll: true });
}
