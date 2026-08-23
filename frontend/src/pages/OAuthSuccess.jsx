import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const OAuthSuccess = () => {
  const navigate = useNavigate();
  const { googleLogin } = useAuth();

  useEffect(() => {
    const handleGoogleLogin = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const token = params.get("token");

        if (!token) {
          navigate("/login");
          return;
        }

        await googleLogin(token);

        navigate("/");
      } catch (error) {
        console.error("Google login failed:", error);
        navigate("/login");
      }
    };

    handleGoogleLogin();
  }, []);

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Signing you in...</h1>
        <p className="auth-subtitle">
          Please wait...
        </p>
      </div>
    </div>
  );
};

export default OAuthSuccess;