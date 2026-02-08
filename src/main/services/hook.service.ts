import fs from 'fs-extra'
import { join } from 'path'
import { HOOK_MARKER } from '../utils/constants'
import { getWebhookConfig } from '../webhook/server'

interface HookCommand {
  type: string
  command: string
}

interface HookGroup {
  matcher?: Record<string, unknown>
  hooks: HookCommand[]
}

interface HookSettings {
  hooks?: Record<string, HookGroup[]>
  [key: string]: unknown
}

export class HookService {
  async inject(repoPath: string): Promise<void> {
    const config = getWebhookConfig()
    if (!config) return

    const settingsPath = join(repoPath, '.claude', 'settings.local.json')
    await fs.ensureDir(join(repoPath, '.claude'))

    let settings: HookSettings = {}
    if (await fs.pathExists(settingsPath)) {
      try {
        settings = await fs.readJson(settingsPath)
      } catch {
        settings = {}
      }
    }

    if (!settings.hooks) {
      settings.hooks = {}
    }

    const curlCmd = `cat /dev/stdin | curl -s -X POST http://127.0.0.1:${config.port}/hook?token=${config.token} -H 'Content-Type: application/json' -d @- ${HOOK_MARKER}`

    // New hook format: each event -> array of { matcher?, hooks: [{type, command}] }
    const hookDefs: { event: string }[] = [
      { event: 'Notification' },
      { event: 'Stop' },
      { event: 'SessionStart' },
      { event: 'PostToolUse' }
    ]

    for (const def of hookDefs) {
      if (!settings.hooks[def.event]) {
        settings.hooks[def.event] = []
      }

      // Remove any existing task manager hook groups
      settings.hooks[def.event] = settings.hooks[def.event].filter(
        (group) => !group.hooks?.some((h) => h.command?.includes(HOOK_MARKER))
      )

      // Add our hook group
      settings.hooks[def.event].push({
        hooks: [{ type: 'command', command: curlCmd }]
      })
    }

    await fs.writeJson(settingsPath, settings, { spaces: 2 })
  }

  async remove(repoPath: string): Promise<void> {
    const settingsPath = join(repoPath, '.claude', 'settings.local.json')
    if (!(await fs.pathExists(settingsPath))) return

    let settings: HookSettings = {}
    try {
      settings = await fs.readJson(settingsPath)
    } catch {
      return
    }

    if (!settings.hooks) return

    for (const eventKey of Object.keys(settings.hooks)) {
      settings.hooks[eventKey] = settings.hooks[eventKey].filter(
        (group) => !group.hooks?.some((h) => h.command?.includes(HOOK_MARKER))
      )
      if (settings.hooks[eventKey].length === 0) {
        delete settings.hooks[eventKey]
      }
    }

    if (Object.keys(settings.hooks).length === 0) {
      delete settings.hooks
    }

    await fs.writeJson(settingsPath, settings, { spaces: 2 })
  }
}
