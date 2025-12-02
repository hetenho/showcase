import { createServer, InlineConfig } from 'vite'

let started = false
let stopFn: (() => Promise<void>) | null = null

export async function ensureViteServer(): Promise<{ url: string; stop: () => Promise<void> }> {
  if (started && stopFn) return { url: 'http://localhost:5173', stop: stopFn }
  const config: InlineConfig = {
    server: { port: 0, strictPort: false },
    logLevel: 'error',
  }
  const server = await createServer(config)
  await server.listen()
  await server.printUrls()
  let url = server.resolvedUrls?.local?.[0]
  if (!url) {
    const addr = server?.httpServer?.address()
    const port = typeof addr === 'object' && addr ? (addr as any).port : 5173
    url = `http://localhost:${port}/`
  }
  started = true
  stopFn = async () => {
    await server.close()
    started = false
    stopFn = null
  }
  return { url, stop: stopFn }
}


