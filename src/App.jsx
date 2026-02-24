import GameBoard from './components/GameBoard'
import Leaderboard from './components/Leaderboard'
import { AuthProvider, useAuth } from './context/AuthContext'
import { CARD_BACK } from './data/cards'
import './App.css'

function AuthButton() {
  const { user, loading, signIn, signOut } = useAuth()

  if (loading) return null

  if (user) {
    const login = user.user_metadata?.user_name ?? user.email
    const avatar = user.user_metadata?.avatar_url
    return (
      <div className="auth-user" data-testid="auth-user">
        {avatar && <img className="auth-avatar" src={avatar} alt={login} width={24} height={24} />}
        <span className="auth-login">{login}</span>
        <button className="auth-btn" onClick={signOut} data-testid="sign-out-btn">
          Sign out
        </button>
      </div>
    )
  }

  return (
    <button className="auth-btn auth-btn-signin" onClick={signIn} data-testid="sign-in-btn">
      Sign in with GitHub
    </button>
  )
}

function App() {
  return (
    <AuthProvider>
      <div className="app">
        <header className="app-header">
          <div className="app-header-top">
            <h1 className="app-title">
              <img src={CARD_BACK} alt="Original Octocat" className="app-logo" />
              <span className="app-title-text">OctoMatch</span>
            </h1>
            <AuthButton />
          </div>
          <p className="subtitle">A GitHub Octodex memory game</p>
        </header>
        <main>
          <GameBoard />
        </main>
        <Leaderboard />
      </div>
    </AuthProvider>
  )
}

export default App
