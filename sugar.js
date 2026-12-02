(() => {
  "use strict";
  const stall = document.querySelector("#sugar-stall");
  const canvas = stall.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const art = window.weekendPixelArt;
  const meter = stall.querySelector("progress");
  const status = stall.querySelector(".sugar-status");
  const pour = stall.querySelector(".sugar-pour");
  const choices = Array.from(stall.querySelectorAll("[data-sugar-shape]"));
  const paths = {
    lamb: [[171,63],[155,55],[138,60],[130,71],[115,69],[105,77],[109,92],[102,108],[115,121],[117,137],[132,145],[147,150],[164,145],[179,152],[196,145],[210,146],[224,132],[221,116],[240,106],[249,94],[247,81],[236,74],[220,77],[214,67],[198,58],[181,61],[171,63]],
    fish: [[98,104],[116,89],[139,73],[164,65],[191,72],[210,85],[231,92],[253,74],[247,105],[256,132],[229,118],[211,124],[190,135],[162,143],[136,139],[116,124],[98,104]],
    flower: [[177,96],[164,75],[171,58],[186,59],[195,74],[189,95],[210,78],[227,83],[231,101],[214,112],[192,112],[215,127],[215,144],[198,152],[184,142],[179,120],[168,143],[151,148],[139,135],[145,119],[166,111],[141,113],[125,103],[128,85],[146,79],[164,91],[177,96]],
  };
  const names = { lamb:"小羊",fish:"小鱼",flower:"小花" };
  let current;
  let points;
  let count;
  let held;
  let lastPoint;
  let cooled;
  let coolTimer;

  function samples(route) {
    const result = [route[0]];
    for (let i=1;i<route.length;i++) {
      const [x,y] = route[i-1];
      const [endX,endY] = route[i];
      const steps = Math.ceil(Math.hypot(endX-x,endY-y)/5);
      for(let j=1;j<=steps;j++) result.push([x+(endX-x)*j/steps,y+(endY-y)*j/steps]);
    }
    return result;
  }

  function box(x,y,w,h,color) {
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x),Math.round(y),w,h);
  }

  function stroke(route, inner, edge, width=3) {
    if (route.length<2) return;
    ctx.beginPath();
    for(const [x,y] of route) ctx.lineTo(x,y);
    ctx.lineJoin="round";
    ctx.lineCap="round";
    if(edge) {
      ctx.lineWidth=width+2;
      ctx.strokeStyle=edge;
      ctx.stroke();
    }
    ctx.lineWidth=width;
    ctx.strokeStyle=inner;
    ctx.stroke();
  }

  function stallArt() {
    box(0,0,360,214,"#554057");
    box(0,21,360,65,"#6c4855");
    box(0,21,360,3,"#c88172");
    for(const x of [17,54,306,338]) {
      box(x,24,2,15,"#d59675");
      box(x-8,35,18,20,"#9c4b54");
      box(x-6,38,14,14,"#e37560");
      box(x-2,39,6,13,"#f2a26e");
      box(x-3,54,8,3,"#e6b478");
    }
    for (let i=0;i<7;i++) {
      const x=100+i*26;
      box(x,28,10,8,i%2?"#ca7467":"#eca665");
      box(x+3,35,4,2,"#87566a");
    }
    box(0,78,360,136,"#a36e60");
    box(0,81,360,8,"#cf936e");
    for(let i=0;i<7;i++) box(0,97+i*17,360,1,"#87596a");
    for(let i=0;i<65;i++) box(i*73%360,96+i*13%111,i%3+1,1,"#d18f6b");
    box(69,51,222,114,"#6c4b58");
    box(75,47,209,112,"#f0cf9f");
    box(81,51,197,104,"#f8ddb3");
    box(79,154,201,5,"#cda184");
    for(let i=0;i<18;i++) box(81+i*11,54+i*19%96,3,1,"#dcb999");
    box(19,109,38,37,"#77494f");
    box(23,115,30,23,"#b16a4e");
    box(20,105,36,7,"#e5a567");
    box(30,107,17,5,"#ac633f");
    box(308,74,25,32,"#99605b");
    box(310,73,21,6,"#e7a46e");
    box(314,75,13,3,"#bb754b");
  }

  function people() {
    art.sheep(ctx,43,198,"lamb",1,0,true);
    art.sheep(ctx,315,197,"lamb",-1,0,true);
    box(308,169,14,5,"#f0d3ae");
    box(306,172,4,4,"#f3dbb5");
    box(320,171,4,5,"#ead1b0");
    box(309,186,13,3,"#ce8aa0");
  }

  function details() {
    if(current==="lamb") {
      box(145,97,8,5,"#ae6539");box(195,97,8,5,"#ae6539");box(170,113,5,4,"#b96c39");
    } else if(current==="fish") {
      box(123,99,6,5,"#ae6539");
      stroke([[152,88],[162,102],[162,115],[152,127]],"#d28f4a",null,2);
    } else {
      ctx.beginPath();ctx.arc(176,109,10,0,Math.PI*2);ctx.fillStyle="#d68a43";ctx.fill();
      box(172,104,5,4,"#fff0b3");
    }
  }

  function draw() {
    stallArt();
    people();
    const complete = count === points.length;
    if (complete) {
      ctx.save();
      ctx.translate(190,46);
      ctx.scale(.63,.63);
      box(174,129,5,94,"#efd19a");
      stroke(points,"#efaa52","#885334",4);
      details();
      ctx.restore();
      box(301,182,7,5,"#ffe2b8");
      box(272,87,4,4,"#fff0ab");
      box(337,106,3,3,"#fff0ab");
    } else {
      stroke(points,"#e4b68b",null,2);
      stroke(points.slice(0,count),"#edac54","#b27648",4);
      const [x,y] = points[count];
      box(x-4,y-4,8,8,"#e59649");
      box(x-2,y-2,4,4,"#fff2a9");
      stroke([[x+4,y-3],[x+21,y-13]],"#995f46","#633e43",3);
      box(x+2,y-6,6,5,"#bc7b4d");
    }
    const ratio = Math.round(count / points.length * 100);
    meter.value = ratio;
    pour.disabled = complete && !cooled;
    pour.textContent = complete ? "再做一张" : "浇一小段";
  }

  function choose(key) {
    clearTimeout(coolTimer);
    current = key;
    points = samples(paths[key]);
    count = 0;
    held = false;
    lastPoint = null;
    cooled = false;
    choices.forEach((button)=>button.setAttribute("aria-pressed",String(button.dataset.sugarShape===key)));
    status.textContent = "从亮点开始，沿着轮廓拖动小勺。";
    draw();
  }

  function advance(amount) {
    if (count >= points.length) return;
    count = Math.min(points.length,count+amount);
    if (count === points.length) {
      held=false;
      status.textContent = "妈妈举着糖画，等它凉一下。";
      coolTimer=setTimeout(()=>{
        if(!stall.open)return;
        cooled=true;
        status.textContent = names[current] + "糖画凉好啦，妈妈把它递给小羊。";
        draw();
      },1100);
    }
  }

  function point(event) {
    const rect = canvas.getBoundingClientRect();
    return [(event.clientX-rect.left)*canvas.width/rect.width,(event.clientY-rect.top)*canvas.height/rect.height];
  }

  function trace(cursor) {
    const [x,y]=lastPoint??cursor;
    const steps=Math.max(1,Math.ceil(Math.hypot(cursor[0]-x,cursor[1]-y)/3));
    for(let i=1;i<=steps && count<points.length;i++) {
      const px=x+(cursor[0]-x)*i/steps;
      const py=y+(cursor[1]-y)*i/steps;
      while(count<points.length && Math.hypot(points[count][0]-px,points[count][1]-py)<=10) advance(1);
    }
    lastPoint=cursor;
    draw();
  }

  document.querySelector("[data-open-sugar]").addEventListener("click",()=>{
    choose("lamb");
    stall.showModal();
    choices[0].focus();
  });
  for (const button of choices) button.addEventListener("click",()=>choose(button.dataset.sugarShape));
  pour.addEventListener("click",()=>{
    if (cooled) choose(current);
    else { advance(15); draw(); }
  });
  canvas.addEventListener("pointerdown",(event)=>{
    if(event.button!==0||count===points.length)return;
    held=true;
    lastPoint=null;
    canvas.setPointerCapture(event.pointerId);
    trace(point(event));
  });
  canvas.addEventListener("pointermove",(event)=>{ if(held) trace(point(event)); });
  for (const type of ["pointerup","pointercancel","lostpointercapture"]) canvas.addEventListener(type,()=>{
    held=false;
    lastPoint=null;
  });
  stall.addEventListener("close",()=>{ clearTimeout(coolTimer); held=false; });
})();

