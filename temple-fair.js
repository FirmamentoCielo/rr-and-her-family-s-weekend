(() => {
  "use strict";
  const fair = document.querySelector("#temple-fair");
  const canvas = fair.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const aim = fair.querySelector(".fair-aim");
  const meter = fair.querySelector("meter");
  const throwButton = fair.querySelector(".fair-throw");
  const ringPanel = fair.querySelector(".fair-ring-controls");
  const lionPanel = fair.querySelector(".fair-lion-controls");
  const lionButton = fair.querySelector(".fair-lion");
  const photo = fair.querySelector(".fair-photo");
  const status = fair.querySelector(".fair-status");
  const tally = fair.querySelector(".fair-tally");
  const gong = new Audio("./audio/fair-gong.mp3"); // Q.K., Freesound 56240, CC0.
  gong.volume = .32;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const art = window.weekendPixelArt;
  const prizes = [
    { x:84, name:"兔儿爷", color:"#edd1aa" },
    { x:180, name:"小铃铛", color:"#f9c466" },
    { x:276, name:"红风车", color:"#e4786a" },
  ];
  let game;
  let frame;
  let returnTo;

  const box = (x,y,w,h,color) => {
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x),Math.round(y),w,h);
  };
  function shape(color, points) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    ctx.closePath();
    ctx.fill();
  }

  function lantern(x,y,little=false) {
    const w=little ? 11 : 18;
    box(x,y-5,1,8,"#5c3745");
    shape("#923d4f",[[x-w/2,y+5],[x-w/2+3,y+1],[x+w/2-3,y+1],[x+w/2,y+5],
      [x+w/2-1,y+13],[x+w/2-4,y+16],[x-w/2+4,y+16],[x-w/2+1,y+13]]);
    box(x-w/2+3,y+4,w-6,9,"#e56c59");
    box(x-2,y+3,4,12,"#ee9464");
    box(x-3,y+16,7,2,"#f7be75");
    box(x,y+18,1,4,"#ecac66");
  }

  function backdrop(onStage) {
    box(0,0,360,214,"#4d4665");
    box(0,55,360,82,"#765062");
    for (let i=0;i<23;i++) box((i*73+29)%360,(i*29+3)%71,i%3?1:2,1,"#ffd19b");
    box(307,16,22,19,"#f6d397");
    for(let i=0;i<7;i++) {
      const x=i*59-12;
      shape("#59394e",[[x,94],[x+25,69],[x+63,69],[x+76,94]]);
      box(x+3,94,70,18,"#6c4457");
      box(x+14,97,6,9,"#d98760");box(x+37,97,6,9,"#e6ad70");
    }
    box(0,110,360,104,"#9d6d72");
    shape("#b98979",[[109,108],[248,108],[331,214],[24,214]]);
    for(let i=0;i<55;i++) box((i*67)%360,118+(i*19)%93,2+i%4,1,"#c9947f");
    for (let x=21; x<360; x+=34) {
      const y=17+Math.round(8*Math.sin(x*.022));
      box(x-11,y-2,34,1,"#ba7b7f");
      lantern(x,y,true);
    }
    for(const x of [18,342]) {
      box(x-4,37,8,147,"#713f4a");
      box(x-3,38,2,141,"#c67761");
      lantern(x+4,59);
    }
    if (onStage) {
      shape("#f3ad76",[[66,91],[86,65],[275,65],[297,91]]);
      box(71,86,219,12,"#aa4c56");
      box(84,98,5,60,"#713f50"); box(270,98,5,60,"#713f50");
      box(90,101,179,47,"#82516b");
      for(let i=0;i<5;i++) lantern(106+i*37,100,true);
      box(79,151,201,20,"#ad635e");
      box(73,151,212,6,"#df9b77");
      box(83,168,195,5,"#744c63");
    } else {
      shape("#d87c69",[[45,86],[66,63],[296,63],[315,86]]);
      for(let i=0;i<16;i++) box(51+i*16,82,7,9,i%2 ? "#f6bc82" : "#ac4f58");
      box(46,90,269,50,"#724756");
      box(54,101,253,29,"#5e3e53");
      box(44,133,273,9,"#d49975");
      for(const target of prizes) {
        box(target.x-20,117,40,16,"#956367");
        box(target.x-20,115,40,3,"#d09175");
        drawPrize(target,game.won.has(target.name));
      }
    }
  }

  function drawPrize(item,isWon) {
    const {x,name,color}=item;
    if (isWon) {
      box(x-9,106,18,5,"#f8c97f");
      box(x-2,96,4,18,"#f7d8a0");
      return;
    }
    if (name==="兔儿爷") {
      box(x-6,91,4,13,color); box(x+2,89,4,14,color);
      box(x-7,99,14,12,color); box(x-4,103,2,2,"#6d4656");box(x+2,103,2,2,"#6d4656");
      box(x-8,111,16,5,"#c36967");
    } else if (name==="小铃铛") {
      shape(color,[[x-4,94],[x+4,94],[x+7,108],[x+12,112],[x-12,112],[x-7,108]]);
      box(x-9,111,18,2,"#d98c52");box(x-2,114,4,3,"#f9db9f");
    } else {
      box(x-1,97,2,18,"#f9ce84");
      shape(color,[[x,100],[x-11,93],[x-10,102],[x,102],[x+11,109],[x+10,99]]);
      shape("#f4ae81",[[x,100],[x+7,89],[x,90],[x-1,99],[x-7,111],[x,110]]);
      box(x-2,98,4,4,"#ffe0a8");
    }
  }

  function people(lionMode) {
    const y=lionMode?193:196;
    const center=lionMode?179:157;
    art.sheep(ctx,center,y,"lamb",1,0,true);
    art.sheep(ctx,center-30,y-3,"boy",1,0,true);
    box(center-37,y-29,14,5,"#d2af89");
    box(center-35,y-24,9,2,"#e3c5a0");
    box(center-36,y-14,12,3,"#547080");
    art.sheep(ctx,center+30,y-3,"lamb",-1,0,true);
    box(center+24,y-29,13,5,"#f6dab1");
    box(center+23,y-14,13,3,"#cf9aa7");
  }

  function lion(time) {
    const t=Math.max(0,(time-game.lionStart)/1000);
    const x=game.captured ? 179 : Math.min(180, -48+t*134);
    const blink=time<game.blink;
    const y=132-(blink?7:game.captured||reduced.matches?0:Math.abs(Math.sin(t*5))*9);
    shape("#ad495b",[[x-32,y-14],[x-57,y-8],[x-63,y+9],[x-26,y+12],[x+24,y+10],[x+18,y-12]]);
    for(let i=0;i<5;i++) box(x-53+i*7,y-7+i%2*4,5,9,"#e49861");
    box(x-51,y+7,7,9,"#c96366");box(x-28,y+6,7,9,"#c96366");
    box(x-28,y-26,51,34,"#a94050");
    box(x-24,y-32,43,9,"#db6a63");
    box(x-28,y-20,51,19,"#e2675d");
    box(x-23,y-23,16,17,"#ffdc92");box(x+3,y-23,16,17,"#ffdc92");
    box(x-17,y-20,7,blink?3:8,"#6d455c");box(x+8,y-20,7,blink?3:8,"#6d455c");
    box(x-7,y-12,9,5,"#854559");
    box(x-18,y-4,35,8,"#ffdfa7");
    box(x-15,y-2,29,4,"#91485b");
    box(x-24,y-34,7,8,"#ffdb90");box(x+14,y-34,7,8,"#ffdb90");
    box(x-5,y-36,10,5,"#ffc786");
  }

  const powerFor = (elapsed) => {
    const wave = Math.max(0,elapsed)%2050/1025;
    return wave > 1 ? 2-wave : wave;
  };

  function paint(time) {
    const onStage=game.mode==="lion";
    backdrop(onStage);
    if (onStage) lion(time);
    people(onStage);
    if (onStage) {
      let trophyX=237;
      for (const prize of prizes) {
        if (!game.won.has(prize.name)) continue;
        ctx.save();
        ctx.translate(trophyX-prize.x,78);
        drawPrize(prize,false);
        ctx.restore();
        trophyX+=28;
      }
      return;
    }
    const power=game.charge == null ? 0 : powerFor(time-game.charge);
    meter.value=power;
    const target=Number(aim.value);
    for(let i=0;i<5;i++) box(target-1,149+i*6,2,2,"#ffdc9d");
    if (game.flight) {
      const shot=game.flight;
      const t=Math.min(1,Math.max(0,(time-shot.time)/shot.duration));
      const y=181+(shot.y-181)*t-Math.sin(t*Math.PI)*36;
      ctx.beginPath();
      ctx.strokeStyle="#ffe092";
      ctx.lineWidth=3;
      ctx.ellipse(shot.x,y,10+3*t,4+2*t,0,0,Math.PI*2);
      ctx.stroke();
      if (t===1) land(shot);
    }
  }

  function sync(message) {
    status.textContent=message;
    tally.textContent="还剩 " + (3-game.throws) + " 个圈儿" + (game.won.size ? " · 赢到了" + Array.from(game.won).join("、") : "");
    const busy=Boolean(game.flight);
    aim.disabled=busy||game.throws===3;
    throwButton.disabled=busy||game.throws===3;
    fair.querySelector(".fair-next").hidden=game.throws!==3||busy;
    fair.querySelector(".fair-retry").hidden=game.throws!==3||busy;
  }

  function takeShot(power) {
    if (game.mode!=="rings"||game.flight||game.throws===3) return;
    const x=Number(aim.value);
    const close=prizes.find((prize)=>Math.abs(x-prize.x)<=20 && !game.won.has(prize.name));
    game.throws++;
    game.flight={ x,y:166-power*72, time:performance.now(), duration:reduced.matches?130:630, win:close && power>=.40 && power<=.76 ? close : null };
    game.charge=null;
    sync("圈儿飞出去啦。");
  }

  function land(shot) {
    game.flight=null;
    if (shot.win) {
      game.won.add(shot.win.name);
      sync("套中" + shot.win.name + "啦！");
    } else if (!game.dadTried) {
      game.dadTried=true;
      game.flight={ x:242,y:147,time:performance.now(),duration:reduced.matches?130:610,dad:true };
      sync("爸爸说他来试试，也扔了一个圈儿。");
    } else {
      sync(shot.dad ? "爸爸也套空了，两个人都笑了。" : "圈儿弹开了，还可以再试。");
    }
  }

  function resetRings() {
    game={ mode:"rings", throws:0, won:new Set(), charge:null, flight:null, dadTried:false };
    aim.value=180;
    ringPanel.hidden=false;
    lionPanel.hidden=true;
    photo.hidden=true;
    tally.hidden=false;
    sync("左右瞄准，按住「抛圈」蓄力。到金色区就松手。");
  }

  function animate(time) {
    if (!fair.open) return;
    paint(time);
    frame=requestAnimationFrame(animate);
  }

  window.openTempleFair = (trigger) => {
    returnTo=trigger;
    resetRings();
    fair.showModal();
    aim.focus();
    frame=requestAnimationFrame(animate);
  };

  function startCharge() {
    if (game?.mode==="rings" && !throwButton.disabled && game.charge==null) game.charge=performance.now();
  }
  function release() {
    if (game?.charge==null) return;
    const since=performance.now()-game.charge;
    takeShot(since<120 ? .55 : powerFor(since));
  }
  throwButton.addEventListener("pointerdown",(event)=>{
    if(event.button!==0||throwButton.disabled)return;
    throwButton.setPointerCapture(event.pointerId);
    startCharge();
  });
  throwButton.addEventListener("pointerup",release);
  throwButton.addEventListener("pointercancel",()=>{game.charge=null;});
  throwButton.addEventListener("keydown",(event)=>{
    if(event.code!=="Space")return;
    event.preventDefault();
    if(!event.repeat)startCharge();
  });
  throwButton.addEventListener("keyup",(event)=>{
    if(event.code!=="Space")return;
    event.preventDefault();
    release();
  });
  throwButton.addEventListener("click",(event)=>{
    if(event.detail===0&&game.charge==null)takeShot(.55);
  });
  fair.querySelector(".fair-retry").addEventListener("click",()=>{resetRings();aim.focus();});
  fair.querySelector(".fair-next").addEventListener("click",()=>{
    game.mode="lion";
    game.lionStart=performance.now()-(reduced.matches?2000:0);
    game.blink=0;
    ringPanel.hidden=true;
    tally.hidden=true;
    lionPanel.hidden=false;
    gong.currentTime=0;
    gong.play().catch(()=>{});
    status.textContent="小狮子来啦。点它的脑袋，看看它会不会理小羊。";
    lionButton.focus();
  });
  lionButton.addEventListener("click",()=>{
    game.blink=performance.now()+440;
    status.textContent="小狮子歪头眨了眨眼，爸爸妈妈都笑了。";
  });
  fair.querySelector(".fair-photo-take").addEventListener("click",()=>{
    game.captured=true;
    game.blink=0;
    paint(performance.now());
    const source=canvas.toDataURL();
    photo.querySelector("img").src=source;
    window.saveWeekendPhoto?.("fair", source);
    photo.hidden=false;
    photo.querySelector("figcaption").textContent=game.won.size
      ? "一家三口和今天套中的" + Array.from(game.won).join("、")
      : "小羊和爸爸妈妈的庙会合照";
    status.textContent="拍好啦，把这张合照收起来。";
    fair.querySelector(".fair-photo-close").focus();
  });
  fair.querySelector(".fair-photo-close").addEventListener("click",()=>{
    photo.hidden=true;
    game.captured=false;
    fair.querySelector(".fair-photo-take").focus();
  });
  fair.addEventListener("close",()=>{
    cancelAnimationFrame(frame);
    gong.pause();
    returnTo?.focus();
  });
})();

