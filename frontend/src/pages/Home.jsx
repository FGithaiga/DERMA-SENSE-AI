
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ScanFace,
  ShoppingBag,
  MessageCircle,
  ArrowUpRight,
} from "lucide-react";
import heroImage from "../assets/hero.png";
import "../styles/Home.css";

function Home() {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("derma-theme") === "dark";
  });

  useEffect(() => {
    localStorage.setItem("derma-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const toggleTheme = () => {
    setDarkMode((currentMode) => !currentMode);
  };

  const features = [
    {
      number: "01",
      title: "Skin Assessment",
      description:
        "Upload a facial image or record your known skin type.",
      action: "Start assessment",
      icon: ScanFace,
    },
    {
      number: "02",
      title: "Product Recommendations",
      description:
        "Explore skincare suggestions based on your skin type and concerns.",
      action: "Explore products",
      icon: ShoppingBag,
    },
    {
      number: "03",
      title: "Skincare Assistant",
      description:
        "Ask questions and explore skincare information with the AI assistant.",
      action: "Ask the assistant",
      icon: MessageCircle,
    },
  ];

  return (
    <main className={`home-page ${darkMode ? "dark-mode" : ""}`}>
      {/* HEADER */}
      <header className="home-header">
        <Link to="/" className="home-brand">
          <span className="brand-mark">D</span>
          <span>
            DERMA-SENSE <strong>AI</strong>
          </span>
        </Link>

        <nav className="home-nav" aria-label="Main navigation">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#about">About</a>
        </nav>

        <div className="home-header-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={
              darkMode ? "Switch to light mode" : "Switch to dark mode"
            }
            aria-pressed={darkMode}
            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            {darkMode ? "☀" : "☾"}
          </button>

          <Link to="/login" className="nav-login">
            Log In
          </Link>

          <Link to="/register" className="nav-signup">
            Get Started
          </Link>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="home-hero">
        <div className="hero-content">
          <span className="hero-eyebrow">
            <ScanFace
              size={18}
              strokeWidth={2}
              className="hero-eyebrow-icon"
            />
            INTELLIGENT SKINCARE GUIDANCE
          </span>

          <h1>
            Understand Your Skin.
            <span> Care for It Better.</span>
          </h1>

          <p>
            Discover your skin type, explore personalised skincare
            recommendations, and track your skincare journey with
            AI-powered guidance.
          </p>

          <div className="hero-actions">
            <Link to="/register" className="primary-button">
              Get Started
            </Link>

            <a href="#how-it-works" className="secondary-button">
              Explore Routine
            </a>
          </div>

          <div className="hero-trust">
            <span>AI-powered skin scan</span>
            <span>Personalized ingredient matches</span>
            <span>Daily routine &amp; progress tracking</span>
          </div>
        </div>

        <div className="hero-visual">
          <img
            src={heroImage}
            alt="AI facial scanning and skin analysis animation"
          />
        </div>
      </section>

      {/* EXPLORE YOUR SKINCARE TOOLS */}
      <section className="home-features" id="features">
        <div className="section-heading">
          <span>EXPLORE YOUR SKINCARE TOOLS</span>

          <h2>Your Skincare Journey, Made Smarter</h2>

          <p>
            Discover tools designed to help you understand and care
            for your skin.
          </p>
        </div>

        <div className="feature-grid">
          {features.map((feature) => {
            const FeatureIcon = feature.icon;

            return (
              <article className="feature-card" key={feature.number}>
                <div className="feature-card-top">
                  <span className="feature-icon">
                    {feature.number}
                  </span>

                  <FeatureIcon
                    className="feature-card-icon"
                    size={27}
                    strokeWidth={1.8}
                  />
                </div>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>

                <Link
                  to={feature.number === "01" ? "/assessment" : "/login"}
                  className="feature-action"
                >
                  {feature.action}
                  <ArrowUpRight size={17} />
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="home-how" id="how-it-works">
        <div className="section-heading">
          <span>GETTING STARTED</span>

          <h2>Three Steps to Better Skin Awareness</h2>
        </div>

        <div className="steps-grid">
          <article>
            <span>01</span>
            <h3>Create Your Account</h3>
            <p>Set up your personal skincare space.</p>
          </article>

          <article>
            <span>02</span>
            <h3>Understand Your Skin</h3>
            <p>
              Complete a skin assessment or explore manual guidance.
            </p>
          </article>

          <article>
            <span>03</span>
            <h3>Build Your Routine</h3>
            <p>
              Explore recommendations and track your progress.
            </p>
          </article>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="home-about" id="about">
        <div>
          <span>ABOUT DERMA-SENSE AI</span>

          <h2>Technology Meets Personalised Skincare</h2>

          <p>
            DERMA-SENSE AI brings together machine learning,
            skincare knowledge, and personalised recommendations
            to make skincare information easier to explore.
          </p>
        </div>

        <Link to="/register" className="primary-button">
          Start Your Journey
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="home-footer">
        <Link to="/" className="home-brand">
          <span className="brand-mark">D</span>
          <span>
            DERMA-SENSE <strong>AI</strong>
          </span>
        </Link>

        <p>
          AI-assisted skincare guidance. Not a substitute for
          professional dermatological advice.
        </p>

        <span className="footer-copyright">
          © {new Date().getFullYear()} DERMA-SENSE AI
        </span>
      </footer>
    </main>
  );
}

export default Home;
