(() => {
  "use strict";
  const width = 360;
  const height = 214;
  const locations = [
    { id: "palace", name: "故宫博物馆", x: 86, y: 87 },
    { id: "park", name: "朝阳公园", x: 269, y: 96 },
    { id: "drum", name: "鼓楼", x: 89, y: 173 },
    { id: "rides", name: "欢乐谷", x: 273, y: 176 },
  ];

  function box(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }

  function shape(ctx, color, points) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
  }

  function roof(ctx, x, y, w, color) {
    shape(ctx, "#533649", [[x-5,y+13],[x+9,y],[x+w-9,y],[x+w+5,y+13],[x+w+7,y+16],[x-7,y+16]]);
    shape(ctx, color, [[x-3,y+12],[x+10,y+2],[x+w-10,y+2],[x+w+3,y+12]]);
    box(ctx, x+9, y+1, w-18, 2, "#f7cc77");
    box(ctx, x-5, y+12, w+10, 2, "#ab6339");
    for (let i = 12; i < w-11; i += 6) box(ctx, x+i, y+5, 1, 6, "#00000020");
  }

  function hall(ctx, x, y, w, tower = false) {
    shape(ctx, "#634d5366", [[x-11,y+47],[x+w+22,y+47],[x+w+12,y+35],[x,y+35]]);
    shape(ctx, "#b79c83", [[x-7,y+39],[x+w+7,y+39],[x+w+14,y+46],[x-14,y+46]]);
    box(ctx, x-8, y+45, w+16, 3, "#936b64");
    box(ctx, x, y+15, w, 25, "#af514d");
    shape(ctx, "#754044", [[x+w,y+15],[x+w+8,y+11],[x+w+8,y+35],[x+w,y+40]]);
    box(ctx, x+3, y+19, w-6, 3, "#ce9159");
    for (let i = 8; i < w-4; i += 13) {
      box(ctx, x+i, y+24, 7, 13, "#623850");
      box(ctx, x+i+2, y+26, 3, 5, "#f2bd75");
      box(ctx, x+i-2, y+22, 2, 17, "#d37258");
    }
    roof(ctx, x, y, w, tower ? "#629287" : "#dda14f");
    if (tower) roof(ctx, x+8, y-12, w-16, "#78aa91");
  }

  function tree(ctx, x, y, palette = ["#39635d", "#5c8a67", "#99b676"]) {
    box(ctx, x-2, y+6, 4, 9, "#76585c");
    box(ctx, x-8, y+13, 17, 3, "#544b3f30");
    box(ctx, x-8, y-6, 16, 15, palette[0]);
    box(ctx, x-11, y-3, 22, 9, palette[0]);
    box(ctx, x-5, y-10, 12, 13, palette[1]);
    box(ctx, x-9, y-5, 18, 8, palette[1]);
    box(ctx, x-5, y-8, 9, 4, palette[2]);
    box(ctx, x-7, y-5, 4, 2, palette[2]);
  }

  function texture(ctx, color, number, dim, y0 = 0) {
    for (let i=0; i<number; i++) {
      const x = (i * 103 + i*i * 7) % width;
      const y = y0 + ((i*41 + i*i*3) % dim);
      box(ctx, x, y, i%4 + 1, 1, color);
    }
  }

  function wheel(ctx, x, y, size) {
    const rim = [[-size,-6],[-size+5,-size+4],[-5,-size],[5,-size],[size-5,-size+4],[size,-6],[size,6],[size-5,size-4],[5,size],[-5,size],[-size+5,size-4],[-size,6]];
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#f5bd86";
    ctx.beginPath();
    for (const [dx,dy] of rim) ctx.lineTo(x+dx,y+dy);
    ctx.closePath();
    ctx.stroke();
    for (let i=0; i<rim.length; i+=2) {
      const [dx,dy] = rim[i];
      ctx.strokeStyle = "#bd8193";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(x+dx,y+dy);
      ctx.stroke();
      box(ctx, x+dx-3,y+dy-2,6,5, i%4 ? "#d9778f" : "#e9a76b");
    }
    shape(ctx,"#826383",[[x-4,y],[x-11,y+size+12],[x-6,y+size+12],[x,y+3],[x+8,y+size+12],[x+13,y+size+12],[x+3,y]]);
    box(ctx,x-3,y-3,7,7,"#ffe09d");
  }

  function lake(ctx, x, y, w, h) {
    const points = [[x,y+8],[x+10,y],[x+w-10,y],[x+w,y+8],[x+w,y+h-8],[x+w-10,y+h],[x+12,y+h],[x,y+h-9]];
    shape(ctx, "#689e97", points);
    shape(ctx, "#86bcb0", [[x+3,y+9],[x+12,y+3],[x+w-12,y+3],[x+w-3,y+8],[x+w-3,y+h-10],[x+w-12,y+h-4],[x+12,y+h-4],[x+3,y+h-9]]);
    for(let i=0;i<14;i++) box(ctx,x+10+i*19%(w-21),y+6+i*7%(h-11),5+i%5,1,"#b5d9bd");
  }

  function atlas(ctx) {
    box(ctx,0,0,width,height,"#7f9c72");
    texture(ctx,"#9bb081",340,height);
    // Streets and intersecting footpaths are wider at the lower edge of the map.
    shape(ctx,"#8d786f",[[156,0],[206,0],[220,214],[128,214]]);
    shape(ctx,"#d1b28e",[[160,0],[202,0],[214,214],[134,214]]);
    shape(ctx,"#f1d09e",[[0,111],[360,104],[360,139],[0,148]]);
    shape(ctx,"#daba8a",[[0,111],[360,104],[360,109],[0,116]]);
    shape(ctx,"#b9957f",[[0,145],[360,136],[360,139],[0,148]]);
    for (let i=0; i<20; i++) box(ctx,9+i*19,130-i/2,8,1,"#e1bc8e");
    for (let i=0; i<15; i++) box(ctx,181-i*.4,i*15,2,6,"#ead29d");
    // A palace precinct, two green courtyards and an evening amusement park.
    box(ctx,28,13,112,72,"#c9a782");
    box(ctx,31,16,107,66,"#e1bb93");
    box(ctx,30,19,104,3,"#9c504d");
    box(ctx,29,69,32,5,"#a7574e");
    box(ctx,110,69,29,5,"#a7574e");
    hall(ctx,54,27,63);
    box(ctx,74,73,25,14,"#ead2a4");
    lake(ctx,236,21,90,56);
    box(ctx,242,76,64,13,"#c9be84");
    box(ctx,235,86,69,3,"#e7c794");
    tree(ctx,232,40); tree(ctx,320,27); tree(ctx,334,66);
    tree(ctx,247,63); tree(ctx,313,81);
    box(ctx,34,147,104,25,"#bb9d80");
    hall(ctx,65,137,50,true);
    box(ctx,71,178,35,5,"#dfc49d");
    box(ctx,223,144,115,53,"#a68691");
    box(ctx,228,147,107,46,"#bd9295");
    wheel(ctx,307,157,20);
    stall(ctx,233,156);
    for (const [x,y] of [[13,22],[21,58],[143,22],[145,89],[18,107],[348,18],[343,119],[18,174],[22,195],[122,196],[239,201],[345,201],[211,34]]) tree(ctx,x,y);
    for (const [x,y] of [[41,94],[116,93],[144,166],[226,125],[318,93],[30,158],[339,178]]) {
      box(ctx,x,y,2,8,"#66585f");
      box(ctx,x-1,y-2,4,4,"#fff1a2");
    }
  }

  function stall(ctx,x,y) {
    box(ctx,x-3,y+38,46,4,"#634f6b62");
    box(ctx,x,y+16,38,23,"#96586d");
    box(ctx,x+3,y+18,32,16,"#563b57");
    box(ctx,x-3,y+12,44,8,"#f1be85");
    for(let i=0;i<44;i+=8) box(ctx,x-3+i,y+12,4,8,"#e38294");
    box(ctx,x,y+33,38,5,"#b36c7a");
  }

  function sheep(ctx,x,y,actor,facing=1,step=0,smile=false) {
    const main = actor==="lamb" ? "#ad6382" : "#547e76";
    const dark = actor==="lamb" ? "#6d405d" : "#355e62";
    const hair = actor==="lamb" ? "#583b47" : "#433b4d";
    const dx = Math.round(x);
    const dy = Math.round(y);
    box(ctx,dx-8,dy-2,17,4,"#3e394a50");
    box(ctx,dx-5+step,dy-6,4,5,"#4f4052");
    box(ctx,dx+2-step,dy-6,4,5,"#4f4052");
    box(ctx,dx-7,dy-13,14,9,dark);
    box(ctx,dx-5,dy-13,10,7,main);
    box(ctx,dx-9,dy-23,18,10,"#594457");
    box(ctx,dx-7,dy-25,14,13,"#ffe3ba");
    box(ctx,dx-10,dy-21,4,5,"#f4b69d");
    box(ctx,dx+7,dy-21,4,5,"#f4b69d");
    box(ctx,dx-7,dy-26,14,6,hair);
    box(ctx,dx-5,dy-28,10,4,hair);
    box(ctx,dx-5,dy-26,3,2,"#89606a");
    box(ctx,dx+1,dy-27,3,2,"#89606a");
    if (actor === "lamb") {
      box(ctx,dx-facing*8-1,dy-22,3,11,hair);
      box(ctx,dx+facing*5-1,dy-24,3,2,"#edd488");
    } else {
      box(ctx,dx-facing*3-2,dy-20,5,1,"#5a4855");
      box(ctx,dx+facing*3-2,dy-20,5,1,"#5a4855");
    }
    box(ctx,dx-4,dy-19,2,2,"#4b3a4e");
    box(ctx,dx+3,dy-19,2,2,"#4b3a4e");
    box(ctx,dx+facing,dy-16,2,1,"#a46371");
    if (smile) box(ctx,dx+facing-1,dy-14,4,1,"#795466");
  }

  function backdrop(ctx, sky, floor, horizon) {
    box(ctx,0,0,width,height,sky);
    for(let i=0;i<15;i++) {
      const x=i*37%width;
      const h=9+i*13%48;
      box(ctx,x,horizon-h,17+i%10,h,"#7c72912f");
      box(ctx,x+4,horizon-h-3,7,3,"#7c729124");
    }
    box(ctx,0,horizon,width,height-horizon,floor);
    texture(ctx,"#ffe1aa48",185,height-horizon,horizon);
  }

  function exhibitIcon(ctx, name) {
    const ink = "#5d3f4d";
    const gold = "#e7ad61";
    const glow = "#ffe0a0";
    const bronze = "#769483";
    const slate = "#8b8d87";
    const base = (x=12,y=34,w=40) => {
      box(ctx,x,y,w,3,ink);
      box(ctx,x+2,y-2,w-4,2,gold);
    };

    switch (name) {
      case "throne":
        base();
        box(ctx,19,13,26,20,ink);
        box(ctx,21,9,22,21,gold);
        box(ctx,24,6,16,4,glow);
        box(ctx,25,13,14,10,"#a8524e");
        shape(ctx,glow,[[28,20],[28,16],[35,16],[35,13],[38,16],[36,19],[32,19],[32,22]]);
        box(ctx,17,21,4,9,gold); box(ctx,43,21,4,9,gold);
        box(ctx,19,28,26,3,glow);
        box(ctx,21,31,4,3,gold); box(ctx,39,31,4,3,gold);
        break;
      case "screen":
        base(5,34,54);
        box(ctx,7,10,50,23,ink);
        for(const x of [9,25,41]) {
          box(ctx,x,7,14,25,gold); box(ctx,x+2,10,10,19,"#a25152");
          shape(ctx,glow,[[x+2,24],[x+5,17],[x+10,17],[x+10,14],[x+12,16],[x+10,21],[x+8,21],[x+6,23]]);
        }
        box(ctx,9,7,46,2,glow);
        break;
      case "crane":
        base(20,34,28);
        box(ctx,30,24,2,10,bronze); box(ctx,36,24,2,10,"#4f736d");
        shape(ctx,bronze,[[14,17],[25,21],[31,16],[38,8],[40,4],[46,4],[49,7],[43,8],[41,19],[36,26],[25,26],[19,23]]);
        shape(ctx,glow,[[44,6],[56,8],[44,10]]);
        box(ctx,42,5,2,1,ink);
        shape(ctx,"#a5b4a4",[[23,22],[31,19],[37,19],[34,24],[26,24]]);
        break;
      case "immortal":
        base(8,31,48);
        shape(ctx,gold,[[10,25],[21,26],[21,21],[32,24],[40,19],[47,15],[52,16],[57,20],[51,21],[47,26],[40,29],[14,29]]);
        box(ctx,30,9,8,13,bronze); box(ctx,32,5,6,7,glow);
        box(ctx,31,4,8,2,ink); box(ctx,27,15,4,6,bronze);
        box(ctx,48,18,2,2,ink);
        break;
      case "dragon":
        base(8,31,48);
        shape(ctx,gold,[[10,26],[13,15],[16,17],[16,22],[22,24],[25,19],[33,20],[38,23],[41,18],[40,11],[44,8],[47,10],[47,5],[51,9],[55,9],[58,15],[52,17],[48,17],[48,25],[43,29],[21,29]]);
        box(ctx,49,12,2,2,ink); box(ctx,53,15,4,1,ink);
        box(ctx,28,22,9,2,glow); box(ctx,43,23,4,2,glow);
        break;
      case "lion":
        base(10,33,44);
        shape(ctx,gold,[[12,23],[11,14],[15,12],[16,21],[22,24],[26,15],[31,12],[32,9],[38,8],[44,10],[46,13],[51,16],[54,22],[49,26],[47,31],[42,31],[42,26],[34,25],[31,31],[26,31],[26,27],[19,28]]);
        box(ctx,35,13,13,10,glow); box(ctx,43,15,3,2,ink);
        box(ctx,47,19,4,2,ink); box(ctx,32,22,3,3,"#b76d48");
        break;
      case "gardenHall":
        ctx.save();
        ctx.translate(10, 2);
        ctx.scale(.68, .68);
        hall(ctx,16,2,32,true);
        ctx.restore();
        break;
      case "oldTree":
        base(9,35,45);
        shape(ctx,"#76545b",[[26,35],[28,24],[20,19],[20,16],[32,23],[38,16],[42,17],[36,25],[35,35]]);
        for(const [x,y] of [[17,16],[31,11],[44,16]]) tree(ctx,x,y);
        box(ctx,27,31,9,4,"#76545b");
        break;
      case "rock":
        base(9,35,47);
        shape(ctx,slate,[[11,33],[14,28],[16,21],[24,21],[23,13],[28,11],[28,6],[34,7],[37,15],[44,19],[44,24],[52,28],[53,33]]);
        shape(ctx,"#c4b3a0",[[16,31],[19,24],[26,23],[28,16],[31,12],[34,17],[34,22],[30,27],[32,32]]);
        box(ctx,34,22,5,5,"#62696c"); box(ctx,42,27,5,3,"#a8a392"); box(ctx,11,33,17,2,bronze);
        break;
    }
  }

  function palaceDetail(ctx, detail) {
    if (detail === 0) {
      backdrop(ctx,"#81565d","#c49b7c",147);
      box(ctx,0,34,width,113,"#694451");
      for (let x=9;x<360;x+=34) {
        box(ctx,x,37,24,101,"#92564f");
        box(ctx,x+3,47,18,42,"#da9964");
        for(let j=4;j<21;j+=4) box(ctx,x+j,47,1,42,"#8c5755");
        box(ctx,x+3,72,18,1,"#985453");
      }
      box(ctx,0,30,width,8,"#bc7756");
      box(ctx,0,40,width,3,"#e1ad69");
      for (const x of [37,95,254,314]) {
        box(ctx,x,32,12,116,"#ad5b51");
        box(ctx,x+2,34,3,109,"#d1835d");
        box(ctx,x-2,141,16,6,"#71485c");
      }
      box(ctx,112,132,141,12,"#93625e");
      box(ctx,106,142,153,7,"#d6a476");
      box(ctx,155,150,50,61,"#b76b6a");
      for (const [name,x,y,scale] of [["screen",137,52,1.4],["throne",153,87,.9],["crane",109,96,.7],["crane",212,96,.7]]) {
        ctx.save(); ctx.translate(x,y); ctx.scale(scale,scale); exhibitIcon(ctx,name); ctx.restore();
      }
    } else if (detail === 1) {
      backdrop(ctx,"#e9c4a5","#cba18b",146);
      box(ctx,0,143,width,17,"#aa5d56");
      shape(ctx,"#ad6548",[[0,135],[26,127],[300,65],[337,69],[360,83],[360,119],[0,157]]);
      shape(ctx,"#e2a658",[[0,132],[31,124],[298,63],[322,64],[354,78],[353,84],[0,150]]);
      for(let x=0;x<355;x+=8) {
        const y=137-x*.18;
        box(ctx,x,y,2,12,"#965d4a");
      }
      for(const [name,x,y] of [["immortal",47,83],["dragon",107,71],["lion",166,59],["lion",226,47]]) {
        ctx.save(); ctx.translate(x,y); exhibitIcon(ctx,name); ctx.restore();
      }
    } else {
      backdrop(ctx,"#c5d2b2","#aab481",118);
      box(ctx,0,84,width,44,"#a6615a");
      box(ctx,0,83,width,5,"#6d504f");
      hall(ctx,141,55,75,true);
      shape(ctx,"#dcc398",[[161,104],[199,104],[242,214],[104,214]]);
      for(const [x,y] of [[40,95],[71,112],[91,76],[232,93],[293,103],[324,131]]) tree(ctx,x,y);
      for(const [x,y] of [[35,116],[247,112]]) {
        ctx.save(); ctx.translate(x,y); exhibitIcon(ctx,"rock"); ctx.restore();
      }
      for(let i=0;i<13;i++) box(ctx,10+i*26,169+i*7%20,4,2,"#f2d791");
    }
  }

  function station(ctx,id,scene={}) {
    if (id==="palace") {
      if (scene.detail !== undefined) palaceDetail(ctx, scene.detail);
      else {
        backdrop(ctx,"#f0c898","#d4ae91",122);
        box(ctx,0,100,width,26,"#a94f52");
        box(ctx,0,100,width,4,"#673d54");
        hall(ctx,132,47,98);
        hall(ctx,27,69,64);
        hall(ctx,273,70,66);
        for(let i=0;i<7;i++) box(ctx,0,134+i*13,width,1,"#bd9683");
      }
      if (scene.rested) {
        box(ctx,16,181,50,10,"#805361");
        box(ctx,20,189,4,8,"#805361"); box(ctx,57,189,4,8,"#805361");
      }
      sheep(ctx,scene.x??143,196,"boy",1);
      sheep(ctx,(scene.x??143)+26,198,"lamb",-1,0,scene.rested);
    } else if(id==="park") {
      backdrop(ctx,"#b6d5bb","#94ad75",105);
      box(ctx,285,27,25,25,"#ffe2a0");
      lake(ctx,32,72,292,86);
      for(const [x,y] of [[12,96],[37,60],[73,61],[117,60],[203,60],[243,60],[320,63],[343,105]]) tree(ctx,x,y);
      shape(ctx,"#dbc18f",[[0,174],[85,153],[190,159],[360,177],[360,194],[197,177],[88,168],[0,188]]);
      for (const [x,y] of scene.sunSpots ?? []) {
        shape(ctx,"#f9de8b80",[[x-29,y-5],[x-13,y-11],[x+16,y-10],[x+31,y-1],[x+13,y+12],[x-22,y+10]]);
        box(ctx,x-8,y-5,12,1,"#ffe6a7");
      }
      for (const [x,y] of [[25,191],[68,195],[105,166],[300,198],[323,170],[224,191]]) {
        box(ctx,x,y,1,4,"#587f66"); box(ctx,x-1,y-1,3,2,"#f0b995");
      }

      if(scene.ducksSince != null) {
        const elapsed = scene.time-scene.ducksSince;
        if(elapsed >= 0 && elapsed < 1250) {
          const r = Math.floor(elapsed/55)+2;
          const {x,y} = scene.ripple ?? {x:178,y:117};
          for(const offset of [0,4]) {
            box(ctx,x-r+offset,y-2-offset,(r-offset)*2,1,"#c6ebe0");
            box(ctx,x-r+offset,y+2+offset,(r-offset)*2,1,"#d6efdc");
          }
        }
        for(let index=0;index<3;index++) {
          const progress = (elapsed-index*560)/3500;
          if(progress < 0 || progress > 1) continue;
          const x=45+progress*260;
          const y=113+index*8 + Math.sin(progress*20)*2;
          const fat = index===2;
          const body = fat ? 19 : 12;
          box(ctx,x-body-5,y+3,body+11,1,"#d0e8d2");
          box(ctx,x-body,y-2,body+5,fat?8:5,"#b4815c");
          box(ctx,x-body+2,y-4,body+2,fat?8:6,"#fff0ba");
          box(ctx,x-1,y-10,fat?9:7,8,"#fff4cb");
          box(ctx,x+5,y-7,5,2,"#dd8d58");
          box(ctx,x+3,y-8,1,1,"#654c50");
          box(ctx,x-body+4,y-2,Math.max(4,body-6),2,"#e6cfa4");
        }
      }

      if(scene.matStarted != null) {
        const opened = Math.max(0,Math.min(1,(scene.time-scene.matStarted)/700));
        const matWidth = 5 + Math.round(opened*52);
        box(ctx,229,177,matWidth,15,"#f5c1a1");
        for(let i=0;i<matWidth-2;i+=7) box(ctx,230+i,177,2,15,"#d48b86");
        box(ctx,229,183,matWidth,2,"#f1d29f");
        box(ctx,229+matWidth-2,176,2,17,"#ac737b");
      } else {
        box(ctx,249,177,14,5,"#a96d70");
        box(ctx,249,176,14,2,"#f6c6a0");
        box(ctx,262,177,2,4,"#e6af90");
      }
      const x=scene.x??170;
      const y=scene.y??197;
      if (scene.glow) {
        shape(ctx,"#f8d48380",[[x-16,y-4],[x-22,y-22],[x-12,y-38],[x+12,y-38],[x+21,y-22],[x+16,y-5]]);
      }
      if (scene.sitting) {
        for (const [px,py,actor] of [[scene.companionX,scene.companionY,"boy"],[x,y,"lamb"]]) {
          ctx.save(); ctx.translate(px,py); ctx.scale(1,.8);
          sheep(ctx,0,0,actor,actor==="lamb"?1:-1,0,true);
          box(ctx,-7,-4,16,4,actor==="lamb"?"#ad6382":"#547e76");
          ctx.restore();
        }
      } else {
        const watchingDucks = scene.lakeReady && scene.ducksSince != null;
        const glance = watchingDucks && (scene.time-scene.ducksSince)%950 < 400 ? -1 : scene.facing??-1;
        sheep(ctx,scene.companionX??191,scene.companionY??199,"boy",glance,scene.step,true);
        sheep(ctx,x,y,"lamb",glance,scene.step,scene.glow || scene.ducksSeen);
        if (scene.glow) box(ctx,x-4,y-19,9,2,"#e69b83");
        if (scene.invited && scene.glow) box(ctx,x+9,y-19,4,4,"#ffe3ba");
      }

    } else if(id==="rides") {
      backdrop(ctx,"#e8ac99","#a887a0",132);
      if(scene.mode==="coaster") {
        const track=[[0,139],[37,135],[78,80],[111,66],[148,88],[185,137],[227,125],[261,83],[292,94],[330,128],[360,121]];
        ctx.strokeStyle="#664967"; ctx.lineWidth=4; ctx.beginPath();
        for(const [x,y] of track) { ctx.lineTo(x,y); box(ctx,x,y+3,3,154-y,"#745874"); }
        ctx.stroke();
        const progress=scene.progress??0;
        const part=Math.min(track.length-2,Math.floor(progress*(track.length-1)));
        const ratio=progress*(track.length-1)-part;
        const worldX=track[part][0]+(track[part+1][0]-track[part][0])*ratio;
        const y=track[part][1]+(track[part+1][1]-track[part][1])*ratio;
        sheep(ctx,worldX+7,y-1,"lamb",1,0,true);
        box(ctx,worldX-3,y-5,23,6,"#c76081");
        box(ctx,worldX-2,y-5,21,2,"#ffb180");
      } else {
        wheel(ctx,269,92,44);
        stall(ctx,60,97); stall(ctx,108,104);
        box(ctx,0,156,360,6,"#f1ad9b");
        const swing = scene.swing;
        const swingProgress = swing ? (scene.time-swing.started)/430 : 1;
        const playing = swingProgress >= 0 && swingProgress < 1;
        const x = scene.x ?? 135;
        const y = playing ? 187 - Math.sin(Math.PI*swingProgress)*20 : 187;
        sheep(ctx, x, y, "lamb", playing && swing.x < x ? -1 : 1, playing ? 1 : 0, true);
        if (playing) {
          const reach = Math.sin(Math.PI*swingProgress) * 8;
          box(ctx,x+(swing.x<x?-1:1)*(8+reach)-2,y-15,5,4,"#ffe3ba");
        }
        const laughing = Boolean(scene.seen?.size);
        sheep(ctx,184,190,"boy",-1,0,true);
        if (laughing) {
          box(ctx,181,173,7,3,"#795466");
          box(ctx,195,164,2,4,"#ffd6a0");
          box(ctx,200,167,3,2,"#ffd6a0");
        }
      }
    } else {
      backdrop(ctx,"#555879","#786681",141);
      box(ctx,268,26,18,18,"#f5d49c");
      texture(ctx,"#ffe5b4",72,95,5);
      hall(ctx,114,94,143,true);
      box(ctx,0,153,width,3,"#967c90");
      box(ctx,156,179,6,10,"#573f58");
      box(ctx,198,179,6,10,"#573f58");
      shape(ctx,"#73465f",[[150,155],[210,155],[205,178],[198,184],[162,184],[155,178]]);
      shape(ctx,"#ac6570",[[152,157],[208,157],[203,176],[198,181],[162,181],[157,176]]);
      shape(ctx,scene.flash?"#fff0ae":"#e3a784",[[150,154],[157,149],[202,149],[210,154],[210,158],[202,162],[157,162],[150,158]]);
      box(ctx,158,151,43,2,"#f9c48c");
      for(let i=0;i<8;i++) box(ctx,154+i*7,164,2,2,"#f9c48c");
      sheep(ctx,121,197,"boy",1,0,true);
      sheep(ctx,223,195,"lamb",-1,0,true);
    }
  }

  window.weekendPixelArt = { width, height, locations, atlas, station, sheep, exhibitIcon };
})();

