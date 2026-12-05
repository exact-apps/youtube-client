chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || !["TUBEPLUS_SPONSORBLOCK","TUBEPLUS_LATEST_CREATOR_VIDEO"].includes(message.type)) return;
  if (message.type === "TUBEPLUS_SPONSORBLOCK") {
    if (!/^[\w-]{11}$/.test(message.videoId || "")) { sendResponse({segments:[]}); return; }
    const categories = encodeURIComponent(JSON.stringify(["sponsor","selfpromo","interaction","intro","outro"]));
    const url = "https://sponsor.ajay.app/api/skipSegments?videoID=" + encodeURIComponent(message.videoId) + "&categories=" + categories;
    fetch(url).then(r=>r.ok?r.json():[]).then(segments=>sendResponse({segments:Array.isArray(segments)?segments:[]})).catch(()=>sendResponse({segments:[]}));
    return true;
  }
  const handle = "nourish_your_brain";
  fetch("https://www.youtube.com/@" + handle, {credentials:"omit"})
    .then(r=>r.text())
    .then(html=>{
      const match = html.match(/"externalId":"(UC[\w-]+)"/) || html.match(/"channelId":"(UC[\w-]+)"/);
      if (!match) throw new Error("Could not resolve creator channel");
      return fetch("https://www.youtube.com/feeds/videos.xml?channel_id=" + match[1], {credentials:"omit"});
    })
    .then(r=>{if(!r.ok)throw new Error("Creator feed unavailable");return r.text();})
    .then(xml=>{
      const ids=[...xml.matchAll(/<yt:videoId>([\w-]{11})<\/yt:videoId>/g)].map(m=>m[1]);
      if(!ids.length)throw new Error("No recent uploads found");
      sendResponse({videoId:ids[0]});
    })
    .catch(error=>sendResponse({error:String(error)}));
  return true;
});