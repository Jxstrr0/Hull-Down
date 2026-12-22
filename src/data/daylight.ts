// The light the 3D views are lit with, and the grain on the ground. Looks
// only: no result changes, by day or by night.
import type { TierId } from './graphics'

export interface Weather {
  /** The sky at the top, and at the skyline, where the haze takes its colour from. */
  high: string
  low: string
  /** Thin cloud drawn over the sky: its colour and how much of it there is. */
  cloud: string
  cloudShare: number
  sun: string
  sunStrength: number
  /** Light from the whole sky, and what bounces up off the ground. */
  sky: string
  ground: string
  skyStrength: number
  /** Where the sun stands, from whatever the picture is of. */
  from: { x: number; y: number; z: number }
}

export const DAYLIGHT = {
  /** A clear late afternoon on the range: a low warm sun, blue in the shade. */
  day: {
    high: '#4f86b4', low: '#dfdccb', cloud: '#fbf5e6', cloudShare: 0.5,
    sun: '#ffdfae', sunStrength: 4.2, sky: '#b9d0e2', ground: '#7d7452', skyStrength: 1.7,
    from: { x: -34, y: 30, z: 30 },
  },
  night: {
    high: '#101724', low: '#2c3a4d', cloud: '#40506a', cloudShare: 0.4,
    sun: '#a9c4ea', sunStrength: 1.3, sky: '#566a8a', ground: '#2a2e2a', skyStrength: 1.25,
    from: { x: -30, y: 42, z: 26 },
  },
  /** Shadows: the picture they are drawn into for each tier (0 is none), and the ground they cover round the tank. */
  shadow: { px: { high: 2048, medium: 1024, low: 0 } satisfies Record<TierId, number>, reachM: 34, farM: 160, bias: -0.0006, normalBias: 0.05 },
  /** Patches of lighter and darker ground: big ones, and grit close up. */
  grain: { patchM: 19, gritM: 0.9, patchShare: 0.2, gritShare: 0.14, warm: '#9a8a58', warmShare: 0.12 },
  /**
   * Grass on the open ground: `count` tufts for each tier in a square `spanM` across that keeps up with the
   * tank. Each is `highM` tall, some `spread` shorter, and shrinks away towards the edge of the square.
   */
  grass: {
    count: { high: 7000, medium: 2600, low: 0 } satisfies Record<TierId, number>,
    spanM: 70, highM: 0.3, wideM: 0.26, spread: 0.65, seed: 811, foot: '#6d7345', tip: '#9ba05c',
  },
} as const satisfies { day: Weather; night: Weather } & Record<string, unknown>
