import GameBoard from './components/GameBoard'
import './App.css'

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">
          <img src="/images/original.png" alt="Original Octocat" className="app-logo" />
          <span className="app-title-text">OctoMatch</span>
        </h1>
        <p className="subtitle">A GitHub Octodex memory game</p>
      </header>
      <main>
        <GameBoard />
      </main>
    </div>
  )
}

export default App
