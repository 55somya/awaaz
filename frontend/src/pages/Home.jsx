import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const features = [
  { title: 'Report in seconds', text: 'Describe the issue, pick a category and submit. No paperwork, no queues.' },
  { title: 'No duplicate noise', text: 'See similar complaints while you type and support them with a single click.' },
  { title: 'Urgent issues first', text: 'Votes, waiting time and category decide the priority, so admins fix what matters most.' },
]

export default function Home() {
  const { user } = useAuth()

  return (
    <div>
      <section className="bg-indigo-700 px-6 py-20 text-center text-white">
        <h1 className="text-4xl font-bold md:text-5xl">Your campus has a voice.</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-indigo-100">
          Awaaz helps students report campus issues, and helps admins fix the most urgent ones first.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          {user ? (
            <Link
              to={user.role === 'admin' ? '/admin' : '/complaints'}
              className="rounded-lg bg-white px-6 py-3 font-semibold text-indigo-700 shadow"
            >
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link to="/signup" className="rounded-lg bg-white px-6 py-3 font-semibold text-indigo-700 shadow">
                Get started
              </Link>
              <Link to="/login" className="rounded-lg border border-white px-6 py-3 font-semibold">
                Login
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-6 px-6 py-14 md:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-2 text-lg font-semibold text-indigo-700">{f.title}</h3>
            <p className="text-sm text-slate-600">{f.text}</p>
          </div>
        ))}
      </section>
    </div>
  )
}