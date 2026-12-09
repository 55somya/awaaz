import { useEffect, useState } from 'react'
import api from '../api'

const statusLabel = {
  submitted: 'Submitted',
  in_progress: 'In progress',
  resolved: 'Resolved',
}

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [overdueOnly, setOverdueOnly] = useState(false)

  useEffect(() => {
    api
      .get('/complaints', { params: { sort: 'priority' } })
      .then((res) => {
        setComplaints(res.data)
        setError('')
      })
      .catch(() => setError('Could not load complaints'))
      .finally(() => setLoading(false))
  }, [refresh])

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/complaints/${id}/status`, { status })
      setRefresh((r) => r + 1)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update status')
    }
  }

  const stats = [
    { label: 'Total', value: complaints.length, color: 'text-indigo-700' },
    { label: 'Open', value: complaints.filter((c) => c.status !== 'resolved').length, color: 'text-blue-700' },
    { label: 'Overdue', value: complaints.filter((c) => c.isOverdue).length, color: 'text-red-700' },
    { label: 'Resolved', value: complaints.filter((c) => c.status === 'resolved').length, color: 'text-green-700' },
  ]

  const visible = complaints.filter(
    (c) =>
      (!statusFilter || c.status === statusFilter) &&
      (!categoryFilter || c.category === categoryFilter) &&
      (!overdueOnly || c.isOverdue)
  )

  return (
    <div className="mx-auto max-w-6xl p-6">
      <h2 className="mb-1 text-2xl font-semibold">Admin Dashboard</h2>
      <p className="mb-5 text-sm text-slate-600">
        Complaints are sorted by priority score (upvotes, days pending and category).
      </p>

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">{s.label}</p>
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          <option value="submitted">Submitted</option>
          <option value="in_progress">In progress</option>
          <option value="resolved">Resolved</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All categories</option>
          <option value="hostel">Hostel</option>
          <option value="mess">Mess</option>
          <option value="wifi">WiFi</option>
          <option value="classroom">Classroom</option>
          <option value="other">Other</option>
        </select>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={overdueOnly} onChange={(e) => setOverdueOnly(e.target.checked)} />
          Overdue only
        </label>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="mb-3 rounded bg-red-100 p-2 text-red-700">{error}</p>}
      {!loading && visible.length === 0 && <p className="text-slate-600">No complaints match these filters.</p>}

      {visible.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Complaint</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Upvotes</th>
                <th className="px-4 py-3">Days pending</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((c) => (
                <tr key={c._id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-indigo-100 px-3 py-1 font-semibold text-indigo-700">
                      {c.priorityScore}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">
                      {c.title}
                      {c.isOverdue && (
                        <span className="ml-2 rounded bg-red-100 px-2 py-0.5 text-xs text-red-700">Overdue</span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500">{c.description}</p>
                  </td>
                  <td className="px-4 py-3 capitalize">{c.category}</td>
                  <td className="px-4 py-3">
                    {c.createdBy?.name || 'Unknown'}
                    <p className="text-xs text-slate-500">{c.hostel || '-'}</p>
                  </td>
                  <td className="px-4 py-3">{c.upvoteCount}</td>
                  <td className="px-4 py-3">{c.daysPending}</td>
                  <td className="px-4 py-3">
                    <select
                      value={c.status}
                      onChange={(e) => handleStatusChange(c._id, e.target.value)}
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1"
                    >
                      {Object.keys(statusLabel).map((s) => (
                        <option key={s} value={s}>{statusLabel[s]}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}