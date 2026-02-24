import { createClient } from '@supabase/supabase-js'

/**
 * Create a Supabase leaderboard provider.
 *
 * Requires VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY env vars.
 *
 * Expected Supabase table `leaderboard`:
 *   id           uuid        primary key default gen_random_uuid()
 *   username     text        not null
 *   avatar_url   text
 *   moves        int         not null
 *   damage       int         not null
 *   completed_at timestamptz not null default now()
 *
 * @param {import('@supabase/supabase-js').SupabaseClient} [supabaseOverride]
 */
export function createSupabaseProvider(supabaseOverride) {
  let client = supabaseOverride ?? null

  function getClient() {
    if (client) return client
    const url = import.meta.env?.VITE_SUPABASE_URL
    const key = import.meta.env?.VITE_SUPABASE_ANON_KEY
    if (!url || !key) return null
    client = createClient(url, key)
    return client
  }

  return {
    async getSessionUser() {
      const sb = getClient()
      if (!sb) return null
      const {
        data: { session },
      } = await sb.auth.getSession()
      if (!session?.user) return null
      const { user } = session
      return {
        id: user.id,
        username: user.user_metadata?.user_name ?? user.email,
        avatarUrl: user.user_metadata?.avatar_url ?? null,
      }
    },

    async signIn() {
      const sb = getClient()
      if (!sb) throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
      const { error } = await sb.auth.signInWithOAuth({
        provider: 'github',
        options: { redirectTo: window.location.origin },
      })
      if (error) throw error
    },

    async signOut() {
      const sb = getClient()
      if (!sb) return
      const { error } = await sb.auth.signOut()
      if (error) throw error
    },

    async submitScore(entry) {
      const sb = getClient()
      if (!sb) throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
      const { data, error } = await sb
        .from('leaderboard')
        .insert({
          username: entry.username,
          avatar_url: entry.avatarUrl ?? null,
          moves: entry.moves,
          damage: entry.damage,
          completed_at: entry.completedAt,
        })
        .select()
        .single()
      if (error) throw error
      return {
        username: data.username,
        avatarUrl: data.avatar_url,
        moves: data.moves,
        damage: data.damage,
        completedAt: data.completed_at,
      }
    },

    async getLeaderboard(limit = 10) {
      const sb = getClient()
      if (!sb) return []
      const { data, error } = await sb
        .from('leaderboard')
        .select('username, avatar_url, moves, damage, completed_at')
        .order('moves', { ascending: true })
        .order('damage', { ascending: true })
        .order('completed_at', { ascending: true })
        .limit(limit)
      if (error) throw error
      return (data ?? []).map((row) => ({
        username: row.username,
        avatarUrl: row.avatar_url,
        moves: row.moves,
        damage: row.damage,
        completedAt: row.completed_at,
      }))
    },
  }
}
