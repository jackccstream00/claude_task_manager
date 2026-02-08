import yaml from 'js-yaml'
import fs from 'fs-extra'
import { dirname } from 'path'

export class DataStore {
  async read<T = Record<string, unknown>>(filePath: string): Promise<T> {
    try {
      const exists = await fs.pathExists(filePath)
      if (!exists) return {} as T
      const content = await fs.readFile(filePath, 'utf-8')
      if (!content.trim()) return {} as T
      return (yaml.load(content) as T) ?? ({} as T)
    } catch {
      return {} as T
    }
  }

  async write(filePath: string, data: unknown): Promise<void> {
    await fs.ensureDir(dirname(filePath))
    const content = yaml.dump(data, { indent: 2, lineWidth: 120 })
    await fs.writeFile(filePath, content, 'utf-8')
  }

  async exists(filePath: string): Promise<boolean> {
    return fs.pathExists(filePath)
  }

  async remove(filePath: string): Promise<void> {
    await fs.remove(filePath)
  }

  async ensureDir(dirPath: string): Promise<void> {
    await fs.ensureDir(dirPath)
  }
}
