import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

const navItems = [
  { to: "/", label: "Dashboard", end: true, icon: "grid" },
  { to: "/chat", label: "AI Chat", icon: "chat" },
  { to: "/quiz", label: "Quiz", icon: "quiz" },
  { to: "/study-plan", label: "Study Plan", icon: "plan" },
  { to: "/coding", label: "Coding", icon: "code" },
  { to: "/flashcards", label: "Flashcards", icon: "cards" },
  { to: "/notes", label: "Notes", icon: "notes" },
  { to: "/leaderboard", label: "Leaders", icon: "leaderboard" },
  { to: "/practice", label: "Practice", icon: "practice" },
];

const icons = {
  grid: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>
  ),
  chat: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/><path d="M8 9h8M8 13h5"/></svg>
  ),
  quiz: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 3.5 2.3c-.9.4-1.1 1.1-1.1 1.7M12 16.8v.2"/></svg>
  ),
  plan: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="16" rx="3"/><path d="M8 3v4M16 3v4M4 10h16M8 14l2 2 5-5"/></svg>
  ),
  code: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 9-4 3 4 3M16 9l4 3-4 3M14 5l-4 14"/></svg>
  ),
  cards: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="16" rx="3"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>
  ),
  notes: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h12l4 4v14H4z"/><path d="M16 3v5h5M8 12h8M8 16h8"/></svg>
  ),
  leaderboard: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H3v2a4 4 0 0 0 5 4M17 6h4v2a4 4 0 0 1-5 4"/></svg>
  ),
  practice: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>
  ),
  menu: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
  ),
  close: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
  ),
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const closeOnWideScreen = () => {
      if (window.innerWidth > 1100) setMenuOpen(false);
    };
    window.addEventListener("resize", closeOnWideScreen);
    return () => window.removeEventListener("resize", closeOnWideScreen);
  }, []);

  useEffect(() => {
    const closeProfileOnOutsideClick = (event) => {
      if (!profileRef.current?.contains(event.target)) setProfileOpen(false);
    };
    const closeProfileOnEscape = (event) => {
      if (event.key === "Escape") setProfileOpen(false);
    };

    document.addEventListener("pointerdown", closeProfileOnOutsideClick);
    document.addEventListener("keydown", closeProfileOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeProfileOnOutsideClick);
      document.removeEventListener("keydown", closeProfileOnEscape);
    };
  }, []);

  if (!user) return null;

  const handleLogoClick = () => {
    navigate("/", { replace: true });
    setMenuOpen(false);
  };

  const closeMenu = () => {
    setMenuOpen(false);
    setProfileOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
    setMenuOpen(false);
    setProfileOpen(false);
  };

  return (
    <header className="navbar-shell">
      <nav className="navbar" aria-label="Primary navigation">
        <NavLink
          to="/"
          onClick={handleLogoClick}
          className="navbar-brand"
          aria-label="Pragya AI dashboard"
        >
          <span className="logo-dot" />
          <span className="pragya-logo">Pragya - AI</span>
        </NavLink>

        <button
          type="button"
          className="navbar-menu-toggle"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          onClick={() => {
            setMenuOpen((open) => !open);
            setProfileOpen(false);
          }}
        >
          {menuOpen ? icons.close : icons.menu}
        </button>

        <div className={`navbar-panel${menuOpen ? " open" : ""}`}>
          <div className="navbar-links">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeMenu}
                className={({ isActive }) => `navbar-link${isActive ? " active" : ""}`}
              >
                <span className="navbar-link-icon">{icons[item.icon]}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
          <div className="navbar-user" ref={profileRef}>
            <button
              type="button"
              className="navbar-profile-trigger"
              aria-expanded={profileOpen}
              aria-controls="navbar-profile-card"
              aria-label={`${profileOpen ? "Hide" : "Show"} profile details for ${user.name || "your account"}`}
              onClick={() => setProfileOpen((open) => !open)}
            >
              <span className="navbar-avatar" aria-hidden="true">
                {user.name?.trim().charAt(0).toUpperCase() || "U"}
              </span>
              <span className="navbar-greeting">
                <small>Welcome back</small>
                <strong>{user.name?.split(" ")[0] || "Student"}</strong>
              </span>
              <svg className="navbar-profile-chevron" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m7 10 5 5 5-5" />
              </svg>
            </button>
            <section
              className="navbar-profile-card"
              id="navbar-profile-card"
              aria-labelledby="navbar-profile-title"
              hidden={!profileOpen}
            >
              <div className="navbar-profile-heading">
                <span className="navbar-avatar navbar-avatar-large" aria-hidden="true">
                  {user.name?.trim().charAt(0).toUpperCase() || "U"}
                </span>
                <div className="navbar-profile-identity">
                  <h2 id="navbar-profile-title">{user.name || "Student"}</h2>
                  <p>{user.email || "Email not available"}</p>
                </div>
              </div>
              <div className="navbar-profile-stats" aria-label="Study statistics">
                <div>
                  <strong>{user.stats?.studyStreak ?? 0}</strong>
                  <span>Day streak</span>
                </div>
                <div>
                  <strong>{user.stats?.quizzesTaken ?? 0}</strong>
                  <span>Quizzes</span>
                </div>
                <div>
                  <strong>{user.stats?.points ?? 0}</strong>
                  <span>Points</span>
                </div>
              </div>
            </section>
            <button type="button" onClick={handleLogout} className="btn-ghost" aria-label="Logout">
              Logout
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
