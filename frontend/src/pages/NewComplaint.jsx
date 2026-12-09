import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

export default function NewComplaint() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', description: '', category: 'hostel', hostel: '' })
  const [similar, setSimilar] = useState([])
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  // Look for similar open complaints while the user types the title
  useEffect(() => {
    if (form.title.trim().length < 4) {
      setSimilar([])
      return
    }
    const timer = setTimeout(async () => {
      try {
        const res = await api.get('/complaints/similar', {
          params: { title: form.title, category: form.category, hostel: form.hostel },
        })
        setSimilar(res.data)
      } catch {
        setSimilar([])
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [form.title, form.category, form.hostel])

  const handleUpvote = async (id) => {
    try {
      const res = await api.post(`/complaints/${id}/upvote`)
      setInfo(res.data.message)
      setSimilar(similar.map((s) => (s._id === id ? { ...s, upvoteCount: res.data.upvoteCount } : s)))
    } catch (err) {
      setError(err.response?.data?.message || 'Could not upvote')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/complaints', form)
      navigate('/complaints')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit complaint')
    }
  }

  return (
    <div className="mx-auto max-w-xl p-6">
      <h2 className="mb-4 text-2xl font-semibold">New Complaint</h2>
      {error && <p className="mb-3 rounded bg-red-100 p-2 text-sm text-red-700">{error}</p>}
      {info && <p className="mb-3 rounded bg-green-100 p-2 text-sm text-green-700">{info}</p>}

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          name="title"
          placeholder="Title (e.g. WiFi not working)"
          value={form.title}
          onChange={handleChange}
          className="rounded border px-3 py-2"
          required
        />

        <select name="category" value={form.category} onChange={handleChange} className="rounded border px-3 py-2">
          <option value="hostel">Hostel</option>
          <option value="mess">Mess</option>
          <option value="wifi">WiFi</option>
          <option value="classroom">Classroom</option>
          <option value="other">Other</option>
        </select>

        <input
          name="hostel"
          placeholder="Hostel / Block (e.g. Block A)"
          value={form.hostel}
          onChange={handleChange}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />

        {similar.length > 0 && (
          <div className="rounded border border-yellow-400 bg-yellow-50 p-3">
            <p className="mb-2 text-sm font-medium">
              Similar complaints already exist. Support one instead of creating a duplicate:
            </p>
            {similar.map((s) => (
              <div key={s._id} className="mb-2 flex items-center justify-between rounded bg-white p-2 text-sm">
                <div>
                  <p className="font-medium">{s.title}</p>
                  <p className="text-xs text-gray-500">
                    {s.similarity}% match | {s.status.replace('_', ' ')} | {s.upvoteCount} upvotes
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleUpvote(s._id)}
                  className="rounded-lg bg-indigo-600 py-2 font-medium text-white shadow hover:bg-indigo-700"
                >
                  Upvote
                </button>
              </div>
            ))}
          </div>
        )}

        <textarea
          name="description"
          placeholder="Describe the problem"
          value={form.description}
          onChange={handleChange}
          rows={4}
          className="rounded border px-3 py-2"
          required
        />

        <button className="rounded bg-indigo-700 py-2 text-white">Submit complaint</button>
      </form>
    </div>
  )
}