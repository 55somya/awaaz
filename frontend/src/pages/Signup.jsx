import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', hostel: '' })
  const [error, setError] = useState('')

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await signup(form.name, form.email, form.password, form.hostel)
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed')
    }
  }

  return (
    <div className="mx-auto mt-16 max-w-sm rounded border p-6 shadow">
      <h2 className="mb-4 text-2xl font-semibold">Create account</h2>
      {error && <p className="mb-3 rounded bg-red-100 p-2 text-sm text-red-700">{error}</p>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input name="name" placeholder="Full name" value={form.name} onChange={handleChange} className="rounded border px-3 py-2" required />
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} className="rounded border px-3 py-2" required />
        <input name="password" type="password" placeholder="Password (min 6 characters)" value={form.password} onChange={handleChange} className="rounded border px-3 py-2" required />
        <input name="hostel" placeholder="Hostel / Block (e.g. Block A)" value={form.hostel} onChange={handleChange} className="rounded border px-3 py-2" />
        <button className="rounded bg-indigo-700 py-2 text-white">Sign up</button>
      </form>
      <p className="mt-4 text-sm">
        Already have an account? <Link to="/login" className="text-indigo-700 underline">Login</Link>
      </p>
    </div>
  )
}