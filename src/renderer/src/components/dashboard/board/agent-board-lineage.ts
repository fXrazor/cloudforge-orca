import type { DashboardCard } from '#shared/agent-status/presentation/dashboard-snapshot'

export type AgentBoardLineage = { leadName?: string; workers: number; waiting: number }

/** Who each agent on the board works for, and how many it leads; agents outside a team have no entry. */
export function agentBoardLineage(
  cards: readonly DashboardCard[]
): ReadonlyMap<string, AgentBoardLineage> {
  const cardByPaneKey = new Map(cards.map((card) => [card.paneKey, card]))
  const lineage = new Map<string, AgentBoardLineage>()
  const entry = (paneKey: string): AgentBoardLineage => {
    const known = lineage.get(paneKey) ?? { workers: 0, waiting: 0 }
    lineage.set(paneKey, known)
    return known
  }
  for (const card of cards) {
    const lead =
      card.parentPaneKey === card.paneKey ? undefined : cardByPaneKey.get(card.parentPaneKey ?? '')
    if (!lead) {
      continue
    }
    entry(card.paneKey).leadName = lead.conversationName ?? lead.worktreeName
    const led = entry(lead.paneKey)
    led.workers += 1
    led.waiting += card.bucket === 'attention' ? 1 : 0
  }
  return lineage
}
