export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-16">
      <section className="mx-auto max-w-3xl">
        <p className="m-0 text-sm font-semibold uppercase tracking-[0.08em] text-blue-700">
          College Project · MERN Stack
        </p>
        <h1 className="mt-3 text-4xl font-bold leading-tight text-slate-900 sm:text-5xl">
          InternHub — Smart Internship Portal
        </h1>
        <p className="mt-4 text-lg text-slate-700">
          A LinkedIn / Naukri-style internship portal built with the full{" "}
          <strong>MERN stack</strong> (MongoDB, Express, React, Node.js) in plain
          JavaScript — featuring an AI-powered ATS (Applicant Tracking System)
          resume scorer using Groq.
        </p>

        <div className="mt-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">
            This sandbox runs on a Next.js + PostgreSQL preview shell
          </h2>
          <p className="mt-2 text-slate-700">
            The actual product you asked for is a <strong>separate, classic MERN
            application</strong> — a real Express/MongoDB API and a real
            React (Vite) single-page app with <code>react-router-dom</code> —
            living in this project&#39;s <code>server/</code> and{" "}
            <code>client/</code> folders. It uses exactly the dependency
            versions you specified and does not use TypeScript anywhere.
            This landing page exists purely so the hosting platform (which is
            wired for Next.js) can build &amp; health-check something.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="font-semibold text-slate-900">1. Backend — /server</h3>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs text-slate-100">
{`cd server
npm install
# edit server/.env (Mongo URI, JWT secret,
# Cloudinary keys, Groq API key)
npm run seed   # optional demo data
npm run dev    # http://localhost:5000`}
            </pre>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="font-semibold text-slate-900">2. Frontend — /client</h3>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs text-slate-100">
{`cd client
npm install
npm run dev    # http://localhost:5173`}
            </pre>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="font-semibold text-slate-900">Highlights</h3>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-700">
            <li>Student &amp; Employer roles with JWT auth (bcryptjs + jsonwebtoken)</li>
            <li>Post / browse / search / filter internships (Express + Mongoose)</li>
            <li>Resume upload (PDF) parsed with <code>pdf-parse</code>, stored via Cloudinary</li>
            <li>AI ATS resume scoring against any job description via <code>groq-sdk</code></li>
            <li>Employer applicant dashboard ranked by AI ATS match score</li>
            <li>LinkedIn/Naukri-style UI built with React + react-router-dom</li>
          </ul>
        </div>

        <p className="mt-6 text-sm text-slate-500">
          See <code>server/README.md</code> and <code>client/README.md</code> for full setup
          instructions and demo login credentials.
        </p>
      </section>
    </main>
  );
}
