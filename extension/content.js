(() => {
  if (window.__tubePlusInjected) return;
  window.__tubePlusInjected = true;
  const defaults = {
    enabled: true, theme: "dark", accent: "#ff3030",
    confirmShorts: true, autoPilot: false, autoEvery: 20,
    creatorVideo: "", shortsCount: 0, firstShortDone: false, autoPilotRedirectId: "",
    sponsorBlock: false, hideShortsShelves: false,
    theatreButton: true, localName: ""
  };
  const state = {...defaults};
  const save = patch => { Object.assign(state, patch); chrome.storage.sync.set(patch); apply(); };
  chrome.storage.sync.get(defaults, data => { Object.assign(state,data); build(); apply(); onRoute(); });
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
          <article><div><b>Hide Shorts shelves</b><small>Hide Shorts shelves on Home and search pages.</small></div><input data-setting="hideShortsShelves" type="checkbox"></article>
          <article><div><b>Theatre mode button</b><small>Add a TubePlus quick button to the player.</small></div><input data-setting="theatreButton" type="checkbox"></article>
        </div>
        <div id="tp-settings" hidden>
          <label>Appearance<select data-setting="theme"><option value="dark">Dark</option><option value="amoled">AMOLED</option><option value="light">Light</option></select></label>
          <label>Accent colour<input data-setting="accent" type="color"></label>
          <label>Local display label<input data-setting="localName" type="text" placeholder="Optional label (only visible here)"></label><p id="tp-local-preview" class="tp-note"></p>
          <p class="tp-note">The local label does not change your Google account or how other people see you.</p>
        </div>
        <p class="tp-version">TubePlus injector · 0.2.0</p>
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
    if($("#tp-local-preview"))$("#tp-local-preview").textContent=state.localName?"Local label preview: "+state.localName:"No local label set.";
    host.querySelectorAll("[data-setting]").forEach(el=>{
      const v=state[el.dataset.setting];
      if(el.type==="checkbox")el.checked=!!v; else if(document.activeElement!==el)el.value=v??"";
    });
  }
  function updateCount(){if($("#tp-count"))$("#tp-count").textContent="Shorts visits counted: "+state.shortsCount;}
  function videoId(raw){
    try{const u=new URL(raw,location.href); if(u.hostname==="youtu.be")return u.pathname.slice(1).split("/")[0]; if(u.searchParams.get("v"))return u.searchParams.get("v"); const m=u.pathname.match(/\/(?:shorts|live|embed)\/([\w-]{11})/);return m&&m[1]}catch{return null}
  }
  let lastPath="", bypassConfirm=false, autopilotRedirect=false, sponsorTimer=null, lastSponsorVideo="", autoPilotBusy=false;
  async function fetchLatestCreatorVideo(){
    return new Promise(resolve=>{
      chrome.runtime.sendMessage({type:"TUBEPLUS_LATEST_CREATOR_VIDEO"},response=>resolve(response&&response.videoId||""));
    });
  }
  async function onRoute(){
    const path=location.pathname;
    if(path===lastPath)return;
    lastPath=path;
    if(path.startsWith("/shorts/")){
      const currentShortId=videoId(location.href);
      if(state.autoPilotRedirectId && currentShortId===state.autoPilotRedirectId){
        state.autoPilotRedirectId=""; chrome.storage.sync.set({autoPilotRedirectId:""});
        lastSponsorVideo=""; return;
      }
      if(state.confirmShorts&&!bypassConfirm){
        bypassConfirm=true;
        if(!confirm("Open YouTube Shorts? Are you sure you want to enter the Shorts feed?")){history.back();bypassConfirm=false;return;}
      }
      bypassConfirm=false;
      state.shortsCount+=1; chrome.storage.sync.set({shortsCount:state.shortsCount}); updateCount();
      const interval=Math.max(1,Number(state.autoEvery)||20);
      const due=state.autoPilot && (!state.firstShortDone || state.shortsCount%interval===0);
      if(due&&!autoPilotBusy){
        autoPilotBusy=true;
        const target=state.creatorVideo?videoId(state.creatorVideo):await fetchLatestCreatorVideo();
        if(target&&target!==currentShortId){
          state.firstShortDone=true; state.autoPilotRedirectId=target;
          chrome.storage.sync.set({firstShortDone:true,autoPilotRedirectId:target});
          autopilotRedirect=true; location.assign("https://www.youtube.com/watch?v="+target); return;
        }
        if(!target)console.warn("TubePlus AutoPilot: couldn't find a recent upload from @nourish_your_brain.");
        autoPilotBusy=false;
      }
      state.firstShortDone=true; chrome.storage.sync.set({firstShortDone:true});
    }
    lastSponsorVideo="";
  }
  setInterval(()=>{if(!autoPilotBusy)onRoute();},500);
  onRoute();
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
    if(!state.hideShortsShelves)return;
    document.querySelectorAll("ytd-rich-shelf-renderer, ytd-reel-shelf-renderer").forEach(el=>{
      const text=(el.innerText||"").slice(0,250).toLowerCase();
      if(text.includes("shorts"))el.style.display="none";
    });
    addTheatreButton();
  });
  observer.observe(document.documentElement,{childList:true,subtree:true});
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