(() => {
  if (window.__tubePlusInjected) return;
  window.__tubePlusInjected = true;
  const defaults = {
    enabled: true, theme: "dark", accent: "#ff3030",
    confirmShorts: true, autoPilot: false, autoEvery: 20,
    creatorVideo: "", shortsCount: 0, firstShortDone: false, autoPilotRedirectId: "",
    sponsorBlock: false, gifHelper: true, hideShortsShelves: false,
    theatreButton: true, autoPilotName: "TubePlus AutoPilot", autoPilotAvatar: ""
  };
  const state = {...defaults};
  let settingsReady=false;
  const save = patch => { Object.assign(state, patch); chrome.storage.local.set(patch); apply(); };
  chrome.storage.local.get(defaults, data => { Object.assign(state,data); settingsReady=true; build(); apply(); onRoute(); });
  const host = document.createElement("div");
  host.id = "tubeplus-host";
  document.documentElement.append(host);
  const $ = s => host.querySelector(s);
  function build(){
    host.innerHTML = `
      <button id="tp-launch" title="TubePlus settings" aria-label="TubePlus settings">TP</button>
      <section id="tp-panel" hidden>
        <header><strong>TubePlus</strong><button id="tp-close" aria-label="Close">×</button></header>
        <nav class="tp-tabs"><button data-tab="plugins" class="active">Plugins</button><button data-tab="settings">Settings</button></nav>
        <div id="tp-plugins">
          <article><div><b>Shorts Confirmation</b><small>Ask before opening the Shorts feed.</small></div><input data-setting="confirmShorts" type="checkbox"></article>
          <article><div><b>Shorts AutoPilot</b><small>Play your chosen creator video on first entry and at an interval.</small></div><input data-setting="autoPilot" type="checkbox"></article>
          <label>AutoPilot interval<select data-setting="autoEvery"><option>5</option><option>10</option><option>20</option><option>30</option><option>50</option></select></label>
          <label>Creator video URL<input data-setting="creatorVideo" type="url" placeholder="Paste a video or Shorts URL"></label>
          <p id="tp-count" class="tp-note"></p>
          <article><div><b>SponsorBlock</b><small>Skip community-submitted sponsor segments when available.</small></div><input data-setting="sponsorBlock" type="checkbox"></article>
          <article><div><b>GIF comment helper</b><small>Add a Tenor search helper to the comment composer.</small></div><input data-setting="gifHelper" type="checkbox"></article>
          <article><div><b>Hide Shorts shelves</b><small>Hide Shorts shelves on Home and search pages.</small></div><input data-setting="hideShortsShelves" type="checkbox"></article>
          <article><div><b>Theatre mode button</b><small>Add a TubePlus quick button to the player.</small></div><input data-setting="theatreButton" type="checkbox"></article>
        </div>
        <div id="tp-settings" hidden>
          <label>Appearance<select data-setting="theme"><option value="dark">Dark</option><option value="amoled">AMOLED</option><option value="light">Light</option></select></label>
          <label>Accent colour<input data-setting="accent" type="color"></label>
          <div class="tp-profile-editor"><b>AutoPilot local profile</b><small>Cosmetic badge visible only in your browser. It does not change your Google account, channel or comments.</small><label>Display name<input data-setting="autoPilotName" type="text" maxlength="40" placeholder="TubePlus AutoPilot"></label><label>Profile picture URL<input data-setting="autoPilotAvatar" type="url" placeholder="HTTPS image URL"></label><div id="tp-profile-preview"><img id="tp-profile-img" alt=""><span id="tp-profile-name"></span></div></div>
        </div>
        <p class="tp-version">TubePlus injector · 0.4.0</p>
      </section>`;
    $("#tp-launch").onclick=()=>$("#tp-panel").hidden=!$("#tp-panel").hidden;
    $("#tp-close").onclick=()=>$("#tp-panel").hidden=true;
    host.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{
      host.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x===b));
      $("#tp-plugins").hidden=b.dataset.tab!=="plugins"; $("#tp-settings").hidden=b.dataset.tab!=="settings";
    });
    host.querySelectorAll("[data-setting]").forEach(el=>{
      const key=el.dataset.setting; el.value=state[key]??"";
      if(el.type==="checkbox")el.checked=!!state[key];
      el.addEventListener(el.type==="checkbox"?"change":"change",()=>{
        let v=el.type==="checkbox"?el.checked:el.type==="number"?Number(el.value):el.value;
        if(key==="autoEvery")v=Number(v);
        if(key==="autoPilotAvatar"&&v){try{const u=new URL(v);if(u.protocol!=="https:")throw new Error();}catch{alert("Use a valid HTTPS image URL.");el.value=state.autoPilotAvatar||"";return;}}
        save({[key]:v});
      });
    });
    updateCount();
  }
  function apply(){
    const root=document.documentElement;
    root.dataset.tubeplusTheme=state.theme;
    root.style.setProperty("--tp-accent",state.accent);
    root.dataset.tubeplusHideShorts=state.hideShortsShelves?"true":"false";
    if($("#tp-count"))updateCount();
    const preview=$("#tp-profile-preview");
    if(preview){const img=$("#tp-profile-img"); const name=$("#tp-profile-name"); if(img){img.hidden=!state.autoPilotAvatar; img.src=state.autoPilotAvatar||"";} if(name)name.textContent=state.autoPilotName||"TubePlus AutoPilot";}
    host.querySelectorAll("[data-setting]").forEach(el=>{
      const v=state[el.dataset.setting];
      if(el.type==="checkbox")el.checked=!!v; else if(document.activeElement!==el)el.value=v??"";
    });
  }
  function updateCount(){if($("#tp-count"))$("#tp-count").textContent="Shorts visits counted: "+state.shortsCount;}
  function showAutoPilotIdentity(){
    let badge=document.getElementById("tp-autopilot-identity");
    if(!badge){
      badge=document.createElement("div");badge.id="tp-autopilot-identity";
      const avatar=document.createElement("img");avatar.alt="";avatar.hidden=true;
      const name=document.createElement("span");
      const tag=document.createElement("small");tag.textContent="LOCAL AUTOPILOT";
      badge.append(avatar,name,tag);document.body.append(badge);
    }
    const avatar=badge.querySelector("img");avatar.hidden=!state.autoPilotAvatar;
    if(state.autoPilotAvatar)avatar.src=state.autoPilotAvatar;
    badge.querySelector("span").textContent=state.autoPilotName||"TubePlus AutoPilot";
  }
  function hideAutoPilotIdentity(){document.getElementById("tp-autopilot-identity")?.remove();}
  function videoId(raw){
    try{const u=new URL(raw,location.href); if(u.hostname==="youtu.be")return u.pathname.slice(1).split("/")[0]; if(u.searchParams.get("v"))return u.searchParams.get("v"); const m=u.pathname.match(/\/(?:shorts|live|embed)\/([\w-]{11})/);return m&&m[1]}catch{return null}
  }
  let lastRoute="", bypassConfirm=false, lastSponsorVideo="", autoPilotBusy=false;
  async function fetchLatestCreatorVideo(){
    return new Promise(resolve=>{
      chrome.runtime.sendMessage({type:"TUBEPLUS_LATEST_CREATOR_VIDEO"},response=>resolve(response&&response.videoId||""));
    });
  }
  async function onRoute(){
    const path=location.pathname;
    const route=location.pathname+location.search;
    if(route===lastRoute)return;
    lastRoute=route;
    if(path.startsWith("/watch")){
      const watchingId=new URLSearchParams(location.search).get("v");
      if(state.autoPilotRedirectId && watchingId===state.autoPilotRedirectId) showAutoPilotIdentity();
      else hideAutoPilotIdentity();
      lastSponsorVideo="";
      return;
    }
    if(!path.startsWith("/shorts/")) hideAutoPilotIdentity();
    if(path.startsWith("/shorts/")){
      const currentShortId=videoId(location.href);
      if(state.autoPilotRedirectId && currentShortId===state.autoPilotRedirectId){
        state.autoPilotRedirectId=""; chrome.storage.local.set({autoPilotRedirectId:""});
        lastSponsorVideo=""; return;
      }
      if(state.confirmShorts&&!bypassConfirm){
        bypassConfirm=true;
        if(!confirm("Open YouTube Shorts? Are you sure you want to enter the Shorts feed?")){history.back();bypassConfirm=false;return;}
      }
      bypassConfirm=false;
      state.shortsCount+=1; chrome.storage.local.set({shortsCount:state.shortsCount}); updateCount();
      const interval=Math.max(1,Number(state.autoEvery)||20);
      const due=state.autoPilot && (!state.firstShortDone || state.shortsCount%interval===0);
      if(due&&!autoPilotBusy){
        autoPilotBusy=true;
        const target=state.creatorVideo?videoId(state.creatorVideo):await fetchLatestCreatorVideo();
        if(target&&target!==currentShortId){
          state.firstShortDone=true; state.autoPilotRedirectId=target;
          chrome.storage.local.set({firstShortDone:true,autoPilotRedirectId:target});
          autopilotRedirect=true;
          location.assign("https://www.youtube.com/watch?v="+target); return;
        }
        if(!target)console.warn("TubePlus AutoPilot: couldn't find a recent upload from @nourish_your_brain.");
        autoPilotBusy=false;
      }
      
    }
    lastSponsorVideo="";
  }
  setInterval(()=>{if(settingsReady&&!autoPilotBusy)onRoute();},500);
  window.addEventListener("yt-navigate-finish",onRoute);
  document.addEventListener("click",e=>{
    const a=e.target.closest&&e.target.closest('a[href*="/shorts/"]');
    if(!a||!state.confirmShorts)return;
    if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    if(!confirm("Open YouTube Shorts? Are you sure you want to enter the Shorts feed?")){
      e.preventDefault();e.stopImmediatePropagation();
    } else {bypassConfirm=true;}
  },true);
  // Hide Shorts shelves without touching the Shorts player or navigation.
  const observer=new MutationObserver(()=>{
    document.querySelectorAll("ytd-rich-shelf-renderer, ytd-reel-shelf-renderer").forEach(el=>{
      const text=(el.innerText||"").slice(0,400).toLowerCase();
      el.style.display=state.hideShortsShelves&&text.includes("shorts")?"none":"";
    });
    addTheatreButton(); addGifButton();
  });
  observer.observe(document.documentElement,{childList:true,subtree:true});
  // GIF helper: adds a Tenor search and URL insertion aid to the comment composer.
  let gifDialog;
  function ensureGifDialog(){
    if(gifDialog)return;
    gifDialog=document.createElement("div"); gifDialog.id="tp-gif-dialog";
    gifDialog.innerHTML=`<div class="tp-gif-card"><header><b>TubePlus GIF helper</b><button id="tp-gif-close">×</button></header><p>YouTube controls native GIF-comment access. This helper inserts a GIF URL as comment text; it cannot grant early access.</p><label>Search Tenor<input id="tp-gif-query" placeholder="Search reaction GIFs"></label><button id="tp-gif-search">Search Tenor</button><label>Direct GIF URL<input id="tp-gif-url" placeholder="Paste a direct media.tenor.com GIF URL"></label><img id="tp-gif-preview" alt="GIF preview" hidden><button id="tp-gif-insert">Insert link into comment</button><small>Native animated GIF comments require YouTube to enable the feature on your account.</small></div>`;
    document.body.append(gifDialog);
    const q=gifDialog.querySelector("#tp-gif-query"), url=gifDialog.querySelector("#tp-gif-url"), preview=gifDialog.querySelector("#tp-gif-preview");
    gifDialog.querySelector("#tp-gif-close").onclick=()=>gifDialog.classList.remove("open");
    gifDialog.querySelector("#tp-gif-search").onclick=()=>{const term=q.value.trim();if(term)window.open("https://tenor.com/search/"+encodeURIComponent(term)+"-gifs","_blank","noopener,noreferrer");};
    url.addEventListener("input",()=>{preview.hidden=!/^https:\/\/.+\.(gif|webp)(\?.*)?$/i.test(url.value.trim());if(!preview.hidden)preview.src=url.value.trim();});
    gifDialog.querySelector("#tp-gif-insert").onclick=()=>{
      const value=url.value.trim(); if(!/^https:\/\/.+\.(gif|webp)(\?.*)?$/i.test(value)){alert("Paste a direct GIF image URL from Tenor first.");return;}
      const editor=document.querySelector("ytd-commentbox #contenteditable-root, ytd-comment-simplebox-renderer #contenteditable-root, #contenteditable-root[contenteditable=true]");
      if(!editor){alert("Open a YouTube comment box first.");return;}
      editor.focus(); const text=(editor.innerText||"").trim(); editor.textContent=(text?text+" ":"")+value;
      editor.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"insertText",data:value}));
      gifDialog.classList.remove("open");
    };
  }
  function addGifButton(){
    if(!state.gifHelper){document.querySelector("#tp-gif-button")?.remove();return;}
    const box=document.querySelector("ytd-commentbox #placeholder-area, ytd-commentbox #commentbox, ytd-comment-simplebox-renderer #placeholder-area");
    if(!box||box.querySelector("#tp-gif-button"))return;
    const b=document.createElement("button");b.id="tp-gif-button";b.type="button";b.textContent="GIF";b.title="Find a GIF with TubePlus";
    b.addEventListener("click",()=>{ensureGifDialog();gifDialog.classList.add("open");}); box.append(b);
  }
  ensureGifDialog();
  function addTheatreButton(){
    if(!state.theatreButton||document.getElementById("tp-theatre"))return;
    const controls=document.querySelector(".ytp-right-controls");
    if(!controls)return;
    const b=document.createElement("button");b.id="tp-theatre";b.className="ytp-button";b.title="TubePlus theatre mode";b.textContent="▣";
    b.onclick=()=>document.querySelector("ytd-watch-flexy")?.classList.toggle("tp-theatre-on");
    controls.prepend(b);
  }
  // SponsorBlock: request community segments and skip sponsor ranges in the native player.
  async function checkSponsor(){
    if(!state.sponsorBlock||!location.pathname.startsWith("/watch"))return;
    const video=document.querySelector("video.html5-main-video");
    const id=new URLSearchParams(location.search).get("v");
    if(!video||!id||id===lastSponsorVideo)return;
    lastSponsorVideo=id;
    try{
      const segments=await new Promise(resolve=>{
        chrome.runtime.sendMessage({type:"TUBEPLUS_SPONSORBLOCK",videoId:id},response=>resolve(response&&response.segments||[]));
      });
      const skip=()=>{if(!state.sponsorBlock)return;const t=video.currentTime;const seg=segments.find(s=>t>=s.segment[0]&&t<s.segment[1]);if(seg){video.currentTime=seg.segment[1];}};
      video.addEventListener("timeupdate",skip);
    }catch(e){console.debug("TubePlus SponsorBlock unavailable",e);}
  }
  setInterval(checkSponsor,1500);
})();