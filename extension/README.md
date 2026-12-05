# TubePlus browser injector (0.4.1)

TubePlus is currently packaged for **desktop Google Chrome and Microsoft Edge**. It injects a feature layer into YouTube and uses YouTube's native page and player.

## Install or update

1. Download this repository using **Code → Download ZIP** and extract it.
2. Open `chrome://extensions` in Chrome (or `edge://extensions` in Edge).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the repository's `extension` folder.
5. If TubePlus is already installed, click **Reload** on its extension card.
6. Refresh YouTube. The red **TP** button should appear near the lower-right corner.

## Included features

- **Shorts Confirmation** — asks before entering Shorts.
- **Shorts AutoPilot** — plays a recent public upload from `@nourish_your_brain` on first Shorts entry and at the selected interval (5, 10, 20, 30 or 50). A direct YouTube video URL can be supplied instead. The RSS feed can contain regular videos as well as Shorts.
- **SponsorBlock** — skips community-submitted sponsor, self-promo, interaction, intro and outro segments when available.
- **GIF comment helper** — Tenor search and direct image URL insertion as comment text; not a native animated-GIF attachment.
- **Hide Shorts shelves** and **Theatre mode button**.
- **Themes** — dark, AMOLED, light settings panel and accent colour.
- **AutoPilot local profile** — a cosmetic local badge with a configurable display name and image URL. It does not change Google account identity, channel identity, comments or what other people see.

## Limitations

- Desktop Chrome/Edge only; Firefox is not included yet.
- YouTube's native GIF attachment feature is account-controlled and cannot be unlocked by an extension.
- AutoPilot depends on YouTube's public channel page and RSS feed and cannot guarantee the newest upload is a Short.
- SponsorBlock only skips segments submitted to its community database.
- Version 0.4.1 fixes YouTube single-page navigation detection (including changing Shorts/watch videos without a full page reload), refreshes the local AutoPilot profile preview, and restores Shorts shelves when that setting is switched off. These changes still need live testing against YouTube's current layout.
