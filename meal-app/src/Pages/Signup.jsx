import { useState } from 'react';
import logo from './logo.png';
import './login.css';

const API_BASE_URL = (process.env.REACT_APP_API_URL || 'http://localhost:3001')
  .replace(/\/+$/, '');

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const fullName = String(formData.get('fullName') || '').trim();
    const username = String(formData.get('username') || '').trim();
    const password = String(formData.get('password') || '');

    if (!fullName || !username || !password) {
      setMessageType('error');
      setMessage('Please complete your full name, username, and password.');
      return;
    }

    setIsSubmitting(true);
    setMessage('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, username, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || 'Unable to create account.'
        );
      }

      setMessageType('info');
      setMessage('Account created successfully! Redirecting to login...');
      form.reset();

      setTimeout(() => {
        window.location.assign('/login');
      }, 700);
    } catch (error) {
      setMessageType('error');
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to create account. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-decoration decoration-one"></div>
      <div className="login-decoration decoration-two"></div>
      <div className="login-decoration decoration-three"></div>

      <div className="login-card">
        <a href="/" className="login-brand">
          <img
            alt="MealMind"
            className="login-logo"
            src={logo}
          />
        </a>

        <div className="login-heading">
          <span className="form-label">CREATE YOUR ACCOUNT</span>
          <h1>Join MealMind</h1>
          <p>Enter your details to get started.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-field">
            <label htmlFor="signupFullName">Full name</label>
            <input
              autoComplete="name"
              id="signupFullName"
              name="fullName"
              placeholder="Enter your full name"
              required
              type="text"
            />
          </div>

          <div className="login-field">
            <label htmlFor="signupUsername">Username</label>
            <input
              autoComplete="username"
              id="signupUsername"
              name="username"
              placeholder="Choose a username"
              required
              type="text"
            />
          </div>

          <div className="login-field">
            <label htmlFor="signupPassword">Password</label>
            <div className="password-wrapper">
              <input
                autoComplete="new-password"
                id="signupPassword"
                name="password"
                placeholder="Create a password"
                required
                type={showPassword ? 'text' : 'password'}
              />
              <button
                className="toggle-password"
                onClick={() => setShowPassword((visible) => !visible)}
                type="button"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            className="login-button"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? 'Creating account...' : 'Create Account'}
            <span>→</span>
          </button>

          {message && (
            <p
              className={`login-message login-message-${messageType}`}
              role={messageType === 'error' ? 'alert' : 'status'}
            >
              {message}
            </p>
          )}
        </form>

        <div className="login-register">
          Already have an account?
          <a href="/login"> Log in</a>
        </div>

      </div>
    </main>
  );
}

export default Signup;
