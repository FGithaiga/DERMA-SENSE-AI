
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../App.css";

function Auth() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    login,
    register,
    checkUsernameAvailability,
  } = useAuth();

  const page = location.pathname === "/register" ? "signup" : "login";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [message, setMessage] = useState(
    location.state?.message || ""
  );

  const [messageType, setMessageType] = useState(
    location.state?.messageType || ""
  );

  const [loading, setLoading] = useState(false);
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState("");
  const [usernameAvailable, setUsernameAvailable] = useState(null);

  const usernamePrefixes = [
    "Glow",
    "Velvet",
    "Dewy",
    "Bloom",
    "Luna",
    "Radiant",
    "Petal",
    "Aura",
    "Honey",
    "Cloud",
    "Blush",
    "Silk",
    "Pearl",
    "Golden",
    "Serene",
    "Rose",
    "Crystal",
    "Dream",
    "Flora",
    "Ivory",
  ];

  const usernameSuffixes = [
    "Muse",
    "Bloom",
    "Aura",
    "Theory",
    "Whisper",
    "Dream",
    "Canvas",
    "Petals",
    "Glow",
    "Haven",
    "Beauty",
    "Soul",
    "Garden",
    "Charm",
    "Diary",
    "Essence",
    "Glow",
    "Studio",
    "Magic",
    "Radiance",
  ];

  useEffect(() => {
    if (location.state?.message) {
      setMessage(location.state.message);
      setMessageType(location.state.messageType || "success");

      navigate(location.pathname, {
        replace: true,
        state: null,
      });
    }
  }, [location.pathname, location.state, navigate]);

  const showFeedback = (text, type = "error") => {
    setMessage(text);
    setMessageType(type);
  };

  const resetUsernameStatus = () => {
    setUsernameStatus("");
    setUsernameAvailable(null);
  };

  const switchPage = (nextPage) => {
    setMessage("");
    setUsername("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setFullName("");
    setAgreeTerms(false);
    setRememberMe(false);
    setShowPassword(false);
    setShowConfirmPassword(false);
    resetUsernameStatus();

    navigate(nextPage === "signup" ? "/register" : "/login");
  };

  // Generate creative username suggestions.
  const generateUsername = () => {
    let suggestion = "";

    do {
      const prefix =
        usernamePrefixes[
          Math.floor(Math.random() * usernamePrefixes.length)
        ];

      const suffix =
        usernameSuffixes[
          Math.floor(Math.random() * usernameSuffixes.length)
        ];

      suggestion = `${prefix}${suffix}`;
    } while (
      suggestion.toLowerCase() === username.trim().toLowerCase()
    );

    setUsername(suggestion);
    resetUsernameStatus();
    setMessage("");
  };

  // Check username availability with the backend.
  const handleUsernameCheck = async () => {
    const value = username.trim();

    if (!value) {
      resetUsernameStatus();
      return false;
    }

    const usernamePattern = /^[a-zA-Z0-9_]{3,30}$/;

    if (!usernamePattern.test(value)) {
      setUsernameAvailable(false);
      setUsernameStatus(
        "Use 3–30 letters, numbers or underscores."
      );
      return false;
    }

    setUsernameChecking(true);
    setUsernameStatus("Checking username...");
    setUsernameAvailable(null);

    try {
      const result = await checkUsernameAvailability(value);

      if (result.available) {
        setUsernameAvailable(true);
        setUsernameStatus("Username is available!");
        return true;
      }

      setUsernameAvailable(false);
      setUsernameStatus(
        "Username is already taken. Try another."
      );

      return false;
    } catch (error) {
      setUsernameAvailable(null);
      setUsernameStatus(
        error.message || "Unable to check username availability."
      );

      return false;
    } finally {
      setUsernameChecking(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    if (loading || usernameChecking) return;

    // Registration validation.
    if (page === "signup" && !fullName.trim()) {
      return showFeedback("Please enter your full name.");
    }

    if (page === "signup" && fullName.trim().length < 2) {
      return showFeedback(
        "Your full name must contain at least 2 characters."
      );
    }

    // Username is required only during registration.
    if (page === "signup") {
      if (!username.trim()) {
        return showFeedback("Please enter your username.");
      }

      const usernamePattern = /^[a-zA-Z0-9_]{3,30}$/;

      if (!usernamePattern.test(username.trim())) {
        return showFeedback(
          "Your username must contain 3–30 letters, numbers or underscores."
        );
      }
    }

    // Email is required for both login and registration.
    if (!email.trim()) {
      return showFeedback("Please enter your email address.");
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      return showFeedback("Please enter a valid email address.");
    }

    if (!password) {
      return showFeedback("Please enter your password.");
    }

    if (password.length < 8) {
      return showFeedback(
        "Your password must contain at least 8 characters."
      );
    }

    if (page === "signup") {
      if (password !== confirmPassword) {
        return showFeedback("Your passwords do not match.");
      }

      if (!agreeTerms) {
        return showFeedback(
          "Please accept the terms to continue."
        );
      }

      // Verify username availability before registration.
      const available = await handleUsernameCheck();

      if (!available) {
        return showFeedback(
          "Please choose an available username before creating your account."
        );
      }
    }

    setLoading(true);

    try {
      if (page === "signup") {
        await register({
          full_name: fullName.trim(),
          username: username.trim().toLowerCase(),
          email: email.trim().toLowerCase(),
          password,
        });

        navigate("/login", {
          replace: true,
          state: {
            message:
              "Your account has been created successfully. You can now sign in using your email address.",
            messageType: "success",
          },
        });

        return;
      }

      // Login using email and password.
      await login({
        email: email.trim().toLowerCase(),
        password,
        rememberMe,
      });

      navigate("/dashboard", { replace: true });
    } catch (error) {
      showFeedback(
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    showFeedback(
      "Password reset is not yet available. Please contact the system administrator if you cannot access your account.",
      "error"
    );
  };

  return (
    <main
      className={`auth-page ${
        page === "login" ? "login-page" : "signup-page"
      }`}
    >
      <div className="auth-background-shape shape-one"></div>
      <div className="auth-background-shape shape-two"></div>

      <section className="auth-wrapper">

        <header className="brand-header">
          <div className="brand-icon">D</div>
          <span>
            DERMA<span className="brand-highlight">-SENSE</span>
          </span>
        </header>

        <div className="auth-card">

          <div className="auth-form-section">

            <div className="form-heading">
              <span className="welcome-label">
                {page === "login"
                  ? "WELCOME BACK"
                  : "YOUR SKINCARE JOURNEY"}
              </span>

              <h1>
                {page === "login" ? (
                  <>Hello <span>again!</span></>
                ) : (
                  <>Create your <span>account.</span></>
                )}
              </h1>

              <p>
                {page === "login"
                  ? "Sign in to continue your personalised skincare journey."
                  : "Join DERMA-SENSE and start understanding your skin better."}
              </p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>

              {page === "signup" && (
                <div className="input-group">
                  <label htmlFor="fullName">Full name</label>

                  <input
                    id="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    autoComplete="name"
                    required
                  />
                </div>
              )}

              {page === "signup" && (
                <div className="input-group">
                  <label htmlFor="username">Choose a username</label>

                  <div className="input-wrapper">
                    <span className="input-icon">@</span>

                    <input
                      id="username"
                      type="text"
                      placeholder="Choose your username"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value);
                        resetUsernameStatus();
                      }}
                      onBlur={handleUsernameCheck}
                      autoComplete="username"
                      minLength={3}
                      maxLength={30}
                      required
                    />
                  </div>

                  <button
                    type="button"
                    className="text-link"
                    onClick={generateUsername}
                  >
                    Suggest a username
                  </button>

                  <small>
                    Use 3–30 letters, numbers or underscores.
                  </small>

                  {usernameStatus && (
                    <small
                      role="status"
                      style={{
                        color:
                          usernameAvailable === true
                            ? "#2e8b57"
                            : usernameAvailable === false
                              ? "#c0392b"
                              : "inherit",
                      }}
                    >
                      {usernameStatus}
                    </small>
                  )}
                </div>
              )}

              <div className="input-group">
                <label htmlFor="email">Email address</label>

                <div className="input-wrapper">
                  <span className="input-icon">✉</span>

                  <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="password">Password</label>

                <div className="input-wrapper">
                  <span className="input-icon">⌑</span>

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={
                      page === "login"
                        ? "current-password"
                        : "new-password"
                    }
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {page === "signup" && (
                <div className="input-group">
                  <label htmlFor="confirmPassword">
                    Confirm password
                  </label>

                  <div className="input-wrapper">
                    <span className="input-icon">⌑</span>

                    <input
                      id="confirmPassword"
                      type={
                        showConfirmPassword ? "text" : "password"
                      }
                      placeholder="Confirm your password"
                      value={confirmPassword}
                      onChange={(e) =>
                        setConfirmPassword(e.target.value)
                      }
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      aria-label={
                        showConfirmPassword
                          ? "Hide password"
                          : "Show password"
                      }
                    >
                      {showConfirmPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>
              )}

              {page === "login" ? (
                <div className="form-options">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) =>
                        setRememberMe(e.target.checked)
                      }
                    />

                    <span>Remember me</span>
                  </label>

                  <button
                    type="button"
                    className="text-link"
                    onClick={handleForgotPassword}
                  >
                    Forgot password?
                  </button>
                </div>
              ) : (
                <label className="checkbox-label terms-label">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) =>
                      setAgreeTerms(e.target.checked)
                    }
                  />

                  <span>
                    I agree to the terms and privacy policy.
                  </span>
                </label>
              )}

              {message && (
                <div
                  className={`form-message ${messageType}`}
                  role="alert"
                >
                  {message}
                </div>
              )}

              <button
                type="submit"
                className="submit-button"
                disabled={loading || usernameChecking}
              >
                {loading || usernameChecking
                  ? "Please wait..."
                  : page === "login"
                    ? "Sign In"
                    : "Create Account"}

                {!loading && !usernameChecking && <span>→</span>}
              </button>

            </form>

            <div className="auth-switch">
              {page === "login" ? (
                <>
                  Don't have an account?

                  <button
                    type="button"
                    onClick={() => switchPage("signup")}
                  >
                    Create Account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?

                  <button
                    type="button"
                    onClick={() => switchPage("login")}
                  >
                    Sign In
                  </button>
                </>
              )}
            </div>

            <div className="form-footer">
              <span>✦</span> Your skin deserves thoughtful care.
            </div>

          </div>

          <aside className="auth-visual">

            <div className="visual-top">
              <span className="visual-tag">
                YOUR SKIN, YOUR STORY
              </span>

              <span className="sparkle">✦</span>
            </div>

            <div className="visual-image-container">
              <img
                src="https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?auto=format&fit=crop&w=800&q=85"
                alt="Skincare beauty portrait"
                className="visual-image"
              />

              <div className="image-caption">
                <span className="caption-dot"></span>
                Celebrate your natural glow
              </div>
            </div>

            <div className="visual-copy">
              <h2>
                Get to know
                <br />
                <span>your skin.</span>
              </h2>

              <p>
                Discover a skincare experience built around understanding
                your skin type and helping you make informed choices.
              </p>
            </div>

            <div className="visual-decoration decoration-one">✿</div>
            <div className="visual-decoration decoration-two">✦</div>

          </aside>

        </div>

        <footer className="page-footer">
          © 2026 DERMA-SENSE AI. All rights reserved.
        </footer>

      </section>
    </main>
  );
}

export default Auth;
