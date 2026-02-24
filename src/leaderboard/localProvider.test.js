import { beforeEach, describe, it, expect } from 'vitest'
import { createLocalProvider, LOCAL_LEADERBOARD_KEY, LOCAL_USERNAME_KEY } from './localProvider'

function makeStorage() {
  const store = new Map()
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, val) => store.set(key, val),
    removeItem: (key) => store.delete(key),
  }
}

describe('createLocalProvider', () => {
  let storage
  let provider

  beforeEach(() => {
    storage = makeStorage()
    provider = createLocalProvider(storage)
  })

  describe('getSessionUser', () => {
    it('returns null when no username is stored', async () => {
      expect(await provider.getSessionUser()).toBeNull()
    })

    it('returns the stored username', async () => {
      storage.setItem(LOCAL_USERNAME_KEY, 'alice')
      expect(await provider.getSessionUser()).toEqual({ username: 'alice' })
    })
  })

  describe('signIn', () => {
    it('stores the username and returns user object', async () => {
      const user = await provider.signIn('alice')
      expect(user).toEqual({ username: 'alice' })
      expect(storage.getItem(LOCAL_USERNAME_KEY)).toBe('alice')
    })

    it('trims whitespace from the username', async () => {
      const user = await provider.signIn('  bob  ')
      expect(user).toEqual({ username: 'bob' })
      expect(storage.getItem(LOCAL_USERNAME_KEY)).toBe('bob')
    })

    it('throws when username is empty', async () => {
      await expect(provider.signIn('')).rejects.toThrow('Username is required')
      await expect(provider.signIn('   ')).rejects.toThrow('Username is required')
    })

    it('throws when username is not a string', async () => {
      await expect(provider.signIn(null)).rejects.toThrow('Username is required')
    })
  })

  describe('signOut', () => {
    it('removes the stored username', async () => {
      storage.setItem(LOCAL_USERNAME_KEY, 'alice')
      await provider.signOut()
      expect(storage.getItem(LOCAL_USERNAME_KEY)).toBeNull()
    })
  })

  describe('submitScore', () => {
    const entry = { username: 'alice', moves: 8, damage: 2, completedAt: '2024-01-01T00:00:00Z' }

    it('stores the entry and returns it', async () => {
      const result = await provider.submitScore(entry)
      expect(result).toEqual(entry)
      const stored = JSON.parse(storage.getItem(LOCAL_LEADERBOARD_KEY))
      expect(stored).toHaveLength(1)
      expect(stored[0]).toEqual(entry)
    })

    it('appends to existing entries', async () => {
      const entry2 = { username: 'bob', moves: 10, damage: 3, completedAt: '2024-01-02T00:00:00Z' }
      await provider.submitScore(entry)
      await provider.submitScore(entry2)
      const stored = JSON.parse(storage.getItem(LOCAL_LEADERBOARD_KEY))
      expect(stored).toHaveLength(2)
    })
  })

  describe('getLeaderboard', () => {
    it('returns an empty array when no scores exist', async () => {
      expect(await provider.getLeaderboard()).toEqual([])
    })

    it('returns entries ranked by moves ASC', async () => {
      await provider.submitScore({ username: 'b', moves: 10, damage: 0, completedAt: '2024-01-01T00:00:00Z' })
      await provider.submitScore({ username: 'a', moves: 5, damage: 0, completedAt: '2024-01-01T00:00:00Z' })
      const board = await provider.getLeaderboard()
      expect(board[0].username).toBe('a')
      expect(board[1].username).toBe('b')
    })

    it('honours the limit parameter', async () => {
      for (let i = 1; i <= 5; i++) {
        await provider.submitScore({ username: `p${i}`, moves: i, damage: 0, completedAt: '2024-01-01T00:00:00Z' })
      }
      const board = await provider.getLeaderboard(3)
      expect(board).toHaveLength(3)
    })
  })
})
