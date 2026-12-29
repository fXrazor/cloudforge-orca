import {
  applyCachedPluginAppTheme,
  applyDocumentTheme
} from '../../app-shell/appearance/document-theme'
import { editionHostTheme, getEditionHostTheme, setEditionHostTheme } from './edition-host-theme'
import { onEditionReady, onEditionWorkspace } from './edition-ready'
import { setEditionOwnAgents } from './edition-chat-agents'
import { CLOUDFORGE_EDITION_NAME, isCloudForgeEdition } from './orca-edition'

/** Talks to the CloudForge window that shows this interface in a frame: its theme comes in, links to open and the chosen project go out. */
const DARK_QUERY = '(prefers-color-scheme: dark)'

type HostTheme = 'dark' | 'light'

function asTheme(value: unknown): HostTheme | null {
  return value === 'dark' || value === 'light' ? value : null
}

/** A frame sees the colour mode of the computer, not of CloudForge, so "System" has to mean the panel around it. */
function followHostTheme(initial: HostTheme): (theme: HostTheme) => void {
  const native = window.matchMedia.bind(window)
  const list = new EventTarget()
  let current = initial
  Object.defineProperties(list, {
    matches: { get: () => current === 'dark' },
    media: { value: DARK_QUERY },
    onchange: { value: null, writable: true },
    addListener: {
      value: (listener: EventListener) => list.addEventListener('change', listener)
    },
    removeListener: {
      value: (listener: EventListener) => list.removeEventListener('change', listener)
    }
  })
  window.matchMedia = (query) =>
    // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: every MediaQueryList member is defined on it above.
    query === DARK_QUERY ? (list as MediaQueryList) : native(query)
  return (theme) => {
    if (theme === current) {
      return
    }
    current = theme
    list.dispatchEvent(
      Object.assign(new Event('change'), { matches: theme === 'dark', media: DARK_QUERY })
    )
  }
}

/** The colors come with the address, so the first paint has them. */
function readHostColors(value: unknown): Record<string, unknown> {
  try {
    const colors: unknown = typeof value === 'string' ? JSON.parse(value) : value
    return typeof colors === 'object' && colors !== null ? { ...colors } : {}
  } catch {
    return {}
  }
}

/** The app paints a theme once its settings have arrived. Until then this one stands, instead of a white page. */
function paintBeforeSettings(theme: HostTheme): void {
  applyDocumentTheme(theme, { disableTransitions: false })
  const host = getEditionHostTheme()
  if (host) {
    applyCachedPluginAppTheme(host)
  }
}

function outsideUrl(value: string | URL | undefined): string | null {
  try {
    const url = new URL(String(value ?? ''), window.location.href)
    return (url.protocol === 'https:' || url.protocol === 'http:') &&
      url.origin !== window.location.origin
      ? url.href
      : null
  } catch {
    return null
  }
}

/** The panel's sandbox blocks new windows, so web links are handed to it. It asks before it opens one. */
function openLinksInHost(host: Window, hostOrigin: string): void {
  const send = (url: string): void =>
    host.postMessage({ type: 'cloudforge-agents-open', url }, hostOrigin)
  const nativeOpen = window.open.bind(window)
  window.open = (url, target, features) => {
    const outside = outsideUrl(url)
    if (!outside) {
      return nativeOpen(url, target, features)
    }
    send(outside)
    return null
  }
  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null
    const outside = link instanceof HTMLAnchorElement ? outsideUrl(link.href) : null
    if (outside && !event.defaultPrevented) {
      event.preventDefault()
      send(outside)
    }
  })
}

function installEditionHostBridge(): void {
  const host = window.parent
  const hostOrigin = window.location.ancestorOrigins?.[0]
  if (host === window || !hostOrigin) {
    return
  }
  onEditionReady(() => host.postMessage({ type: 'cloudforge-agents-ready' }, hostOrigin))
  onEditionWorkspace((worktree) =>
    host.postMessage({ type: 'cloudforge-agents-place', worktree }, hostOrigin)
  )
  const search = new URLSearchParams(window.location.search)
  const initial = asTheme(search.get('theme'))
  const setTheme = initial ? followHostTheme(initial) : null
  if (initial) {
    setEditionHostTheme(editionHostTheme(initial, readHostColors(search.get('colors'))))
    paintBeforeSettings(initial)
  }
  window.addEventListener('message', (event) => {
    if (event.source !== host) {
      return
    }
    if (event.data?.type === 'cloudforge-agents-own') {
      setEditionOwnAgents(event.data.names)
    }
    if (event.data?.type !== 'cloudforge-agents-theme') {
      return
    }
    const theme = asTheme(event.data.theme)
    if (theme) {
      setEditionHostTheme(editionHostTheme(theme, readHostColors(event.data.colors)))
      setTheme?.(theme)
    }
  })
  openLinksInHost(host, hostOrigin)
}

export function installCloudForgeEdition(): void {
  if (!isCloudForgeEdition) {
    return
  }
  document.documentElement.dataset.edition = 'cloudforge'
  document.title = CLOUDFORGE_EDITION_NAME
  installEditionHostBridge()
}
