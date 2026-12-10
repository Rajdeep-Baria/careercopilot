# CareerCopilot

AI-powered job application copilot for resume intelligence, job description match scoring, ATS compatibility checks, cover letter generation, interview practice, and application tracking.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Framer Motion, Recharts
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT (`httpOnly` cookies + Bearer fallback), Zod
- **AI Provider:** Google Gemini (`@google/genai`) via backend-only AI service

## Project Structure

```text
CareerCopilot/
├── client/          # React + Vite frontend
├── server/          # Express + MongoDB API server
├── docs/            # Product & architecture documentation
└── package.json     # Monorepo scripts
```

## Local Development

1. **Install dependencies**

   ```bash
   npm install
   npm run install:all
   ```

2. **Configure environment variables**

   - Copy `server/.env.example` to `server/.env` and fill in `MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `GOOGLE_CLIENT_ID`, and SMTP settings.
   - Copy `client/.env.example` to `client/.env` and set `VITE_GOOGLE_CLIENT_ID`.

3. **Run dev servers**

   ```bash
   npm run dev
   ```

   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`

## Pushing to GitHub

1. Create a new empty repository on GitHub (do **not** initialize with README or `.gitignore`).
2. Add the remote and push:

   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git branch -M main
   git push -u origin main
   ```

## Full-Stack Deployment

GitHub repositories store your source code (and GitHub Pages only hosts static frontends). To deploy the full-stack application, connect your GitHub repository to a Node.js host with a MongoDB Atlas database.

### Option A: Single Project on Vercel (Recommended)

`vercel.json` and `api/index.js` allow Vercel to serve the React/Vite frontend (`client/dist`) and run the Express API (`/api/*`) in one project:

1. Import the GitHub repo in Vercel with **Framework Preset:** `Other` (leave **Root Directory** as `./`, since `vercel.json` defines `installCommand`, `buildCommand`, and `outputDirectory`).
2. Add **Environment Variables** in Vercel:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your MongoDB Atlas connection string>`
   - `JWT_SECRET=<64-char random hex secret>`
   - `GEMINI_API_KEY=<your Gemini API key>`
   - `GOOGLE_CLIENT_ID=<your Google OAuth Client ID>`
   - `VITE_GOOGLE_CLIENT_ID=<your Google OAuth Client ID>`
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`
   - *(Optional)* `CLIENT_URL=https://<your-project>.vercel.app` (used in password reset / verification email links)
3. Deploy, then verify `https://<your-project>.vercel.app/api/health`.

### Option B: Single Web Service (Render / Railway)

Deploy both the Express API and built React client from one service:

- **Build Command:** `npm run install:all && npm run build`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `NODE_ENV=production`
  - `MONGODB_URI=<your MongoDB Atlas connection string>`
  - `JWT_SECRET=<64-char random hex secret>`
  - `CLIENT_URL=https://<your-app-domain>`
  - `GEMINI_API_KEY=<your Gemini API key>`
  - `GOOGLE_CLIENT_ID=<your Google OAuth Client ID>`
  - `VITE_GOOGLE_CLIENT_ID=<your Google OAuth Client ID>` (available during `npm run build`)
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`

### Option C: Split Hosting (Vercel Frontend + Render/Railway Backend)

- **Backend (Render / Railway):**
  - Root directory: `server`
  - Build command: `npm install`
  - Start command: `npm start`
  - Set `CLIENT_URL` to your Vercel URL (e.g. `https://careercopilot.vercel.app`)
- **Frontend (Vercel):**
  - Root directory: `client`
  - Build command: `npm run build`, Output directory: `dist`
  - Set `VITE_API_URL=https://<your-api-domain>/api` and `VITE_GOOGLE_CLIENT_ID=<your Google OAuth Client ID>`
