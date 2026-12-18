import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, User, ShieldCheck, LogIn, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import BrandLogo from "../Components/BrandLogo";

export default function Login() {
  const [role, setRole] = useState("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [socialModal, setSocialModal] = useState(null);
  const [socialName, setSocialName] = useState("");
  const [socialEmail, setSocialEmail] = useState("");
  const [forgotModal, setForgotModal] = useState(false);

  const { loginWithEmail, socialLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter both email address and password.");
      return;
    }
    setSubmitting(true);
    try {
      const loggedUser = await loginWithEmail({ email, password, role, remember: rememberMe });
      navigate(loggedUser.role === "admin" ? "/admin" : "/");
    } catch (err) {
      setError(err.response?.data?.error || "Unable to login. Check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = (targetRole) => {
    setRole(targetRole);
    setError("");
    if (targetRole === "admin") {
      setEmail("admin@foodrecipe.com");
      setPassword("Admin@123");
    } else {
      setEmail("vinothini@foodrecipe.com");
      setPassword("User@123");
    }
  };

  const handleSocialConfirm = async (e) => {
    e.preventDefault();
    if (!socialEmail.trim()) return;
    setSubmitting(true);
    try {
      const u = await socialLogin({
        provider: socialModal,
        name: socialName || `${socialModal} Foodie`,
        email: socialEmail,
        role,
      });
      setSocialModal(null);
      navigate(u.role === "admin" ? "/admin" : "/");
    } catch (err) {
      setError(err.response?.data?.error || "Social login failed");
      setSocialModal(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page-bg">
      <div className="auth-split-wrapper">
        {/* Corner Botanical Leaves */}
        <svg className="corner-leaf-tr" viewBox="0 0 80 60" aria-hidden="true">
          <path d="M12 50 Q22 14 68 8 Q54 44 12 50 Z" fill="#65A30D" />
          <path d="M12 50 Q38 30 66 10" stroke="#A3E635" strokeWidth="2" fill="none" />
          <path d="M6 34 Q6 8 34 4 Q28 28 6 34 Z" fill="#84CC16" />
        </svg>

        <div className="auth-split-card">
          {/* LEFT HALF: Full Image + Centered Brand & Welcome Copy */}
          <div className="auth-left-panel">
            <img
              src="/images/auth-left-food.jpg"
              alt="Delicious aromatic biryani bowl with fresh cherry tomatoes"
              className="auth-left-full-img"
            />
            <div className="auth-left-soft-fade" />

            {/* Subtle corner leaves inside left panel */}
            <svg className="inner-leaf-tl" viewBox="0 0 70 70" aria-hidden="true">
              <path d="M10 10 Q42 8 54 34 Q24 40 10 10 Z" fill="#84CC16" opacity="0.65" />
              <path d="M6 36 Q28 24 42 46 Q16 54 6 36 Z" fill="#65A30D" opacity="0.55" />
            </svg>

            <svg className="inner-leaf-mid-r" viewBox="0 0 60 60" aria-hidden="true">
              <path d="M12 42 Q18 12 48 8 Q40 36 12 42 Z" fill="#65A30D" opacity="0.88" />
              <path d="M14 40 Q28 24 46 10" stroke="#A3E635" strokeWidth="1.8" fill="none" />
            </svg>

            <div className="auth-left-top">
              <BrandLogo centered />

              <div className="auth-hero-copy">
                <h1>Welcome Back!</h1>
                <p>Sign in to explore delicious recipes and more...</p>
                <svg viewBox="0 0 180 18" className="auth-smile-arc" aria-hidden="true">
                  <path d="M15 12 Q90 2 165 10" stroke="#FF8C24" strokeWidth="2.8" fill="none" strokeLinecap="round" />
                </svg>
              </div>
            </div>

            <span className="auth-sketch-heart" aria-hidden="true">♡</span>
          </div>

          {/* RIGHT HALF: Clean White Flexible Form */}
          <div className="auth-right-panel">
            <div className="auth-right-inner">
              <div className="role-toggle-pill">
                <button
                  type="button"
                  className={`role-btn ${role === "user" ? "active" : ""}`}
                  onClick={() => {
                    setRole("user");
                    setError("");
                  }}
                >
                  <User size={16} /> User Login
                </button>
                <button
                  type="button"
                  className={`role-btn ${role === "admin" ? "active" : ""}`}
                  onClick={() => {
                    setRole("admin");
                    setError("");
                  }}
                >
                  <ShieldCheck size={16} /> Admin Login
                </button>
              </div>

              <div className="auth-form-header">
                <div className="auth-chef-rays">
                  <svg viewBox="0 0 130 44" className="chef-rays-svg" aria-hidden="true">
                    <line x1="20" y1="22" x2="36" y2="27" stroke="#FF8C24" strokeWidth="2" strokeLinecap="round" />
                    <line x1="14" y1="31" x2="34" y2="31" stroke="#FF8C24" strokeWidth="2" strokeLinecap="round" />
                    <line x1="22" y1="39" x2="37" y2="35" stroke="#FF8C24" strokeWidth="2" strokeLinecap="round" />
                    <path
                      d="M52 28c-4 0-7-2.6-7-6 0-3 2.3-5.4 5.4-5.9C52 12.6 58 10 65 10s13 2.6 14.6 6.1C82.7 16.6 85 19 85 22c0 3.4-3 6-7 6H52z"
                      fill="none"
                      stroke="#FF7A00"
                      strokeWidth="2.4"
                    />
                    <rect x="52" y="28" width="26" height="5" rx="1.5" fill="none" stroke="#FF7A00" strokeWidth="2.2" />
                    <line x1="110" y1="22" x2="94" y2="27" stroke="#FF8C24" strokeWidth="2" strokeLinecap="round" />
                    <line x1="116" y1="31" x2="96" y2="31" stroke="#FF8C24" strokeWidth="2" strokeLinecap="round" />
                    <line x1="108" y1="39" x2="93" y2="35" stroke="#FF8C24" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>
                <h2>Login</h2>
                <p>Access your {role === "admin" ? "admin" : "account"}</p>
              </div>

              {error && <div className="auth-error-banner">{error}</div>}

              <form onSubmit={handleSubmit} className="auth-form">
                <div className="auth-input-group">
                  <Mail size={18} className="auth-input-icon" />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="auth-input-group">
                  <Lock size={18} className="auth-input-icon" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <div className="auth-form-row">
                  <label className="remember-check">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span>Remember Me</span>
                  </label>
                  <button
                    type="button"
                    className="forgot-link"
                    onClick={() => setForgotModal(true)}
                  >
                    Forgot Password?
                  </button>
                </div>

                <button type="submit" className="auth-submit-btn" disabled={submitting}>
                  <LogIn size={18} />
                  <span>{submitting ? "Signing In..." : "Login"}</span>
                </button>
              </form>

              <div className="auth-divider">
                <span>or continue with</span>
              </div>

              <div className="social-row">
                <button
                  type="button"
                  className="social-btn"
                  onClick={() => {
                    setSocialModal("Google");
                    setSocialEmail("foodie.google@gmail.com");
                    setSocialName("Vinothini G");
                  }}
                >
                  <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                    <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3-3C17.2 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.5 2.7C6 7.2 8.7 5 12 5z" />
                    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z" />
                    <path fill="#FBBC05" d="M5.1 14.9c-.2-.8-.4-1.6-.4-2.4s.2-1.7.4-2.4L1.6 7.4C.6 9.4 0 11.6 0 14s.6 4.6 1.6 6.6l3.5-2.7z" />
                    <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-2.9l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.3 0-6-2.2-7-5.2l-3.5 2.7C3.5 20.4 7.4 23 12 23z" />
                  </svg>
                  Google
                </button>
                <button
                  type="button"
                  className="social-btn"
                  onClick={() => {
                    setSocialModal("Facebook");
                    setSocialEmail("foodie.fb@facebook.com");
                    setSocialName("Arun Foodie");
                  }}
                >
                  <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                    <circle cx="12" cy="12" r="11" fill="#1877F2" />
                    <path fill="#FFF" d="M15.4 12.9l.4-2.7h-2.6V8.5c0-.7.4-1.4 1.5-1.4h1.2V4.8s-1.1-.2-2.1-.2c-2.1 0-3.5 1.3-3.5 3.6v2H8v2.7h2.3V20h2.9v-7.1h2.2z" />
                  </svg>
                  Facebook
                </button>
                <button
                  type="button"
                  className="social-btn"
                  onClick={() => {
                    setSocialModal("Apple");
                    setSocialEmail("foodie.apple@icloud.com");
                    setSocialName("Chef Apple");
                  }}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="#111827" aria-hidden="true">
                    <path d="M16.36 1.43c0 1.14-.49 2.2-1.29 2.95-.78.75-1.95 1.33-3.09 1.25-.14-1.12.44-2.27 1.23-3.02.82-.78 2.09-1.35 3.15-1.18zM20.24 17.56c-.45 1.04-.99 2-1.76 2.89-.85.98-1.72 1.94-3.01 1.96-1.24.02-1.64-.73-3.07-.73-1.43 0-1.88.71-3.05.75-1.25.04-2.2-.99-3.06-1.97-1.76-2.01-3.11-5.68-1.3-8.17.9-1.24 2.51-2.02 4.25-2.05 1.33-.02 2.58.89 3.4.89.81 0 2.34-1.1 3.94-.94.67.03 2.56.27 3.77 2.04-.1.06-2.25 1.31-2.22 3.92.03 3.12 2.74 4.16 2.77 4.18-.02.07-.43 1.49-1.46 2.83z" />
                  </svg>
                  Apple
                </button>
              </div>

              <p className="auth-switch-text">
                Don&apos;t have an account?{" "}
                <Link to="/register" className="underlined-link">
                  Register Now
                </Link>
              </p>

              <div className="demo-quick-row">
                <span>Quick Fill:</span>
                <button type="button" onClick={() => handleQuickDemo("user")}>
                  Demo User
                </button>
                <button type="button" onClick={() => handleQuickDemo("admin")}>
                  Demo Admin
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Social Quick Connect Modal */}
      {socialModal && (
        <div className="modal-backdrop" onClick={() => setSocialModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Continue with {socialModal}</h3>
              <button type="button" onClick={() => setSocialModal(null)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSocialConfirm} className="modal-form">
              <label>
                Full Name
                <input
                  type="text"
                  value={socialName}
                  onChange={(e) => setSocialName(e.target.value)}
                  required
                />
              </label>
              <label>
                {socialModal} Email
                <input
                  type="email"
                  value={socialEmail}
                  onChange={(e) => setSocialEmail(e.target.value)}
                  required
                />
              </label>
              <button type="submit" className="auth-submit-btn">
                Sign In with {socialModal}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Forgot Password Modal */}
      {forgotModal && (
        <div className="modal-backdrop" onClick={() => setForgotModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Account Help</h3>
              <button type="button" onClick={() => setForgotModal(false)}>
                <X size={18} />
              </button>
            </div>
            <p style={{ color: "#6B574A", fontSize: "14px", lineHeight: 1.6 }}>
              Use our seeded demo credentials or register a brand-new account anytime:
            </p>
            <div className="demo-creds-box">
              <div>
                <strong>User Account:</strong> vinothini@foodrecipe.com / <code>User@123</code>
              </div>
              <div>
                <strong>Admin Account:</strong> admin@foodrecipe.com / <code>Admin@123</code>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
