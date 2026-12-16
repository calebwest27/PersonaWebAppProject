
import './Explore.css'

function Explore() {
  return (
    <div className="explore-page">
      <header className="explore-nav">
        <a className="logo" href="/">
          persona<span>.</span>
        </a>
        <a className="explore-home-link" href="/">
          Back to Home
        </a>
      </header>

      <main className="explore-content">
        <p className="explore-kicker">PERSONA · IN DEVELOPMENT</p>

        <h1>
          A little more personality<span>.</span>
        </h1>

        <h2>
          Coming soon<span>.</span>
        </h2>

        <p>
          We're working on a place where you can discover other Personas,
          get inspired, and see what people are creating.
        </p>

        <a className="explore-home-button" href="/">
          Back to Home
        </a>
      </main>
    </div>
  )
}

export default Explore
