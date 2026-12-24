import { installEditionHostBridge } from './edition-host-bridge'

/** Set by the web build for the interface CloudForge shows beside its canvas; every other build is plain Orca. */
export const isCloudForgeEdition =
  typeof ORCA_EDITION !== 'undefined' && ORCA_EDITION === 'cloudforge'

export const CLOUDFORGE_EDITION_NAME = 'CloudForge Agents'
/** CloudForge ships its own OpenCode 2 build, which its launcher sets as the `opencode2` command. */
export const CLOUDFORGE_AGENT_NAME = 'CloudForge Agent'

/** Product name only: the lowercase `orca` command, links and file names stay as they are. */
export function editionText(text: string): string {
  return isCloudForgeEdition
    ? text
        .replace(/\b([Aa])n (?=(?:Orca|ORCA)\b)/g, '$1 ')
        .replace(/\b(?:Orca|ORCA)\b/g, CLOUDFORGE_EDITION_NAME)
    : text
}

/** Bots are Orca's always-on helpers. CloudForge starts without them; the switch in Settings stays. */
export function editionSettings<T extends { botsEnabled?: boolean }>(defaults: T): T {
  return isCloudForgeEdition ? { ...defaults, botsEnabled: false } : defaults
}

export function installCloudForgeEdition(): void {
  if (!isCloudForgeEdition) {
    return
  }
  document.documentElement.dataset.edition = 'cloudforge'
  document.title = CLOUDFORGE_EDITION_NAME
  installEditionHostBridge()
}
