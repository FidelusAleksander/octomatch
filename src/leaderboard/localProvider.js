import { rankEntries } from './ranking'

export const LOCAL_LEADERBOARD_KEY = 'octomatch-leaderboard-v1'
export const LOCAL_USERNAME_KEY = 'octomatch-local-username'
export const MAX_USERNAME_LENGTH = 32
const MAX_LOCAL_ENTRIES = 100

/**
 * Create a local (localStorage) leaderboard provider.
 * @param {Storage} storage - defaults to window.localStorage
 */
export function createLocalProvider(storage = window.localStorage) {
  return {
    async getSessionUser() {
      const username = storage.getItem(LOCAL_USERNAME_KEY)
      return username ? { username } : null
    },

    async signIn(username) {
      if (!username || typeof username !== 'string' || !username.trim()) {
        throw new Error('Username is required')
      }
      const trimmed = username.trim()
      storage.setItem(LOCAL_USERNAME_KEY, trimmed)
      return { username: trimmed }
    },

    async signOut() {
      storage.removeItem(LOCAL_USERNAME_KEY)
    },

    async submitScore(entry) {
      const raw = storage.getItem(LOCAL_LEADERBOARD_KEY)
      const entries = raw ? JSON.parse(raw) : []
      entries.push(entry)
      storage.setItem(LOCAL_LEADERBOARD_KEY, JSON.stringify(entries.slice(-MAX_LOCAL_ENTRIES)))
      return entry
    },

    async getLeaderboard(limit = 10) {
      const raw = storage.getItem(LOCAL_LEADERBOARD_KEY)
      const entries = raw ? JSON.parse(raw) : []
      return rankEntries(entries).slice(0, limit)
    },
  }
}
