import { useState, useCallback, useEffect, useRef } from 'react'
import Card from './Card'
import { createGameCards } from '../data/cards'
import { MAX_MOVES, getRemainingMoves, getHealthPercent, loadBestScore, updateBestScore } from '../data/gameStats'
import { resolveLeaderboardMode } from '../leaderboard/leaderboardMode'
import { MAX_USERNAME_LENGTH } from '../leaderboard/localProvider'
import { useLeaderboard } from '../leaderboard/useLeaderboard'
import Leaderboard from './Leaderboard'
import './GameBoard.css'

function GameBoard() {
  const [cards, setCards] = useState(() => createGameCards())
  const [flippedIds, setFlippedIds] = useState([])
  const [matchedIds, setMatchedIds] = useState(new Set())
  const [moves, setMoves] = useState(0)
  const [damage, setDamage] = useState(0)
  const [isChecking, setIsChecking] = useState(false)
  const [bestScore, setBestScore] = useState(() => loadBestScore())
  const [usernameInput, setUsernameInput] = useState('')

  const mode = resolveLeaderboardMode()
  const { user, entries, isLoading, signIn, signOut, submitAndRefresh, fetchLeaderboard } = useLeaderboard()
  const hasSubmittedRef = useRef(false)

  const isWon = matchedIds.size === cards.length
  const isLost = damage >= MAX_MOVES && !isWon
  const remainingMoves = getRemainingMoves(damage)
  const healthPercent = getHealthPercent(damage)
  const healthState = healthPercent <= 30 ? 'danger' : healthPercent <= 60 ? 'warn' : 'safe'
  const showRuleHint = moves === 0 && !isWon && !isLost

  const handleCardClick = useCallback(
    (uniqueId) => {
      if (isChecking || flippedIds.length >= 2 || isLost || isWon) return

      setFlippedIds((prev) => {
        if (prev.includes(uniqueId)) return prev
        return [...prev, uniqueId]
      })
    },
    [isChecking, flippedIds, isLost, isWon]
  )

  useEffect(() => {
    if (flippedIds.length !== 2) return

    setIsChecking(true)
    setMoves((m) => m + 1)

    const [firstId, secondId] = flippedIds
    const first = cards.find((c) => c.uniqueId === firstId)
    const second = cards.find((c) => c.uniqueId === secondId)

    if (first.id === second.id) {
      setMatchedIds((prev) => new Set([...prev, firstId, secondId]))
      setFlippedIds([])
      setIsChecking(false)
    } else {
      setDamage((d) => d + 1)
      const timer = setTimeout(() => {
        setFlippedIds([])
        setIsChecking(false)
      }, 800)
      return () => clearTimeout(timer)
    }
  }, [flippedIds, cards])

  useEffect(() => {
    if (!isWon) return
    setBestScore(updateBestScore(moves))
  }, [isWon, moves])

  useEffect(() => {
    if (!isWon && !isLost) return
    if (isWon && !hasSubmittedRef.current) {
      hasSubmittedRef.current = true
      if (user) {
        submitAndRefresh({
          username: user.username,
          avatarUrl: user.avatarUrl ?? null,
          moves,
          damage,
          completedAt: new Date().toISOString(),
        }).catch((err) => console.error('[GameBoard] Failed to submit score:', err))
      } else {
        fetchLeaderboard().catch((err) => console.error('[GameBoard] Failed to fetch leaderboard:', err))
      }
    } else if (isLost) {
      fetchLeaderboard().catch((err) => console.error('[GameBoard] Failed to fetch leaderboard:', err))
    }
  }, [isWon, isLost, moves, damage, user, submitAndRefresh, fetchLeaderboard])

  const resetGame = useCallback(() => {
    setCards(createGameCards())
    setFlippedIds([])
    setMatchedIds(new Set())
    setMoves(0)
    setDamage(0)
    setIsChecking(false)
    hasSubmittedRef.current = false
  }, [])

  const handleLocalSignIn = useCallback(
    async (e) => {
      e.preventDefault()
      if (!usernameInput.trim()) return
      await signIn(usernameInput)
      setUsernameInput('')
    },
    [usernameInput, signIn]
  )

  return (
    <div className="game-board-container">
      <div className="game-hud">
        <div className="game-info">
          <span className="stat-chip" data-testid="move-counter">
            Moves: {moves}
          </span>
          <span className="stat-chip" data-testid="best-score">
            Best: {bestScore ?? '--'}
          </span>
          <button className="new-game-btn" onClick={resetGame}>
            New Game
          </button>
        </div>
        <div className="user-section">
          {user ? (
            <>
              <span className="user-name" data-testid="user-name">
                {user.username}
              </span>
              <button className="auth-btn" onClick={signOut} data-testid="sign-out-btn">
                Sign out
              </button>
            </>
          ) : mode === 'local' ? (
            <form onSubmit={handleLocalSignIn} className="username-form">
              <input
                type="text"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="Enter username to save score"
                className="username-input"
                data-testid="username-input"
                maxLength={MAX_USERNAME_LENGTH}
              />
              <button type="submit" className="auth-btn" disabled={!usernameInput.trim()}>
                Set
              </button>
            </form>
          ) : (
            <button className="auth-btn github-signin-btn" onClick={() => signIn()} data-testid="github-signin-btn">
              Sign in with GitHub
            </button>
          )}
        </div>
        <div className="health-section">
          <div className="health-meta">
            <span className="health-label">💚 Health</span>
            <span data-testid="moves-remaining">
              {remainingMoves}/{MAX_MOVES}
            </span>
          </div>
          <div
            className="health-bar"
            role="progressbar"
            aria-label="Moves remaining"
            aria-valuemin={0}
            aria-valuemax={MAX_MOVES}
            aria-valuenow={remainingMoves}
          >
            <div className={`health-bar-fill health-bar-fill-${healthState}`} style={{ width: `${healthPercent}%` }} />
          </div>
        </div>
      </div>

      {isWon && (
        <div className="win-message" data-testid="win-message">
          🎉 You matched them all in {moves} moves!
        </div>
      )}
      {isLost && (
        <div className="lose-message" data-testid="lose-message">
          💥 Game over! You ran out of moves.
        </div>
      )}
      {showRuleHint && (
        <p className="rule-hint" data-testid="rule-hint" role="note">
          Click or tap two cards to find a matching pair.
        </p>
      )}

      <div className="game-board" data-testid="game-board">
        {cards.map((card) => (
          <Card
            key={card.uniqueId}
            card={card}
            isFlipped={flippedIds.includes(card.uniqueId)}
            isMatched={matchedIds.has(card.uniqueId)}
            onClick={handleCardClick}
          />
        ))}
      </div>

      {(isWon || isLost) && (
        <div className="leaderboard-panel" data-testid="leaderboard-panel">
          <h3 className="leaderboard-title">🏆 Leaderboard</h3>
          <Leaderboard entries={entries} isLoading={isLoading} />
        </div>
      )}
    </div>
  )
}

export default GameBoard
