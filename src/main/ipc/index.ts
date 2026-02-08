import { registerProjectHandlers } from './projects.ipc'
import { registerTicketHandlers } from './tickets.ipc'
import { registerTerminalHandlers } from './terminals.ipc'
import { registerSessionHandlers } from './sessions.ipc'
import { registerConfigHandlers } from './config.ipc'

export function registerAllHandlers(): void {
  registerProjectHandlers()
  registerTicketHandlers()
  registerTerminalHandlers()
  registerSessionHandlers()
  registerConfigHandlers()
}
