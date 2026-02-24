import { describe, it, expect, vi, beforeEach } from 'vitest'
import { normaliseEntry, submitScore, fetchLeaderboard, LEADERBOARD_LIMIT } from './leaderboard'

vi.mock('../lib/supabase', () => {
  const from = vi.fn()
  return { supabase: { from } }
})

import { supabase } from '../lib/supabase'

describe('normaliseEntry', () => {
  it('maps a raw row to a display-ready object', () => {
    const row = {
      id: 'entry-1',
      user_id: 'user-1',
      moves: 7,
      damage: 2,
      completed_at: '2026-01-01T00:00:00.000Z',
      profiles: { github_login: 'octocat', avatar_url: 'https://example.com/avatar.png' },
    }
    expect(normaliseEntry(row, 1)).toEqual({
      rank: 1,
      id: 'entry-1',
      userId: 'user-1',
      moves: 7,
      damage: 2,
      completedAt: '2026-01-01T00:00:00.000Z',
      login: 'octocat',
      avatarUrl: 'https://example.com/avatar.png',
    })
  })

  it('falls back to "unknown" when profiles is missing', () => {
    const row = { id: 'e', moves: 5, damage: 0, completed_at: '2026-01-01T00:00:00.000Z', profiles: null }
    const result = normaliseEntry(row, 3)
    expect(result.login).toBe('unknown')
    expect(result.avatarUrl).toBeNull()
    expect(result.rank).toBe(3)
  })
})

describe('submitScore', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('inserts a row via supabase', async () => {
    const insert = vi.fn().mockResolvedValue({ error: null })
    supabase.from.mockReturnValue({ insert })

    await submitScore({ userId: 'user-1', moves: 8, damage: 1 })

    expect(supabase.from).toHaveBeenCalledWith('leaderboard_entries')
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({ user_id: 'user-1', moves: 8, damage: 1 })
    )
  })

  it('throws when supabase returns an error', async () => {
    const insert = vi.fn().mockResolvedValue({ error: new Error('db error') })
    supabase.from.mockReturnValue({ insert })

    await expect(submitScore({ userId: 'u', moves: 5, damage: 0 })).rejects.toThrow('db error')
  })
})

describe('fetchLeaderboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetches and returns rows', async () => {
    const mockRows = [{ id: '1', moves: 6, damage: 0, completed_at: '2026-01-01T00:00:00.000Z', profiles: null }]
    const chain = {
      select: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({ data: mockRows, error: null }),
    }
    supabase.from.mockReturnValue(chain)

    const result = await fetchLeaderboard()
    expect(result).toEqual(mockRows)
    expect(chain.limit).toHaveBeenCalledWith(LEADERBOARD_LIMIT)
  })

  it('throws when supabase returns an error', async () => {
    const chain = {
      select: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({ data: null, error: new Error('fetch error') }),
    }
    supabase.from.mockReturnValue(chain)

    await expect(fetchLeaderboard()).rejects.toThrow('fetch error')
  })
})
