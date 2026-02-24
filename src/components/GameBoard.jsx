import { useState, useCallback, useEffect } from 'react'
import Card from './Card'
import { createGameCards } from '../data/cards'
import './GameBoard.css'

function GameBoard() {
  const [cards, setCards] = useState(() => createGameCards())
  const [flippedIds, setFlippedIds] = useState([])
  const [matchedIds, setMatchedIds] = useState(new Set())
  const [moves, setMoves] = useState(0)
  const [isChecking, setIsChecking] = useState(false)

  const isWon = matchedIds.size === cards.length

  const handleCardClick = useCallback(
    (uniqueId) => {
      if (isChecking || flippedIds.length >= 2) return

      setFlippedIds((prev) => {
        if (prev.includes(uniqueId)) return prev
        return [...prev, uniqueId]
      })
    },
    [isChecking, flippedIds]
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
      const timer = setTimeout(() => {
        setFlippedIds([])
        setIsChecking(false)
      }, 800)
      return () => clearTimeout(timer)
    }
  }, [flippedIds, cards])

  const resetGame = useCallback(() => {
    setCards(createGameCards())
    setFlippedIds([])
    setMatchedIds(new Set())
    setMoves(0)
    setIsChecking(false)
  }, [])

  return (
    <div className="game-board-container">
      <div className="game-info">
        <span data-testid="move-counter">Moves: {moves}</span>
        <button className="new-game-btn" onClick={resetGame}>
          New Game
        </button>
      </div>

      {isWon && (
        <div className="win-message" data-testid="win-message">
          🎉 You matched them all in {moves} moves!
        </div>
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
    </div>
  )
}

export default GameBoard
