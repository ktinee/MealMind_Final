import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import Home from './Pages/Home';
import Login from './Pages/Login';
import Profile from './Pages/Profile';
import Signup from './Pages/Signup';
import { AppFeedback } from './Components/AppFeedback';

const SESSION_KEY = 'mealmind_session';

function getSessionUser() {
  try {
    const savedSession = window.localStorage.getItem(SESSION_KEY);
    return savedSession ? JSON.parse(savedSession) : null;
  } catch {
    return null;
  }
}

function App() {
  const sessionUser = getSessionUser();

  return (
    <Router>
      <AppFeedback />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route
          path="/login"
          element={sessionUser ? <Navigate to="/home" replace /> : <Login />}
        />
        <Route
          path="/signup"
          element={sessionUser ? <Navigate to="/login" replace /> : <Signup />}
        />
        <Route
          path="/home"
          element={sessionUser ? <Home /> : <Navigate to="/" replace />}
        />
        <Route
          path="/favorites"
          element={sessionUser ? <Home initialPage="Favorites" /> : <Navigate to="/" replace />}
        />
       
        <Route
          path="/profile"
          element={sessionUser ? <Profile /> : <Navigate to="/" replace />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
