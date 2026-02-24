import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthProvider, useAuth } from './AuthContext'

vi.mock('../lib/supabase', () => {
  const mockSubscription = { unsubscribe: vi.fn() }
  const mockOnAuthStateChange = vi.fn(() => ({ data: { subscription: mockSubscription } }))
  const mockGetSession = vi.fn().mockResolvedValue({ data: { session: null } })
  const mockSignInWithOAuth = vi.fn().mockResolvedValue({})
  const mockSignOut = vi.fn().mockResolvedValue({})

  return {
    supabase: {
      auth: {
        getSession: mockGetSession,
        onAuthStateChange: mockOnAuthStateChange,
        signInWithOAuth: mockSignInWithOAuth,
        signOut: mockSignOut,
      },
    },
  }
})

import { supabase } from '../lib/supabase'

function TestConsumer() {
  const { user, loading, signIn, signOut } = useAuth()
  return (
    <div>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="user">{user ? user.email : 'none'}</span>
      <button onClick={signIn}>Sign In</button>
      <button onClick={signOut}>Sign Out</button>
    </div>
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  supabase.auth.getSession.mockResolvedValue({ data: { session: null } })
  supabase.auth.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } })
})

describe('AuthContext', () => {
  it('starts in loading state then resolves with no user', async () => {
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    )
    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))
    expect(screen.getByTestId('user')).toHaveTextContent('none')
  })

  it('restores session when getSession returns a user', async () => {
    supabase.auth.getSession.mockResolvedValue({
      data: { session: { user: { email: 'octocat@example.com' } } },
    })

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    )

    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('octocat@example.com'))
  })

  it('calls signInWithOAuth when signIn is invoked', async () => {
    const user = userEvent.setup()
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    )
    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))

    await user.click(screen.getByRole('button', { name: /sign in/i }))
    expect(supabase.auth.signInWithOAuth).toHaveBeenCalledWith(
      expect.objectContaining({ provider: 'github' })
    )
  })

  it('calls supabase.auth.signOut when signOut is invoked', async () => {
    const user = userEvent.setup()
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    )
    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'))

    await user.click(screen.getByRole('button', { name: /sign out/i }))
    expect(supabase.auth.signOut).toHaveBeenCalled()
  })
})
