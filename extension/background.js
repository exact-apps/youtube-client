chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.type !== "TUBEPLUS_SPONSORBLOCK" || !/^[\w-]{11}$/.test(message.videoId || "")) return;
  const categories = encodeURIComponent(JSON.stringify(["sponsor","selfpromo","interaction","intro","outro"]));
  const url = "https://sponsor.ajay.app/api/skipSegments?videoID=" + encodeURIComponent(message.videoId) + "&categories=" + categories;
  fetch(url).then(response => response.ok ? response.json() : []).then(segments => sendResponse({segments:Array.isArray(segments)?segments:[]})).catch(() => sendResponse({segments:[]}));
  return true;
});