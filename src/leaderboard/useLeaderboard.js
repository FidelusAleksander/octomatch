import { useState, useEffect, useCallback } from 'react'
import { getLeaderboardProvider } from './index'

/**
 * React hook that provides leaderboard interactions for the current mode.
 * @param {object} [options]
 * @param {object|null} [options.provider] - override provider (useful in tests)
 */
export function useLeaderboard({ provider: providerOverride } = {}) {
  const [provider] = useState(() => providerOverride ?? getLeaderboardProvider())
  const [user, setUser] = useState(null)
  const [entries, setEntries] = useState([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    provider.getSessionUser().then(setUser).catch((err) => {
      console.error('[useLeaderboard] getSessionUser failed:', err)
      setUser(null)
    })
  }, [provider])

  const signIn = useCallback(
    async (username) => {
      const u = await provider.signIn(username)
      if (u) setUser(u)
      return u
    },
    [provider]
  )

  const signOut = useCallback(async () => {
    await provider.signOut()
    setUser(null)
  }, [provider])

  const submitAndRefresh = useCallback(
    async (entry) => {
      setIsLoading(true)
      try {
        await provider.submitScore(entry)
        const board = await provider.getLeaderboard()
        setEntries(board)
      } finally {
        setIsLoading(false)
      }
    },
    [provider]
  )

  const fetchLeaderboard = useCallback(async () => {
    setIsLoading(true)
    try {
      const board = await provider.getLeaderboard()
      setEntries(board)
    } finally {
      setIsLoading(false)
    }
  }, [provider])

  return { user, entries, isLoading, signIn, signOut, submitAndRefresh, fetchLeaderboard }
}
