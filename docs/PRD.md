# CareerCopilot — Product Requirements Document

## 1. Product Overview

### Product Name
CareerCopilot

### Tagline
> Your AI copilot for getting hired.

### Product Type
AI-powered job application and career management SaaS.

### Vision
CareerCopilot helps job seekers create smarter, more targeted job applications by combining resume intelligence, job description analysis, AI-powered optimization, interview preparation, and application tracking in one platform.

Instead of applying blindly to jobs, users should understand:
- How well their resume matches a job
- Which skills they already demonstrate
- Which skills are missing
- Which parts of their resume are weak
- How to improve their resume for a specific job
- How to create a relevant cover letter
- How to prepare for the interview
- Where each application currently stands

### Core Principle
CareerCopilot should help users make better applications without inventing qualifications or misleading employers.

AI must never fabricate:
- Skills
- Work experience
- Certifications
- Education
- Projects
- Achievements
- Job responsibilities
- Metrics

If information is missing, CareerCopilot should clearly identify it as missing rather than inventing it.

---

## 2. Problem Statement

Job seekers commonly face several problems:

1. They submit the same resume to many jobs.
2. They do not know whether their resume matches a specific job.
3. They struggle to identify missing skills.
4. They do not understand ATS requirements.
5. Writing customized resumes and cover letters takes significant time.
6. Interview preparation is disconnected from the actual job description.
7. Applications are often tracked using spreadsheets or notes.
8. Users have no single place to understand their overall job-search performance.

CareerCopilot solves these problems through a single workflow.

---

## 3. Target Users

### Primary User
Students, fresh graduates, entry-level professionals, and job seekers applying to multiple jobs.

### Secondary Users
- Experienced professionals
- Career switchers
- Freelancers
- Internship seekers
- Users preparing for interviews

---

## 4. Product Goals

### Primary Goals
CareerCopilot should allow users to:
- Create an account
- Upload and manage resumes
- Parse resume information
- Create resume versions
- Paste a job description
- Analyze the job against their resume
- Generate a match score
- Generate ATS analysis
- Identify missing skills
- Identify weak evidence
- Receive actionable recommendations
- Optimize resume content
- Generate cover letters
- Generate interview questions
- Practice interviews
- Track applications
- View job-search analytics
- Manage subscription and usage limits

### Secondary Goals
- Provide a polished SaaS experience
- Make AI outputs understandable
- Keep users in control of generated content
- Provide transparent usage limits
- Make the product portfolio/resume worthy
- Create a foundation for future AI career features

---

## 5. Non-Goals

The first version will **NOT** attempt to:
- Automatically apply to jobs without user approval
- Automatically contact recruiters
- Automatically fabricate missing qualifications
- Guarantee interviews
- Guarantee employment
- Act as a replacement for professional career counseling
- Scrape every job board
- Build a full social network for job seekers

---

## 6. Core User Journey

```text
Landing Page
     |
     v
Register / Login
     |
     v
Onboarding
     |
     v
Upload Resume
     |
     v
Resume Analysis
     |
     v
 Dashboard
     |
     +--------------------+
     |                    |
     v                    v
Analyze Job         Resume Manager
     |
     v
Job Match Analysis
     |
     +-----------+-----------------+
     |           |                 |
     v           v                 v
Resume        Cover Letter    Interview Prep
Optimization
     |
     v
Application Tracker
     |
     v
 Analytics
```

---

## 7. Functional Requirements

### 7.1 Authentication
Users must be able to:
- Register
- Login
- Logout
- Login using Google
- Reset password
- Verify email
- View current session
- Access protected routes

**Requirements**
- Passwords must never be stored in plaintext.
- Authentication must use secure tokens.
- Protected API routes must require authentication.
- Authentication errors must not expose sensitive information.

### 7.2 User Onboarding
After registration, users should be able to provide:
- Name
- Career level
- Target role
- Preferred industry
- Optional location
- Resume

The onboarding process should be short and skippable where possible.

### 7.3 Resume Management
Users must be able to:
- Upload PDF resumes
- View uploaded resumes
- Rename resume versions
- Delete resumes
- Select a default resume
- Create multiple resume versions
- View resume analysis
- Use a resume for job analysis

**Resume Analysis**

The system should analyze:
- Overall resume score
- ATS compatibility
- Content quality
- Skills
- Experience
- Education
- Projects
- Formatting
- Missing information
- Weak sections
- Actionable recommendations

### 7.4 Resume Parsing
The system should extract structured information from uploaded resumes.

Possible fields: Personal Information, Education, Experience, Skills, Projects, Certifications, Achievements, Languages, Links.

