import { describe, expect, it } from 'vitest'
import { isFreeModel, splitFreeModelLabel } from './agent-picker-model-label'

describe('splitFreeModelLabel', () => {
  it('keeps Free off the end of a long CloudForge name', () => {
    expect(splitFreeModelLabel('CloudForge models / Free · AionLabs: Aion-3.0 (OpenRouter)')).toEqual({
      name: 'CloudForge models / AionLabs: Aion-3.0 (OpenRouter)',
      free: true
    })
    expect(splitFreeModelLabel('Free · AionLabs: Aion-3.0 (OpenRouter)')).toEqual({
      name: 'AionLabs: Aion-3.0 (OpenRouter)',
      free: true
    })
    expect(splitFreeModelLabel('opencode/Muse Ember 1.1 Free')).toEqual({
      name: 'opencode/Muse Ember 1.1',
      free: true
    })
  })

  it('recognizes OpenRouter (free) markers and :free / -free model ids', () => {
    expect(
      splitFreeModelLabel('CloudForge models / NVIDIA: Nemotron 3 Nano 30B (free) (OpenRouter)')
    ).toEqual({
      name: 'CloudForge models / NVIDIA: Nemotron 3 Nano 30B (OpenRouter)',
      free: true
    })
    expect(splitFreeModelLabel('Google: Gemma 4 31B (free)')).toEqual({
      name: 'Google: Gemma 4 31B',
      free: true
    })
    expect(
      splitFreeModelLabel(
        'CloudForge models / NVIDIA: Nemotron 3 Nano 30B',
        'cloudforge/cloudforge-openrouter-nvidia-nemotron-3-nano-30b-free'
      )
    ).toEqual({
      name: 'CloudForge models / NVIDIA: Nemotron 3 Nano 30B',
      free: true
    })
    expect(isFreeModel('DeepSeek R1', 'openrouter/deepseek/deepseek-r1:free')).toBe(true)
  })

  it('leaves a paid name whole', () => {
    expect(splitFreeModelLabel('CloudForge models / Amazon Ergo (OpenRouter)')).toEqual({
      name: 'CloudForge models / Amazon Ergo (OpenRouter)',
      free: false
    })
    expect(isFreeModel('CloudForge models / Amazon Ergo (OpenRouter)', 'cloudforge/amazon-ergo')).toBe(
      false
    )
  })
})
