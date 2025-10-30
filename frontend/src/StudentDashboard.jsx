import React from 'react';
import './ParentDashboard.css';
import Chatbot from './Chatbot.jsx';
import { useNavigate } from 'react-router-dom';

const handleLogout = () => {
  localStorage.removeItem("access_token");
  window.location.href = '/login';
};

function StudentDashboard() {
  const navigate = useNavigate();

  return (
    <div className="dashboard-body">
      {/* HEADER */}
      <header className="dashboard-header">
        <div className="dashboard-title">
          <h1>🎓 Student Dashboard</h1>
          <p className="welcome-text">Welcome back, Student!</p>
        </div>

        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </header>

      {/* MAIN SECTION */}
      <main className="dashboard-main">
        <div className="chatbot-container">
          <Chatbot />

          <button
            className="feedback-button"
            onClick={() => navigate('/feedback')}
          >
            💬 Give Feedback
          </button>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="dashboard-footer">
        <p>© 2025 EduVoice System | Designed for Students</p>
      </footer>
    </div>
  );
}

export default StudentDashboard;
