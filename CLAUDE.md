# CLAUDE.md: Hull Down

A Longlight Interactive game. You run a state tank design bureau in Tarnovia
from the 1980s to today: design a tank against a weight limit, watch it at
trial, read the after-action report, fix it. An engineering game about
trade-offs.

- **Plan of record:** `docs/HULL-DOWN-PLAN.md`. Work through its staged PRs
  (section 14) in order. Do not start a later PR's features early.
- **Progress:** `docs/STATUS.md`. Add a line in every PR.
- **Names:** check `docs/NAMES.md` and section 8 of
  `.github/LONGLIGHT-STUDIO.md` before inventing any name.
- This file wins over the plan and the studio catalogue where they disagree.

## Working with Kelbo

- Kelbo is a beginner-plus coder who tests on his phone from the live site.
  End every task with a plain-language summary and how to test it on a phone.
- Use the name Kelbo only. No real name, initials or email anywhere.
- The plan pitches; Kelbo decides. Ask him about real design questions.
- **Always quote and ask before using Higgsfield or ElevenLabs**, including
  free generations. No explicit yes, no generation.
- Branch, PR, merge when checks pass. Never push to `main`. Keep PRs small
  enough to read on a phone.

## Stack

- TypeScript (strict), Vite (`base: './'`), Vitest, ESLint. No UI framework.
- Design office: 2D, plain DOM, SVG and canvas.
- Trials: three.js from npm, loaded only when a trial opens (from PR 4).
- Hosting: GitHub Pages from GitHub Actions. Merging into `main` deploys.
  A merge that changes `VERSION` also publishes a GitHub Release
  (`publish-release.yml`), with that version's `docs/STATUS.md` log line as notes.
  Live at `https://hulldown.longlight.games/` (the old
  `https://jxstrr0.github.io/Hull-Down/` address redirects there).
