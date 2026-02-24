import { useState, useEffect } from 'react'
import { fetchLeaderboard, normaliseEntry } from '../data/leaderboard'
import { useAuth } from '../context/AuthContext'
import './Leaderboard.css'

export default function Leaderboard() {
  const { user } = useAuth()
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    fetchLeaderboard()
      .then((rows) => {
        if (!cancelled) {
          setEntries(rows.map((row, i) => normaliseEntry(row, i + 1)))
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message ?? 'Failed to load leaderboard')
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="leaderboard" data-testid="leaderboard">
      <h2 className="leaderboard-title">🏆 Leaderboard</h2>

      {loading && (
        <p className="leaderboard-status" data-testid="leaderboard-loading">
          Loading…
        </p>
      )}

      {!loading && error && (
        <p className="leaderboard-status leaderboard-error" data-testid="leaderboard-error">
          {error}
        </p>
      )}

      {!loading && !error && entries.length === 0 && (
        <p className="leaderboard-status" data-testid="leaderboard-empty">
          No scores yet. Be the first!
        </p>
      )}

      {!loading && !error && entries.length > 0 && (
        <ol className="leaderboard-list" data-testid="leaderboard-list">
          {entries.map((entry) => {
            const isCurrentUser = user && user.id === entry.userId
            return (
              <li
                key={entry.id}
                className={`leaderboard-row${isCurrentUser ? ' leaderboard-row-me' : ''}`}
                data-testid={`leaderboard-entry-${entry.rank}`}
              >
                <span className="leaderboard-rank">#{entry.rank}</span>
                {entry.avatarUrl && (
                  <img className="leaderboard-avatar" src={entry.avatarUrl} alt={entry.login} width={24} height={24} />
                )}
                <span className="leaderboard-login">{entry.login}</span>
                <span className="leaderboard-moves">{entry.moves} moves</span>
                <span className="leaderboard-damage">{entry.damage} ❌</span>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
