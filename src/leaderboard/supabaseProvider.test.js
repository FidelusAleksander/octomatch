import { describe, it, expect, vi } from 'vitest'
import { createSupabaseProvider } from './supabaseProvider'

function makeMockSupabase({ session = null, insertData = null, selectData = [] } = {}) {
  const mockFrom = vi.fn(() => ({
    insert: vi.fn(() => ({
      select: vi.fn(() => ({
        single: vi.fn(async () => ({ data: insertData, error: null })),
      })),
    })),
    select: vi.fn(() => ({
      order: vi.fn(function () {
        return this
      }),
      limit: vi.fn(async () => ({ data: selectData, error: null })),
    })),
  }))

  return {
    auth: {
      getSession: vi.fn(async () => ({ data: { session } })),
      signInWithOAuth: vi.fn(async () => ({ error: null })),
      signOut: vi.fn(async () => ({ error: null })),
    },
    from: mockFrom,
  }
}

describe('createSupabaseProvider', () => {
  describe('getSessionUser', () => {
    it('returns null when there is no active session', async () => {
      const provider = createSupabaseProvider(makeMockSupabase({ session: null }))
      expect(await provider.getSessionUser()).toBeNull()
    })

    it('returns null when Supabase is not configured', async () => {
      const provider = createSupabaseProvider()
      expect(await provider.getSessionUser()).toBeNull()
    })

    it('maps session user to the shared shape', async () => {
      const mockSession = {
        user: {
          id: 'user-1',
          email: 'alice@example.com',
          user_metadata: { user_name: 'alice', avatar_url: 'https://example.com/avatar.png' },
        },
      }
      const provider = createSupabaseProvider(makeMockSupabase({ session: mockSession }))
      const user = await provider.getSessionUser()
      expect(user).toEqual({
        id: 'user-1',
        username: 'alice',
        avatarUrl: 'https://example.com/avatar.png',
      })
    })

    it('falls back to email when user_name metadata is absent', async () => {
      const mockSession = {
        user: { id: 'user-2', email: 'bob@example.com', user_metadata: {} },
      }
      const provider = createSupabaseProvider(makeMockSupabase({ session: mockSession }))
      const user = await provider.getSessionUser()
      expect(user?.username).toBe('bob@example.com')
    })
  })

  describe('signIn', () => {
    it('calls signInWithOAuth with github provider', async () => {
      const sb = makeMockSupabase()
      const provider = createSupabaseProvider(sb)
      await provider.signIn()
      expect(sb.auth.signInWithOAuth).toHaveBeenCalledWith(
        expect.objectContaining({ provider: 'github' })
      )
    })

    it('throws when Supabase is not configured', async () => {
      const provider = createSupabaseProvider()
      await expect(provider.signIn()).rejects.toThrow('Supabase is not configured')
    })
  })

  describe('signOut', () => {
    it('calls supabase.auth.signOut', async () => {
      const sb = makeMockSupabase()
      const provider = createSupabaseProvider(sb)
      await provider.signOut()
      expect(sb.auth.signOut).toHaveBeenCalled()
    })

    it('is a no-op when Supabase is not configured', async () => {
      const provider = createSupabaseProvider()
      await expect(provider.signOut()).resolves.toBeUndefined()
    })
  })

  describe('submitScore', () => {
    it('inserts the entry and returns the normalised result', async () => {
      const dbRow = {
        username: 'alice',
        avatar_url: 'https://example.com/avatar.png',
        moves: 8,
        damage: 2,
        completed_at: '2024-01-01T00:00:00Z',
      }
      const sb = makeMockSupabase({ insertData: dbRow })
      const provider = createSupabaseProvider(sb)
      const result = await provider.submitScore({
        username: 'alice',
        avatarUrl: 'https://example.com/avatar.png',
        moves: 8,
        damage: 2,
        completedAt: '2024-01-01T00:00:00Z',
      })
      expect(result).toEqual({
        username: 'alice',
        avatarUrl: 'https://example.com/avatar.png',
        moves: 8,
        damage: 2,
        completedAt: '2024-01-01T00:00:00Z',
      })
    })

    it('throws when Supabase is not configured', async () => {
      const provider = createSupabaseProvider()
      await expect(provider.submitScore({})).rejects.toThrow('Supabase is not configured')
    })
  })

  describe('getLeaderboard', () => {
    it('returns mapped entries', async () => {
      const rows = [
        { username: 'alice', avatar_url: null, moves: 8, damage: 2, completed_at: '2024-01-01T00:00:00Z' },
      ]
      const sb = makeMockSupabase({ selectData: rows })
      const provider = createSupabaseProvider(sb)
      const board = await provider.getLeaderboard()
      expect(board).toEqual([
        { username: 'alice', avatarUrl: null, moves: 8, damage: 2, completedAt: '2024-01-01T00:00:00Z' },
      ])
    })

    it('returns an empty array when Supabase is not configured', async () => {
      const provider = createSupabaseProvider()
      expect(await provider.getLeaderboard()).toEqual([])
    })
  })
})
