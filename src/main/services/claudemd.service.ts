import fs from 'fs-extra'
import { join } from 'path'

const MARKER_START = '<!-- claude-task-manager:start -->'
const MARKER_END = '<!-- claude-task-manager:end -->'

const STATUS_TEMPLATE = `
${MARKER_START}
## Project Status Reporting

After completing significant work or encountering issues, update the file \`.claude/project-status.yaml\` with:

\`\`\`yaml
status: working  # idle | working | blocked | done
current_task: "Brief description of what you're doing"
completed_tasks:
  - "Task 1 description"
  - "Task 2 description"
errors: []  # List any errors encountered
\`\`\`

This helps the task manager dashboard track your progress.
${MARKER_END}
`.trim()

export class ClaudeMdService {
  async inject(repoPath: string): Promise<void> {
    const claudeMdPath = join(repoPath, 'CLAUDE.md')

    let content = ''
    if (await fs.pathExists(claudeMdPath)) {
      content = await fs.readFile(claudeMdPath, 'utf-8')
    }

    // Remove any existing section
    content = this.removeSection(content)

    // Append the section
    content = content.trimEnd() + '\n\n' + STATUS_TEMPLATE + '\n'

    await fs.writeFile(claudeMdPath, content, 'utf-8')
  }

  async remove(repoPath: string): Promise<void> {
    const claudeMdPath = join(repoPath, 'CLAUDE.md')
    if (!(await fs.pathExists(claudeMdPath))) return

    let content = await fs.readFile(claudeMdPath, 'utf-8')
    content = this.removeSection(content)
    await fs.writeFile(claudeMdPath, content, 'utf-8')
  }

  private removeSection(content: string): string {
    const startIdx = content.indexOf(MARKER_START)
    const endIdx = content.indexOf(MARKER_END)
    if (startIdx === -1 || endIdx === -1) return content

    const before = content.slice(0, startIdx).trimEnd()
    const after = content.slice(endIdx + MARKER_END.length).trimStart()

    return before + (after ? '\n\n' + after : '\n')
  }
}
