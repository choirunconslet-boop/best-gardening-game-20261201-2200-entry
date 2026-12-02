[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/choirunconslet-boop/best-gardening-game-20261201-2200-entry/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/choirunconslet-boop/best-gardening-game-20261201-2200-entry/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

# Petal Patch — Kebun Empat Musim

A complete, original gardening game for the [make.fun "Make the best gardening game" bounty](https://make.fun/c/best-gardening-game-20261201-2200). Static files, no build step, no network requests — open `game/index.html` in desktop Chrome and play with keyboard and mouse.

## The game

You inherit a 24-plot garden and 28 days — four seasons of seven days — to turn 40 coins into 300. Plant, water, harvest, and read the season: every season pays +50% for one favourite crop, so the real choice is what to plant now versus what the coming season rewards.

- **4 original crops** on different schedules: Wortel Kilat (1 day, cheap and fast), Tomat Mentari (2 days, summer bonus), Stroberi Embun (2 days, spring bonus), Labu Raksasa (3 days, autumn bonus).
- **Water that carries between days**: a plot watered twice holds moisture for two dawns; a thirsty crop simply does not grow.
- **A watering can with a real limit**: 10 units, refilled free at the well — the constraint is the trip, not the price.
- **Weeds and caterpillars** appear overnight; clear weeds with the shovel, click caterpillars away before they eat a growth stage.
- **Win/lose**: reach 300 coins by the end of day 28, or go broke with no seeds and no crops. Season goals (60 / 140 / 220 / 300) track the campaign.
- **Controls**: mouse for everything; `1–4` pick seeds, `Q` watering can, `E` harvest, `X` shovel, `R` refill at the well, `Space` end the day, `M` mute. Synthesised WebAudio sounds, no audio files.

## Play it

```sh
# serve game/ with any static server, then open it in desktop Chrome
cd game && python3 -m http.server 8080
```

Screenshots are staged with `?shot=garden|plant|harvest|winter` (see `shots.json`); each is a real render of this code.

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page, one canvas
- `game/src/crops.js` — crop and season definitions
- `game/src/garden.js` — garden state and rules
- `game/src/layout.js` — screen geometry shared by renderer and input
- `game/src/render.js` — everything drawn on the canvas
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesised sounds
- `game/src/shots.js` — deterministic screenshot staging
- `game/src/main.js` — bootstrap and game loop
- `main.ts` — the hand-in program
- `vendor/makefun-game.ts` — the kit's library, copied unchanged

## License

MIT — see `LICENSE`.
