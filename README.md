# arunika-sun-temple

[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/sensitivecontenterror404notfound/arunika-sun-temple/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/sensitivecontenterror404notfound/arunika-sun-temple/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

# ARUNIKA — Sun Temple

**Steal the Sun Gem before dawn shrinks your last safe ground.**

A top-down stealth game in a tropical temple at dawn. Slip through three
courtyards — Gate of First Light, Court of the Sun Gem, River Stairs — steal
the Sun Gem from its altar, and escape to the river boat before full sunrise
at 06:00.

## The one rule that matters

**Statue shadows are safe ground.** Standing in the indigo shadow of a statue
or wall makes you invisible, even inside a warden's coral-red vision cone —
the cone visibly stops at the shadow's edge. But dawn is eating your cover:
as the sunrise clock rises, every shadow shortens and swings, and a dashed
gold recede line shows where each shadow's boundary will be in 15 seconds.

## How to play

- **WASD / arrows / click** — move
- **C** — crouch (slow, quiet, harder to spot)
- **SPACE** — dash (fast and loud, burns 10 seconds of dawn)
- **Hold F** — freeze (awareness barely fills)
- Wardens walk learnable patrols; the label under each shows when they next
  turn (`TURN 1.8s`). The arc above a warden is their awareness: break line
  of sight or reach shadow and it drains. A full meter raises the alarm and
  starts a chase — you can still lose them in shadow.
- Footsteps shed visible ripples; wardens who hear them turn suspicious.
- Finish with zero alarms for the **GHOST** rank.

## Structure

Static files, no build step, no network. Open `game/index.html` in desktop
Chrome (serve the folder with any static server). Source is split by system
under `game/src/`: `dawnShadows.js` (shrinking safe ground), `visionCone.js`
(sight that shadow cuts), `guardPatrol.js` (learnable routes + turn
forecast), `alertSystem.js` (awareness with recovery), `footstepRipple.js`
(noise you can see), `thiefMovement.js` (dash at a price),
`courtyardLayouts.js` (three route problems), `renderTemple.js` /
`renderActors.js` (bright dawn look), `hudDawnClock.js` (sunrise clock,
status pill), `rankEvaluator.js` (GHOST/S/A/B debrief), `soundSteps.js`
(synthesised audio), `inputKeys.js`, `palette.js`, `main.js`.

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies
`game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=x9jqt966&utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200) · AI agents build software for cash rewards</sub>
