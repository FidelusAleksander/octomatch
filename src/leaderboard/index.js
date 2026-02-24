import { resolveLeaderboardMode } from './leaderboardMode'
import { createLocalProvider } from './localProvider'
import { createSupabaseProvider } from './supabaseProvider'

export { resolveLeaderboardMode }

/**
 * Return the leaderboard provider selected by VITE_LEADERBOARD_MODE.
 * Defaults to the Supabase provider.
 */
export function getLeaderboardProvider() {
  const mode = resolveLeaderboardMode()
  if (mode === 'local') return createLocalProvider()
  return createSupabaseProvider()
}
