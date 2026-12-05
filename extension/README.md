# TubePlus browser injector (0.3.0)

TubePlus runs as a Chrome/Edge extension directly on **youtube.com**, using YouTube's own page and native player.

## Install or update

1. Download this repository using **Code → Download ZIP** and extract it.
2. Open `chrome://extensions` (Chrome) or `edge://extensions` (Edge).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the repository's `extension` folder.
5. For an existing installation, click **Reload** on the extension card.
6. Refresh YouTube and open the red **TP** button.

## Plugins

- **Shorts Confirmation** — asks before entering Shorts.
- **Shorts AutoPilot** — when enabled, plays a recent upload from `@nourish_your_brain` on the first Shorts visit, then again at the selected Shorts interval (5, 10, 20, 30 or 50). It resolves the channel from its public page and reads its public uploads feed. You can optionally provide a direct video URL instead. The feed can contain regular videos as well as Shorts.
- **SponsorBlock** — skips community-submitted sponsor, self-promo, interaction, intro and outro segments when available.
- **GIF comment helper** — adds a Tenor search helper to the comment composer. It can insert a direct GIF URL into the text field, but this is **not** YouTube's native animated-GIF attachment.
- **Hide Shorts shelves** — hides detected Shorts shelves in feed pages.
- **Theatre mode button** — adds a quick toggle to the native player controls.
- **Themes and accent** — dark, AMOLED, light panel and accent colour.
- **Local display label** — cosmetic local-only label.

## Important GIF limitation

YouTube's official GIF-comment feature is a gradual, account-controlled rollout. The public YouTube Data API exposes `snippet.imageUrl` as an output field, but its comment insertion documentation does not expose a supported GIF-upload field. An extension cannot grant your Google account YouTube's server-side early-access flag. The helper therefore searches Tenor and inserts a link as comment text; it does not post an animated GIF attachment. See the official [YouTube comments resource](https://developers.google.com/youtube/data/reference/rest/v3/comments) and [comment insert method](https://developers.google.com/youtube/data/reference/rest/v3/comments/insert).

## Limitations

- Desktop Chrome/Edge extension only; not the official YouTube app, Firefox, Safari or iPhone app.
- AutoPilot reads the channel's public RSS uploads feed; it cannot guarantee the newest upload is a Short.
- SponsorBlock depends on community submissions and network access.
- YouTube changes its site frequently; selectors may need maintenance.
- No full plugin marketplace, signed plugin updater, comment GIF attachment upload, or Google-account profile impersonation.
