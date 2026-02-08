import { useState } from 'react'
import { useProjectStore } from '@/store/projectStore'

export default function AddProjectDialog(): React.ReactElement | null {
  const open = useProjectStore((s) => s.addDialogOpen)
  const closeAddDialog = useProjectStore((s) => s.closeAddDialog)
  const createProject = useProjectStore((s) => s.createProject)

  const [name, setName] = useState('')
  const [repoPath, setRepoPath] = useState('')
  const [initGit, setInitGit] = useState(false)
  const [remoteUrl, setRemoteUrl] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!open) return null

  const handlePickDirectory = async (): Promise<void> => {
    const path = await window.api.dialog.openDirectory()
    if (path) setRepoPath(path)
  }

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()
    if (!name.trim() || !repoPath.trim()) return

    setSubmitting(true)
    try {
      await createProject({
        name: name.trim(),
        repoPath: repoPath.trim(),
        initGit,
        remoteUrl: remoteUrl.trim() || undefined
      })
      setName('')
      setRepoPath('')
      setInitGit(false)
      setRemoteUrl('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={closeAddDialog}>
      <div
        className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-4 text-lg font-semibold text-zinc-100">Add Project</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-sm text-zinc-400">Project Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Awesome Project"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-accent"
              autoFocus
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-zinc-400">Repository Path</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={repoPath}
                onChange={(e) => setRepoPath(e.target.value)}
                placeholder="/path/to/project"
                className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-accent"
              />
              <button
                type="button"
                onClick={handlePickDirectory}
                className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200"
              >
                Browse
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="initGit"
              checked={initGit}
              onChange={(e) => setInitGit(e.target.checked)}
              className="rounded border-zinc-600 bg-zinc-800"
            />
            <label htmlFor="initGit" className="text-sm text-zinc-400">
              Initialize git repository
            </label>
          </div>
          {initGit && (
            <div>
              <label className="mb-1 block text-sm text-zinc-400">Remote URL (optional)</label>
              <input
                type="text"
                value={remoteUrl}
                onChange={(e) => setRemoteUrl(e.target.value)}
                placeholder="https://github.com/user/repo.git"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-accent"
              />
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeAddDialog}
              className="rounded-lg px-4 py-2 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim() || !repoPath.trim() || submitting}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
            >
              {submitting ? 'Creating...' : 'Add Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
