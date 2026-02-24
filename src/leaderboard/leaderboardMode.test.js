import { describe, it, expect } from 'vitest'
import { VALID_MODES, DEFAULT_MODE, resolveLeaderboardMode } from './leaderboardMode'

describe('resolveLeaderboardMode', () => {
  it('returns supabase as the default mode', () => {
    expect(DEFAULT_MODE).toBe('supabase')
    expect(VALID_MODES).toContain('supabase')
    expect(VALID_MODES).toContain('local')
  })

  it('returns supabase when env is undefined', () => {
    expect(resolveLeaderboardMode(undefined)).toBe('supabase')
  })

  it('returns supabase when env is an unrecognised value', () => {
    expect(resolveLeaderboardMode('firebase')).toBe('supabase')
    expect(resolveLeaderboardMode('')).toBe('supabase')
    expect(resolveLeaderboardMode(null)).toBe('supabase')
  })

  it('returns supabase when mode is explicitly supabase', () => {
    expect(resolveLeaderboardMode('supabase')).toBe('supabase')
  })

  it('returns local when mode is explicitly local', () => {
    expect(resolveLeaderboardMode('local')).toBe('local')
  })
})
