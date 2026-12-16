import creatorPhoto from "../assets/melol.jpg";
import "./About.css";

function About() {
  return (
    <div className="about-page">
      <header className="about-nav">
        <a href="/" className="about-logo">
          persona<span>.</span>
        </a>

        <nav>
            <a href="/">Home</a>
            <a href="/login">Log in</a>
            <a href="/signup" className="about-signup">
                Get started
            </a>
        </nav>
      </header>

      <main>
        <section className="about-hero">
          <p className="about-kicker">THE IDEA BEHIND PERSONA</p>
          <h1>
            What makes Persona
            <br />
            <span>Different?</span>
          </h1>
          <p>
            I already have social media. Why would I want to make a Persona?
          </p>
        </section>

        <section className="about-story">
          <p className="about-kicker">WHY PERSONA EXISTS</p>
          <h2>Your life doesn't fit in a bio<span>.</span></h2>
          <p>
            Chances are, you already have a social media profile.
            But think about it: you don't have the liberty to express yourself fully on those
            platforms. Sure, you have some pictures, videos, and a short bio, but your life has more to it than that!
            </p>
            <p>
            You deserve to be able to express yourself fully. Maybe you're a movie person;
            maybe you're a master playlist curator. In my opinion, standard social media platforms
            don't let you  express yourself fully.
            Perhaps you met someone new and want to give them a look into yourself and your interests.
            Giving them your social media is cliche, and it doesn't really show the <i>real</i> you. Persona does.
          </p>
          <p>
            When you make your Persona, you'll find that you have more options than normal.
            You can link playlists, photo albums, create recipes, write stories (yes, actual stories),
            show off your achievements, and even more.
            </p>
            <p>
            We've become so accustomed to only having the option to post videos and photos. Why? We've never thought that it could be so much more than that. It can be-try it out!
          </p>
        </section>

        <section className="creator-section">
          <div className="creator-photo">
              <img src={creatorPhoto} alt="Persona creator" />
          </div>

          <div className="creator-text">
            <p className="about-kicker">MEET THE CREATOR</p>
            <h2>Who thought of this<span>?</span></h2>
            <p>
              Hey! I'm Caleb, a college kid who had an idea during class one day. I had been crafting a new music playlist (I love music), and I was reflecting
              on how my social medias don't allow me to express my love for my playlists. I think we're all used to the limitations
              that social media platforms have. But then I thought: why not make a platform that does that?
            </p>
            <p>
              I don't know if this will become a big thing, or if this will only stay inside of the classroom. I'm in here right now actually. But I'm happy I had the idea. What'd be funny
              is if something similar to this became a big thing. I'll say that I thought of it first lol.
            </p>
            <p>
              If you need to contact me for any reason, my contact information is on the bottom of this page.
            </p>
            <p>I hope you enjoy Persona :)</p>

        <p>- caleb</p>
          </div>
        </section>

        <section className="about-cta">
          <h2>Want to create your own Persona<span>?</span></h2>
          <a href="/signup" className="about-signup">
            Create your Persona →
          </a>
        </section>
      </main>

        <footer className="footer">
        <div className="footer-main">
            <div className="footer-brand">
            <a className="logo" href="/">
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

export default About;
