import express from 'express'
import { v4 as uuid } from 'uuid'
import { handleHookEvent } from './handlers'
import type { HookPayload, WebhookConfig } from './types'
import type { Server } from 'http'

let server: Server | null = null
let config: WebhookConfig | null = null

export function getWebhookConfig(): WebhookConfig | null {
  return config
}

export function startWebhookServer(port: number): WebhookConfig {
  const token = uuid()
  config = { port, token }

  const app = express()
  app.use(express.json({ limit: '1mb' }))

  app.post('/hook', (req, res) => {
    console.log('[webhook] POST /hook received, type:', req.body?.type)

    const queryToken = req.query.token as string
    if (queryToken !== config?.token) {
      console.log('[webhook] Invalid token, rejecting')
      res.status(401).json({ error: 'Invalid token' })
      return
    }

    const payload = req.body as HookPayload
    console.log('[webhook] Processing event:', payload.type, 'cwd:', payload.cwd)
    handleHookEvent(payload).catch((err) => {
      console.error('Hook handler error:', err)
    })

    res.json({ ok: true })
  })

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  const httpServer = app.listen(port, '127.0.0.1')

  httpServer.on('listening', () => {
    console.log(`Webhook server listening on http://127.0.0.1:${port}`)
  })

  httpServer.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`Port ${port} in use, trying ${port + 1}...`)
      httpServer.close()
      config!.port = port + 1
      const retryServer = app.listen(port + 1, '127.0.0.1')
      retryServer.on('listening', () => {
        console.log(`Webhook server listening on http://127.0.0.1:${port + 1}`)
      })
      retryServer.on('error', (retryErr: NodeJS.ErrnoException) => {
        console.error('Webhook server failed to start:', retryErr.message)
      })
      server = retryServer
    } else {
      console.error('Webhook server error:', err.message)
    }
  })

  server = httpServer
  return config
}

export function stopWebhookServer(): void {
  server?.close()
  server = null
  config = null
}
