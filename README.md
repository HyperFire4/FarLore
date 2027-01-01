# Farlore

An open world drawn in ink. Bold outlines, hard shadows and bright colour, by day, dusk and night. Runs in the browser with Three.js.

The first region is a town between three colossal trees, joined by root bridges, with canals, a market, a grand library and a sky harbour.

The Grove of Portals, among the great trees west of the town, leads to the other places: the Flame Kingdom, the City of the Giants, the Water Kingdom, a city under glass domes on the sea floor, and Snowhaven, a peaceful snowy city with a Great Hall, a rune library, a winter market and a harbour of longships below high peaks, and the City of Endless Night, a gothic city under a giant moon with a black cathedral, a market lane of lanterns, raven towers over the fog and an assassins' guild below its graveyard, the Hanging City, a dark city of towers, chains and rope bridges that hangs head down under one floating mountain in a storm, and the Clockwork City, one running machine on giant gear wheels, where every three minutes the great clock strikes, a whole quarter turns and a sleeping titan opens its eyes.

## Run it

```
npm install
npm run dev
```

`npm run build` writes the finished site to `dist/`.

## Put it on Vercel

1. In Vercel, choose **Add New > Project** and import this repository.
2. Name the project `farlore`. Vercel detects Vite, so leave the other settings alone.
3. Deploy. Every push to `main` deploys again by itself.

Use the main address (`farlore.vercel.app`) for the phone controller. Vercel's long preview addresses can ask visitors to sign in, which blocks the phone.

## Controls

| | Keyboard | Phone | Gamepad |
|---|---|---|---|
| Move | W A S D | Left thumb | Left stick |
| Look | Drag the mouse | Right thumb or tilt | Right stick |
| Sprint | Hold Shift | Push past the ring | Press left stick |
| Jump, then glide | Space, Space again | Jump, then Glide | A, A again |
| Flame bow (Ignis) | Click or Q to call it, hold Q or the right mouse button to draw, let go to shoot | Bow | RT |
| Put the bow away (Ignis) | E | Put away, on the Sit button | B |
| First person | V | View | Y |
| Swim in the open sea | Look where you want to go, Space up, E down | Jump up, Dive down | A up, B down |
| Time of day | T | Time | X |
| Wind Cutter (Vayren) | Q or a click, hold and let go for one great cut | Cut | RT |
| Specials (Vayren) | 1, 2, 3 | Shred, Split, Draw | Hold LB, press X, Y, B |
| Storm Shrine (Vayren) | R when it glows, Space skips the scene | Shrine | Hold LB, press A |
| Trident leap (Naia) | Hold F or the right mouse button, let go; again from a wall she hangs from | Leap | Hold RB |
| Tidal Trident (Naia) | Q or a click, hold and let go to throw it | Tide | RT |
| Specials (Naia) | 1, 2, 3 | Whirl, Prison, Jaws | Hold LB, press X, Y, B |
| The Drowned World (Naia) | R when it glows, Space skips the scene | Drown | Hold LB, press A |
| Strike (Corvin) | Q or a click, hold Q to go on | Blades | RT |
| Specials (Corvin) | 1, 2, 3 | Chain, Shadow, Feathers | Hold LB, press X, Y, B |
| Night of a Thousand Ravens (Corvin) | R when it glows, Space skips the scene | Ravens | Hold LB, press A |
| Walk slowly | C | Push gently | Push gently |
| Menu | Esc | Menu | Start |

## Phone controller

Open the game on a computer or TV and scan the code on the home screen. Or open `/controller.html` on the phone and type the 6-letter code.

The phone tries a direct link first (PeerJS). If the network blocks it, input goes through public MQTT relays, which adds some delay. Anyone who has the code can connect as the controller, one phone at a time.

Optional: for faster direct links on strict networks, add TURN details as environment variables in Vercel. The choices are listed at the top of `api/turn.js`.

## Where things are

| Path | What it does |
|---|---|
| `index.html`, `src/style.css`, `src/main.js` | Home screen, menus and start-up |
| `src/game.js` | Game loop, play and home, picture quality, saving your place |
| `src/shots.js`, `src/world/title.js` | The start screen: the giant letters, the hero on the Sky Blade, night to day |
| `src/input.js` | Keyboard, mouse, touch and gamepad |
| `src/remote.js`, `src/link.js` | Phone link, game side, and the shared connection code |
| `controller.html`, `src/controller.js`, `src/controller.css` | The phone controller page |
| `src/world/index.js` | Builds the world, in order |
| `src/world/state.js` | Shared state: player, input, settings |
| `src/world/ink.js`, `kit.js` | The comic look, and the shape-building helpers |
| `src/world/land.js` | Terrain, streets and bridges |
| `src/world/houses.js`, `shops.js`, `library.js`, `landmarks.js`, `streets.js` | The town |
| `src/world/trees.js`, `rootbridges.js`, `ships.js` | Great trees, root bridges, flying ships and sky |
| `src/world/hero.js`, `animation.js` | The main character |
| `src/world/walk.js` | Walking, swimming, gliding and the camera |
| `src/world/moves.js` | Holding an edge, climbing out of water, sitting |
| `src/deeds.js`, `src/deeds.css` | The fight buttons, on the game page and on the phone. A hero with `kit.fight` gets one for each entry in `DEEDS` |
| `src/world/skyblade.js` | The Sky Blade, the crescent of wind that Vayren surfs on |
| `src/heroes/rider.js`, `rider-fight.js`, `rider-fx.js`, `rider-sword.js` | Vayren's five abilities with the film of the Storm Shrine, what one sees of them, and the sword in his hand |
| `src/heroes/naia.js`, `naia-body.js`, `naia-hair.js`, `trident.js`, `naia-hold.js` | Naia, her trident and how she holds it |
| `src/heroes/naia-leap.js`, `naia-glider.js` | Her trident leap, and the hang glider whose keel is the trident |
| `src/heroes/naia-fight.js`, `naia-big.js`, `naia-water.js` | Her five abilities with the film of the Drowned World, the great shapes of water (breaker, whirlpool, ball, Leviathan, the sea), and drops, rings and streams |
| `src/heroes/naia-moves.js`, `public/naia-anim.json` | Her moves: the way of the trident, and her body, keyed by `tools/animation/naia.mjs`. Both run on the same frames |
| `src/fight/aim.js` | What lies under the small aim dot |
| `src/heroes/assassin-fight.js` | The assassin's five abilities, and the film of the great one |
| `src/fight/ink.js`, `ravens.js` | Ink strokes, feathers, sparks, darkness and ravens |
| `src/world/yard.js` | The training yard: everything that can be hit is in `FOES` |
| `public/assassin-fight.json` | His fighting moves: `tools/animation/poses.mjs` keys them, then `tools/animation/fight.mjs` lays Mixamo cuts over some |
| `public/rider-fight.json` | Vayren's moves with the sword, keyed by `tools/animation/rider.mjs` with `keyed.mjs`. It also adds `surf` to `hero-anim.json`: run it after `make.mjs` |
| `public/hero-anim.json` | All the character's motion, converted from Mixamo by `tools/animation` |

## Credits

The human bodies of the statues start from the MakeHuman base body (CC0). See `tools/statues`. The dragons, birds and the lava giant are sculpted in `tools/works`.
