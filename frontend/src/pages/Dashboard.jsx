import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getApiErrorMessage } from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

const Dashboard = () => {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [plans, setPlans] = useState([]);
  const [freshStats, setFreshStats] = useState(null);
  const [error, setError] = useState("");
  const [quizFilter, setQuizFilter] = useState("all");

  useEffect(() => {
    api.get("/quiz").then((res) => setQuizzes(res.data)).catch((err) => setError(getApiErrorMessage(err, "Could not load dashboard data")));
    api.get("/studyplan").then((res) => setPlans(res.data)).catch((err) => setError(getApiErrorMessage(err, "Could not load dashboard data")));
    // Points/streak/badges change often — pull the latest instead of relying
    // on the snapshot cached at login time.
    api.get("/auth/me").then((res) => setFreshStats(res.data.stats)).catch((err) => setError(getApiErrorMessage(err, "Could not load dashboard data")));
  }, []);

  const stats = freshStats || user?.stats || {};
  const accuracy =
    stats.totalQuestions > 0 ? Math.round((stats.totalCorrect / stats.totalQuestions) * 100) : 0;
  const filteredQuizzes = quizzes.filter((quiz) => {
    const attempted = quiz.attempt?.score !== undefined;
    if (quizFilter === "attempted") return attempted;
    if (quizFilter === "not-attempted") return !attempted;
    return true;
  });

  return (
    <div className="page">
      <section className="dashboard-hero">
        <div className="dashboard-hero-copy">
          <span className="dashboard-eyebrow">YOUR LEARNING SPACE</span>
          <h1>Welcome back, {user?.name?.split(" ")[0] || "learner"} <span aria-hidden="true">👋</span></h1>
          <p>Small steps add up. See your progress and choose what to work on next.</p>
          <div className="dashboard-hero-actions">
            <Link to="/quiz" className="dashboard-action-primary">Create a quiz <span aria-hidden="true">→</span></Link>
            <Link to="/study-plan" className="dashboard-action-secondary">Open study plan</Link>
          </div>
        </div>
        <div className="dashboard-hero-highlight" aria-label={`${stats.totalQuestions || 0} questions answered`}>
          <span aria-hidden="true">✨</span>
          <strong>{stats.totalQuestions || 0}</strong>
          <small>questions answered</small>
        </div>
      </section>

      <div className="dashboard-section-heading">
        <div>
          <h2>Your progress</h2>
          <p>A quick look at how your learning is going.</p>
        </div>
      </div>
      {error && <div className="alert-error">{error}</div>}

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-icon" aria-hidden="true">📝</span>
          <span className="stat-value">{stats.quizzesTaken || 0}</span>
          <span className="stat-label">Quizzes Taken</span>
        </div>
        <div className="stat-card">
          <span className="stat-icon" aria-hidden="true">🎯</span>
          <span className="stat-value">{accuracy}%</span>
          <span className="stat-label">Quiz Accuracy</span>
          <span className="stat-progress" role="progressbar" aria-label="Quiz accuracy" aria-valuenow={accuracy} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${accuracy}%` }} />
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-icon" aria-hidden="true">📅</span>
          <span className="stat-value">{plans.length}</span>
          <span className="stat-label">Study Plans</span>
        </div>
        <div className="stat-card">
          <span className="stat-icon" aria-hidden="true">✨</span>
          <span className="stat-value">{stats.points || 0}</span>
          <span className="stat-label">Points</span>
        </div>
        <div className="stat-card">
          <span className="stat-icon" aria-hidden="true">🔥</span>
          <span className="stat-value">{stats.studyStreak || 0}</span>
          <span className="stat-label">Day Streak</span>
        </div>
      </div>

      {stats.badges?.length > 0 && (
        <div className="recent-section">
          <h2>Your Badges</h2>
          <div className="badge-row">
            {stats.badges.map((b) => (
              <span key={b} className="badge-chip">{b}</span>
            ))}
          </div>
        </div>
      )}

      <div className="dashboard-section-heading">
        <div>
          <h2>Explore your tools</h2>
          <p>Choose a workspace and keep your momentum going.</p>
        </div>
      </div>
      <div className="feature-grid">
        <Link to="/chat" className="feature-card">
          <h3>💬 AI Chat</h3>
          <p>Ask questions and get instant, clear explanations on any topic.</p>
        </Link>
        <Link to="/quiz" className="feature-card">
          <h3>📝 Quiz Generator</h3>
          <p>Generate custom quizzes on any subject to test your knowledge.</p>
        </Link>
        <Link to="/study-plan" className="feature-card">
          <h3>📅 Study Plan</h3>
          <p>Get a personalized day-by-day plan based on your goals.</p>
        </Link>
        <Link to="/coding" className="feature-card">
          <h3>💻 Coding Assistant</h3>
          <p>Debug code, get explanations, and improve your programming.</p>
        </Link>
        <Link to="/flashcards" className="feature-card">
          <h3>🗂️ Flashcards</h3>
          <p>AI-generated flashcards with spaced-repetition review.</p>
        </Link>
        <Link to="/notes" className="feature-card">
          <h3>📄 Notes Summarizer</h3>
          <p>Upload a PDF or paste notes to get an instant summary.</p>
        </Link>
        <Link to="/leaderboard" className="feature-card">
          <h3>🏆 Leaderboard</h3>
          <p>See how your points and streak stack up against others.</p>
        </Link>
        <Link to="/practice" className="feature-card">
          <h3>🧠 Practice Area</h3>
          <p>See how your learning , solve a problems .</p>
        </Link>        
      </div>

      <div className="recent-section">
        <div className="recent-header">
          <div>
            <h2>Recent Quizzes</h2>
            <p>Pick up where you left off.</p>
          </div>
          <div className="quiz-filters" role="group" aria-label="Filter quizzes">
            {[
              { value: "all", label: "All" },
              { value: "attempted", label: "Attempted" },
              { value: "not-attempted", label: "Not started" },
            ].map((filter) => (
              <button
                key={filter.value}
                type="button"
                className={`quiz-filter${quizFilter === filter.value ? " active" : ""}`}
                aria-pressed={quizFilter === filter.value}
                onClick={() => setQuizFilter(filter.value)}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
        {quizzes.length === 0 ? (
          <p className="empty-state">No quizzes yet — generate your first one!</p>
        ) : filteredQuizzes.length === 0 ? (
          <p className="empty-state">No quizzes match this filter yet.</p>
        ) : (
          <ul className="list dashboard-quiz-list">
            {filteredQuizzes.slice(0, 5).map((q) => (
              <li key={q._id}>
                <span className="dashboard-quiz-topic">{q.topic}</span>
                <span className="tag">{q.difficulty}</span>
                {q.attempt?.score !== undefined ? (
                  <span className="score">{q.attempt.score}/{q.questions.length}</span>
                ) : (
                  <span className="dashboard-quiz-status">Not started</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
