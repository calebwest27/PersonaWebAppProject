import './Contact.css'

function Contact() {
  return (
    <div className="contact-page">
      <header className="contact-nav">
        <a className="logo" href="/">
          persona<span>.</span>
        </a>
        <a className="contact-home-link" href="/">
          Back to Home
        </a>
      </header>

      <main className="contact-content">
        <p className="contact-kicker">PERSONA · GET IN TOUCH</p>

        <h1>
          Let's talk<span>.</span>
        </h1>

        <h2>
          Have something to say?
        </h2>

        <p>
          Have a question, suggestion, or just want to reach out?
          Let us know.
        </p>

        <p>Phone number: ~
        </p>

        <p>Email: ~</p>
        <a
          className="contact-home-button"
          href="/"
        >
          Back to Home →
        </a>
      </main>
    </div>
  )
}

export default Contact