# Tellie

Offline games for small kids on an iPad. Toddler-proof touch handling, no reading
required, one Home Screen app.

Games:

- **Pip and the Lost Stars** — a gentle side-scrolling platformer. Three levels,
  narrated story, hearts, a feather that gives a double jump, four control schemes.

## Deploy

1. Repo → Settings → Pages → Source: **GitHub Actions**.
2. Push to `main`. The workflow publishes to `https://slaskis.github.io/tellie/`.

## Install on the iPad

1. Open the Pages URL in Safari and wait for the picker to show.
2. Share → **Add to Home Screen**.
3. Launch from the icon: full-screen, works in airplane mode.
4. Optional: Settings → Accessibility → **Guided Access**, then triple-click the
   side button inside the app to lock the iPad to it.

The read-aloud voice works offline if an English voice is downloaded
(Settings → Accessibility → Spoken Content → Voices).

Updates arrive the next time the app is opened while online (sometimes on the
second launch).

## Parents

Inside a game, hold the gear in the top-right corner for 1.5 seconds for settings
and the way back to all games.

## Local development

```sh
python3 -m http.server 8000
```

The service worker does nothing until deployed, so local edits show up immediately.
