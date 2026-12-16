import Explore from './pages/Explore.jsx'
import About from "./pages/About";
import Terms from './pages/Terms.jsx'
import Privacy from './pages/Privacy.jsx'
import Contact from './pages/Contact.jsx'
import Signup from './pages/Signup.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import { Routes, Route } from "react-router-dom";
import { useState } from "react";
import "./App.css";

const examples = [
  {
    name: 'Alex Morgan',
    username: 'alexmorgan',
    description: 'Photography, weekend adventures, music, and everything in between.',
    heading: 'Collecting moments.',
    initials: 'AM',
    color: 'lavender',
    tags: ['Photography', 'Travel', 'Music'],
    collections: ['My photography', 'Places I love', 'Everyday life'],
  },
  {
    name: 'Jordan Lee',
    username: 'jordanlee',
    description: 'A home for favorite memories, personal stories, and new discoveries.',
    heading: 'A little bit of everything.',
    initials: 'JL',
    color: 'blue',
    tags: ['Writing', 'Coffee', 'Adventure'],
    collections: ['My journal', 'Favorite places', 'Recent memories'],
  },
  {
    name: 'Taylor Brooks',
    username: 'taylorbrooks',
    description: 'Recipes, playlists, creative projects, and the things that inspire me.',
    heading: 'Life, in my own words.',
    initials: 'TB',
    color: 'peach',
    tags: ['Cooking', 'Design', 'Music'],
    collections: ['Favorite recipes', 'My playlists', 'Little projects'],
  },
];

function HomePage() {
  const [activeExample, setActiveExample] = useState(0);
  const example = examples[activeExample];

  return (
    <div className="app">
      <header className="navbar">
        <a className="logo" href="#home">
          <span></span>persona<span>.</span>
        </a>

        <div className="nav-actions">
          <a href="/about">About</a>
          <a href="/explore">Explore</a>
          <a href="/login" className="login-link">Log in</a>
          <a href="/signup" className="signup-button">Sign up</a>
        </div>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-content">
            <div className="hero-pill">
              <span className="status-dot"></span>
              Your own space on the internet
            </div>

            <h1>
              Create your own page
              <br />
              for others to see <span>you.</span>
            </h1>

            <p className="hero-description">
              Create a personal website that brings your world together.
              Share your photos, stories, playlists, interests, and
              everything that makes you who you are.
            </p>

            <div className="hero-actions">
              <a className="primary-button" href="#explore">
                Create Your Persona →
              </a>
              <a className="secondary-button" href="/about">
                Learn more
              </a>
            </div>
          </div>
        </section>

        <section className="explore-section" id="explore">
          <div className="section-heading">
            <p className="section-kicker">A world of your own</p>
            <h2>What could your Persona</h2>
              <h2>look like<span>?</span></h2>
            <p>
              Every person has a different story. Here's a glimpse
              at the kinds of spaces you could create.
            </p>
          </div>

          <div className="example-tabs">
            {examples.map((item, index) => (
              <button
                key={item.username}
                className={activeExample === index ? 'example-tab active' : 'example-tab'}
                onClick={() => setActiveExample(index)}
              >
                {item.name}
              </button>
            ))}
          </div>

          <div className="website-preview">
            <div className="preview-toolbar">
              <div className="window-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <div className="preview-url">
                persona.site/{example.username}
              </div>
              <div className="toolbar-spacer"></div>
            </div>

            <div className={`sample-site ${example.color}`}>
              <div className="sample-nav">
                <span className="sample-logo">personal space.</span>
                <span className="sample-nav-links">Home　 About　 Collections</span>
              </div>

              <div className="sample-content">
                <div className="sample-avatar">{example.initials}</div>
                <p className="sample-name">{example.name}</p>
                <h3>{example.heading}</h3>
                <p className="sample-description">{example.description}</p>

                <div className="sample-tags">
                  {example.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>

                <div className="sample-collections">
                  {example.collections.map((collection, index) => (
                    <div className={`collection collection-${index + 1}`} key={collection}>
                      <span>{collection}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="about-card">
            <p className="section-kicker">More than a profile</p>
            <h2>Your life doesn't fit in a bio<span>.</span></h2>
            <p>
              Your interests, memories, creativity, and experiences
              deserve more room than a typical social media profile can give them.
              Persona is a place to bring it all together and make
              something that feels like you.
            </p>
            <a href="#explore" className="text-link">
              Explore the possibilities <span>→</span>
            </a>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-main">
          <div className="footer-brand">
            <a className="logo" href="#home">
              persona<span>.</span>
            </a>
            <p>Your space. Your story. Your Persona.</p>
          </div>

          <div className="footer-links">
            <a href="/about">About</a>
            <a href="/explore">Explore</a>
            <a href="/terms">Terms</a>
            <a href="/privacy">Privacy</a>
            <a href="/contact">Contact</a>
          </div>
        </div>

        <div className="footer-bottom" id="footer">
          <span>© 2026 Persona. All rights reserved.</span>
          <span>Made for individuality.</span>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<About />} />
      <Route path="/explore" element={<Explore />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
    </Routes>
  );
}

export default App;
