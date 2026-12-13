# Lantern Tide — dawn-to-dusk fishing: 3 spots × 4 hours × cast zones decide 12 species, nibble-vs-bite hook timing, telegraphed surge/tension reel fights, keep-or-release luck, catch log + logbook + tackle shop (rods/lines/lures change the cast)

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/akhmadabid123-source/makefun-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/akhmadabid123-source/makefun-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A lantern angler fishes one lake from dawn to midnight. The cover frame is the
whole game: dusk water, a bent rod and white line, an Ember Koi leaping on the
end of it, the catch counted in the HUD, and a catch log pricing the day.

## Systems

- **Spots and times that matter** — Reed Shallows, Lantern Pier and Deep
  Channel crossed with Dawn, Day, Dusk and Night and near/mid/far cast zones
  weight which of the 12 species can bite: Deep Lanternfish only deep, far and
  at night; the King of Reeds only far reeds at first or last light; Ember Koi
  under the pier lanterns at dusk.
- **A catch that needs reading** — nibbles lie and the real bite shows a "!"
  with a 0.85 s hook window. In the fight the fish telegraphs every surge
  ("IT WILL SURGE — EASE OFF!"): reel in the lull with tension in the green
  sweet zone to drain stamina, ease off through the surge or the line snaps,
  and keep some tension or the hook slips. A reading bot lands ~89% of fish;
  a mashing bot lands none.
- **Gear that changes the cast** — rods add reach (+18%/+38%), lines raise the
  tension cap (+25%/+55%), lures multiply rare fish (×1.7/×2.6) and speed
  bites, all bought with kept-fish coins in the tackle shop.
- **Keep or release** — keeping prices the day in the catch log; releasing
  raises rare-fish luck for the next cast. The logbook tracks best size per
  species with habitat hints for the ones still missing.
- **Feel and look** — four palettes of light (gold dawn, blue day, orange-
  purple dusk, navy night with crescent moon and lit lanterns), glitter paths
  on the water, species drawn from their own body plans (koi patches, catfish
  whiskers, glass pike, glowing lanternfish lure, reed crown), and an
  original WebAudio synth sound bank. No network, no libraries, no assets.

## Play

Serve `game/` over HTTP (ES modules) and open `index.html` in desktop Chrome:
hold SPACE/mouse to charge the cast, release to throw; 1–3 spot, Q/W/E/R hour,
K keep, R release, L log, B logbook, S shop, M mute.

## Layout

- `game/js/species.js` — the 12-fish book and rarity colours
- `game/js/world.js` — spots, hours, gear, cast zones, species weights
- `game/js/fight.js` — pure surge/tension fight rules (no DOM)
- `game/js/renderer.js` — canvas scene, HUD, log/book/shop panels
- `game/js/audio.js` — synthesized sound bank
- `game/js/main.js` — state, input, loop, screenshot staging
- `main.ts` + `vendor/makefun-game.ts` — dossier hand-in for make.fun

MIT licensed. An original game built for the make.fun fishing bounty.
