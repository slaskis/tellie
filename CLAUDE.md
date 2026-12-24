# Tellie

Small offline games for young kids (about 2–5) on an iPad, installed as one
Home Screen web app. Plain static files, no build tools, no dependencies (only the voice is made in CI).

## Layout

- `index.html` — the game picker: big picture tiles, no text a child must read.
  New games are added to the `GAMES` array there.
- `games/<id>/index.html` + `icon.png` — one self-contained page per game (HTML, CSS, JS inline)
  and its square picker tile.
- `sw.js` — one service worker for everything. The deploy workflow fills in
  `VERSION` (commit SHA) and the precache file list; do not hand-edit those.
  Pages (navigations) are network-first with a 3 s timeout, everything else is
  cache-first. Every page registers it with `updateViaCache:'none'`; the picker
  checks for updates on open and on returning to the foreground, reloads when a
  new version takes over, and its parent panel has "Update & reload".
- `voice/` — the recorded voice: `lines.txt` (every spoken line), `make.py` (records them with Kokoro in CI),
  `voice.js` (plays them). The recordings themselves are generated, never committed.
- `.github/workflows/pages.yml` — records the voice, then deploys `main` to GitHub Pages.

## Rules for every game

- **Multi-finger tolerant.** Kids put down several fingers and palms. Treat a burst
  of touches as one action (debounce ~180 ms), ignore contacts wider than ~110 px
  and touches within a few percent of the screen edges.
  Exception: the music cave passes `{chords:true}` to `onKidPress` so several
  fingers play chords; palms and edges are still ignored. Paint is fully
  multitouch on purpose (one stroke per pointer, palms optional) and handles its
  own pointer events instead of `onKidPress`.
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
  The one vendored library is three.js (`games/island/vendor/three.module.min.js`,
  r170, MIT) for the 3D island; the island's script is a module that imports it.
- Shared characters: Pip (a little orange dragon with teal spikes, horns and tiny
  wings), Moon, and Pip's friends Tula (turtle, beach), Kiki (parrot, jungle),
  Momo (snow bunny, mountain), Fizz (blue dragon, meadow) and Steve (the family's cat: gray
  tabby with a white blaze, chest and socks, one tabby front leg, a pale ringed tail, yellow-green eyes, a pout,
  and ears that always stand up). Pip's SVG is identical in every DOM game;
  the platformer draws the same shapes on canvas in `drawPip`.

## Kid kit

Every game page starts its script with the same "kid kit" block (audio, speech,
sparkles, `onKidPress` multi-finger filter, gesture lockdown, gear parent gate).
It is copied, not shared, so each game stays self-contained. When you fix
something in the kit, fix it in every game.

Progress shared across games lives in `localStorage['tellie-progress']`:
`stars` (the jar every game adds to via `addStars(n)`), plus one object per game
(`pip.maxLevel/finished`, `math.solved/byKind/level`, `typing.letters/words`).
The picker shows the jar and, behind its own hold-the-gear gate, a progress page
for parents. A new game should add stars to the jar and its milestones to that
page. Per-game settings stay in each game's own key.

## Voice

Games keep calling `say()` / `speechSynthesis`; `voice/voice.js` (the one script every page shares, loaded in the
head) steps in front of it and plays a recording when there is one. It looks for the whole text, then sentence by
sentence, then stitches numbers, sums and spelled letters; anything else is spoken by the iPad's own voice.
**A new or changed spoken line must also go into `voice/lines.txt`**, otherwise it falls back to the iPad voice.
Texts the player could not find are listed in `tellieVoice.missed` in the console.
`make.py` holds the voice name, the speed and `FIX`, sounds for words Kokoro gets wrong (it said "Tula" as
"chuh-LAH"). Clips are cached between CI runs by text, so only new lines are recorded; if recording fails the site
still deploys, with a warning and the iPad voice. Locally:
`python3 voice/make.py --models DIR --cache DIR --out voice` (needs `pip install kokoro-onnx lameenc`).

## Island as the hub

`games/island` is the way into everything. Each other game is hidden somewhere on
the island (`HIDDEN` + `PLACES.g_<id>` there); walking to it the first time saves
`progress.found[id]` and opens it. The picker shows only the island at first and adds
each game once it is found (nothing else counts); the parent panel can unlock all,
and its reset clears the jar, friends, found games and "grow with me" levels. Launching from the island sets `sessionStorage['tellie-from']='island'`
and the return position; the kit's hold-to-go-back button (top-left, 0.8 s)
returns there, or to the picker. A new game needs a hidden place on the island.

Friends are met on the island (`progress.island.friends`, value = time met), then
follow Pip in a parade there and cheer in every game: the kit renders met friends
into a `#friends` element and `hop()` makes them jump. The platformer draws them on
canvas from the same `FRIENDS` SVGs.

The island's terrain is written in "map units" and scaled by `WS` (1.25); `coast(angle)` makes the
shoreline wavy. `PLACES` are given in map units and multiplied by `WS` at load (spots that land in the
surf are nudged inland), as are the stream points and the hedge maze anchor.

The island also has small extras that are not games: a sandcastle (north beach)
and a beach ball (west beach) that give a star each, ambient sounds made in code
(stream, waves, jungle birds; parent toggle "Island sounds"), and an idle hint
(after ~10 s standing still, sparkles drift toward the nearest unfound game or
unmet friend). Trees keep 8.5 units clear of every place in `PLACES` (jungle trees and bushes only 5 and 4, so the jungle stays thick).
Friends' projects (`QUESTS`): one at a time in order (raft, cake, snowman, kite), for
met friends only. The friend waits at the workshop `PLACES.w_<id>` instead of
following, with a bubble of what is still missing; the things are spots at
`PLACES.q_<item>`, carried in `progress.island.bag` and saved per project in
`progress.island.quests[id].got/done`. Each thing adds a piece to `BUILDS[id]`.
Beads: each day (seeded by the date) ten beads lie around the island; walking close
picks one up into `progress.beads.letters/shapes` (kept for good; `beads.today` lists
today's picked ones). Missing letters of the child's name (`tellie-beads`.name, set in
the bead game's parent panel) come first. Pip's Beads uses them without limit.
Steve is shy: he lives in a box at `PLACES.g_steve` and wants one treat per visit (`TREATS`, spots at
`PLACES.t_<treat>`, carried in the bag as `t_<treat>`). `progress.island.steve.trust` goes 0 hiding, 1 peeking,
2 beside the box, 3 a friend; only then does his spot open Steve's Kitchen. After a treat he is full until
the island is opened again, or for two minutes by the clock (also while the app is in the background); then he meows.
Coins belong to Pip's Market only (`progress.market.coins`), never mixed with stars. What is bought there
(`WARES` in the game, `progress.market.bought`) is built on the island in the `OWN`/`wares` block. No sales, timers
or random boxes: spending must never be pushed.
From about 6 pm to 6 am by the iPad's clock the island fades to a sunset look with
fireflies, crickets and quieter sounds (parent setting "Evening light": by the
clock / always day / always evening; `?evening` forces it for testing).

On iOS speech only works after a touch, so the first touch in a game repeats the
spoken instruction instead of acting.
