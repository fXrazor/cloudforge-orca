let announceReady: (() => void) | null = null
const readyParts = new Set<'events' | 'session'>()

export function onEditionReady(announce: () => void): void {
  announceReady = announce
}

let announceWorkspace: ((worktreeId: string) => void) | null = null

export function onEditionWorkspace(announce: (worktreeId: string) => void): void {
  announceWorkspace = announce
}

/** CloudForge opens the canvas of the project that is chosen here. */
export function announceEditionWorkspace(worktreeId: string): void {
  announceWorkspace?.(worktreeId)
}

/** Once the server's events arrive and the saved tabs are back, CloudForge brings its open architecture to the front. */
export function announceEditionReady(part: 'events' | 'session'): void {
  readyParts.add(part)
  if (readyParts.size === 2) {
    announceReady?.()
    announceReady = null
  }
}
