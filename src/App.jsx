import { Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Signup from './pages/Signup'
import ProtectedRoute from './auth/ProtectedRoute'
import './App.css'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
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
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App
