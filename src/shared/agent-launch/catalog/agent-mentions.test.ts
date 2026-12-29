import { describe, expect, it } from 'vitest'
import { agentMentionContext, mentionedAgents } from './agent-mentions'

describe('agent mentions', () => {
  it('finds each named program once, by its whole name', () => {
    expect(
      mentionedAgents('@Codex check it, then @claude and (@OpenCode 2), @codex again')
    ).toEqual(['codex', 'claude', 'opencode2'])
    expect(mentionedAgents('ask @GitHub Copilot.')).toEqual(['copilot'])
  })

  it('leaves addresses, paths, packages and longer names alone', () => {
    for (const text of [
      'me@codex.com',
      'src/@codex',
      '@codex/sdk',
      '@codex-x',
      '@Claudette',
      '@claude.ai',
      'Codex'
    ]) {
      expect(mentionedAgents(text), text).toEqual([])
    }
    expect(agentMentionContext('look at @main.tf')).toBeNull()
  })

  it('says how to start each of them', () => {
    const context = agentMentionContext('@Codex the network, @Claude the costs')
    expect(context).toContain('--agent codex ')
    expect(context).toContain('--agent claude ')
  })
})
