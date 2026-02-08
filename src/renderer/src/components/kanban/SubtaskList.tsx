import { useState } from 'react'
import type { Subtask } from '@/types/ticket'
import { v4 as uuid } from 'uuid'

interface Props {
  subtasks: Subtask[]
  onChange: (subtasks: Subtask[]) => void
}

export default function SubtaskList({ subtasks, onChange }: Props): React.ReactElement {
  const [newTitle, setNewTitle] = useState('')

  const toggleSubtask = (id: string): void => {
    onChange(subtasks.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s)))
  }

  const removeSubtask = (id: string): void => {
    onChange(subtasks.filter((s) => s.id !== id))
  }

  const addSubtask = (): void => {
    if (!newTitle.trim()) return
    onChange([...subtasks, { id: uuid(), title: newTitle.trim(), completed: false }])
    setNewTitle('')
  }

  return (
    <div>
      <h4 className="mb-2 text-sm font-medium text-zinc-300">Subtasks</h4>
      <div className="flex flex-col gap-1">
        {subtasks.map((subtask) => (
          <div key={subtask.id} className="group flex items-center gap-2 rounded px-1 py-1 hover:bg-zinc-800/50">
            <input
              type="checkbox"
              checked={subtask.completed}
              onChange={() => toggleSubtask(subtask.id)}
              className="rounded border-zinc-600 bg-zinc-800"
            />
            <span
              className={`flex-1 text-sm ${
                subtask.completed ? 'text-zinc-600 line-through' : 'text-zinc-300'
              }`}
            >
              {subtask.title}
            </span>
            <button
              onClick={() => removeSubtask(subtask.id)}
              className="hidden rounded p-0.5 text-zinc-600 hover:text-zinc-400 group-hover:block"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-1">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addSubtask()}
          placeholder="Add subtask..."
          className="flex-1 rounded bg-zinc-800 px-2 py-1.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none"
        />
        <button
          onClick={addSubtask}
          disabled={!newTitle.trim()}
          className="rounded bg-zinc-800 px-2 py-1.5 text-xs text-zinc-400 hover:bg-zinc-700 disabled:opacity-50"
        >
          Add
        </button>
      </div>
    </div>
  )
}
