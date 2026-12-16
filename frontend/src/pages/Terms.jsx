
import './Terms.css'

function Terms() {
  return (
    <div className="terms-page">
      <header className="terms-nav">
        <a className="logo" href="/">
          persona<span>.</span>
        </a>
        <a className="terms-home-link" href="/">
          Back to Home
        </a>
      </header>

      <main className="terms-content">
        <p className="terms-kicker">PERSONA · LEGAL</p>

        <h1>
          The fine print<span>.</span>
        </h1>

        <h2>
          Terms of Service<span>.</span>
        </h2>

        <p>
          We're still putting together the terms that will guide the use of
          Persona. Our goal is to make everything clear, fair, and easy to
          understand.
        </p>

        <p>
          Official terms will be available here before Persona launches.
        </p>

        <a className="terms-home-button" href="/">
          Back to Home
        </a>
      </main>
    </div>
  )
}

export default Terms
