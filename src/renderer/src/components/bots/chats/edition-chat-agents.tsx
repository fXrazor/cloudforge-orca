import { useMemo } from 'react'
import { AgentIcon } from '@/components/agent/icons/AgentIcon'
import type { NativeChatBotChatRoom } from '@/components/native-chat/native-chat-room-context'
import type { NativeChatRoomMention } from '@/components/native-chat/composer/native-chat-composer-types'
import { useTranslate } from '@/i18n/use-translate'
import { useAgentDetectionTargetForWorktree } from '@/lib/agent-session/launch/inventory/useAgentDetectionTarget'
import { useDetectedAgents } from '@/lib/agent-session/launch/inventory/useDetectedAgents'
import { TUI_AGENT_DISPLAY_NAMES } from '#shared/agent-launch/catalog/tui-agent-display-names'
import { useEditionOwnAgents } from '@/lib/edition/edition-own-agents'
import { isCloudForgeEdition } from '@/lib/edition/orca-edition'

/** The engine CloudForge ships. Reviewer, Writer and the person's own agents live in it, so only its chats can start them. */
const CLOUDFORGE_AGENT = 'opencode2'

/** What "@" offers in a chat of CloudForge Agents beside files: the agents that can take a part of the work. The name
 *  goes into the message as it reads, and the host tells the chat's agent how to start the one it means. */
export function useEditionChatAgents(
  agent: string | undefined,
  worktreeId: string | null
): NativeChatBotChatRoom | undefined {
  const t = useTranslate()
  const added = useEditionOwnAgents()
  const target = useAgentDetectionTargetForWorktree(worktreeId)
  const { detectedIds } = useDetectedAgents(isCloudForgeEdition && worktreeId ? target : undefined)
  return useMemo(() => {
    if (!isCloudForgeEdition || !agent) {
      return undefined
    }
    const inside = (name: string, note: string): NativeChatRoomMention => ({
      name,
      key: `agent:${name}`,
      icon: <AgentIcon agent={CLOUDFORGE_AGENT} size={16} />,
      note
    })
    const mentions = [
      ...(agent === CLOUDFORGE_AGENT
        ? [
            inside(
              'Reviewer',
              t('edition.agents.reviewer', 'Checks the design for security and reliability')
            ),
            inside('Writer', t('edition.agents.writer', 'Writes pages, decisions and runbooks')),
            inside(
              'Troubleshooter',
              t(
                'edition.agents.troubleshooter',
                'Finds the cause of a Terraform, deployment or cloud error'
              )
            ),
            ...added.map((name) => inside(name, t('edition.agents.own', 'Your own agent')))
          ]
        : []),
      // Agent Teams is a way to start Claude, not another agent.
      ...(detectedIds ?? [])
        .filter((id) => id !== 'claude-agent-teams')
        .toSorted((a, b) => Number(b === CLOUDFORGE_AGENT) - Number(a === CLOUDFORGE_AGENT))
        .map((id) => ({
          name: TUI_AGENT_DISPLAY_NAMES[id],
          key: `agent:${id}`,
          icon: <AgentIcon agent={id} size={16} />,
          note: t('edition.agents.program', 'Takes a part in a chat of its own and reports back')
        }))
    ]
    return {
      withFiles: true,
      mentions,
      placeholder: t(
        'edition.agents.placeholder',
        'Ask anything, @ for agents and files, / for commands'
      )
    }
  }, [agent, added, detectedIds, t])
}
