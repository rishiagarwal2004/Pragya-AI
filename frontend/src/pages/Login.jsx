import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    const apiBase = import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "http://localhost:5000";
    window.location.href = `${apiBase}/api/auth/google`;
  };


  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        
        <h1>Welcome back</h1>

        <p className="auth-subtitle">
          Log in to continue studying smarter.
        </p>

        {error && (
          <div className="alert-error">
            {error}
          </div>
        )}

        {/* Email */}
        <label htmlFor="email">
          Email
        </label>

        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          autoComplete="email"
          required
        />

        {/* Password */}
        <label htmlFor="password">
          Password
        </label>

        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          autoComplete="current-password"
          required
        />

        {/* Normal Login */}
        <button
          className="btn-primary"
          type="submit"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Log In"}
        </button>

        {/* Divider */}
        <div className="login-divider">
          <span>OR</span>
        </div>

        {/* Google Login */}
        <button
          type="button"
          className="btn-google"
          onClick={handleGoogleLogin}
        >
          <svg
            className="google-icon"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              fill="#4285F4"
              d="M21.35 12.27c0-.71-.06-1.39-.18-2.05H12v3.88h5.24a4.48 4.48 0 0 1-1.94 2.94v2.45h3.14c1.84-1.69 2.91-4.18 2.91-7.22z"
            />

            <path
              fill="#34A853"
              d="M12 21.8c2.63 0 4.84-.87 6.45-2.36l-3.14-2.45c-.87.58-1.98.92-3.31.92-2.54 0-4.7-1.72-5.47-4.03H3.28v2.53A9.75 9.75 0 0 0 12 21.8z"
            />

            <path
              fill="#FBBC05"
              d="M6.53 13.88A5.86 5.86 0 0 1 6.22 12c0-.65.11-1.28.31-1.88V7.59H3.28A9.75 9.75 0 0 0 2.25 12c0 1.57.38 3.05 1.03 4.41l3.25-2.53z"
            />

            <path
              fill="#EA4335"
              d="M12 6.09c1.43 0 2.71.49 3.72 1.45l2.79-2.79C16.84 3.18 14.63 2.2 12 2.2a9.75 9.75 0 0 0-8.72 5.39l3.25 2.53C7.3 7.81 9.46 6.09 12 6.09z"
            />
          </svg>

          <span>Continue with Google</span>
        </button>

        {/* Register */}
        <p className="auth-switch">
          Don't have an account?{" "}
          <Link to="/register">
            Sign up
          </Link>
        </p>

      </form>
    </div>
  );
};

export default Login;