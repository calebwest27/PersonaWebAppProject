
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Signup.css'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function Signup() {
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSignup(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${API}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          username,
          email,
          password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to create account.')
      }

      localStorage.setItem('personaToken', data.access_token)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="signup-page">
      <header className="signup-nav">
        <a className="logo" href="/">
          persona<span>.</span>
        </a>
        <a href="/" className="signup-back">
          Back to Home
        </a>
      </header>

      <main className="signup-content">
        <p className="signup-kicker">YOUR STORY STARTS HERE</p>

        <h1>
          Create your Persona<span>.</span>
        </h1>

        <p className="signup-description">
          Make a space that's entirely your own.
        </p>

        <form className="signup-form" onSubmit={handleSignup}>
          <label>
            Full name
            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>

          <label>
            Username
            <input
              type="text"
              placeholder="Choose a username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              minLength={3}
              maxLength={30}
              required
            />
          </label>

          <label>
            Email address
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </label>

          {error && <p className="signup-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="signup-login">
          Already have an account? <a href="/login">Log in</a>
        </p>
      </main>
    </div>
  )
}

export default Signup