Parsing must preserve the original uploaded document.

If parsing confidence is low, the user should be notified.

### 7.5 Job Description Analysis
Users can paste a job description. The system should extract:
- Job title
- Company
- Required skills
- Preferred skills
- Experience requirements
- Education requirements
- Responsibilities
- Keywords
- Technologies
- Soft skills
- Important qualifications

### 7.6 Job Match Analysis
CareerCopilot should compare Resume + Job Description → Job Match Analysis.

The analysis should provide:
- Overall Match Score
- ATS Score
- Skills Match
- Experience Match
- Education Match
- Matching Skills
- Missing Skills
- Weak Evidence
- Important Keywords
- Recommendations

**Example**
```
Overall Match: 82%
ATS Compatibility: 87%

Skills Match:
React ✓
JavaScript ✓
Node.js ✓
MongoDB ✓

Missing / Weak:
AWS ⚠
Docker ✗

Recommendation:
Add stronger evidence of backend API development
if the experience genuinely exists.
```

Scores should be explainable and should not be presented as guaranteed predictions.

### 7.7 AI Resume Optimization
Users should be able to optimize their resume against a specific job.

The system should:
- Identify weak resume content
- Suggest improved wording
- Improve keyword alignment
- Improve clarity
- Improve achievement framing
- Improve bullet points
- Preserve factual accuracy

The UI should display: Original → AI Suggestion → Accept / Reject / Edit

AI must never invent achievements or experience.

### 7.8 Cover Letter Generator
Users can generate a cover letter based on:
- Resume
- Job description
- Company
- Target role
- Preferred tone
- Preferred length

Supported tones: Professional, Confident, Friendly, Concise.

Users must be able to regenerate and edit the result.

### 7.9 Interview Preparation
CareerCopilot should generate interview questions based on the:
- Resume
- Job description
- Target role
- Missing skills
- Candidate experience

Question categories: Technical, Behavioral, Situational, Resume-based, Company/role-specific.

**Future version:** AI mock interview.

### 7.10 Application Tracker
Users should be able to create and manage applications.

**Statuses:** Saved, Applied, Screening, Interview, Offer, Rejected, Withdrawn.

**Application information:**
- Company
- Position
- Job description
- Match score
- ATS score
- Resume used
- Cover letter
- Applied date
- Interview date
- Notes
- Timeline
- Status

The tracker should support: Table view, Kanban view, Search, Filtering, Sorting, Status updates.

### 7.11 Dashboard
The dashboard should provide a high-level overview.

**Primary metrics:** Applications, Interviews, Average Match, Resume Score.

**Additional information:**
- Recent applications
- Upcoming interviews
- Resume performance
- Job match trends
- Application status distribution
- Usage limits

### 7.12 Analytics
Users should be able to understand their job search.

**Potential analytics:**
- Applications over time
- Interview conversion rate
- Average job match score
- Average ATS score
- Applications by status
- Most common missing skills
- Resume performance
- Application success trends

Analytics should be presented honestly and should not imply statistical certainty from small datasets.

### 7.13 Subscription System
CareerCopilot will initially have exactly three plans.

**Free — ₹0**
- 1 resume upload
- 3 job analyses/month
- Basic ATS analysis
- Basic match score
- Basic missing-skill analysis
- 3 AI resume optimizations/month
- 2 AI cover letters/month
- 10 tracked applications
- 10 interview questions/month
- Basic analytics
- 2 resume versions

**Pro — ₹299/month** *(MOST POPULAR)*
- Unlimited resume uploads
- Unlimited job analyses
- Advanced ATS analysis
- Advanced job matching
- Detailed skill gap analysis
- Unlimited resume optimization
- Unlimited cover letters
- Unlimited application tracking
- Unlimited interview questions
- AI mock interviews
- Advanced analytics
- Unlimited resume versions
- Priority AI processing

**Pro Annual — ₹2,499/year**
- Includes everything in Pro
- Savings: ₹1,089/year compared with ₹299 × 12
- Equivalent monthly cost: ~₹208/month

---

## 8. Usage Limits

Usage must be tracked per billing period.

Examples: `job_analyses`, `resume_optimizations`, `cover_letters`, `interview_questions`, `applications`, `resume_versions`.

When a user reaches a limit:
1. Explain the limit.
2. Show current usage.
3. Explain what Pro unlocks.
4. Offer upgrade.
5. Do not block unrelated functionality.

---

## 9. Pricing and Billing UX

**Required pages:** `/pricing`, `/settings/billing`

