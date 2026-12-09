import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'

const statusStyle = {
  submitted: 'bg-yellow-100 text-yellow-800',
  in_progress: 'bg-blue-100 text-blue-800',
  resolved: 'bg-green-100 text-green-800',
}

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/complaints/my')
      .then((res) => setComplaints(res.data))
      .catch(() => setError('Could not load complaints'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-semibold">My Complaints</h2>
        <Link to="/complaints/new" className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white shadow hover:bg-indigo-700">
          + New Complaint
        </Link>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="rounded bg-red-100 p-2 text-red-700">{error}</p>}
      {!loading && !error && complaints.length === 0 && (
        <p className="text-gray-600">No complaints yet. Click "New Complaint" to add one.</p>
      )}

      <div className="flex flex-col gap-3">
        {complaints.map((c) => (
          <div key={c._id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-lg font-medium">{c.title}</h3>
              <span className={`rounded px-2 py-1 text-xs ${statusStyle[c.status]}`}>
                {c.status.replace('_', ' ')}
              </span>
            </div>
            <p className="mt-1 text-sm text-gray-700">{c.description}</p>
            <p className="mt-2 text-xs text-gray-500">
              {c.category} | {c.hostel || 'No hostel'} | {c.upvotes.length} upvotes |{' '}
              {new Date(c.createdAt).toLocaleDateString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}