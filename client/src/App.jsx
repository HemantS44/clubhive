import { Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import ProtectedRoute from './auth/ProtectedRoute'
import './App.css'

// roles use the API names: student, coordinator, admin (= faculty).
function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/student"
        element={<ProtectedRoute roles={['student']}><Dashboard role="student" /></ProtectedRoute>}
      />
      <Route
        path="/coordinator"
        element={<ProtectedRoute roles={['coordinator']}><Dashboard role="coordinator" /></ProtectedRoute>}
      />
      <Route
        path="/faculty"
        element={<ProtectedRoute roles={['admin']}><Dashboard role="faculty" /></ProtectedRoute>}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
