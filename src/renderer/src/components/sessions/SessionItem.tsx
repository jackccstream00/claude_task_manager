import { formatDistanceToNow } from 'date-fns'
import type { Session } from '@/types/session'

interface Props {
  session: Session
  onResume: (sessionId: string) => void
  onDelete: (sessionId: string) => void
}

function formatTokens(tokens: number): string {
  if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(1)}M`
  if (tokens >= 1_000) return `${(tokens / 1_000).toFixed(0)}k`
  return `${tokens}`
}

export default function SessionItem({ session, onResume, onDelete }: Props): React.ReactElement {
  return (
    <div className="group rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5 hover:border-zinc-700 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-zinc-200 leading-tight">
          {session.title}
        </p>
        <div className="flex shrink-0 items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onDelete(session.id)}
            className="rounded p-1 text-zinc-600 hover:bg-red-500/10 hover:text-red-400"
            title="Delete session"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
          <button
            onClick={() => onResume(session.id)}
            className="rounded bg-zinc-800 px-2.5 py-1 text-xs text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200"
          >
            Resume
          </button>
        </div>
      </div>

      {session.summary && (
        <p className="mt-1 text-xs text-zinc-500 line-clamp-2 leading-relaxed">
          {session.summary}
        </p>
      )}

      <div className="mt-1.5 flex items-center gap-2 text-[11px] text-zinc-600">
        <span>{formatDistanceToNow(new Date(session.timestamp), { addSuffix: true })}</span>
        {session.gitBranch && session.gitBranch !== 'HEAD' && (
          <>
            <span>·</span>
            <span>{session.gitBranch}</span>
          </>
        )}
        {session.messageCount > 0 && (
          <>
            <span>·</span>
            <span>{session.messageCount} msgs</span>
          </>
        )}
        {session.totalTokens > 0 && (
          <>
            <span>·</span>
            <span>{formatTokens(session.totalTokens)} tokens</span>
          </>
        )}
      </div>
    </div>
  )
}
