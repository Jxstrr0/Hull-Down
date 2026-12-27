// A pretend cloud saves service for cloud.test.ts, answering as the real one does
// (Jxstrr0/Kelbo.Website, .github/worker/saves.js): one copy a code, the service's own
// time on every answer, and 409 with nothing written when the copy named by `over` is
// not the one up there.

export interface SavesService {
  fetch: (url: string, init: { method?: string; body?: string }) => Promise<Response>
  /** The copy held under a code. */
  held: (key: string) => { savedAt: number; code: string } | undefined
}

export function savesService(): SavesService {
  const rows = new Map<string, { savedAt: number; receivedAt: number; code: string }>()
  const reply = (body: unknown, status = 200): Promise<Response> => Promise.resolve(new Response(JSON.stringify(body), { status }))
  return {
    held: (key) => rows.get(key),
    fetch: (url, init) => {
      const key = url.slice(url.lastIndexOf('/') + 1)
      const had = rows.get(key)
      if (init.method !== 'PUT') return had ? reply(had) : reply({ error: 'no save for this code' }, 404)
      const { savedAt, code, over } = JSON.parse(init.body!) as { savedAt: number; code: string; over?: number }
      if (had?.code === code) return reply({ ok: true, receivedAt: had.receivedAt, unchanged: true })
      if (over !== undefined && over !== (had?.receivedAt ?? 0)) return reply({ error: 'another copy is there', receivedAt: had?.receivedAt ?? 0 }, 409)
      const receivedAt = Date.now()
      rows.set(key, { savedAt, receivedAt, code })
      return reply({ ok: true, savedAt, receivedAt })
    },
  }
}
