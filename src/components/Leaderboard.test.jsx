import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import Leaderboard from './Leaderboard'

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: null }),
}))

vi.mock('../data/leaderboard', () => ({
  fetchLeaderboard: vi.fn(),
  normaliseEntry: vi.fn((row, rank) => ({ ...row, rank, login: row.login ?? 'unknown', avatarUrl: null })),
  LEADERBOARD_LIMIT: 10,
}))

import { fetchLeaderboard } from '../data/leaderboard'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('Leaderboard', () => {
  it('shows a loading state initially', () => {
    fetchLeaderboard.mockReturnValue(new Promise(() => {}))
    render(<Leaderboard />)
    expect(screen.getByTestId('leaderboard-loading')).toBeInTheDocument()
  })

  it('shows entries after loading', async () => {
    fetchLeaderboard.mockResolvedValue([
      { id: '1', moves: 6, damage: 0, completed_at: '2026-01-01T00:00:00.000Z', profiles: null },
    ])

    render(<Leaderboard />)
    await waitFor(() => expect(screen.getByTestId('leaderboard-list')).toBeInTheDocument())
    expect(screen.getByTestId('leaderboard-entry-1')).toBeInTheDocument()
  })

  it('shows empty message when no entries', async () => {
    fetchLeaderboard.mockResolvedValue([])
    render(<Leaderboard />)
    await waitFor(() => expect(screen.getByTestId('leaderboard-empty')).toBeInTheDocument())
  })

  it('shows error message on failure', async () => {
    fetchLeaderboard.mockRejectedValue(new Error('network error'))
    render(<Leaderboard />)
    await waitFor(() => expect(screen.getByTestId('leaderboard-error')).toBeInTheDocument())
    expect(screen.getByTestId('leaderboard-error')).toHaveTextContent('network error')
  })
})
