import { defineFixture } from '../../../component-fixtures/component-fixture'
import type { DashboardCard } from '#shared/agent-status/presentation/dashboard-snapshot'
import { AgentKanbanBoard } from './AgentKanbanBoard'

const now = Date.now()

function agent(paneKey: string, card: Partial<DashboardCard>): DashboardCard {
  return {
    paneKey,
    ptyId: null,
    agentType: 'opencode2',
    bucket: 'working',
    dotState: 'working',
    task: '',
    repoId: 'shop',
    worktreeId: paneKey,
    tabId: paneKey,
    leafId: null,
    repoName: 'Shop',
    worktreeName: paneKey,
    startedAt: now - 12 * 60_000,
    finishedAt: null,
    stateChangedAt: now - 12 * 60_000,
    unseen: false,
    ...card
  }
}

const cards: DashboardCard[] = [
  agent('lead', {
    conversationName: 'Landing zone for the shop',
    lastUserMessage: 'Build the landing zone with a team',
    lastAgentMessage: 'Three parts are out. I check each one as it comes in.'
  }),
  agent('network', {
    parentPaneKey: 'lead',
    conversationName: 'Hub and spokes',
    lastAgentMessage: 'Writing the peerings.'
  }),
  agent('identity', {
    parentPaneKey: 'lead',
    agentType: 'codex',
    conversationName: 'Roles and identities',
    bucket: 'attention',
    dotState: 'waiting',
    askSummary: 'Run az role definition list?'
  }),
  agent('storage', {
    parentPaneKey: 'lead',
    agentType: 'claude',
    conversationName: 'Storage and backups',
    bucket: 'done',
    dotState: 'done',
    unseen: true,
    finishedAt: now - 3 * 60_000,
    lastAgentMessage: 'Two accounts with private endpoints are ready.'
  }),
  agent('alone', { conversationName: 'Why is the plan so slow?' })
]

export const teamAndSingleAgent = defineFixture({
  width: 1100,
  render: () => (
    <AgentKanbanBoard
      snapshot={{ generatedAt: now, cards }}
      containerClassName="h-[460px] w-full"
    />
  )
})
