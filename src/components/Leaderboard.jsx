import './Leaderboard.css'

/**
 * Renders a ranked leaderboard table.
 *
 * @param {{ entries: Array, isLoading: boolean }} props
 */
export default function Leaderboard({ entries, isLoading }) {
  if (isLoading) {
    return <p className="leaderboard-status">Loading…</p>
  }
  if (!entries || entries.length === 0) {
    return <p className="leaderboard-status">No scores yet. Be the first!</p>
  }

  return (
    <table className="leaderboard-table" aria-label="Leaderboard">
      <thead>
        <tr>
          <th>#</th>
          <th>Player</th>
          <th>Moves</th>
          <th>Misses</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry, i) => (
          <tr key={`${entry.username}-${entry.completedAt}`}>
            <td>{i + 1}</td>
            <td className="leaderboard-player">
              {entry.avatarUrl && (
                <img src={entry.avatarUrl} alt="" className="leaderboard-avatar" aria-hidden="true" />
              )}
              {entry.username}
            </td>
            <td>{entry.moves}</td>
            <td>{entry.damage}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
