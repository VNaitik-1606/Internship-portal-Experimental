# Smart Internship Portal — Frontend (React + Vite)

A LinkedIn/Naukri-inspired UI for browsing & applying to internships, with an AI ATS resume checker.

## Setup

```bash
cd client
npm install
```

`client/.env` already points to the local backend:

```
VITE_API_URL=http://localhost:5000/api
```

## Run

```bash
npm run dev
```

Visit `http://localhost:5173`. Make sure the backend (`/server`) is running on port 5000.

## Pages

- `/` — Landing page with search + featured internships
- `/internships` — Browse/search/filter internships
- `/internships/:id` — Internship detail, apply, AI ATS score
- `/resume-checker` — Standalone AI ATS resume checker (works without logging in)
- `/login`, `/register` — Auth (student or employer)
- `/profile` — Edit profile, upload resume/avatar
- `/applications`, `/saved` — Student dashboards
- `/post-internship`, `/employer/internships`, `/employer/internships/:id/applicants` — Employer dashboards
