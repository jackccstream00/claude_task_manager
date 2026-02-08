export type HookEventType =
  | 'Notification'
  | 'Stop'
  | 'SessionStart'
  | 'PostToolUse'

export interface HookPayload {
  type: HookEventType
  session_id: string
  cwd: string
  timestamp: string

  // Notification-specific
  notification_type?: 'permission_prompt' | 'idle_prompt' | 'elicitation_dialog'
  message?: string

  // Stop-specific
  stop_reason?: string

  // PostToolUse-specific
  tool_name?: string
  tool_input?: Record<string, unknown>
  tool_output?: string
}

export interface WebhookConfig {
  port: number
  token: string
}
