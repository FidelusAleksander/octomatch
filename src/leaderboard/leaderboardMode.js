export const VALID_MODES = ['supabase', 'local']
export const DEFAULT_MODE = 'supabase'

export function resolveLeaderboardMode(rawMode = import.meta.env?.VITE_LEADERBOARD_MODE) {
  return VALID_MODES.includes(rawMode) ? rawMode : DEFAULT_MODE
}
