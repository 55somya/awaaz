# Awaaz — Campus Complaint Priority System

Awaaz is a full-stack web app where students report campus issues (hostel, mess, WiFi, classroom) and admins fix the most urgent ones first.

**The problem:** the same complaint gets reported again and again, and urgent issues get buried under minor ones.
**The idea:** merge duplicate complaints with upvotes, and rank everything with a priority score so the admin always sees what matters most.

- Live app: (https://awaaz-sigma-rosy.vercel.app/)
- API: https://awaaz-e6rp.onrender.com/api/health

> The backend runs on a free Render instance, so the first request after a period of inactivity can take 30–50 seconds.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Student | 	student3@test.com |123456|
| Admin | somya@test.com| 123456 |

Admin accounts cannot be created from the signup page. Signup creates students only.

## Features

- Student signup and login with separate **Student / Admin** login tabs
- JWT authentication, password hashing with bcrypt, role-based access (`student`, `admin`)
- Students can create complaints and track their status (submitted, in progress, resolved)
- **Duplicate detection:** while typing a title, the app shows similar open complaints (same category and hostel) with a similarity percentage, so students can support an existing one instead
- **Upvotes:** one upvote per user, toggle on and off
- **Priority score:** `upvotes × 2 + days pending × 3 + category weight × 2`
- **Overdue flag:** open complaints pending for 3 or more days are marked overdue
- **Admin dashboard:** stats cards, complaints sorted by priority, filters (status, category, overdue) and status updates

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React (Vite), React Router, Tailwind CSS, Axios |
| Backend | Node.js, Express |
| Database | MongoDB Atlas, Mongoose |
| Auth | JWT, bcryptjs |
| Hosting | Vercel (frontend), Render (backend) |

## How the priority score works

```
priority = upvotes × 2 + daysPending × 3 + categoryWeight × 2
categoryWeight: wifi 3, hostel 3, classroom 2, mess 2, other 1
overdue = open complaint pending for 3+ days
```

Resolved complaints get a score of 0, so they drop to the bottom.

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/signup` | Public | Create a student account |
| POST | `/api/auth/login` | Public | Login (checks the selected role) |
| POST | `/api/complaints` | Logged in | Create a complaint |
| GET | `/api/complaints/my` | Logged in | My complaints |
| GET | `/api/complaints/similar` | Logged in | Find similar open complaints |
| GET | `/api/complaints` | Logged in | All complaints (`sort=priority`, filters) |
| POST | `/api/complaints/:id/upvote` | Logged in | Toggle upvote |
| PATCH | `/api/complaints/:id/status` | Admin only | Update complaint status |

## Run locally

```bash
git clone https://github.com/55somya/awaaz.git
cd awaaz
```

Backend:

```bash
cd backend
npm install
```

Create `backend/.env`:

```
MONGO_URI=your_mongodb_connection_string 
JWT_SECRET=any_long_random_string
```

```bash
npm run dev
```

Frontend (in a second terminal):

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and talks to the backend on `http://localhost:5000`. To point it at another backend, set `VITE_API_URL` (for example `https://awaaz-e6rp.onrender.com/api`).

## Screenshots

Add your screenshots here after taking them from the live app.

| Page | Screenshot |
|---|---|
| Home | `![Home](screenshots/home.png)` |
| Login (Student / Admin tabs) | `![Login](screenshots/login.png)` |
| New complaint with similar complaints | `![New complaint](screenshots/new-complaint.png)` |
| Admin dashboard | `![Admin](screenshots/admin.png)` |

## Project structure

```
awaaz/
├── backend/
│   ├── middleware/   auth guards (protect, adminOnly)
│   ├── models/       User, Complaint
│   ├── routes/       auth and complaint routes
│   ├── utils/        priority score logic
│   └── server.js
└── frontend/
    └── src/
        ├── components/   Navbar, ProtectedRoute
        ├── context/      AuthContext
        ├── pages/        Home, Login, Signup, MyComplaints, NewComplaint, AdminDashboard
        └── api.js
```

## What I would add next

Image upload for complaints, email notifications on status change, automated tests and Docker.
