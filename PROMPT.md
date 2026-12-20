# The one-prompt version

If Tellie were rebuilt from scratch, this is the prompt that describes what it is
today, including the lessons learned along the way (forgiving maze steering,
reliable updates on iPad, the iOS speech quirk). In practice it was built in many
small steps with feedback, and some of the best parts (friends, the island as the
hub, the maze steering) came from that back-and-forth.

```
Build "Tellie": a set of offline games for my 4-year-old (and a younger sibling) on
an iPad, installed as ONE Home Screen web app. Repo: slaskis/tellie (empty), deploy
with GitHub Pages via an Actions workflow. Plain static files, no build tools, no
npm deps (vendoring three.js for 3D is fine). Push to main when things work.

GROUND RULES (every game)
- Toddler-proof touch: kids use several fingers and palms. A burst of touches within
  ~180 ms = one action; ignore contacts wider than ~110 px and touches at the screen
  edges. Exceptions: the music game (every finger plays, chords) and the paint game
  (true multitouch, one stroke per finger).
- Every touch gets feedback (sparkle + soft sound). No reading required: anything a
  child needs is spoken (speechSynthesis) or shown in pictures. On iOS speech only
  works after a touch, so the first touch repeats the spoken instruction.
- No failure that blocks play; anything harder (hearts, timers) can be turned off.
- Parent gate: settings only by holding a gear top-right for 1.5 s. A back button
  top-left (hold 0.8 s) returns to wherever the game was opened from.
- Lock down browser gestures (no zoom, swipe-back, double-tap); keep play clear of
  the Home indicator; works in airplane mode.
- Share one "kid kit" block (audio, speech, sparkles, touch filter, gear gate, back
  button, star jar, friends) copied into each self-contained game page.

UPDATES / OFFLINE
- One service worker: pages network-first (3 s timeout, cache fallback), assets
  cache-first; the deploy workflow stamps the version (commit SHA) and the precache
  list. Register with updateViaCache:'none'; the home screen checks for updates on
  open and when it comes back to the front, reloads itself on a new version, and the
  parent panel shows the version plus an "Update & reload" button.

WORLD AND CHARACTERS
- Pip: a little orange baby dragon (teal spikes, horns, tiny wings). Moon (who lost
  her stars). Friends met on the island: Tula the turtle (beach), Kiki the parrot
  (jungle), Momo the snow bunny (mountain), Fizz the blue dragon (meadow). Friends
  follow Pip in a parade on the island and cheer (hop) in every game once met.
- One shared star jar every game adds to. Home screen shows ONLY the island at first;
  each other game appears once Pip finds it on the island. Parent progress page:
  per-game milestones, friends, found games, "Unlock all games", and a reset that
  clears jar, friends, found games and "grow with me" levels.

GAMES
1. Pip's Island (the hub, three.js, low-poly): beach ring, jungle, meadow, snowy
   mountain. Tap anywhere and Pip walks there; steep follow camera; trees between
   camera and Pip shrink away. Friends greet and join the parade. Minigames: Tula's
   shells (find colours, then big ones), Kiki's jungle hide-and-seek, Momo's star
   shower on the summit, a treasure hunt (picture map, 3 coloured flags, chest with
   10 stars and a crown Pip keeps). A walk-in hedge maze. Each other game is hidden
   as a place on the island (lantern, bridge, picnic cards, giant calculator, letter
   tree, crystal cave, maze book in the hedge maze's centre, easel); finding one opens
   it, and coming back puts Pip where he left.
2. Pip and the Lost Stars: side-scrolling platformer, 3 levels (meadow, sunset,
   night), narrated story cards, 3 hearts (falls or hits; a cloud always rescues),
   feather power-up = double jump, continue from the highest level, grumpy critters
   to bounce on, boxes to bonk. Control modes: on-screen buttons with variable jump
   (default), tap to jump, follow the finger, left/right halves.
3. Pip's Calculator: count stars and simple sums on a big calculator keypad; grows
   counting → adding to 5 → taking away → adding to 10; wrong answers trigger
   counting together; plus a free calculator that reads sums aloud.
4. Pip's Keyboard: QWERTY on screen (hardware keyboard works too): find the letter
   with a picture word, spell short words (parents can add names), free typing.
5. Counting Bridge: the sign says how many stones Pip needs; tap stones into the
   river while Pip counts, then he hops across. Count-along → number-only to 10.
6. Dragon Pairs: memory cards that say their picture's name; grows 4 → 12 cards.
7. Pip's Music Cave: 8 pentatonic crystals, chords and glissando, record/playback,
   "Follow Pip" sequence game.
8. Pip's Maze Book: endless random magazine-style mazes (rectangles, circles, hearts,
   diamonds, plus shapes; bee→flower, rocket→moon…). Trace a crayon line; it follows
   the real path to a finger that's just around a corner, follows bends on its own,
   erases when going back, and stops at forks. Same forgiving steering for Pip in the
   island hedge maze (square by square, path-follow nearby taps).
9. Pip's Paint: real multitouch (every finger its own stroke). Marker, crayon,
   glitter, rainbow, stamps (Pip, friends, shapes), flood-fill bucket, eraser, undo,
   colouring pages (Pip, friends, island), and a "fridge" of saved pictures.
10. Pip's Jigsaw: real jigsaw-shaped pieces cut from drawn pictures of the island and
   friends, 4 to 20 pieces (grows with the child), snap into place when close; optional
   turned-pieces mode where a tap turns a piece.
11. Friends' projects on the island: each friend builds something (raft, cake,
   snowman, kite) and needs three things found around the island and carried back;
   each one adds a piece to the build.

PROCESS
Start with a quick playable prototype of the touch controls for me to try, then build
everything. Test every game in headless Chrome at iPad size (including multi-finger
touch and full play-throughs of each minigame) before each push, and tell me
honestly what you couldn't verify on a real iPad.
```
