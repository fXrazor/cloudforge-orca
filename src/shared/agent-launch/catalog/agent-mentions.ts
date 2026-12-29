// "@Codex check the network": the person names another agent program for a part of the work. The message
// then tells the chat's agent, whichever program that is, how to start it and what comes back.
import type { TuiAgent } from './tui-agent'
import { TUI_AGENT_DISPLAY_NAMES } from './tui-agent-display-names'

const byName = new Map<string, TuiAgent>()
for (const [id, name] of Object.entries(TUI_AGENT_DISPLAY_NAMES)) {
  // SAFETY: the table's own keys.
  byName.set(name.toLowerCase(), id as TuiAgent)
}

// The longest first, so that "@OpenCode 2" is not "@OpenCode" with a number behind it.
const NAMED = new RegExp(
  `(?<![\\w@./-])@(${[...byName.keys()]
    .toSorted((a, b) => b.length - a.length)
    .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|')})(?![\\w/@-]|\\.\\w)`,
  'gi'
)

/** The agent programs `text` names after an "@", once each, in order. */
export function mentionedAgents(text: string): TuiAgent[] {
  const named = [...text.matchAll(NAMED)].flatMap(
    ([, name]) => byName.get(name.toLowerCase()) ?? []
  )
  return [...new Set(named)]
}

/** What the chat's agent is told about them; null when the message names none. */
export function agentMentionContext(text: string): string | null {
  const agents = mentionedAgents(text)
  if (agents.length === 0) {
    return null
  }
  const starts = agents.map(
    (agent) =>
      `${TUI_AGENT_DISPLAY_NAMES[agent]}: \`orca orchestration worker-start --environment local --worktree current --agent ${agent} --task-title '<title>' --spec '<task>'\``
  )
  return `<orca_context>The user names other agent programs on this computer with "@". When a part of the work is meant for one, hand it that part instead of doing it yourself:
${starts.join('\n')}
It starts in a chat of its own and does not see this one, so the task has to stand on its own: what to do, where, what to leave alone and what to report. Start those that do not need each other from one shell command, then end your turn: each report comes back here as a message. One that builds on another's report starts after that report came, with what it needs from it. If a start fails, follow what the command prints, or tell the user. \`orca skills get orchestration\` has the rest; read it only when this is not enough.</orca_context>`
}
