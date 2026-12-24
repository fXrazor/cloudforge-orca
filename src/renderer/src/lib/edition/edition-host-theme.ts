import { useSyncExternalStore } from 'react'
import type { ITheme } from '@xterm/xterm'
import type { AppThemePaint } from '@/app-shell/appearance/document-theme'
import { hashThemeContent } from '@/lib/editor/appearance/plugin-monaco-theme'
import { browserColorProbe, type ColorProbe } from '../../../../shared/color/browser-color-probe'
import { mix, over, readableOn, rgbaToHex, type Rgba } from '../../../../shared/color/rgba-contrast'
import { completePluginAppThemeTokens } from '../../../../shared/plugins/artifacts/plugin-theme-artifact'
import type { PluginThemeTokenColorRule } from '../../../../shared/plugins/artifacts/plugin-theme-artifact'

/** CloudForge's workbench theme, shaped like a plugin theme so it passes the same contrast check. */
export type EditionHostTheme = AppThemePaint & {
  tokenColors: PluginThemeTokenColorRule[]
  terminal: ITheme
}

const MIN_TEXT_CONTRAST = 4.5

/** Theme token ← workbench color, by its VS Code name. */
const TOKEN_SOURCES = {
  '--sidebar': 'sideBar.background',
  '--sidebar-foreground': 'sideBar.foreground',
  '--popover': 'menu.background',
  '--popover-foreground': 'menu.foreground',
  '--accent': 'list.activeSelectionBackground',
  '--accent-foreground': 'list.activeSelectionForeground',
  '--primary': 'button.background',
  '--primary-foreground': 'button.foreground',
  '--border': 'panel.border',
  '--input': 'input.border',
  '--ring': 'focusBorder',
  '--text-link': 'textLink.foreground',
  '--editor-selection': 'editor.selectionBackground',
  '--tab-bar': 'editorGroupHeader.tabsBackground',
  '--tab-active': 'tab.activeBackground',
  '--tab-active-foreground': 'tab.activeForeground',
  '--tab-inactive-foreground': 'tab.inactiveForeground'
} as const

const ANSI = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'] as const

const capital = (name: string): string => `${name.charAt(0).toUpperCase()}${name.slice(1)}`

/** Null when the workbench sent no readable background and text; the built-in colors stay then. */
export function editionHostTheme(
  base: 'light' | 'dark',
  colors: Readonly<Record<string, unknown>>,
  probe: ColorProbe = browserColorProbe
): EditionHostTheme | null {
  const read = (name: string): Rgba | null => {
    const value = colors[name]
    return typeof value === 'string' ? probe(value) : null
  }
  const background = read('editor.background')
  const text = read('foreground') ?? read('editor.foreground')
  if (!background || !text) {
    return null
  }
  // Why flatten: workbench colors are often translucent, and the contrast check wants opaque ones.
  const flat = (name: string): string | undefined => {
    const color = read(name)
    return color ? rgbaToHex(over(color, background)) : undefined
  }
  const pick = (sources: Readonly<Record<string, string>>): Record<string, string> =>
    Object.fromEntries(
      Object.entries(sources).flatMap(([key, name]) => {
        const color = flat(name)
        return color ? [[key, color]] : []
      })
    )
  const foreground = over(text, background)
  const muted = mix(foreground, background, 7)
  const sidebar = over(read('sideBar.background') ?? background, background)
  const quiet = over(read('descriptionForeground') ?? mix(foreground, background, 70), background)
  const tokens = completePluginAppThemeTokens({
    '--background': rgbaToHex(background),
    '--foreground': rgbaToHex(foreground),
    '--muted': rgbaToHex(muted),
    '--muted-foreground': rgbaToHex(
      readableOn(quiet, [background, muted, sidebar], base === 'light', MIN_TEXT_CONTRAST)
    ),
    ...pick(TOKEN_SOURCES)
  })
  const terminal: ITheme = {
    background: rgbaToHex(background),
    foreground: rgbaToHex(foreground),
    ...pick({
      background: 'terminal.background',
      foreground: 'terminal.foreground',
      cursor: 'terminalCursor.foreground',
      selectionBackground: 'terminal.selectionBackground',
      ...Object.fromEntries(
        ANSI.flatMap((name) => [
          [name, `terminal.ansi${capital(name)}`],
          [`bright${capital(name)}`, `terminal.ansiBright${capital(name)}`]
        ])
      )
    })
  }
  return {
    id: 'cloudforge:workbench',
    revision: hashThemeContent(JSON.stringify({ base, tokens, terminal })),
    base,
    tokens,
    tokenColors: [],
    terminal
  }
}

let current: EditionHostTheme | null = null
const subscribers = new Set<() => void>()

export function setEditionHostTheme(theme: EditionHostTheme | null): void {
  if (theme?.revision === current?.revision) {
    return
  }
  current = theme
  for (const subscriber of subscribers) {
    subscriber()
  }
}

export function getEditionHostTheme(): EditionHostTheme | null {
  return current
}

function subscribe(onChange: () => void): () => void {
  subscribers.add(onChange)
  return () => {
    subscribers.delete(onChange)
  }
}

/** The workbench theme CloudForge shows this interface in; null in every other build. */
export function useEditionHostTheme(): EditionHostTheme | null {
  return useSyncExternalStore(subscribe, getEditionHostTheme, () => null)
}
