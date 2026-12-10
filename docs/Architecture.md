# CareerCopilot — System Architecture

## 1. Architecture Overview

CareerCopilot uses a modular full-stack architecture.

```text
┌─────────────────────┐
│   User / Browser     │
└──────────┬───────────┘
           │
           ▼
┌─────────────────────┐
│  React + Vite Client │
│  Tailwind / Motion   │
└──────────┬───────────┘
           │ HTTPS / REST
           ▼
┌─────────────────────┐
│  Node.js + Express    │
│     API Server        │
└──────┬────────┬───────┘
       │        │
   ┌───┘        └────┐
   ▼                 ▼
┌────────────┐  ┌────────────┐
│  MongoDB   │  │ AI Service │
│  Database  │  │  LLM API   │
└────────────┘  └────────────┘
                       │
                       ▼
                ┌────────────────┐
                │  File Storage  │
                │  Resume PDFs   │
                └────────────────┘
```

## 2. Repository Structure

```text
career-copilot/
│
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       ├── layouts/
│       ├── hooks/
│       ├── services/
│       ├── context/
│       ├── utils/
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   │   ├── ai/
│   │   ├── resume/
│   │   └── job/
│   ├── utils/
│   └── server.js
│
├── docs/
│
├── .env.example
├── .gitignore
├── README.md
├── PRD.md
├── Architecture.md
├── Agents.md
└── Decisions.md
```

## 3. Frontend Architecture

**Technology:** React, Vite, Tailwind CSS, Framer Motion, Recharts, React Router.

**Responsibilities.** The frontend handles:
- UI rendering
- Navigation
- Forms
- Client-side validation
- API communication
- Authentication state
- Loading states
- Error states
- Toast notifications
- Charts
- Responsive behavior

**The frontend must NOT:**
- Store AI API keys
- Directly call the AI provider
- Contain database logic
- Perform authorization decisions
- Trust client-provided subscription status

## 4. Frontend Layers

**Pages** — route-level screens.
```
pages/
├── Dashboard.jsx
├── Resumes.jsx
├── ResumeDetails.jsx
├── JobAnalyzer.jsx
├── JobDetails.jsx
├── Applications.jsx
├── Interview.jsx
├── Analytics.jsx
└── Settings.jsx
```

**Components** — reusable UI.
```
components/
├── ui/
├── resume/
├── jobs/
├── applications/
├── dashboard/
├── billing/
└── interview/
```

**Services** — API communication.
```
services/
├── api.js
├── authService.js
├── resumeService.js
├── jobService.js
├── applicationService.js
└── aiService.js
```

**Hooks** — reusable React logic.
```
hooks/
├── useAuth.js
├── useResume.js
├── useJobs.js
├── useApplications.js
└── useUsage.js
```

## 5. Backend Architecture

**Technology:** Node.js, Express, MongoDB, Mongoose, JWT.

The backend follows a layered architecture:

```
Route → Middleware → Controller → Service → Model / External API
```

## 6. Routes

**Authentication**
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
POST   /api/auth/verify-email
```

**Resumes**
```
POST   /api/resumes
GET    /api/resumes
GET    /api/resumes/:id
PATCH  /api/resumes/:id
DELETE /api/resumes/:id
```

**Jobs**
```
POST   /api/jobs/analyze
GET    /api/jobs
GET    /api/jobs/:id
DELETE /api/jobs/:id
```

**AI**
```
POST   /api/ai/tailor-resume
POST   /api/ai/cover-letter
POST   /api/ai/interview-questions
POST   /api/ai/mock-interview
```

**Applications**
```
POST   /api/applications
GET    /api/applications
GET    /api/applications/:id
PATCH  /api/applications/:id
DELETE /api/applications/:id
```

**Dashboard**
```
GET    /api/dashboard/stats
```

**Analytics**
```
GET    /api/analytics/overview
GET    /api/analytics/applications-over-time
GET    /api/analytics/match-score-trend
GET    /api/analytics/status-breakdown
GET    /api/analytics/missing-skills
GET    /api/analytics/resume-performance
```

**Billing (future)**
```
GET    /api/billing
POST   /api/billing/checkout
POST   /api/billing/cancel
GET    /api/billing/invoices
POST   /api/billing/webhook
```

## 7. Database Architecture

MongoDB collections: `users`, `resumes`, `jobs`, `applications`, `generations`, `subscriptions`, `usage`.

## 8. User Model

```js
{
  _id,
  name,
  email,
  passwordHash,
  avatar,
  careerLevel,
  targetRole,
  preferences,
  plan,
  emailVerified,
  createdAt,
  updatedAt
}
```

## 9. Resume Model

```js
{
  _id,
  userId,
  name,
  fileUrl,
  fileType,
  parsedData,
  analysis,
  isDefault,
  version,
  createdAt,
  updatedAt
}
```

`parsedData` may contain:
```js
{
  summary,
  skills,
  experience,
  education,
  projects,
  certifications,
  achievements,
  links
}
```

## 10. Job Model

```js
{
  _id,
  userId,
  title,
  company,
  description,
  extractedRequirements,
  analysis,
  createdAt,
  updatedAt
}
```

## 11. Application Model

```js
{
  _id,
  userId,
  jobId,
  resumeId,
  company,
  position,
  status,
  matchScore,
  atsScore,
  coverLetter,
  notes,
  timeline,
  appliedAt,
  interviewAt,
  createdAt,
  updatedAt
}
```

## 12. Generation Model

Used to track AI-generated content.

```js
{
  _id,
  userId,
  type,
  inputReference,
  output,
  model,
  tokensUsed,
  createdAt
}
```

Possible `type` values: `resume_analysis`, `job_analysis`, `resume_optimization`, `cover_letter`, `interview_questions`, `mock_interview`.

## 13. Subscription Model

```js
{
  _id,
  userId,
  plan,
  status,
  provider,
  providerCustomerId,
  providerSubscriptionId,
  currentPeriodStart,
  currentPeriodEnd,
  cancelAtPeriodEnd,
  createdAt,
  updatedAt
}
```

## 14. Usage Model

```js
{
  _id,
  userId,
  periodStart,
  periodEnd,
  resumeUploads,
  jobAnalyses,
  resumeOptimizations,
  coverLetters,
  interviewQuestions,
  applications,
  createdAt,
  updatedAt
}
```

## 15. Authentication Architecture

```
Login → Validate credentials → Generate authentication token
      → Client stores secure session state → Protected request
      → Auth middleware → Attach user to request → Controller
