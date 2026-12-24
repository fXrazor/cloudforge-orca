let announceReady: (() => void) | null = null
const readyParts = new Set<'events' | 'session'>()

export function onEditionReady(announce: () => void): void {
  announceReady = announce
}

/** Once the server's events arrive and the saved tabs are back, CloudForge brings its open architecture to the front. */
export function announceEditionReady(part: 'events' | 'session'): void {
  readyParts.add(part)
  if (readyParts.size === 2) {
    announceReady?.()
    announceReady = null
  }
}
