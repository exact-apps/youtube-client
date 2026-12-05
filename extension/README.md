# TubePlus browser injector (0.2.0)

TubePlus now runs as a Chrome/Edge extension directly on **youtube.com**. It does not wrap YouTube in an iframe; the native YouTube page and player remain in control.

## Install / update on desktop

1. Download or clone this repository.
2. Extract the ZIP if downloaded.
3. Open `chrome://extensions` (Chrome) or `edge://extensions` (Edge).
4. Turn on **Developer mode**.
5. Choose **Load unpacked** and select the repository's `extension` folder.
6. If TubePlus is already installed, click its **Reload** button on the extensions page.
7. Refresh YouTube. Click the red **TP** button near the lower-right corner.

## Included plugins and settings

- **Shorts Confirmation** — asks before navigating into Shorts.
- **Shorts AutoPilot** — counts Shorts visits and redirects to a configured creator video on the first Shorts visit and at the selected interval (5, 10, 20, 30 or 50). Add a direct video/Shorts URL; this starter does not crawl a channel to discover its newest uploads.
- **SponsorBlock** — checks community-submitted segments for the current video and skips sponsor, self-promo, interaction, intro and outro ranges when returned by the SponsorBlock API. Coverage depends on community submissions and network availability.
- **Hide Shorts shelves** — hides detected Shorts shelves in feed pages.
- **Theatre mode button** — adds a quick toggle to the native player controls.
- **Themes and accent** — dark, AMOLED, light panel mode and accent colour.
- **Local display label** — a cosmetic label stored in the extension; it does not change your Google account or identity.

Settings sync through Chrome/Edge extension storage where browser sync is available.

## Limitations

- Desktop Chrome/Edge extension only. It does not inject into the official YouTube Windows app, Firefox, Safari or the iPhone YouTube app.
- YouTube changes its DOM and navigation frequently; selectors and click interception may need maintenance.
- SponsorBlock skips only segments submitted by its community; it is not a general ad blocker.
- AutoPilot needs a direct creator video URL and does not automatically discover channel uploads.
- Subscription/account feeds, comment GIF tools, full plugin marketplace, plugin sandbox/updater and profile photo replacement are not part of this release.
- Do not install untrusted extension code. This extension runs with page access on YouTube.
