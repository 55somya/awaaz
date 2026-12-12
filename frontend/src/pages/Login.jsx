import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState('student')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const user = await login(email, password, role)
      navigate(user.role === 'admin' ? '/admin' : '/complaints')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
    }
  }

  const tabClass = (r) =>
    `flex-1 rounded-lg py-2 text-sm font-medium ${
      role === r ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 text-slate-600'
    }`

  const inputClass =
    'rounded-lg border border-slate-300 bg-white px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200'

  return (
    <div className="mx-auto mt-16 max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
      <h2 className="mb-4 text-2xl font-semibold">Login</h2>

      <div className="mb-4 flex gap-2">
        <button type="button" onClick={() => setRole('student')} className={tabClass('student')}>
          Student
        </button>
        <button type="button" onClick={() => setRole('admin')} className={tabClass('admin')}>
          Admin
        </button>
      </div>

      {error && <p className="mb-3 rounded bg-red-100 p-2 text-sm text-red-700">{error}</p>}

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="email"
          placeholder={role === 'admin' ? 'Admin email' : 'Student email'}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
          required
        />
        <button className="rounded-lg bg-indigo-600 py-2 font-medium text-white shadow hover:bg-indigo-700">
          Login as {role === 'admin' ? 'Admin' : 'Student'}
        </button>
      </form>

      {role === 'student' && (
        <p className="mt-4 text-sm">
          New here? <Link to="/signup" className="text-indigo-700 underline">Create a student account</Link>
        </p>
      )}
    </div>
  )
}