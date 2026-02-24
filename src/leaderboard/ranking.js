/**
 * Sort leaderboard entries by moves ASC, then damage ASC, then completedAt ASC.
 * @param {Array} entries
 * @returns {Array}
 */
export function rankEntries(entries) {
  return [...entries].sort((a, b) => {
    if (a.moves !== b.moves) return a.moves - b.moves
    if (a.damage !== b.damage) return a.damage - b.damage
    return new Date(a.completedAt) - new Date(b.completedAt)
  })
}
