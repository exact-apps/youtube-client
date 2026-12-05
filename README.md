# TubePlus Client

A responsive YouTube-style web client starter using YouTube's official embedded player.

## Included
- Responsive desktop and mobile interface; installable PWA shell.
- Playback for standard, Shorts, Live and short-link YouTube URLs.
- YouTube search opens in a separate tab.
- Local dark, light and AMOLED themes, accent color and cosmetic local nickname.
- Bundled Shorts Confirmation and Shorts AutoPilot settings with interval choices (5, 10, 20, 30, 50).
- GitHub Actions deployment to GitHub Pages.

## Limitations
This is an independent client, not an official YouTube app. It does not sign into your Google account, read subscriptions, or access account comments. Search is delegated to YouTube. Embedded playback restrictions, ads, quality options and PiP are controlled by YouTube and the browser; this app does not remove ads. AutoPilot currently counts Shorts and lets you save a creator video URL, but does not crawl @nourish_your_brain or automatically discover uploads. The local nickname is cosmetic and does not change your YouTube identity. Offline caching covers only the app shell, not videos. Plugins are bundled; arbitrary downloaded JavaScript is not executed.

## Deploy
Push to main. In repository Settings, open Pages and choose GitHub Actions as the build source. The workflow publishes the site automatically.

## Local preview
Serve this directory using any static HTTP server and open its local URL.