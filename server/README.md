# Smart Internship Portal — Backend (Express + MongoDB)

REST API for the Smart Internship Portal, with AI-powered ATS (resume) scoring via Groq.

## Setup

```bash
cd server
npm install
```

Fill in `server/.env` with your own values:

- `MONGO_URI` — MongoDB connection string (local `mongodb://127.0.0.1:27017/internship_portal` or a MongoDB Atlas URI)
- `JWT_SECRET` — any long random string
- `CLOUDINARY_*` — from https://cloudinary.com (used to store uploaded resumes/avatars)
- `GROQ_API_KEY` — from https://console.groq.com (used for AI ATS scoring). If left blank, the API automatically falls back to a keyword-matching scorer so the feature still works.

## Run

```bash
npm run dev     # nodemon-like watch mode (node --watch)
npm start       # production mode
npm run seed    # populate demo employer/student/internships
```

The API starts on `http://localhost:5000` (see `PORT` in `.env`).

## Demo accounts (after running `npm run seed`)

| Role     | Email             | Password    |
|----------|-------------------|-------------|
| Employer | employer@demo.com | password123 |
| Student  | student@demo.com  | password123 |

## Main endpoints

- `POST /api/auth/register`, `/login`, `/logout`, `GET /me`, `PUT /profile`
- `POST /api/auth/resume` (multipart `resume` PDF), `POST /api/auth/avatar`
- `GET /api/internships` (search/filter/paginate), `GET/PUT/DELETE /api/internships/:id`
- `POST /api/internships` (employer), `GET /api/internships/employer/mine`
- `POST /api/applications/:internshipId` (apply + auto AI ATS scoring)
- `GET /api/applications/mine`, `GET /api/applications/internship/:internshipId`
- `PUT /api/applications/:id/status`, `DELETE /api/applications/:id`
- `POST /api/ats/check` (standalone resume checker: upload PDF + paste JD)
- `GET /api/users/:id`, `PUT /api/users/save-internship/:internshipId`
