
import './Privacy.css'

function Privacy() {
  return (
    <div className="privacy-page">
      <header className="privacy-nav">
        <a className="logo" href="/">
          persona<span>.</span>
        </a>
        <a className="privacy-home-link" href="/">
          Back to Home
        </a>
      </header>

      <main className="privacy-content">
        <p className="privacy-kicker">PERSONA · YOUR PRIVACY</p>

        <h1>
          Your story<span>.</span> Your control<span>.</span>
        </h1>

        <h2>
          Privacy Policy<span>.</span>
        </h2>

        <p>
          Persona should be a place where you can express yourself
          comfortably. We're committed to building a platform that respects
          your privacy and gives you control over what you share.
        </p>

        <p>
          Persona is still in development. Our official Privacy Policy will
          explain what information we collect, how it is used, and how your
          content and personal information are protected. It will be published
          before launch.
        </p>

        <a className="privacy-home-button" href="/">
          Back to Home
        </a>
      </main>
    </div>
  )
}

export default Privacy
