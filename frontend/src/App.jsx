import AdminDashboard from './pages/AdminDashboard'
import Home from './pages/Home'
import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Signup from './pages/Signup'
import MyComplaints from './pages/MyComplaints'
import NewComplaint from './pages/NewComplaint'

function Placeholder({ title }) {
  return <div className="p-6 text-xl">{title} (coming next)</div>
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
       <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/complaints"
          element={<ProtectedRoute><MyComplaints /></ProtectedRoute>}
        />
        <Route
          path="/complaints/new"
          element={<ProtectedRoute><NewComplaint /></ProtectedRoute>}
        />
      <Route
     path="/admin"
     element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>}
  />
      </Routes>
    </>
  )
}