import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ChatInterface from './components/Chat/ChatInterface';
import './index.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // FORCE LOGOUT ON APP STARTUP - Clear any old cookies
    const forceLogout = async () => {
      try {
        await fetch('http://localhost:5001/api/v1/auth/logout', {
          method: 'POST',
          credentials: 'include'
        });
      } catch (e) {
        // Ignore errors
      }
    };

    // Check if user is authenticated
    const checkAuth = async () => {
      // First, clear any old cookies
      await forceLogout();

      try {
        const response = await fetch('http://localhost:5001/api/v1/auth/check', {
          credentials: 'include'
        });
        setIsAuthenticated(response.ok);
      } catch (error) {
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? <Navigate to="/chat" /> : <Login onLogin={() => setIsAuthenticated(true)} />
          }
        />
        <Route
          path="/register"
          element={
            isAuthenticated ? <Navigate to="/chat" /> : <Register />
          }
        />
        <Route
          path="/chat"
          element={
            isAuthenticated ? <ChatInterface onLogout={() => setIsAuthenticated(false)} /> : <Navigate to="/login" />
          }
        />
        <Route path="/" element={<Navigate to={isAuthenticated ? "/chat" : "/login"} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
