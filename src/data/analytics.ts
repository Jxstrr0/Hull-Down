// Anonymous play counts (1.12.0.0): the fixed values src/ui/analytics.ts works from.
// The same PostHog project and the same rules as Prairie Engine Works.
export const ANALYTICS = {
  /** PostHog's public project token: it can only send notes, never read them. */
  token: 'phc_pu8YscfDveLzvjrL9YFFZUVsnMKpKj5unJZwBQKvpbAP',
  /** Where a batch of notes goes, one POST built by the game itself (no SDK). */
  url: 'https://us.i.posthog.com/i/v0/e/',
  /** Notes are sent only from the live game. */
  host: 'hulldown.longlight.games',
  /** "off" on this phone once the player switches play counts off. Not a save key. */
  key: 'hulldown.analytics',
  /** Notes go out together this long after the first one is queued. */
  waitMs: 1500,
  /** At most this many notes a visit, so a loop can never flood the plan. */
  maxNotes: 400,
  /** itch.io and its file hosts: never counted there. */
  itch: /(^|\.)(itch\.zone|itch\.io|hwcdn\.net)$/,
  /** The kind of device, the system and the browser, read from the browser's own description: first match wins. */
  devices: [
    [/iPad|Tablet/i, 'Tablet'],
    [/Mobi|iPhone|iPod|Android/i, 'Mobile'],
  ] as [RegExp, string][],
  otherDevice: 'Desktop',
  systems: [
    [/iPhone|iPad|iPod/, 'iOS'],
    [/Android/, 'Android'],
    [/Windows/, 'Windows'],
    [/CrOS/, 'Chrome OS'],
    [/Mac OS X/, 'Mac OS X'],
    [/Linux/, 'Linux'],
  ] as [RegExp, string][],
  browsers: [
    [/Edg\//, 'Microsoft Edge'],
    [/Firefox\/|FxiOS/, 'Firefox'],
    [/Chrome\/|CriOS/, 'Chrome'],
    [/Safari\//, 'Safari'],
  ] as [RegExp, string][],
} as const
