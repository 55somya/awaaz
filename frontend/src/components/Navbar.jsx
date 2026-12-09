import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="sticky top-0 z-10 flex items-center justify-between bg-indigo-700 px-6 py-3 text-white shadow-md">
      <Link to="/" className="text-2xl font-bold tracking-wide">
        Awaaz
      </Link>
      <div className="flex items-center gap-5 text-sm font-medium">
        {user ? (
          <>
            <Link to="/complaints" className="hover:text-indigo-200">My Complaints</Link>
            {user.role === 'admin' && (
              <Link to="/admin" className="hover:text-indigo-200">Admin</Link>
            )}
            <span className="rounded-full bg-indigo-600 px-3 py-1">{user.name}</span>
            <button
              onClick={handleLogout}
              className="rounded-lg bg-white px-3 py-1 font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:text-indigo-200">Login</Link>
            <Link to="/signup" className="rounded-lg bg-white px-3 py-1 font-semibold text-indigo-700 hover:bg-indigo-50">
              Sign up
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}