- No backend, accounts, ads or API keys. Analytics: the cookieless Cloudflare Web Analytics beacon at the end of `index.html`, which counts visits and load speed (Kelbo, 2026-11-12), and anonymous play counts (below).
- Anonymous play counts (1.12.0.0, Kelbo, 11 December 2026: the same as Prairie Engine Works). `src/ui/analytics.ts` (fixed values in `src/data/analytics.ts`) sends short notes to PostHog in its cookieless mode (nothing stored on the phone, no id, IP thrown away; no SDK, the file builds each POST itself): `$pageview` and `game_ready {load_s}` (`src/main.ts`), `game_started {how, first}` (the start screen's big button and extras, `src/ui/startScreen.ts`), `tender_decided {won, place, year}` (entering a tender, `src/office/bureauTab.ts`) and `$pageleave`, each with the version and seconds played. `clean()` lets through numbers, true or false and short plain words only: never send a save, a save or cloud code, a design's name or anything typed, and never add an id. Sent only from hulldown.longlight.games; off on itch.io and when the menu's Help and about, Play counts is Off (`hulldown.analytics`, "off" only while off; not a save key, never in a save code, slot, backup file or the cloud copy). No screen recordings. A new note or a new fact on one needs the studio's privacy page (`privacy.html` in `Jxstrr0/Kelbo.Website`) kept true. The numbers live in PostHog, never in this repo.
- The built page carries a Content-Security-Policy (1.8.6.3): `scripts/page-policy.mjs` writes it into `dist/index.html` after every build, with the page's own inline scripts allowed by fingerprint. The browser refuses anything not on it, so a new outside address, or a new kind of thing the page loads (WebAssembly, an outside font, a frame), must be added there in the same PR and played through at phone size. `npm run dev` has no policy; check such a change with `npm run build` and `npm run preview`.

## Folders

```
src/sim/      pure simulation: vehicle model, mobility, gunnery, hits, AI, career
src/data/     parts, materials, threats, tenders, tuning numbers, strings
src/office/   blueprint views and the design screen
src/render/   three.js trials
src/ui/       reports, career screens, menus
src/audio/    cues and engine
src/persist/  saves, save code, safety
art/          Blender scripts, audio build, third-party originals
scripts/      build checks and tools
tests/        Vitest tests
docs/         plan, NAMES.md, STATUS.md
```

## Start screen

One start screen layout in every Longlight Interactive game, each keeping its own look, opened on
every launch (1.11.0.0, Kelbo, 8 December 2026): `src/ui/startScreen.ts`, over the design office.
One big Continue (or Open the bureau on a first visit), this game's extras (Trials, The bureau,
and Challenge of the day, which switches the challenge on and opens it; the big button switches it off, and the sandbox too), then the shared row **Saves** (a dot from the menu's Saves card count), **Settings** (the ☰ menu)
and **Help**, in that order, and the studio line. No Supporter line while the game is unlisted.
Keep new start-screen buttons in the extras, never in the shared row.

## First shoot and feel (1.14.0.0, Kelbo, 22 December 2026)

A career that has not started opens on the coached night shoot (`src/ui/firstShoot.ts`), once a phone:
`hulldown.firstShoot` is this phone's own key, never in a save, a code or the cloud copy. It runs the real
range, and the sight it fits goes on the real drawing board. Stamps, jolts and buzzes are `src/ui/feel.ts`,
the decision read out is `src/ui/decisionMoment.ts`, styles `src/ui/feel.css`, numbers `src/data/feel.ts`:
looks, touch and sound only, never the sim, and off (jolt, buzz) with reduced motion. A new step of the
first-contract guide on the Bureau tab needs its section in `GUIDE_SECTIONS`.

## Rules for code

- `src/sim/` imports only from `src/sim/` and `src/data/`. No DOM, no
  three.js, no `Math.random`, no `Date.now`. Seeded RNG and a fixed time step
  only. ESLint and `tests/simPurity.test.ts` both enforce this.
- Use `src/sim/det.ts` for sin, cos, exp, log and pow inside the sim, so
  results match on every device.
- Every tuning number lives in a table in `src/data/`, never inline.
- Player-facing text lives in `src/data/strings.ts`.
- All sim models are game-level abstractions, not engineering data.
- Cloud backup (1.9.0.0, Kelbo, 8 December 2026): off until the player switches it on in Saves; then the `HD1:` code goes to `https://saves.longlight.games/v1/hulldown/` (`src/persist/cloud.ts`, the Worker's source in `Jxstrr0/Kelbo.Website` `.github/worker/saves.js`). The cloud code lives in `hulldown.cloud` only, never in a save, a code or a request body.
- Longlight Passport (1.13.0.0, Kelbo, 11 December 2026): `src/persist/passport.ts` keeps a stamp of headline numbers under `hulldown.passport` each time the bureau keeps the career, for the bridge page `public/passport-stamp.html`; the menu's Help and about row sends it by link. Numbers only, never a name or the seed, and never in a save, a code, a backup or the cloud copy. `src/passportStamp.ts` and the bridge page are the studio kit from `Jxstrr0/Kelbo.Website` `passport/kit/`: copy newer kits in unchanged, change only the page's stamp key.
- Saves are written through `src/persist/oneTab.ts`, which stops a tab that another has overtaken; a new key written whole from memory goes in its list. A button that wants a second tap takes the class `btn-armed` while it waits (`src/ui/twoTaps.ts` ignores a double tap), and every `input type="range"` is covered by `src/ui/sliders.ts`.
- Storage: localStorage keys start `hulldown.`, IndexedDB database
  `hulldown`, caches start `hulldown-`. Never touch anything outside that
  prefix. Save code prefix `HD1:`.
- Phone first, portrait first. Touch must work before a feature is done.
  Tap targets at least 44 px.
- The protection map must never rely on colour alone.

## Look

- "Olive steel" (1.15.0.0, Kelbo picked it, 22 December 2026). The office is
  army olive (`--paper` `#343b2a`, `--bar` `#272d1f`, plates `--plate` and
  `--raise`) with chalk text `#eeebdd`. Whatever is picked, and the one main
  button, turns chalk with dark ink. The drawing (`.office-top`) lies on a pale
  sheet `#e8e6d6`, or a blueprint `#12305a` (Menu, Display). Red `--pencil` and
  green `--stamp` are for results only. Every colour is a variable at the top of
  `src/style.css`; a pale piece resets the variables for what is inside it.
- Fonts, self-hosted: Big Shoulders Stencil (the name, the main button on the
  start screen, stamps), Archivo Narrow (headings, sentence case), Archivo (UI),
  Spline Sans Mono (numbers).
- 3D light is `src/render/daylight.ts` and `grass.ts`, numbers in
  `src/data/daylight.ts`; Medium and Low draw less. After changing them, the
  colours or the icon, run `node art/pictures/make.mjs` (start picture, link
  preview, icons).
- Studio pieces (splash, credit line, studio link) follow the Longlight brand
  exactly: the official logo files in `public/brand/`, Space Grotesk, and
  `© 2026 Kelbo / Longlight Interactive`. Never redraw or recolour the logo.

## Content rules

- No real countries, wars, vehicles, companies or insignia. No gore; crew are
  status icons ("out of action").
- Generic engineering terms are fine (smoothbore, ERA, APFSDS).
- Third-party assets: CC0 or CC BY only without asking Kelbo. Every file gets
  a line in `CREDITS.md`; a test fails the build otherwise.

## Versions

- Four numbers, Major.Minor.Patch.Build, in the root `VERSION` file. The build
  fails if it is not four numbers. Bump it in every PR.
- Shown in the page footer as `v0.1.0.0 · <commit> · <date>` so a fresh
  deploy is easy to spot.
- `package.json` keeps a three-part number that players never see.

## Commands

- `npm run dev`: local server
- `npm run test`: Vitest
- `npm run lint`: ESLint and type check
- `npm run sim`: balance check, rival bureaus bid for every tender
- `npm run build`: production build, then the service worker and the 3 MB
  first-load check

Run test, lint and build before pushing. CI (`deploy.yml`) runs the same
three on every PR; merge only when it is green.

## Reuse first, keep it lean

A preference, not a hard rule (Kelbo, 20 December 2026: fewer tokens spent and less code to look after).

- Before writing something new, look for what the repo already has: an existing helper, table or module, the language's standard library, or a built-in browser or platform feature.
- Add no new dependency, package, CDN script or outside service without a reason written in the PR.
- Make the smallest change that does the job. Don't refactor or tidy beyond the task.
- For bigger changes (a new feature, or edits across several files, not a one-liner), run `/simplify` on the diff before opening the PR.
