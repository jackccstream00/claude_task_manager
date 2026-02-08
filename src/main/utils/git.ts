import simpleGit from 'simple-git'

export async function initGitRepo(path: string, remoteUrl?: string): Promise<void> {
  const git = simpleGit(path)
  const isRepo = await git.checkIsRepo()

  if (!isRepo) {
    await git.init()
  }

  if (remoteUrl) {
    const remotes = await git.getRemotes()
    if (!remotes.find((r) => r.name === 'origin')) {
      await git.addRemote('origin', remoteUrl)
    }
  }
}

export async function getCurrentBranch(path: string): Promise<string | null> {
  try {
    const git = simpleGit(path)
    const branch = await git.revparse(['--abbrev-ref', 'HEAD'])
    return branch.trim()
  } catch {
    return null
  }
}
