import { useSyncExternalStore } from 'react'

let own: readonly string[] = []
const watchers = new Set<() => void>()

/** The names of the agents a person added in CloudForge, from the panel around this window. */
export function setEditionOwnAgents(names: unknown): void {
  own = Array.isArray(names)
    ? names.filter((name): name is string => typeof name === 'string').slice(0, 50)
    : []
  watchers.forEach((watcher) => watcher())
}

const watch = (watcher: () => void): (() => void) => {
  watchers.add(watcher)
  return () => watchers.delete(watcher)
}

export function useEditionOwnAgents(): readonly string[] {
  return useSyncExternalStore(watch, () => own)
}
