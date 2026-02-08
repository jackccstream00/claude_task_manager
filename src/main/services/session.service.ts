import fs from 'fs-extra'
import { join } from 'path'
import { createReadStream } from 'fs'
import { createInterface } from 'readline'
import { getClaudeProjectsDir } from '../utils/paths'
import { ProjectService } from './project.service'

export interface SessionData {
  id: string
  projectPath: string
  title: string
  summary: string
  timestamp: string
  messageCount: number
  totalTokens: number
  gitBranch?: string
}

/** Read first N lines of a file efficiently using readline */
async function readFirstLines(filePath: string, maxLines: number): Promise<string[]> {
  return new Promise((resolve) => {
    const lines: string[] = []
    const rl = createInterface({
      input: createReadStream(filePath, { encoding: 'utf-8' }),
      crlfDelay: Infinity
    })
    rl.on('line', (line) => {
      lines.push(line)
      if (lines.length >= maxLines) rl.close()
    })
    rl.on('close', () => resolve(lines))
    rl.on('error', () => resolve(lines))
  })
}

/** Count lines in a file efficiently */
async function countLines(filePath: string): Promise<number> {
  return new Promise((resolve) => {
    let count = 0
    const rl = createInterface({
      input: createReadStream(filePath, { encoding: 'utf-8' }),
      crlfDelay: Infinity
    })
    rl.on('line', () => count++)
    rl.on('close', () => resolve(count))
    rl.on('error', () => resolve(count))
  })
}

interface ParsedSession {
  slug?: string
  gitBranch?: string
  firstUserMessage?: string
  messageCount: number
  totalTokens: number
}

/** Parse a session JSONL file to extract metadata */
async function parseSessionFile(filePath: string): Promise<ParsedSession> {
  const result: ParsedSession = { messageCount: 0, totalTokens: 0 }

  // Read first 60 lines to find slug, branch, and first user message
  const lines = await readFirstLines(filePath, 60)

  for (const line of lines) {
    if (!line.trim()) continue
    try {
      const record = JSON.parse(line)

      // Extract slug from any record (it's on most records)
      if (record.slug && !result.slug) {
        result.slug = record.slug
      }

      // Extract git branch
      if (record.gitBranch && !result.gitBranch) {
        result.gitBranch = record.gitBranch
      }

      // Extract first user message as summary
      if (record.type === 'user' && record.message?.content && !result.firstUserMessage) {
        const content = typeof record.message.content === 'string'
          ? record.message.content
          : JSON.stringify(record.message.content)

        // Strip XML command tags if present
        const cleaned = content
          .replace(/<command-name>.*?<\/command-name>/gs, '')
          .replace(/<command-args>.*?<\/command-args>/gs, '')
          .replace(/<[^>]+>/g, '')
          .trim()

        if (cleaned.length > 0) {
          result.firstUserMessage = cleaned
        }
      }

      // Count user/assistant messages and tokens
      if (record.type === 'user') {
        result.messageCount++
      }
      if (record.type === 'assistant' && record.message?.usage) {
        result.messageCount++
        const usage = record.message.usage
        result.totalTokens += (usage.input_tokens || 0)
          + (usage.cache_creation_input_tokens || 0)
          + (usage.output_tokens || 0)
      }
    } catch {
      // Skip malformed lines
    }
  }

  // If we only read 60 lines, get approximate total line count for message estimate
  const totalLines = await countLines(filePath)
  if (totalLines > 60) {
    // Estimate: roughly 1 in 3 lines is a user or assistant message
    const ratio = result.messageCount / Math.min(lines.length, 60)
    result.messageCount = Math.round(totalLines * ratio)
  }

  return result
}

/** Convert slug to title case: "goofy-singing-stallman" → "Goofy Singing Stallman" */
function slugToTitle(slug: string): string {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export class SessionService {
  private projectService = new ProjectService()

  async list(projectId: string): Promise<SessionData[]> {
    const project = await this.projectService.get(projectId)
    if (!project) return []

    const claudeProjectsDir = getClaudeProjectsDir()
    if (!(await fs.pathExists(claudeProjectsDir))) return []

    // Convert repo path to Claude's directory naming convention
    const dirName = project.repoPath.replace(/\//g, '-')
    const sessionDir = join(claudeProjectsDir, dirName)

    if (!(await fs.pathExists(sessionDir))) return []

    const files = await fs.readdir(sessionDir)
    const jsonlFiles = files.filter((f) => f.endsWith('.jsonl'))

    // Sort by modification time (newest first) and limit to 20 most recent
    const fileStats = await Promise.all(
      jsonlFiles.map(async (file) => {
        const filePath = join(sessionDir, file)
        const stat = await fs.stat(filePath)
        return { file, filePath, mtime: stat.mtime }
      })
    )
    fileStats.sort((a, b) => b.mtime.getTime() - a.mtime.getTime())
    const recent = fileStats.slice(0, 20)

    // Parse each session file in parallel
    const sessions = await Promise.all(
      recent.map(async ({ file, filePath, mtime }) => {
        const id = file.replace('.jsonl', '')
        const parsed = await parseSessionFile(filePath)

        // Build title: prefer slug, fall back to truncated ID
        const title = parsed.slug
          ? slugToTitle(parsed.slug)
          : `Session ${id.slice(0, 8)}`

        // Build summary: first user message, truncated
        let summary = ''
        if (parsed.firstUserMessage) {
          summary = parsed.firstUserMessage.length > 200
            ? parsed.firstUserMessage.slice(0, 200) + '...'
            : parsed.firstUserMessage
        }

        const session: SessionData = {
          id,
          projectPath: project.repoPath,
          title,
          summary,
          timestamp: mtime.toISOString(),
          messageCount: parsed.messageCount,
          totalTokens: parsed.totalTokens,
          gitBranch: parsed.gitBranch
        }
        return session
      })
    )

    return sessions
  }

  async remove(projectId: string, sessionId: string): Promise<boolean> {
    const project = await this.projectService.get(projectId)
    if (!project) {
      console.error('[sessions:remove] project not found:', projectId)
      return false
    }

    const claudeProjectsDir = getClaudeProjectsDir()
    const dirName = project.repoPath.replace(/\//g, '-')
    const filePath = join(claudeProjectsDir, dirName, `${sessionId}.jsonl`)

    console.log('[sessions:remove] deleting:', filePath)

    if (await fs.pathExists(filePath)) {
      await fs.remove(filePath)
      console.log('[sessions:remove] deleted successfully')
      return true
    }

    console.error('[sessions:remove] file not found:', filePath)
    return false
  }
}
