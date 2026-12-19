# Tellie

Small offline games for young kids (about 2–5) on an iPad, installed as one
Home Screen web app. Plain static files, no build tools, no dependencies.

## Layout

- `index.html` — the game picker: big picture tiles, no text a child must read.
  New games are added to the `GAMES` array there.
- `games/<id>/index.html` — one self-contained page per game (HTML, CSS, JS inline).
- `sw.js` — one service worker for everything. The deploy workflow fills in
  `VERSION` (commit SHA) and the precache file list; do not hand-edit those.
- `.github/workflows/pages.yml` — deploys `main` to GitHub Pages.

## Rules for every game

- **Multi-finger tolerant.** Kids put down several fingers and palms. Treat a burst
  of touches as one action (debounce ~180 ms), ignore contacts wider than ~110 px
  and touches within a few percent of the screen edges.
- **No failure that blocks play** for the youngest modes; any harder rules
  (hearts, timers) must be switchable off in the parent panel.
- **Every touch gets feedback** (sparkle and soft sound), even when ignored.
- **No reading required.** Text is for parents; anything a child needs is spoken
  (`speechSynthesis`) or shown with pictures.
- **Parent gate:** settings open only by holding the gear in the top-right corner
  for 1.5 s. The panel has an "All games" button back to `../../`.
- Lock down browser gestures (`touch-action: none`, prevent `gesturestart`,
  `dblclick`, `touchmove`) so pinches and swipes never leave the game.
- Keep gameplay clear of the bottom edge (Home indicator).
- Works offline: no network requests, no CDN scripts, assets inline or in the repo.
- Shared characters: Pip (round orange buddy) and Moon live across games.
