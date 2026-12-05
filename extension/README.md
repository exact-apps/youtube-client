# TubePlus browser injector (0.1.0)

This is a lightweight Chrome/Edge Manifest V3 extension that adds a small TubePlus control panel directly to **youtube.com**. It does not load YouTube in an iframe: playback remains YouTube's native page/player, avoiding the extra embedded-player layer in the old standalone client.

## Install on desktop

1. Download or clone this repository.
2. Open `chrome://extensions` in Chrome or `edge://extensions` in Edge.
3. Turn on **Developer mode**.
4. Choose **Load unpacked** and select this repository's `extension` folder.
5. Open or refresh https://www.youtube.com.

Click the red **TP** button near the lower-right corner to open settings.

## Included in this starter

- Injected settings panel on YouTube.
- Dark / AMOLED / light appearance setting (AMOLED currently styles the page background; light is a limited starter setting).
- Accent colour preference.
- Optional confirmation before navigating into Shorts.
- Preferences synced through the browser's extension storage.

## Important limitations

- This is a desktop Chrome/Edge extension, not an injector for the official YouTube Windows app or iPhone YouTube app.
- It does not change YouTube's account, subscriptions, comments, recommendations, ads, or playback engine.
- YouTube changes its page frequently, so navigation hooks and styling may need maintenance.
- This first injector is a foundation. The existing TubePlus PWA plugins are not automatically migrated into it yet.
