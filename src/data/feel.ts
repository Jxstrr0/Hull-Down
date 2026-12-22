// Timings and sizes for the moments that matter (src/ui/feel.ts) and the
// coached first night shoot (src/ui/firstShoot.ts). Looks and sound only: the
// sim never reads these.

export const FEEL = {
  /** How long a stamp stays over the picture (matches the animation in feel.css), ms. */
  stampMs: 2200,
  /** How long the picture jolts, ms. */
  joltMs: 320,
  /** How far it jolts, px: when the watched tank fires, when a round lands, and when something breaks. */
  joltPx: { fire: 6, land: 3, break: 9 },
  /** How long a phone buzzes, ms. */
  buzzMs: { fire: 18, land: 28, break: 60, stamp: 40 },
  /** In a battle, only a sound this near (its loudness, 0 to 1) jolts the picture. */
  nearGain: 0.75,
  /** The way on waits this long after a shoot ends, so the result is seen first, ms. */
  holdMs: 1100,
  /** The army reads its order of merit from the bottom: this long for each bid, then a pause before the stamp, ms. */
  bidMs: 650,
  verdictMs: 900,
} as const

/** The coached first shoot: the Type 1 at night with its old sight, then again with the one picked here. */
export const FIRST_SHOOT = {
  sight: 'imageIntensifier',
  /** The picture stands still this long before each shoot starts, so its first line can be read, ms. */
  introMs: 2600,
  againMs: 1100,
} as const
