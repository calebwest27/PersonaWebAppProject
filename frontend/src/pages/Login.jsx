
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Login.css'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function Login() {
  const navigate = useNavigate()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: identifier,
          password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to log in.')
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
    <div className="login-page">
      <header className="login-nav">
        <a className="logo" href="/">
          persona<span>.</span>
        </a>
        <a href="/" className="login-back">
          Back to Home
        </a>
      </header>

      <main className="login-content">
        <p className="login-kicker">WELCOME BACK</p>

        <h1>
          Your Persona<span>.</span>
        </h1>

        <p className="login-description">
          Pick up right where you left off.
        </p>

        <form className="login-form" onSubmit={handleLogin}>
          <label>
            Email address
            <input
              type="email"
              placeholder="Enter your email"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <p className="login-signup">
          Don't have an account? <a href="/signup">Sign up</a>
        </p>
      </main>
    </div>
  )
}

export default Login
