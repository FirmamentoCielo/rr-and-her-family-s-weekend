(() => {
  "use strict";
  const home=document.querySelector(".storybook");
  const team=document.querySelector("#team-members");
  const photos=document.querySelector("#photos");
  const subpages=[team, photos];
  const music=document.querySelector("#weekend-bgm");
  const toggle=document.querySelector(".music-toggle");
  const label=toggle.querySelector(".music-label");
  const sleep=document.querySelector("#sleep");
  const tour=document.querySelector("#city-tour");
  const tourTitle=tour.querySelector("#tour-title");
  const musicVolume=.18;
  const minimumVolume=.001;
  const fadeDuration=550;
  let enabled=true;
  let musicReady=false;
  let activePage=home;
  let fadeFrame;
  let targetVolume=musicVolume;
  let pendingPlayback;
  try { enabled=localStorage.getItem("weekend-bgm") !== "off"; } catch {}
  music.volume=musicVolume;

  function showPage(focus) {
    const previousPage=activePage;
    activePage=subpages.find((page)=>location.hash==="#"+page.id) ?? home;
    for(const page of [home, ...subpages]) page.hidden=page!==activePage;
    const titleRow=activePage.querySelector(".title-row");
    if(toggle.parentElement!==titleRow) titleRow.append(toggle);
    if(focus) {
      const target=activePage===home
        ? home.querySelector(`.map-links a[href="#${previousPage.id}"]`)
        : titleRow.querySelector("h1");
      target?.focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  }
  showPage(false);
  window.addEventListener("hashchange",()=>showPage(true));

  team.querySelectorAll(".team-card").forEach((card)=>{
    card.addEventListener("click",()=>{
      const flipped=card.getAttribute("aria-pressed")==="true";
      const front=card.querySelector(".team-front");
      const back=card.querySelector(".team-back");
      const name=front.querySelector(".team-name").textContent;
      card.setAttribute("aria-pressed",String(!flipped));
      front.setAttribute("aria-hidden",String(!flipped));
      back.setAttribute("aria-hidden",String(flipped));
      card.setAttribute("aria-label",flipped ? name+"，翻看简介" : name+"，"+back.querySelector(".team-bio").textContent+"。翻回照片");
    });
  });

  function stopMusic() {
    cancelAnimationFrame(fadeFrame);
    pendingPlayback=undefined;
    music.pause();
    music.volume=targetVolume=musicVolume;
  }

  function fadeMusic(volume) {
    if(targetVolume===volume) return;
    cancelAnimationFrame(fadeFrame);
    targetVolume=volume;
    const from=music.volume;
    const to=Math.max(volume, minimumVolume);
    const started=performance.now();

    function step(now) {
      const progress=Math.min(1, (now-started)/fadeDuration);
      if(progress===1) {
        music.volume=to;
        if(volume===0) stopMusic();
        return;
      }
      const eased=progress*progress*(3-2*progress);
      music.volume=from+(to-from)*eased;
      fadeFrame=requestAnimationFrame(step);
    }

    fadeFrame=requestAnimationFrame(step);
  }

  function updateMusic() {
    const quiet=sleep.open || (tour.open && tourTitle.textContent==="鼓楼");
    if(quiet) stopMusic();
    else if(!enabled) {
      if(pendingPlayback) stopMusic();
      else if(!music.paused) fadeMusic(0);
    } else if(music.paused && musicReady) {
      music.volume=minimumVolume;
      targetVolume=0;
      const playback=music.play();
      pendingPlayback=playback;
      playback.then(()=>{
        if(pendingPlayback!==playback) return;
        pendingPlayback=undefined;
        updateMusic();
      },()=>{
        if(pendingPlayback===playback) stopMusic();
      });
    } else if(!music.paused && !pendingPlayback) {
      fadeMusic(musicVolume);
    }
    toggle.setAttribute("aria-pressed",String(enabled));
    label.textContent=enabled?"关闭音乐":"开启音乐";
  }
  toggle.addEventListener("click",()=>{
    enabled=!enabled;
    musicReady=true;
    try { localStorage.setItem("weekend-bgm",enabled?"on":"off"); } catch {}
    updateMusic();
  });
  function retryMusic(event) {
    if(enabled&&music.paused&&!event.target.closest(".music-toggle")) {
      musicReady=true;
      updateMusic();
    }
  }
  // Browsers may require an interaction before playing audible media.
  document.addEventListener("click",retryMusic);
  document.addEventListener("keydown",retryMusic);
  const scenes=new MutationObserver(updateMusic);
  scenes.observe(sleep,{attributeFilter:["open"]});
  scenes.observe(tour,{attributeFilter:["open"]});
  scenes.observe(tourTitle,{childList:true,subtree:true});
  updateMusic();
  home.querySelector(".map-art").decode().catch(()=>{}).then(()=>{
    musicReady=true;
    updateMusic();
  });
})();

