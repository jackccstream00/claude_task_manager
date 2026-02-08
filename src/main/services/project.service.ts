import { v4 as uuid } from 'uuid'
import { DataStore } from './data-store'
import { getProjectDir, getProjectFilePath, getProjectsDir, getTicketsDir } from '../utils/paths'
import { DEFAULT_COLUMNS } from '../utils/constants'
import { initGitRepo } from '../utils/git'
import { HookService } from './hook.service'
import { ClaudeMdService } from './claudemd.service'
import fs from 'fs-extra'

export interface ProjectData {
  id: string
  name: string
  repoPath: string
  columns: string[]
  hookConfig: {
    enabled: boolean
    webhookPort: number
  }
  notificationConfig: {
    visual: boolean
    sound: boolean
    system: boolean
  }
  createdAt: string
  updatedAt: string
}

interface CreateProjectInput {
  name: string
  repoPath: string
  initGit?: boolean
  remoteUrl?: string
}

export class ProjectService {
  private store = new DataStore()
  private hookService = new HookService()
  private claudeMdService = new ClaudeMdService()

  async list(): Promise<ProjectData[]> {
    const projectsDir = getProjectsDir()
    await this.store.ensureDir(projectsDir)
    const dirs = await fs.readdir(projectsDir)
    const projects: ProjectData[] = []

    for (const dir of dirs) {
      const filePath = getProjectFilePath(dir)
      if (await this.store.exists(filePath)) {
        const data = await this.store.read<ProjectData>(filePath)
        if (data.id) projects.push(data)
      }
    }

    return projects.sort((a, b) => a.name.localeCompare(b.name))
  }

  async get(id: string): Promise<ProjectData | null> {
    const filePath = getProjectFilePath(id)
    if (!(await this.store.exists(filePath))) return null
    return this.store.read<ProjectData>(filePath)
  }

  async create(input: CreateProjectInput): Promise<ProjectData> {
    const id = uuid()
    const now = new Date().toISOString()

    const project: ProjectData = {
      id,
      name: input.name,
      repoPath: input.repoPath,
      columns: DEFAULT_COLUMNS,
      hookConfig: {
        enabled: true,
        webhookPort: 7483
      },
      notificationConfig: {
        visual: true,
        sound: true,
        system: true
      },
      createdAt: now,
      updatedAt: now
    }

    await this.store.ensureDir(getProjectDir(id))
    await this.store.ensureDir(getTicketsDir(id))
    await this.store.write(getProjectFilePath(id), project)

    // Optionally init git repo
    if (input.initGit) {
      await initGitRepo(input.repoPath, input.remoteUrl)
    }

    // Inject hooks and CLAUDE.md rules
    try {
      await this.hookService.inject(input.repoPath)
      await this.claudeMdService.inject(input.repoPath)
    } catch (err) {
      console.error('Failed to inject hooks/CLAUDE.md:', err)
    }

    return project
  }

  async update(id: string, data: Partial<ProjectData>): Promise<ProjectData | null> {
    const existing = await this.get(id)
    if (!existing) return null

    const updated = {
      ...existing,
      ...data,
      id, // prevent id override
      updatedAt: new Date().toISOString()
    }

    await this.store.write(getProjectFilePath(id), updated)
    return updated
  }

  async remove(id: string): Promise<void> {
    // Clean up hooks before removing
    const project = await this.get(id)
    if (project) {
      try {
        await this.hookService.remove(project.repoPath)
        await this.claudeMdService.remove(project.repoPath)
      } catch {
        // Best effort cleanup
      }
    }
    const projectDir = getProjectDir(id)
    await this.store.remove(projectDir)
  }
}
