/** Talks to the CloudForge panel that shows this interface in a frame: its colour mode comes in, links to open go out. */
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

let announceReady: (() => void) | null = null
const readyParts = new Set<'events' | 'session'>()

/** Once the server's events arrive and the saved tabs are back, CloudForge brings its open architecture to the front. */
export function announceEditionReady(part: 'events' | 'session'): void {
  readyParts.add(part)
  if (readyParts.size === 2) {
    announceReady?.()
    announceReady = null
  }
}

export function installEditionHostBridge(): void {
  const host = window.parent
  const hostOrigin = window.location.ancestorOrigins?.[0]
  if (host === window || !hostOrigin) {
    return
  }
  announceReady = () => host.postMessage({ type: 'cloudforge-agents-ready' }, hostOrigin)
  const initial = asTheme(new URLSearchParams(window.location.search).get('theme'))
  const setTheme = initial ? followHostTheme(initial) : null
  window.addEventListener('message', (event) => {
    if (event.source !== host || event.data?.type !== 'cloudforge-agents-theme') {
      return
    }
    const theme = asTheme(event.data.theme)
    if (theme) {
      setTheme?.(theme)
    }
  })
  openLinksInHost(host, hostOrigin)
}
