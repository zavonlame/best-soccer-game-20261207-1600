# Lantern League: Harbor Cup

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/zavonlame/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/zavonlame/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

A 7-a-side top-down soccer game for the make.fun bounty
[best-soccer-game-20261207-1600](https://make.fun/bounty/best-soccer-game-20261207-1600):
the Harbor Lanterns against the Ember Rovers under the harbour floodlights.

Pass, slip a through ball, press to win it back, and hold your shot to watch
it rise past a diving keeper. Sprinting drains stamina, the crowd bounces and
flashes when the ball crosses the line, and a full match runs two halves with
throw-ins, corners, goal kicks, fouls, half time and a full-time result.

Controls: WASD or arrows to move, Shift to sprint, J to pass, K for a through
ball, hold L or Space to charge a shot, X to tackle, Q to switch player,
click a teammate to pass there, P to pause, 1/2/3 for difficulty.

The game is static files under `game/` with no build step and no network
requests. Serve that folder with any static HTTP server and open it in desktop
Chrome. `node main.ts` hands the entry in: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`.