**Required states:** Current plan, Usage meters, Upgrade, Checkout, Payment success, Payment failure, Cancellation, Cancelled state, Billing period, Invoice history, Billing settings.

Cancellation must not use dark patterns. If a user cancels Pro, access remains active until the current billing period ends.

---

## 10. AI Requirements

All AI functionality should use structured outputs wherever possible.

Example:
```json
{
  "score": 82,
  "strengths": [],
  "missingSkills": [],
  "weakEvidence": [],
  "recommendations": []
}
```

AI responses must be validated before being returned to the frontend. The backend should never blindly trust model output.

---

## 11. AI Safety and Accuracy

AI must:
- Avoid fabrication
- Distinguish known information from assumptions
- Clearly identify missing evidence
- Avoid guaranteeing employment
- Avoid claiming exact ATS behavior unless supported
- Preserve user facts
- Provide explainable recommendations

**Bad:** "You have AWS experience." — when the resume does not show AWS.

**Good:** "AWS appears in the job description, but your resume does not currently demonstrate AWS experience."

---

## 12. Error Handling

The application must handle: Invalid login, Expired session, Invalid resume, Unsupported file type, File too large, PDF parsing failure, AI timeout, AI malformed response, API failure, Database failure, Payment failure, Usage limit reached, Network failure.

Every major operation should have: Loading, Success, Error, Empty states.

---

## 13. Non-Functional Requirements

**Performance**
- Dashboard should load quickly.
- AI requests should show progress/loading states.
- Heavy processing should not block the UI.
- API responses should be predictable.

**Security**
- Password hashing
- JWT/session security
- Input validation
- File validation
- Rate limiting
- Authorization checks
- Secure environment variables
- No API keys in frontend
- Secure payment handling

**Accessibility**
- Keyboard navigation
- Semantic HTML
- Accessible forms
- Visible focus states
- Sufficient contrast
- Screen-reader-friendly labels

**Responsiveness**
Supported: Desktop, Laptop, Tablet, Mobile

---

## 14. UI/UX Requirements

**Visual direction:** Premium AI SaaS — Clean, Minimal, Modern, Professional, Slightly futuristic.

**Design inspiration:** Linear, Notion, Vercel, Raycast, Framer. CareerCopilot must not copy their designs.

**Design system — Use:**
- Neutral base colors
- One primary accent
- Clean typography
- Rounded cards
- Subtle gradients
- Soft shadows
- Controlled glassmorphism
- Generous whitespace
- Strong hierarchy

**Avoid:**
- Excessive neon
- Excessive glass effects
- Generic AI gradients everywhere
- Cluttered dashboards
- Excessive animations

---

## 15. Required Pages

**Public**
```
/
/pricing
/login
/register
/forgot-password
/reset-password
/verify-email
/email-verified
```

**Application**
```
/dashboard
/resumes              (Resume Library — list of all resume versions)
/resumes/:id          (Resume Analysis — score breakdown for one resume)
/jobs                 (Jobs — list of all previously analyzed jobs)
/jobs/analyze         (Job Analyzer — paste/analyze a new job description)
/jobs/:id             (Job Analysis — match results for one job)
/applications         (Application Tracker)
/applications/:id     (Application Details)
/interview
/analytics
/settings
/settings/profile
/settings/security
/settings/billing
```

---

## 16. Future Features

Not part of the initial MVP:
- AI mock interview
- Job board integrations
- Browser extension
- LinkedIn optimization
- Automatic job discovery
- Email integration
- Recruiter communication assistant
- AI career roadmap
- Skill learning recommendations
- Job application automation
- Resume A/B testing

---

## 17. MVP Definition

The MVP is complete when a user can:
1. Register
2. Login
3. Upload a resume
4. Parse and analyze the resume
5. Paste a job description
6. Receive a match analysis
7. View missing skills
8. Generate resume improvements
9. Generate a cover letter
10. Generate interview questions
11. Track the application
12. View dashboard statistics
13. Manage their account

Subscription infrastructure can initially be implemented with mocked billing states before real payment integration.

---

## 18. Success Criteria

CareerCopilot is successful as an MVP if:
- The complete job-application workflow works end-to-end.
- AI outputs are structured and reliable.
- User data is isolated correctly.
- Resume information is not fabricated.
- Application tracking works.
- Usage limits work.
- The UI feels production-quality.
- The architecture can support future AI features.
- The project is strong enough to demonstrate full-stack and AI engineering skills.

---

## 19. Product Principle

CareerCopilot should not help users become someone they are not.

It should help users present their real skills and experience more clearly, strategically, and effectively.
