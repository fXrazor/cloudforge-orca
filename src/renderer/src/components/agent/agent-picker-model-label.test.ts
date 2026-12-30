import { describe, expect, it } from 'vitest'
import { splitFreeModelLabel } from './agent-picker-model-label'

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

  it('leaves a paid name whole', () => {
    expect(splitFreeModelLabel('CloudForge models / Amazon Ergo (OpenRouter)')).toEqual({
      name: 'CloudForge models / Amazon Ergo (OpenRouter)',
      free: false
    })
  })
})
