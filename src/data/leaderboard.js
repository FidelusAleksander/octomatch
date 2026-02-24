import { supabase } from '../lib/supabase'

export const LEADERBOARD_LIMIT = 10

/**
 * Submit a score to the leaderboard.
 * @param {{ userId: string, moves: number, damage: number }} entry
 */
export async function submitScore({ userId, moves, damage }) {
  const { error } = await supabase.from('leaderboard_entries').insert({
    user_id: userId,
    moves,
    damage,
    completed_at: new Date().toISOString(),
  })
  if (error) throw error
}

/**
 * Fetch the top leaderboard entries.
 * Sorted by: moves ASC, damage ASC, completed_at ASC.
 * @param {number} [limit]
 */
export async function fetchLeaderboard(limit = LEADERBOARD_LIMIT) {
  const { data, error } = await supabase
    .from('leaderboard_entries')
    .select('id, moves, damage, completed_at, profiles(github_login, avatar_url)')
    .order('moves', { ascending: true })
    .order('damage', { ascending: true })
    .order('completed_at', { ascending: true })
    .limit(limit)

  if (error) throw error
  return data
}

/**
 * Normalise a raw leaderboard row into a display-ready object.
 * @param {object} row
 * @param {number} rank
 */
export function normaliseEntry(row, rank) {
  return {
    rank,
    id: row.id,
    userId: row.user_id,
    moves: row.moves,
    damage: row.damage,
    completedAt: row.completed_at,
    login: row.profiles?.github_login ?? 'unknown',
    avatarUrl: row.profiles?.avatar_url ?? null,
  }
}