```

Every protected request must verify the authenticated user.

## 16. Authorization

Authorization must be enforced server-side.

```
User A → GET /api/resumes/123 → Does resume 123 belong to User A?
   YES → return
   NO  → 404/403
```

Never rely on frontend filtering for data ownership.

## 17. AI Architecture

AI requests should go through backend services.

```
Frontend → POST /api/ai/... → Controller → Usage Check
  → Input Validation → AI Service → Prompt Builder → LLM Provider
  → Structured Response → Schema Validation → Database → Frontend
```

## 18. AI Service Structure

```
services/
└── ai/
    ├── aiClient.js
    ├── prompts/
    │   ├── resumeAnalysis.js
    │   ├── jobAnalysis.js
    │   ├── resumeOptimization.js
    │   ├── coverLetter.js
    │   └── interview.js
    ├── schemas/
    │   ├── resumeAnalysisSchema.js
    │   ├── jobAnalysisSchema.js
    │   └── interviewSchema.js
    └── aiService.js
```

## 19. AI Prompt Architecture

Prompts should be versioned.

```
PROMPT_VERSION = "job-analysis-v1"
```

Each AI operation should define: System Instructions + User Data + Task + Output Schema + Safety Rules.

## 20. Resume Processing

```
PDF Upload → File Validation → Storage → PDF Text Extraction
  → Resume Parser → Structured Resume Data → AI Analysis → Database
```

Original resume files must remain available.

## 21. File Storage

Resume files should not be stored directly inside MongoDB.

```
Object/File Storage → file URL/reference → MongoDB
```

Development can temporarily use local storage. Production should use object storage.

## 22. API Response Format

**Success**
```json
{ "success": true, "data": {} }
```

**Error**
```json
{
  "success": false,
  "error": { "code": "VALIDATION_ERROR", "message": "Invalid request" }
}
```

## 23. Error Handling

Central Express error middleware should handle errors.

```
Controller → throw error → Central error middleware → Normalized API response
```

Never expose stack traces in production.

## 24. Security Architecture

Required protections:
- Password hashing
- JWT/session security
- Helmet
- CORS configuration
- Rate limiting
- Request validation
- File type validation
- File size limits
- Authorization checks
- Environment variables
- Secure cookies where applicable
- AI prompt/input sanitization
- Payment webhook verification

## 25. Environment Variables

```
NODE_ENV=development
PORT=5000
MONGODB_URI=
JWT_SECRET=
AI_API_KEY=
CLIENT_URL=
FILE_STORAGE_URL=
PAYMENT_SECRET=
PAYMENT_WEBHOOK_SECRET=
```

Secrets must never be committed.

## 26. Deployment Architecture

```
Internet
   |
┌──┴──┐
▼     ▼
Vercel   Render/Railway
Frontend    Backend
   |           |
   └─────┬─────┘
         ▼
   MongoDB Atlas
         |
         ▼
   File Storage
         |
         ▼
   AI Provider
```

## 27. Scalability Strategy

The application should initially use a modular monolith. Avoid premature microservices.

If scale increases, individual services can later be extracted:
- AI Service
- Resume Processing Service
- Notification Service
- Billing Service
- Analytics Service

## 28. Observability

Future production observability should include:
- Request logging
- Error logging
- AI request logging
- AI latency
- Token usage
- Database latency
- Payment events
- Usage-limit events

Sensitive user data must not be logged unnecessarily.

## 29. Architectural Principle

Start simple, keep boundaries clean, and extract services only when complexity requires it.
