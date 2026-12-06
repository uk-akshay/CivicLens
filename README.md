# CivicLens – AI civic issue triage

```
civiclens/
├─ public/            FRONTEND (static)
│  ├─ index.html
│  ├─ css/styles.css
│  └─ js/app.js
├─ api/               BACKEND (Vercel serverless functions)
│  ├─ triage.js       POST /api/triage  → category, severity, confidence
│  ├─ issues.js       GET/POST /api/issues (demo in-memory store)
│  └─ health.js       GET /api/health
├─ lib/               shared backend logic (rules engine + optional Gemini)
├─ package.json  vercel.json  .env.example  .gitignore
```
Run: `npm i -g vercel` then `vercel dev` (or open public/index.html with Live Server for frontend only).
Deploy: push to GitHub, import the repo in Vercel, click Deploy.
