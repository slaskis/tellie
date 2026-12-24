# Tellie

Offline games for small kids on an iPad. Toddler-proof touch handling, no reading
required, one Home Screen app.

Games:

- **Pip and the Lost Stars** — a gentle side-scrolling platformer starring Pip the
  little dragon. Three levels, narrated story, hearts, a feather that gives a double
  jump, four control schemes.
- **Pip's Calculator** — counting and simple sums with stars, answered on a big
  calculator keypad. Grows from counting to adding and taking away; also a free
  calculator that reads every sum out loud.
- **Pip's Keyboard** — find the letter (with a picture word), spell short words
  (plus your own, like the child's name), or free typing where every key talks.
  Works with a hardware keyboard too.
- **Counting Bridge** — the sign says how many stones Pip needs to cross the river;
  tap stones into the water while Pip counts. Count-along mode (dots and dotted
  spots) grows into number-only mode up to 10, where you tap Pip when ready.
- **Dragon Pairs** — memory with picture cards that say their name when turned.
  Grows from 4 to 12 cards.
- **Pip's Music Cave** — eight glowing crystals in a pentatonic scale, so any
  chord sounds nice. Record and play back a tune, or "Follow Pip" (repeat a tune
  that grows one note longer each time).
- **Pip's Maze Book** — endless random mazes like in activity magazines: printed
  pages with ink walls in all sorts of shapes (rectangle, circle, heart, diamond,
  plus) and little stories (bee to flower, rocket to moon…). Draw a crayon line
  with a finger; walls stop it and going back erases it. Grows with the child.
  On the island it waits in the middle of a walk-in hedge maze.
- **Pip's Paint** — real multitouch drawing: every finger draws its own line at the
  same time. Marker, crayon, glitter, rainbow, stamps (Pip and met friends, stars,
  hearts, flowers), paint bucket, eraser, undo. Colouring pages of Pip, the friends
  and an island scene. Finished pictures go on the fridge (kept on the iPad).
- **Pip's Jigsaw** — real jigsaw pieces (knobs and holes) cut from eight drawn island
  pictures; drag them in and they click into place. Grows from 4 to 20 pieces. An
  optional "turned pieces" mode starts pieces turned around; tap a piece to turn it,
  or hold it with one finger and twist with a second.
- **Pip's Beads** — tap beads onto a string to make a bracelet or a necklace, tap the
  tick to finish it and it goes into a jewellery box. Plain colour beads are always
  there; letter beads (A–Z) and shape beads are found lying around the island (a new
  handful every day, the child's name letters first). Pip says each bead and reads
  the letters on a finished piece.
- **Bead Pop** — draw a line along three or more beads that look the same (up, down,
  left and right, round corners too); they pop, Pip counts them, and new beads fall in from the top. Fill
  the jar to finish a round. Grows from a 5 × 5 board with three kinds to 7 × 7 with
  six. There is always a line to find. Easy mode: tap a bead to pop its group.
- **Steve's Kitchen** — Steve is a gray cat with tiger stripes. A bubble shows what he
  wants: drag or tap food into his bowl, or hold the kibble bag or water jug to pour up
  to the line. He eats, purrs when stroked with any number of fingers, does a trick, and
  naps after three meals. Grows from one thing to counting two kinds, then remembering.
  A wrong food only makes him turn his head; he is never sick or sad.
- **Pip's Market** — the child runs a stall: hand over what a friend asks for, put the
  coins in the till one by one, notice when one is missing. After three customers, spend
  island coins on something or keep them in a see-through jar for something bigger. What
  is bought (balloons, a hat for Pip, a cushion for Steve, a boat…) appears on the island.
  Coins are worth one dot each; later a five-coin with five dots. Coins are not stars.
- **Pip's Island** — a 3D island (three.js, works offline; a natural wavy coastline, scaled up by `WS` in the code) with beach, jungle,
  meadow, a snowy mountain and a stream from the mountain to the sea (cross it on a
  log, stepping stones or a footbridge; Pip finds the way by himself). Tap anywhere,
  or drag, and Pip walks there. Minigames: the
  crab's shells on the beach, hide-and-seek with animals in the jungle, a star
  shower on the mountain top, and a treasure hunt with flags that ends with a
  crown for Pip. Friends' projects: Tula's raft, Kiki's fruit cake, Momo's snowman
  and Fizz's kite, one at a time; Pip finds the things they need around the island
  and brings them back, and the build grows piece by piece. Also a sandcastle, a
  beach ball, island sounds, sunset light in the evening, and sparkles that point
  the way when Pip stands still.

## How it fits together

Pip's Island is the way in. The other games are hidden on the island (Moon's
lantern, the Counting Bridge's stepping stones over the stream, a picnic blanket of cards, a giant calculator,
Kiki's letter tree, the Music Cave, a maze book in the middle of a hedge maze, a painting easel, a jigsaw table, a bead stall, a bead board, a market stall, a cardboard box with a shy cat who
  needs three treats before he comes along); finding one opens it and adds it to the home
screen. On the island Pip also makes friends (Tula, Kiki, Momo and Fizz) who follow
along and cheer in every game. In any game, hold the button in the top-left corner
to go back to the island.

See [PROMPT.md](PROMPT.md) for a one-prompt description of the whole thing.

## Deploy

1. Repo → Settings → Pages → Source: **GitHub Actions**.
2. Push to `main`. The workflow publishes to `https://slaskis.github.io/tellie/`.

## Install on the iPad

1. Open the Pages URL in Safari and wait for the picker to show.
2. Share → **Add to Home Screen**.
3. Launch from the icon: full-screen, works in airplane mode.
4. Optional: Settings → Accessibility → **Guided Access**, then triple-click the
   side button inside the app to lock the iPad to it.

The voice is recorded when the site is deployed: GitHub Actions reads `voice/lines.txt` aloud
with Kokoro (an open text-to-speech model) and ships the clips with the app, so it works offline.
Words that can't be known beforehand, like a child's name, use the iPad's own voice; for that,
download an English voice
(Settings → Accessibility → Spoken Content → Voices).

Updates: when online, pages always load fresh; the home screen checks for a new
version every time it opens and reloads itself when one arrives. To force it,
hold the gear on the home screen and press **Update & reload**.

## Progress

Every game puts stars into one shared jar, shown on the home screen. Hold the gear
on the home screen for the parent progress page: platformer level reached,
calculator answers and level, letters found and words spelled, plus a reset button.
The platformer remembers the highest level reached; the title screen offers
"start" or "continue", and losing all hearts restarts the current level.
Everything is stored on the iPad only.

## Parents

Inside a game, hold the gear in the top-right corner for 1.5 seconds for settings
and the way back to all games.

## Local development

```sh
python3 -m http.server 8000
```

The service worker does nothing until deployed, so local edits show up immediately.
