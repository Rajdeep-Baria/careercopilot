## Merged Files List
- 1. CareerCopilot — Authentication UI-UX Design Prompt.md (10.2 KB)
- 2. AI Job Application Copilot — Complete UI-UX Design Prompt.md (15.9 KB, now includes Resume Library, Jobs, Analytics, Settings → Security)
- 3. CareerCopilot — Subscription & Billing UI-UX Prompt.md (11.9 KB)
- 4. CareerCopilot — Complete Landing Page UI-UX Design Prompt.md (12.8 KB)

> **Update note:** Checked against `Architecture.md`/`PRD.md` and the required site map. Four screens had a route and data model but no UI/UX spec — **Resume Library**, **Jobs** (saved list), **Analytics**, and **Settings → Security** — these are now written directly into Document 2 at their correct place in the flow (marked `12B`, `15B`, `30B`, `32B` so the original numbering isn't disturbed). Every page below can now be generated screen-by-screen straight from this file.

### Complete Site Map

```text
CAREERCOPILOT
│
├── 🌐 Marketing
│   ├── Home                          → Doc 4, full page
│   └── Pricing                       → Doc 3, full page (+ Doc 2 §5 short version)
│
├── 🔐 Authentication
│   ├── Login                         → Doc 1 §1 / Doc 2 §7
│   ├── Register                      → Doc 1 §2 / Doc 2 §8
│   ├── Forgot Password               → Doc 1 §3 / Doc 2 §9
│   ├── Reset Password                → Doc 1 §5
│   ├── Verify Email                  → Doc 1 §7
│   └── Email Verified                → Doc 1 §8
│
├── 🏠 Workspace
│   └── Dashboard                     → Doc 2 §11
│
├── 📄 Resume Intelligence
│   ├── Resume Library                → Doc 2 §12B  (added)
│   └── Resume Analysis               → Doc 2 §14  (Upload §13, Editor §15)
│
├── 🎯 Job Intelligence
│   ├── Jobs                          → Doc 2 §15B  (added)
│   ├── Job Analyzer                  → Doc 2 §16
│   └── Job Analysis                  → Doc 2 §18–22 (+ Optimization §23, Cover Letter §24–25)
│
├── 📝 Applications
│   ├── Application Tracker           → Doc 2 §26
│   └── Application Details           → Doc 2 §27
│
├── 🎤 Interview
│   └── Interview Prep                → Doc 2 §28–30
│
├── 📊 Analytics
│   └── Analytics                     → Doc 2 §30B  (added)
│
└── ⚙️ Settings
    ├── Profile                       → Doc 2 §31
    ├── Security                      → Doc 2 §32B  (added)
    └── Billing                       → Doc 3 §11–17
```

**Not in the required list, but worth designing before build** (see notes at the very end of this file): 404/500 fallback pages, a read-only Job Details view, a Help & Support screen, and a Notification Preferences screen.


## 1. CareerCopilot — Authentication UI-UX Design Prompt.md

```md
Design the complete **Authentication UI/UX system** for a modern AI SaaS application called **CareerCopilot**.

CareerCopilot is an AI-powered job application platform that helps users analyze resumes, match jobs, optimize applications, prepare for interviews, and track their job search.

The authentication experience must feel like a seamless extension of the CareerCopilot landing page and dashboard.

Design all authentication screens, states, interactions, validation, errors, loading states, and responsive layouts.

---

# DESIGN DIRECTION

Style:

- Premium
- Minimal
- Modern
- AI SaaS
- Professional
- Friendly
- Trustworthy
- Clean
- Spacious
- Excellent typography
- Subtle animations

The authentication UI should feel comparable in polish to modern products such as Linear, Notion, Vercel, Raycast and premium AI applications.

Do not copy any existing product.

Avoid:

- Excessive decoration
- Huge illustrations
- Stock photography
- Excessive gradients
- Cluttered forms
- Unnecessary fields
- Aggressive marketing

The authentication experience should make users feel:

**“This is a trustworthy professional product.”**

---

# BRAND

Logo:

**CareerCopilot**

Tagline:

**“Your AI copilot for getting hired.”**

Use the same typography, colors, buttons, radius and visual language as the main CareerCopilot website.

---

# 1. SIGN IN PAGE

Route:

`/login`

Create a polished centered authentication layout.

Desktop:

Two-column composition.

### Left side

A subtle CareerCopilot product visual.

Show a miniature dashboard preview containing:

**Job Match — 82%**

**ATS Score — 87**

**Missing Skills**

TypeScript
Docker
AWS

And a subtle message:

**“Apply smarter. Prepare better. Get hired.”**

Keep this area visually interesting but not distracting.

### Right side

Authentication card.

Header:

**Welcome back**

Supporting text:

**Sign in to continue your job search.**

Social login:

**Continue with Google**

Then divider:

**or continue with email**

Fields:

### Email

Placeholder:

`you@example.com`

### Password

Placeholder:

`Enter your password`

Include:

Show/hide password icon.

Below password:

**Forgot password?**

Primary CTA:

**Sign In**

Below:

**Don't have an account? Sign up**

---

# 2. SIGN UP PAGE

Route:

`/register`

Header:

**Create your CareerCopilot account**

Supporting text:

**Build smarter applications and take control of your job search.**

Social login:

**Continue with Google**

Divider:

**or continue with email**

Fields:

### Full Name

`Enter your full name`

### Email

`you@example.com`

### Password

`Create a password`

Password strength indicator:

Weak
Fair
Strong

Primary CTA:

**Create Account**

Below:

**Already have an account? Sign in**

Include subtle terms text:

“By creating an account, you agree to our Terms and Privacy Policy.”

---

# 3. FORGOT PASSWORD

Route:

`/forgot-password`

Header:

**Forgot your password?**

Supporting text:

“Enter your email and we'll send you a link to reset your password.”

Field:

Email

CTA:

**Send Reset Link**

Below:

**← Back to Sign In**

---

# 4. PASSWORD RESET SENT

Success state.

Large subtle success icon.

Headline:

**Check your inbox**

Text:

“If an account exists for this email, you'll receive a password reset link shortly.”

Actions:

**Back to Sign In**

Secondary:

**Resend email**

Include resend countdown:

**Resend available in 42s**

---

# 5. RESET PASSWORD

Route:

`/reset-password`

Header:

**Create a new password**

Fields:

New Password

Confirm Password

Show password strength.

Requirements:

✓ At least 8 characters

✓ One uppercase letter

✓ One number

✓ One special character

CTA:

**Reset Password**

---

# 6. PASSWORD RESET SUCCESS

Show:

✓ Success animation

Headline:

**Password updated**

Text:

“Your password has been successfully changed.”

CTA:

**Sign In**

---

# 7. EMAIL VERIFICATION

After registration, show:

Headline:

**Verify your email**

Text:

“We sent a verification link to your email address.”

Actions:

**Open Email**

**Resend Verification Email**

Countdown:

**Resend in 45s**

Also:

**Change email**

---

# 8. EMAIL VERIFIED

Success screen:

✓

Headline:

**Email verified!**

Text:

“Your account is ready. Let's set up your CareerCopilot.”

CTA:

**Continue**

This should lead directly into onboarding.

---

# 9. GOOGLE AUTHENTICATION

Design the Google authentication button consistently across Login and Register.

Button:

**Continue with Google**

Include Google icon.

Button should have:

- Hover state
- Loading state
- Disabled state
- Error state

Do not create unnecessary social login options.

Google should be the primary social authentication method.

---

# 10. FORM VALIDATION

Design inline validation states.

### Invalid email

“Enter a valid email address.”

### Empty field

“This field is required.”

### Incorrect password

“Email or password is incorrect.”

Do not reveal whether a specific email account exists when appropriate for security.

Use subtle error icons and clear messaging.

---

# 11. LOADING STATES

When signing in:

Button changes to:

**Signing in…**

Show small loading indicator.

Disable duplicate submissions.

When creating account:

**Creating your account…**

For Google:

**Connecting…**

Maintain the same button dimensions during loading.

---

# 12. AUTHENTICATION ERROR

Create a general error state:

**Something went wrong**

“Please try again. If the problem continues, contact support.”

CTA:

**Try Again**

Keep the form data intact where possible.

---

# 13. SESSION EXPIRED

Create a subtle notification:

**Your session has expired.**

“Please sign in again to continue.”

CTA:

**Sign In**

---

# 14. ONBOARDING TRANSITION

After successful registration, do not immediately throw the user into the dashboard.

Transition into the CareerCopilot onboarding flow.

Show:

**Let's personalize your CareerCopilot**

Progress:

`1 of 4`

Then:

Target role
Experience level
Resume upload
Career goals

The transition should feel smooth and connected.

---

# 15. DESKTOP LAYOUT

Use a balanced split layout.

Example:

```text
┌──────────────────────────────────────────────────────────┐
│                                                          │
│        PRODUCT VISUAL          │      SIGN IN            │
│                                │                         │
│        CareerCopilot           │      Welcome back       │
│                                │                         │
│        Job Match 82%           │      Google             │
│        ATS Score 87            │      ───── or ─────      │
│                                │      Email              │
│                                │      Password           │
│                                │                         │
│                                │      [ Sign In ]        │
│                                │                         │
│                                │      Sign up            │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Use generous spacing.

---

# 16. MOBILE LAYOUT

Do NOT simply shrink the desktop version.

On mobile:

Top:

CareerCopilot logo

Then:

Welcome back

Authentication form

Hide the large dashboard visualization or convert it into a subtle compact brand element.

Keep the form highly usable.

Buttons should be touch-friendly.

Use full-width inputs and CTA.

---

# 17. DARK MODE

Create both light and dark versions.

### Light

Soft neutral background
White authentication card
Subtle borders
Strong text contrast

### Dark

Deep neutral background
Elevated authentication card
Subtle accent glow
Readable text

Avoid excessive neon.

---

# 18. BACKGROUND

Use an extremely subtle background treatment.

Possible:

- Soft radial gradient
- Fine grid
- Abstract flowing lines
- Very subtle AI/data pattern

The background should never compete with the form.

---

# 19. SECURITY / TRUST

Add subtle trust messaging below the authentication form:

**Your data stays yours.**

Small supporting text:

“CareerCopilot is designed with privacy and secure account management in mind.”

Do not make unsupported claims such as “military-grade encryption” or “100% secure.”

---

# 20. ACCESSIBILITY

Ensure:

- Proper input labels
- Keyboard navigation
- Visible focus states
- Accessible error messages
- High contrast
- Large enough touch targets
- Screen-reader-friendly form structure
- Password visibility toggle
- Clear disabled states

---

# 21. MICRO-INTERACTIONS

Use subtle animations:

- Form entrance
- Input focus
- Button hover
- Password strength transition
- Validation feedback
- Google button hover
- Loading spinner
- Success animation
- Page transition

Keep animations fast and professional.

---

# 22. COMPONENT SYSTEM

Create reusable authentication components:

- AuthLayout
- AuthCard
- Logo
- SocialButton
- Input
- PasswordInput
- PasswordStrength
- PrimaryButton
- Divider
- ErrorMessage
- SuccessMessage
- LoadingButton
- VerificationState
- AuthFooter

Use one consistent design system across every authentication screen.

---

# 23. AUTHENTICATION ROUTES

Design all required screens for:

`/login`

`/register`

`/forgot-password`

`/reset-password`

`/verify-email`

`/email-verified`

`/onboarding`

Also design all important states:

- Default
- Focus
- Hover
- Loading
- Success
- Error
- Disabled
- Empty

---

# FINAL DESIGN GOAL

The authentication experience should feel like a natural bridge between the CareerCopilot landing page and the main CareerCopilot dashboard.

The user journey should feel like:

**Landing Page**

↓

**Get Started Free**

↓

**Sign Up**

↓

**Email Verification**

↓

**Onboarding**

↓

**Dashboard**

The entire flow should feel:

**Fast + Premium + Trustworthy + Simple + Modern + AI-native**

Do not add unnecessary fields or steps.

Prioritize a frictionless sign-in and sign-up experience.
```

## 2. AI Job Application Copilot — Complete UI-UX Design Prompt.md

```md
Design a complete, modern, production-ready SaaS web application called **“CareerCopilot”**, an AI-powered Job Application Copilot.

The product helps job seekers upload their resume, analyze job descriptions, measure their job match and ATS compatibility, identify missing skills, optimize their resume, generate personalized cover letters, prepare for interviews, and track all job applications from one dashboard.

Create the **entire website UI/UX**, including the public marketing website, authentication screens, onboarding, authenticated dashboard, every major feature page, settings, empty states, loading states, modals, notifications, and responsive mobile layouts.

The design must feel like a **premium modern AI SaaS product**, similar in quality to polished products such as Linear, Notion, Vercel, Raycast, Framer, and modern AI productivity platforms—but do NOT copy any existing product.

---

# BRAND & VISUAL IDENTITY

Brand name:

**CareerCopilot**

Tagline:

**“Your AI copilot for getting hired.”**

Visual style:

- Modern
- Premium
- Minimal
- Professional
- AI-focused
- Clean
- Sophisticated
- Highly usable
- Slightly futuristic without looking gimmicky
- Strong visual hierarchy
- Generous whitespace
- Elegant rounded cards
- Subtle gradients
- Soft shadows
- Glassmorphism used sparingly
- Smooth micro-interactions
- High-quality dashboard design
- Excellent typography
- Responsive across desktop, tablet and mobile

Use a sophisticated neutral base with one distinctive accent color for important actions and AI-related elements.

Avoid:
- Excessive gradients
- Neon overload
- Generic template appearance
- Excessive glassmorphism
- Huge decorative elements that reduce usability
- Cluttered dashboards
- Cartoonish illustrations
- Overly corporate styling

The UI should look like a **real startup SaaS product that could be launched commercially.**

---

# GLOBAL DESIGN SYSTEM

Create a consistent design system containing:

- Typography scale
- Heading styles
- Body text
- Labels
- Buttons
- Inputs
- Dropdowns
- Search fields
- Tabs
- Cards
- Badges
- Progress indicators
- Circular score indicators
- Tooltips
- Toast notifications
- Modals
- Side panels
- Tables
- Charts
- Empty states
- Skeleton loaders
- Error states
- Success states
- Confirmation dialogs

Use consistent:

- 8px spacing system
- Border radius
- Shadows
- Iconography
- Button hierarchy
- Color semantics
- Hover states
- Focus states
- Disabled states

Use a modern icon library style such as Lucide-style line icons.

---

# RESPONSIVE STRUCTURE

Design all pages for:

1. Desktop
2. Tablet
3. Mobile

Desktop authenticated layout:

Left sidebar navigation + main content area.

Sidebar:

CareerCopilot logo

Navigation:

- Dashboard
- Resume Library
- Jobs
- Applications
- Interview Prep
- Analytics

Secondary navigation:

- Settings
- Help

> **Note:** "Jobs" is the entry point for both the saved job list (`/jobs`) and the Job Analyzer (`/jobs/analyze`). "Resume Library" replaces the single-resume "Resume Lab" card view once a user has more than one resume version (see the new **Resume Library** page added in Section 5 below).

Bottom of sidebar:

User avatar
User name
Plan badge
Account menu

On mobile:

Use a compact top navigation and bottom navigation / slide-out menu where appropriate.

---

# PUBLIC WEBSITE

## 1. LANDING PAGE

Create a premium SaaS landing page.

Hero section:

Headline:

**“Your AI copilot for getting hired.”**

Supporting text:

“Analyze any job description, tailor your resume, generate personalized applications, and prepare for interviews—all in one place.”

Primary CTA:

**Get Started Free**

Secondary CTA:

**See How It Works**

Hero visual should show a realistic CareerCopilot dashboard preview containing:

- Resume score
- Job match score
- Missing skills
- Recent applications
- AI recommendations

Do not use generic stock photography.

---

## 2. LANDING PAGE — FEATURES SECTION

Show feature cards:

### Resume Intelligence
Understand exactly how your resume performs against a job.

### Job Match Analysis
Compare your resume with any job description.

### AI Resume Tailoring
Create job-specific resume improvements without inventing experience.

### AI Cover Letters
Generate personalized cover letters in seconds.

### Application Tracker
Track every application from saved to offer.

### Interview Preparation
Generate job-specific interview questions and practice answers.

Use elegant cards with subtle animations.

---

## 3. HOW IT WORKS

Show a simple 4-step process:

1. Upload your resume
2. Paste a job description
3. Get AI-powered analysis
4. Apply with confidence

Use a visually connected timeline.

---

## 4. PRODUCT PREVIEW

Create large dashboard/product screenshots demonstrating:

- Resume analysis
- Job matching
- Resume optimization
- Application tracking
- Interview preparation

---

## 5. PRICING PAGE

Create a modern SaaS pricing page.

Plans:

### Free
- 3 job analyses/month
- Basic ATS score
- Application tracker
- Limited AI generations

### Pro
- Unlimited job analyses
- Advanced resume optimization
- Cover letter generation
- Interview preparation
- Advanced analytics

### Lifetime / Student
Optional student-friendly plan.

Highlight Pro as the recommended plan.

Include:

- Monthly/yearly toggle
- Feature comparison
- FAQ
- Upgrade CTA

---

## 6. FAQ PAGE

Questions about:

- How ATS scoring works
- AI accuracy
- Resume privacy
- Data security
- Free vs Pro
- Resume optimization
- Job matching
- Cancellation

---

# AUTHENTICATION

## 7. LOGIN PAGE

Clean split-screen or centered SaaS authentication design.

Fields:

Email
Password

Actions:

- Login
- Continue with Google
- Forgot password
- Create account

Include subtle CareerCopilot branding.

---

## 8. SIGN UP PAGE

Fields:

Full name
Email
Password

Google signup option.

Show password strength.

---

## 9. FORGOT PASSWORD

Email input.

Success state:

“Check your inbox for a password reset link.”

---

# ONBOARDING

## 10. FIRST-TIME USER ONBOARDING

Create a beautiful multi-step onboarding flow.

Step 1:

“What role are you targeting?”

Examples:

- Frontend Developer
- Backend Developer
- Full Stack Developer
- Data Analyst
- UI/UX Designer
- Software Engineer

Step 2:

Experience level:

- Student
- Fresher
- 1–2 years
- 3–5 years
- 5+ years

Step 3:

Upload resume.

Step 4:

Career goal.

Show progress indicator.

Final screen:

**“Your CareerCopilot is ready.”**

CTA:

**Go to Dashboard**

---

# DASHBOARD

## 11. MAIN DASHBOARD

Create the primary authenticated dashboard.

Header:

“Good evening, [Name] 👋”

Subtitle:

“Here’s your job search overview.”

Top statistics:

### Applications
24

### Interviews
6

### Average Match
81%

### Resume Score
88%

Use premium statistic cards.

---

### APPLICATION ACTIVITY

Create an attractive line/bar chart showing applications over time.

Filters:

- 7 days
- 30 days
- 3 months
- 1 year

---

### APPLICATION PIPELINE

Show:

Saved
Applied
Screening
Interview
Offer

with counts.

---

### RECENT APPLICATIONS

Table:

Company
Position
Match
Status
Date
Actions

Example rows:

Google — Frontend Developer — 91% — Interview

TCS — React Developer — 84% — Applied

Infosys — Web Developer — 78% — Screening

Use realistic fictional data.

---

### AI RECOMMENDATIONS

Create an AI insight card:

“Your resume is strong in React and JavaScript, but 4 recent jobs mention TypeScript. Consider adding a TypeScript project or highlighting related experience.”

CTA:

**View Skill Gap**

---

# RESUME LAB

## 12. RESUME LAB PAGE

Header:

**Resume Lab**

Subtitle:

“Manage and improve your resume with AI.”

Show current resume card:

Resume filename
Last updated
ATS score
Overall resume score

Actions:

- View
- Edit
- Analyze
- Upload New Version

---

---

## 12B. RESUME LIBRARY (full list view — `/resumes`)

This is the actual landing screen for Resume Intelligence. The single "Resume Lab" card above (#12) is what a brand-new user with one resume sees; once a user has more than one version, `/resumes` shows the full library.

Header:

**Resume Library**

Subtitle:

"Manage every version of your resume and see how each one performs."

Primary CTA (top right):

**+ Upload Resume**

Layout: responsive grid of resume cards — 3 columns desktop, 2 tablet, 1 mobile.

Each resume card shows:

- File name / custom label (e.g. "Frontend — v3")
- **Default** badge on the primary resume
- Overall resume score (circular mini-indicator)
- ATS compatibility %
- Last updated date
- Version tag (`v1`, `v2`, `v3`)

Card overflow menu (`⋯`):

- View analysis
- Rename
- Set as default
- Duplicate
- Download original PDF
- Delete

Top toolbar: sort (Last updated / Score / Name) + search by name.

Free-plan banner (inline, dismissible):

**"You're using 1 of 2 resume versions on the Free plan."** → **Upgrade for unlimited versions**

Empty state:

**"Your resume library is empty."**

"Upload a resume to get your first AI-powered score and start analyzing jobs."

CTA: **Upload Resume**

Clicking any card opens **Resume Analysis** (#14).

---

## 13. RESUME UPLOAD

Beautiful drag-and-drop upload area.

Text:

**Drop your resume here**

“PDF, DOCX up to 10MB”

Alternative:

**Browse files**

Show upload progress.

---

## 14. RESUME ANALYSIS

Display:

### Overall Resume Score

Large circular score:

**88 / 100**

Breakdown:

- ATS Compatibility — 91%
- Content Quality — 86%
- Skills — 89%
- Experience — 84%
- Formatting — 92%

Use visual progress bars and score cards.

---

## 15. RESUME EDITOR

Create a modern resume editor interface.

Sections:

- Professional Summary
- Skills
- Experience
- Education
- Projects
- Certifications

Each section should have:

Edit
AI Improve
Add
Delete

buttons.

Include:

**AI Improve**

button next to editable content.

---

# JOBS

## 15B. JOBS PAGE (saved job analyses list — `/jobs`)

This is the landing screen for Job Intelligence — every job description the user has analyzed, separate from the analyzer form (#16) and an individual result (#18–22).

Header:

**Jobs**

Subtitle:

"Every job you've analyzed, in one place."

Primary CTA (top right):

**+ Analyze a Job**

View toggle: **Table | Cards**

Table columns:

- Job title
- Company
- Date analyzed
- Overall match %
- ATS score
- Resume used
- Status ("Not applied" / linked application status)
- Actions (View analysis, Re-analyze, Create application, Delete)

Card view (mobile default): same fields stacked, match score shown as a small ring badge matching the Job Match Dashboard styling.

Filter/search bar: search by job title or company, filter by match-score range, filter by date.

Row/card click → opens **Job Match Dashboard** (#18).

Inline action when a job hasn't been tracked yet:

**Track this application →** opens the "Add Application" modal pre-filled with company, title, match score and ATS score.

Empty state:

**"You haven't analyzed any jobs yet."**

"Paste a job description to see how well your resume matches."

CTA: **Analyze a Job**

---

# JOB ANALYZER

## 16. JOB ANALYZER INPUT PAGE

Header:

**Analyze a Job**

Two-column interface.

Left:

### Your Resume

Selected resume card.

Right:

### Job Description

Large text area:

“Paste the job description here…”

Optional fields:

Company
Job title
Job URL

Primary CTA:

**Analyze Job**

---

## 17. ANALYSIS LOADING STATE

Create a beautiful AI processing screen.

Steps:

✓ Reading resume

✓ Understanding job description

● Comparing skills

○ Calculating match

○ Generating recommendations

Use subtle animated progress.

---

# JOB ANALYSIS RESULTS

## 18. JOB MATCH DASHBOARD

Header:

**Frontend Developer — Google**

Top hero card:

### Overall Match

**82%**

Large circular progress indicator.

Secondary scores:

ATS Score — 87%
Skills Match — 79%
Experience Match — 84%
Education Match — 95%

---

## 19. MATCHING SKILLS

Show green success badges:

React
JavaScript
HTML
CSS
Git
REST APIs

---

## 20. MISSING SKILLS

Show warning badges:

TypeScript
Docker
AWS
Jest

Include explanation:

“Mentioned frequently in the job description but not demonstrated in your resume.”

---

## 21. WEAK EVIDENCE

Show skills where the resume mentions the technology but doesn't provide strong evidence.

Example:

Node.js
MongoDB
Express

Explain why the evidence is weak.

---

## 22. AI RECOMMENDATIONS

Create recommendation cards:

### High Priority

“Add measurable results to your project descriptions.”

### Medium Priority

“Highlight your REST API experience.”

### Low Priority

“Consider adding TypeScript if you have practical experience.”

Each recommendation has:

- Explanation
- Suggested action
- Apply suggestion button

---

# RESUME OPTIMIZATION

## 23. AI RESUME OPTIMIZER

Show side-by-side comparison.

LEFT:

### Original

“Built a web application using React.”

RIGHT:

### AI Suggested

“Built a responsive React web application using reusable components and REST API integration.”

Actions:

- Accept
- Reject
- Edit

Include a warning:

**“CareerCopilot never invents experience, skills, certifications, or achievements.”**

This should be a visible trust feature.

---

# COVER LETTER

## 24. COVER LETTER GENERATOR

Inputs:

Company
Job title
Job description
Resume

Options:

Tone:

Professional
Confident
Friendly
Concise

Length:

Short
Medium
Detailed

CTA:

**Generate Cover Letter**

---

## 25. COVER LETTER RESULT

Large document editor.

Actions:

- Copy
- Download
- Regenerate
- Edit

AI-generated content should appear inside a polished document-style editor.

---

# APPLICATION TRACKER

## 26. APPLICATIONS PAGE

Header:

**Applications**

Buttons:

+ Add Application

View options:

- Kanban
- Table

Kanban columns:

Saved
Applied
Screening
Interview
Offer
Rejected

Application cards:

Company
Job title
Match score
Date
Status

---

## 27. APPLICATION DETAILS

Clicking an application opens a detailed page/drawer.

Show:

Company
Position
Job description
Match score
ATS score
Resume used
Cover letter
Application date
Interview date
Notes

Timeline:

Saved
Applied
Screening
Interview
Offer

Allow user to update status.

---

# INTERVIEW PREP

## 28. INTERVIEW PREPARATION PAGE

Header:

**Interview Prep**

Select application.

Generate:

- Technical questions
- HR questions
- Behavioral questions
- Company-specific questions
- Questions based on resume

CTA:

**Generate Interview Plan**

---

## 29. INTERVIEW QUESTION SCREEN

Show one question at a time.

Example:

**“Explain the difference between useState and useReducer in React.”**

Actions:

- Start Answer
- Reveal Sample Answer
- Next Question

Include progress:

Question 4 of 15

---

## 30. AI ANSWER FEEDBACK

After answering, show:

Overall Score: 78/100

Categories:

Technical Accuracy
Communication
Relevance
Structure
Confidence

AI feedback:

“What you did well”

“What could improve”

“Suggested stronger answer”

---

# ANALYTICS

## 30B. ANALYTICS PAGE (`/analytics`)

A dedicated, deeper analytics page — the Dashboard (#11) shows a *summary*; this page is the full picture (per PRD §7.12).

Header:

**Analytics**

Subtitle:

"Understand how your job search is really going."

Date range control (top right): `7 days / 30 days / 3 months / All time`

**Row 1 — Trend charts (2-up desktop):**
- Applications over time — bar/line chart of applications submitted per period
- Average match score over time — line chart showing whether targeting is improving

**Row 2 — Funnel + breakdown (2-up):**
- Interview conversion funnel — Saved → Applied → Screening → Interview → Offer with drop-off % between stages
- Applications by status — donut chart with legend

**Row 3 — Skill & resume insight (2-up):**
- Most common missing skills — horizontal bar chart or ranked tag list (e.g. "TypeScript — appeared in 8 of 12 analyzed jobs")
- Resume performance comparison — small table/bar chart comparing each resume version's average match and ATS score

**Row 4 — Summary stat strip:** Average match score · Average ATS score · Total applications · Interview conversion rate

**Honesty guardrail** (PRD §12 — must not imply statistical certainty from small datasets): when the sample is small (e.g. fewer than 5 applications), replace the chart with:

**"Not enough data yet for a reliable trend — analyze a few more jobs to unlock this insight."**

Empty state (brand-new account):

**"Your analytics will appear here once you start applying."**

CTA: **Analyze a Job** / **Add an Application**

Mobile: stack all charts vertically; keep the date-range control sticky at the top.

---

# PROFILE

## 31. PROFILE PAGE

Show:

Profile photo/avatar
Name
Email
Target role
Experience level
Location

Career preferences:

Target roles
Preferred industries
Skills
Career goals

---

# SETTINGS

## 32. SETTINGS PAGE

Sections:

### Account
Name
Email
Password

### Preferences
Theme
Language
Notifications

### AI Preferences
AI tone
Resume style
Default cover-letter style

### Privacy
Resume visibility
Data controls
Delete account

### Subscription
Current plan
Usage
Billing
Upgrade

---

## 32B. SETTINGS → SECURITY (`/settings/security`)

The general Settings page above bundles "Account" (name/email/password) with everything else. Per `Architecture.md`, Security is its own route — this is where session and credential security lives. Use the same settings-card layout so Profile / Security / Billing feel like tabs of one system:

```
Settings
├── Profile
├── Security
└── Billing
```

Header:

**Security**

Subtitle:

"Manage how you sign in and keep your account secure."

**Password**
- Current password / New password / Confirm new password fields
- "Change Password" button
- If the account only has Google sign-in: "You signed up with Google — no password is set." with a **Set a password** option.

**Login Methods**
- Show connected method(s): Email/Password, Google
- **Connect Google** / **Disconnect Google** (disable disconnect if it's the only method)

**Active Sessions**
- List: Device, Location (approximate), Last active, Current session badge
- **Log out** per session; **Log out of all other sessions** button

**Two-Factor Authentication** *(future — show as a disabled "Coming soon" card)*

**Recent Account Activity**
- Simple list: "Password changed — Sep 2, 2026", "New device signed in — Aug 28, 2026"

**Danger Zone** (bottom, subtle red-tinted border)
- **Delete Account** — reuses the existing confirmation-modal pattern (type email or "DELETE" to confirm); explain that resumes, applications and analysis history are permanently removed.

---

# NOTIFICATIONS

Create notification center.

Examples:

“Your resume analysis is ready.”

“Your interview starts tomorrow.”

“You have 3 applications waiting for follow-up.”

“Your Pro plan usage is almost complete.”

Use read/unread states.

---

# GLOBAL SEARCH

Create a command/search interface.

Shortcut:

**Ctrl + K**

Search:

- Applications
- Resumes
- Jobs
- Interview questions
- Settings

Design it like a modern command palette.

---

# EMPTY STATES

Design polished empty states for:

- No resume
- No applications
- No analyzed jobs
- No interview sessions
- No notifications

Each should contain:

Simple illustration/icon
Helpful explanation
Clear CTA

Example:

**“Your job search starts here.”**

“Analyze your first job description to see how well your resume matches.”

CTA:

**Analyze a Job**

---

# ERROR STATES

Design:

- Failed resume upload
- Invalid PDF
- AI analysis failure
- Network error
- Session expired
- API error

Give useful recovery actions instead of generic error messages.

---

# LOADING STATES

Create skeleton loaders for:

- Dashboard
- Resume analysis
- Job analysis
- Applications
- Interview results

Also create AI-specific loading animations.

Keep animations subtle and professional.

---

# MODALS

Create reusable modal designs for:

- Upload resume
- Add application
- Delete resume
- Delete application
- Generate cover letter
- AI optimization
- Upgrade plan
- Confirm status change

---

# UX REQUIREMENTS

The application must prioritize:

### Clarity

Users should immediately understand what each feature does.

### Speed

Minimize unnecessary clicks.

### Trust

Clearly communicate when AI is making suggestions.

Never imply that AI-generated information is guaranteed to be accurate.

### Explainability

Every score should have an explanation.

For example:

Instead of:

“ATS Score: 87”

show:

“87 — Strong keyword and formatting compatibility. Consider adding TypeScript and Docker if you genuinely have those skills.”

### Accessibility

Use:

- High contrast
- Keyboard navigation
- Clear focus states
- Accessible labels
- Readable font sizes
- Color + text indicators rather than color alone

---

# MICRO-INTERACTIONS

Add subtle animations:

- Button hover
- Card hover
- Score animation
- Progress animation
- Page transitions
- Sidebar transitions
- Toast notifications
- AI generation states
- Drag-and-drop feedback
- Successful action confirmations

Animations must be fast, subtle and purposeful.

Avoid excessive animation.

---

# MOBILE UX

Do not simply shrink desktop screens.

Create mobile-specific layouts.

Important mobile screens:

- Dashboard
- Resume Lab
- Job Analyzer
- Analysis Results
- Application Tracker
- Interview Prep

Use bottom navigation or compact navigation.

Ensure tables become cards or horizontally scrollable sections.

---

# DESIGN OUTPUT

Generate a complete connected design system and all major screens.

The final design should feel like a **real, launch-ready AI SaaS startup**, not a student dashboard.

Maintain the same:

- Design language
- Typography
- Components
- Spacing
- Icons
- Colors
- Buttons
- Cards
- Navigation
- Interaction patterns

throughout every page.

Create realistic sample data so the interface looks complete.

Prioritize **UI/UX quality, usability, hierarchy and consistency over decorative visuals.**

The final product should communicate:

**“This is a professional AI career platform that I could actually use to manage my entire job search.”**
```

## 3. CareerCopilot — Subscription & Billing UI-UX Prompt.md

```md
Design the complete **Subscription, Pricing, Billing, and Upgrade experience** for a modern AI SaaS product called **CareerCopilot**.

CareerCopilot is an AI-powered job application platform that helps users analyze job descriptions, optimize resumes, generate cover letters, prepare for interviews, and track job applications.

The subscription UI must feel like a **premium, trustworthy, modern SaaS product** and seamlessly match the rest of the CareerCopilot application.

Do NOT make the design look like a generic pricing template.

---

# BRAND

Product:

**CareerCopilot**

Tagline:

**“Your AI copilot for getting hired.”**

Design personality:

- Premium
- Modern
- Minimal
- Professional
- AI-powered
- Trustworthy
- Friendly
- Clean
- Conversion-focused without being aggressive

Use a sophisticated neutral color system with one strong brand accent.

Use:

- Modern typography
- Large whitespace
- Rounded cards
- Subtle borders
- Soft shadows
- Elegant gradients
- Minimal glass effects
- Clean icons
- Clear hierarchy
- Smooth micro-interactions

Avoid:

- Excessive gradients
- Flashy neon colors
- Fake urgency
- Aggressive sales language
- Clutter
- Too many pricing options
- Excessive animations

---

# PRICING STRUCTURE

Create exactly **3 subscription options**:

## FREE

**₹0**

For users exploring CareerCopilot.

Features:

- 1 resume upload
- 3 job analyses/month
- Basic ATS analysis
- Basic match score
- Basic missing-skill analysis
- 3 AI resume optimizations/month
- 2 AI cover letters/month
- 10 tracked applications
- 10 interview questions/month
- Basic career analytics
- 2 resume versions

CTA:

**Get Started Free**

---

## PRO

**₹299/month**

Mark this plan:

**MOST POPULAR**

For active job seekers.

Features:

- Unlimited resume uploads
- Unlimited job analyses
- Advanced ATS analysis
- Advanced job matching
- Detailed skill-gap analysis
- Unlimited AI resume optimization
- Unlimited AI cover letters
- Unlimited application tracking
- Unlimited interview questions
- AI mock interviews
- Advanced career analytics
- Unlimited resume versions
- Priority AI processing

CTA:

**Upgrade to Pro**

Make this the visually dominant pricing card.

---

## PRO ANNUAL

**₹2,499/year**

Show an attractive savings indicator:

**Save ₹1,089/year**

Equivalent:

**₹208/month**

Features:

Same as Pro.

CTA:

**Get Pro Annual**

This plan should feel like the best long-term value.

---

# 1. MAIN PRICING PAGE

Create a complete `/pricing` page.

Top section:

Small badge:

**CareerCopilot Plans**

Headline:

**“Choose the plan that fits your job search.”**

Supporting text:

“Start free and upgrade when you need more powerful AI career tools.”

Below the headline create a billing toggle:

**Monthly | Annual**

When Annual is selected, highlight savings.

---

# PRICING CARDS

Create three large pricing cards:

FREE
PRO
PRO ANNUAL

Each card should contain:

- Plan name
- Short description
- Price
- Billing frequency
- Savings badge where applicable
- CTA button
- Feature list
- Small tooltip/info icons for complicated features

PRO should have:

- “Most Popular” badge
- Slightly elevated card
- Strong visual hierarchy
- Premium accent treatment

Do not make Free look intentionally bad.

Free should look useful and trustworthy.

---

# PRICE PRESENTATION

Monthly:

FREE

₹0 / month

PRO

₹299 / month

PRO ANNUAL

₹2,499 / year

When Annual is selected:

Show:

₹2,499/year

~~₹3,588/year~~

**Save ₹1,089**

Also show:

“Only ₹208/month”

Make the savings information easy to understand.

---

# 2. FEATURE COMPARISON

Below pricing cards create a detailed comparison table.

Categories:

### Resume

Resume uploads
Resume versions
Resume analysis
AI optimization

### Job Matching

Job analyses
Match score
ATS analysis
Skill gap analysis

### Applications

Application tracking
Application limits
Application analytics

### AI Tools

Cover letters
Interview questions
AI mock interviews
Priority AI processing

Use:

✓ Included

— Not included

Usage limits where applicable.

The table should remain readable on mobile using responsive cards or horizontally scrollable layout.

---

# 3. PRICING FAQ

Create a clean FAQ section.

Questions:

### Can I use CareerCopilot for free?

### Can I cancel Pro anytime?

### What happens when I reach my Free plan limits?

### Can I switch from monthly to annual?

### Will my resumes and applications be deleted if I cancel?

### What payment methods are supported?

### Can I upgrade later?

### Is my resume data private?

Use expandable accordion components.

---

# 4. FREE USER — USAGE EXPERIENCE

Design the UI for a Free user inside the application.

Create a compact subscription/usage widget.

Example:

**Free Plan**

Job analyses

2 / 3 used

████████████░░░

Resume optimizations

1 / 3 used

██████░░░░░░░░

Cover letters

1 / 2 used

████████░░░░░░

CTA:

**Upgrade to Pro**

The widget should be visible but not annoying.

---

# 5. FREE LIMIT REACHED MODAL

Design a premium upgrade modal that appears when a Free user reaches a feature limit.

Example:

Title:

**“You’ve reached your monthly limit.”**

Description:

“You’ve used all 3 free job analyses this month. Upgrade to Pro to continue analyzing jobs without limits.”

Show:

✓ Unlimited job analyses
✓ Advanced ATS analysis
✓ Detailed skill-gap insights
✓ Unlimited AI resume optimization

Price:

**₹299/month**

CTA:

**Upgrade to Pro**

Secondary:

**Maybe later**

Do not use manipulative urgency.

---

# 6. PRO FEATURE LOCK

When a Free user opens a Pro-only feature such as AI Mock Interview, show the actual feature preview behind a subtle overlay.

Overlay:

🔒 **Pro Feature**

“Practice realistic AI-powered interviews tailored to your target role.”

CTA:

**Unlock with Pro**

This should feel like a product preview rather than an annoying paywall.

---

# 7. UPGRADE CHECKOUT PAGE

Create a clean checkout experience.

Header:

**Upgrade to CareerCopilot Pro**

Selected plan:

PRO

₹299/month

Show:

### Your plan

Pro Monthly

### What's included

✓ Unlimited job analyses
✓ Advanced ATS analysis
✓ Unlimited resume optimization
✓ Unlimited cover letters
✓ AI mock interviews
✓ Advanced analytics

Then:

### Payment

Create a clean payment form placeholder.

Do NOT display real payment-card information.

Use safe placeholders such as:

Card number
MM / YY
CVC

Include:

**Secure payment**

and a small lock/security icon.

Order summary:

Pro Monthly
₹299

Total:

**₹299**

CTA:

**Pay ₹299 & Upgrade**

Include:

“Cancel anytime.”

---

# 8. ANNUAL CHECKOUT

Create the same checkout flow for Annual.

Show:

Pro Annual

₹2,499/year

Original:

₹3,588/year

Savings:

**You save ₹1,089**

Equivalent:

**₹208/month**

CTA:

**Pay ₹2,499 & Upgrade**

Make the savings visually obvious but tasteful.

---

# 9. PAYMENT SUCCESS

Create a polished success screen.

Large success icon.

Headline:

**“Welcome to Pro! 🎉”**

Description:

“Your CareerCopilot Pro plan is now active.”

Show:

Plan:
PRO

Billing:
₹299/month

Next billing date:
October 11, 2026

CTA:

**Start Using Pro**

Secondary:

**View Billing**

Add a subtle celebratory animation.

---

# 10. PAYMENT FAILED

Create a friendly error screen.

Icon:

⚠

Headline:

**“Payment didn’t go through.”**

Description:

“We couldn't complete your payment. Your account is still on the Free plan.”

Buttons:

**Try Again**

**Choose Another Payment Method**

Avoid alarming language.

---

# 11. BILLING DASHBOARD

Create:

`/settings/billing`

Header:

**Billing & Subscription**

Current plan card:

PRO

₹299/month

Status:

**Active**

Next billing date:

October 11, 2026

Buttons:

**Manage Subscription**

**Change Plan**

---

# 12. USAGE DASHBOARD

Create a detailed usage section.

### AI Usage

Job analyses
34 / Unlimited

Resume optimizations
18 / Unlimited

Cover letters
12 / Unlimited

Mock interviews
6 / Unlimited

Since Pro is unlimited, clearly communicate:

**Unlimited**

rather than fake percentage bars.

For Free users, show actual usage limits.

---

# 13. PLAN MANAGEMENT

Create a plan management modal.

Current:

**Pro Monthly**

Options:

Free
Pro Monthly
Pro Annual

When changing plan:

Show a confirmation step.

Example:

**Switch to Pro Annual?**

“You'll save ₹1,089 per year compared with monthly billing.”

CTA:

**Switch to Annual**

---

# 14. CANCELLATION FLOW

Create a respectful cancellation flow.

Do not use dark patterns.

Step 1:

**Thinking about leaving?**

Show optional reasons:

- Too expensive
- Not using it enough
- Missing a feature
- Found another tool
- Finished my job search
- Other

Step 2:

Show what happens after cancellation:

“Your Pro access will remain active until the end of your current billing period.”

Step 3:

Confirmation:

**Cancel Pro**

Secondary:

**Keep Pro**

The Keep Pro button can be visually prominent but should not make cancellation difficult.

---

# 15. CANCELLED SUBSCRIPTION STATE

Create a state where:

Current plan:

PRO

Status:

**Cancels on October 11, 2026**

Message:

“You'll continue to have Pro access until October 11.”

Buttons:

**Reactivate Pro**

**View Billing**

---

# 16. INVOICE HISTORY

Create billing history table.

Columns:

Date
Description
Plan
Amount
Status
Invoice

Example:

Sep 11, 2026
CareerCopilot Pro
₹299
Paid
Download

Include:

**Download Invoice**

buttons.

---

# 17. SUBSCRIPTION SETTINGS

Include:

Current plan
Billing frequency
Next payment
Payment method
Invoices
Usage
Cancel subscription
Upgrade/downgrade

Organize these into clean settings cards.

---

# 18. TOAST NOTIFICATIONS

Design subscription-related toast notifications.

Examples:

**✓ Upgrade successful**

“Your Pro plan is now active.”

**✓ Plan changed**

“You're now subscribed to Pro Annual.”

**✓ Subscription cancelled**

“Your Pro subscription will end on October 11.”

**⚠ Payment failed**

“Please update your payment method.”

---

# 19. MOBILE PRICING EXPERIENCE

Create a dedicated mobile-responsive pricing design.

Pricing cards should stack vertically.

Order:

1. Pro Annual
2. Pro Monthly
3. Free

But keep Free clearly accessible.

The comparison table should transform into expandable feature categories.

Checkout should be optimized for mobile.

Buttons should be large and thumb-friendly.

---

# 20. DARK MODE

Create both:

### Light Mode

Clean white/neutral background with subtle borders.

### Dark Mode

Deep dark background with elevated cards, readable text and subtle accent highlights.

Do not make the dark mode overly neon.

Maintain WCAG-friendly contrast.

---

# 21. MICRO-INTERACTIONS

Add subtle interactions:

- Monthly/Annual toggle animation
- Pricing card hover
- Pro badge animation
- Feature tooltip
- Usage progress animation
- Upgrade modal transition
- Payment success animation
- Button loading state
- Plan selection animation
- Accordion transitions

Keep animations fast and professional.

---

# 22. TRUST & SECURITY

Include subtle trust indicators around checkout:

🔒 Secure payment

“Your payment information is securely processed.”

Also include:

- Privacy
- Terms
- Refund/cancellation information
- Billing support

Do not make unsupported security claims.

---

# FINAL DESIGN REQUIREMENT

The entire subscription experience must feel like one connected product.

Maintain the same CareerCopilot design system across:

- Pricing
- Upgrade modals
- Checkout
- Billing dashboard
- Usage limits
- Subscription management
- Payment states
- Cancellation
- Invoices
- Mobile layouts

The final UI should make the user immediately understand:

**What they get for free → What Pro unlocks → Why Pro is valuable → How much it costs → How to upgrade → How to manage or cancel it.**

Prioritize transparency, trust, simplicity and conversion.

The result should look like a **real production-ready SaaS billing system**, not a generic pricing page.
```

## 4. CareerCopilot — Complete Landing Page UI-UX Design Prompt.md

```md
Design a complete, premium, modern SaaS landing page for an AI-powered career platform called **CareerCopilot**.

CareerCopilot is an AI Job Application Copilot that helps job seekers:

- Analyze their resume
- Analyze job descriptions
- Calculate job match and ATS scores
- Identify missing skills
- Optimize resumes for specific jobs
- Generate personalized cover letters
- Prepare for interviews
- Track job applications
- Understand and improve their job-search performance

The landing page should feel like a **real venture-backed AI SaaS startup**, not a college project or generic AI website.

The design should be modern, polished, conversion-focused, highly interactive, responsive and visually impressive.

---

# BRAND

Product:

**CareerCopilot**

Main tagline:

**“Your AI copilot for getting hired.”**

Supporting message:

**“Turn every job application into a smarter application.”**

Alternative supporting text:

“Analyze job descriptions, optimize your resume, create personalized applications, prepare for interviews, and track your entire job search from one intelligent workspace.”

Primary CTA:

**Get Started Free**

Secondary CTA:

**See How It Works**

Navigation CTA:

**Get Started**

---

# VISUAL STYLE

Create a premium AI SaaS aesthetic inspired by the quality and simplicity of modern products such as:

- Linear
- Vercel
- Notion
- Raycast
- Framer
- modern AI productivity platforms

Do not copy any existing design.

Style:

- Minimal
- Premium
- Modern
- Intelligent
- Professional
- Slightly futuristic
- Clean
- High-end
- Strong typography
- Generous whitespace
- Subtle gradients
- Elegant cards
- Soft shadows
- Refined borders
- Smooth animations
- Excellent visual hierarchy

Avoid:

- Generic stock photos
- Cartoon illustrations
- Excessive glassmorphism
- Excessive neon
- Huge unnecessary gradients
- Clutter
- Corporate-looking templates
- Fake testimonials
- Fake company logos
- Fake statistics

Use realistic fictional product data where needed.

---

# NAVIGATION BAR

Create a sticky transparent/blurred navbar.

Left:

CareerCopilot logo + wordmark.

Navigation:

**Features**
**How It Works**
**Pricing**
**FAQ**

Right:

**Log in**

**Get Started**

On scroll, navbar becomes slightly more solid with a subtle border.

Mobile:

Logo
Menu button

Slide-out navigation menu.

---

# HERO SECTION

Create a visually impressive hero section.

Small badge above headline:

**✦ AI-powered job search**

Main headline:

# “Your AI copilot for getting hired.”

Supporting text:

“Analyze every opportunity, tailor your applications, and prepare smarter for interviews—all from one intelligent workspace.”

Primary button:

**Get Started Free →**

Secondary button:

**See How It Works**

Small trust text underneath:

“No credit card required.”

---

# HERO PRODUCT VISUAL

Instead of using a generic illustration, create a large interactive-looking **CareerCopilot dashboard preview** underneath or beside the hero.

The dashboard preview should show:

### Job Match

**82% Match**

### ATS Score

**87**

### Missing Skills

TypeScript
Docker
AWS

### AI Recommendation

“Your React experience strongly matches this role. Consider highlighting your REST API experience.”

### Application

Frontend Developer
Google
91% Match
Interview

Make the dashboard visually impressive with:

- Floating cards
- Subtle shadows
- Layered UI
- Soft glow
- Slight perspective
- Very subtle motion

The product UI should be the visual centerpiece.

---

# HERO BACKGROUND

Use a subtle abstract AI/career-inspired background.

Possible elements:

- Very soft radial gradients
- Fine grid
- Tiny particles
- Subtle data lines
- Abstract flowing paths

Keep the background extremely subtle.

The UI must remain the focus.

---

# SOCIAL PROOF / TRUST

Create a small section underneath the hero.

Instead of fake company logos, use trust-oriented messaging:

**Built for students, freshers and modern job seekers.**

Show small badges:

Resume Analysis
Job Matching
AI Applications
Interview Prep

Do not fabricate user counts or company partnerships.

---

# PROBLEM SECTION

Headline:

**“Applying to jobs shouldn't feel like guesswork.”**

Show three problems:

### Sending the same resume everywhere

“Generic resumes often fail to highlight the experience a specific role needs.”

### Not knowing why you're rejected

“Job seekers rarely know which skills or keywords they're missing.”

### Preparing too late

“Interview preparation often starts only after getting the interview.”

Use elegant problem cards.

---

# SOLUTION SECTION

Headline:

**“One intelligent workspace for your entire job search.”**

Create a large visual diagram:

```text
Resume
   ↓
Job Description
   ↓
AI Analysis
   ↓
Match Score
   ↓
Resume Optimization
   ↓
Cover Letter
   ↓
Interview Preparation
   ↓
Application Tracking
```

Make it visually connected and animated.

---

# CORE FEATURES

Headline:

**“Everything you need to apply smarter.”**

Create six premium feature sections.

---

## FEATURE 1 — Resume Intelligence

Title:

**“Know how strong your resume really is.”**

Description:

“Get a detailed breakdown of your resume's ATS compatibility, skills, content and overall quality.”

Visual:

Resume score dashboard.

Show:

88 / 100

ATS Compatibility
91%

Content Quality
86%

Skills
89%

---

## FEATURE 2 — Job Match Analysis

Title:

**“Stop guessing if you're a good match.”**

Description:

“Compare your resume with any job description and understand exactly where you stand.”

Visual:

Large:

**82% Match**

Then:

Matching Skills
✓ React
✓ JavaScript
✓ Git

Missing Skills
⚠ TypeScript
⚠ Docker

---

## FEATURE 3 — AI Resume Optimization

Title:

**“Tailor your resume without rewriting it from scratch.”**

Show a before/after interface.

Before:

“Built a web application using React.”

After:

“Built a responsive React web application using reusable components and REST API integration.”

Show:

**Accept**
**Reject**
**Edit**

Include trust message:

**AI suggestions never invent your experience.**

---

## FEATURE 4 — Personalized Applications

Title:

**“Create better applications in seconds.”**

Show:

Resume
+
Job Description
↓
AI

Then output:

Personalized Cover Letter

Show polished document UI.

---

## FEATURE 5 — Interview Preparation

Title:

**“Walk into interviews prepared.”**

Show AI-generated questions:

Technical

“What is the difference between useState and useReducer?”

HR

“Tell me about a challenging project you worked on.”

Behavioral

“Tell me about a time you solved a difficult problem.”

Show:

**AI Feedback**

78 / 100

---

## FEATURE 6 — Application Tracker

Title:

**“Know exactly where every application stands.”**

Show a beautiful Kanban dashboard:

Saved
Applied
Screening
Interview
Offer

Cards should contain:

Company
Role
Match score
Status

---

# INTERACTIVE PRODUCT SHOWCASE

Create a large section titled:

**“See CareerCopilot in action.”**

Create a tabbed interface:

Resume Analysis
Job Matching
Resume Optimization
Applications
Interview Prep

When the user selects each tab, show a different realistic product UI preview.

Add smooth transitions.

This should be one of the strongest visual sections on the page.

---

# HOW IT WORKS

Headline:

**“From job description to application in minutes.”**

Create four steps.

### 01 — Upload

Upload your resume.

### 02 — Analyze

Paste a job description and let CareerCopilot compare it with your experience.

### 03 — Optimize

Improve your application based on AI recommendations.

### 04 — Apply

Generate your application, prepare for the interview and track the result.

Use a connected timeline with subtle animations.

---

# AI DIFFERENTIATOR

Create a premium section explaining that CareerCopilot is not simply an AI text generator.

Headline:

**“AI that understands the job—not just the words.”**

Show comparison:

### Generic AI

“Here is a better resume.”

vs.

### CareerCopilot

“Your resume matches 82% of this role.”

Then:

✓ 14 matching skills
⚠ 4 missing skills
⚠ 2 weak evidence areas
→ 5 recommended improvements

Make this section visually striking.

---

# TRUST / RESPONSIBLE AI

Create a dedicated section:

Headline:

**“Your career. Your decisions.”**

Explain:

CareerCopilot provides AI-powered recommendations, but the user remains in control.

Show:

✓ Review every suggestion
✓ Accept or reject changes
✓ Edit generated content
✓ Never fabricate experience
✓ Understand why recommendations are made

This builds trust.

---

# APPLICATION DASHBOARD PREVIEW

Create another large product showcase.

Headline:

**“Turn your job search into a system.”**

Show dashboard with:

Applications
Interviews
Average Match
Resume Score

Application activity chart.

Application pipeline.

Recent applications.

AI recommendation.

Use realistic sample data.

---

# PRICING PREVIEW

Create a concise pricing section on the landing page.

Headline:

**“Start free. Upgrade when you're ready.”**

Show three cards:

### Free

₹0

Basic job analysis
Basic ATS score
Application tracker
Limited AI generations

CTA:

**Get Started Free**

### Pro

₹299/month

Unlimited job analysis
Advanced ATS analysis
Resume optimization
Cover letters
AI mock interviews
Advanced analytics

Badge:

**MOST POPULAR**

CTA:

**Upgrade to Pro**

### Pro Annual

₹2,499/year

Same Pro features.

Badge:

**SAVE ₹1,089**

CTA:

**Get Pro Annual**

Add:

**View full pricing →**

---

# TESTIMONIALS

Create a testimonial section, but do NOT fabricate real users.

For the design prototype, use clearly fictional placeholder profiles such as:

“Alex Morgan”
“Computer Science Student”

“I finally understood why my resume wasn't matching the roles I was applying for.”

“Jordan Lee”
“Frontend Developer”

“The job analysis makes it much easier to customize my applications.”

“Sam Patel”
“Software Engineering Student”

“Having my applications and interview preparation in one place makes the entire process much less chaotic.”

Label prototype content appropriately if necessary.

---

# FAQ

Create an FAQ section.

Questions:

### Is CareerCopilot free?

### How does the job match score work?

### Can CareerCopilot rewrite my resume?

### Does CareerCopilot invent information?

### Can I track my job applications?

### Can I cancel Pro anytime?

### Is my resume data private?

Use smooth accordion interactions.

---

# FINAL CTA

Create a large premium CTA section.

Headline:

**“Your next opportunity deserves a smarter application.”**

Supporting text:

“Upload your resume and see how CareerCopilot can improve your job search.”

Primary CTA:

**Get Started Free →**

Secondary text:

“No credit card required.”

Use a subtle gradient/background effect.

---

# FOOTER

Create a polished multi-column footer.

### Product

Features
Resume Lab
Job Analyzer
Applications
Interview Prep
Pricing

### Resources

How It Works
FAQ
Career Guides

### Company

About
Contact
Careers

### Legal

Privacy
Terms
Refund Policy

Bottom:

© 2026 CareerCopilot. All rights reserved.

Social icons.

---

# RESPONSIVE DESIGN

Create desktop, tablet and mobile versions.

Desktop:

Large hero
Large dashboard preview
Multi-column feature sections

Tablet:

Reduced spacing
Two-column layouts where appropriate

Mobile:

Stack sections
Full-width CTAs
Horizontal scrolling product previews where useful
Compact navbar
Readable typography
Touch-friendly buttons

Do not simply shrink desktop layouts.

Design the mobile experience intentionally.

---

# INTERACTIONS

Add subtle premium micro-interactions:

- Navbar transition on scroll
- Button hover effects
- Dashboard card floating animation
- Score counter animation
- Progress bar animation
- Feature tab transitions
- Scroll reveal
- Accordion animation
- Pricing toggle
- Product preview transitions
- Subtle cursor interactions

Animations should feel smooth and sophisticated.

Avoid excessive motion.

---

# DESIGN SYSTEM

Create reusable components:

- Navbar
- Footer
- Button
- Badge
- Feature Card
- Pricing Card
- Testimonial Card
- FAQ Accordion
- Score Card
- Dashboard Preview
- Product Preview
- Section Header
- CTA Section

Maintain consistent:

- Typography
- Spacing
- Border radius
- Shadows
- Colors
- Icons
- Hover states
- Focus states

---

# FINAL GOAL

The final landing page should immediately communicate:

**CareerCopilot is an intelligent career platform that helps users go from resume → job matching → application → interview → offer.**

It should make a visitor understand the product within the first 10 seconds.

The design must feel:

**Premium + AI-native + trustworthy + modern + conversion-focused + production-ready.**

Do not create a generic AI landing page.

Make the **actual CareerCopilot product interface** the hero of the website.
```


---

## Additional Recommended Screens (not in the required list)

Not required by the current PRD page list, but worth designing now so the build doesn't hit gaps later:

**404 / Not Found** — centered state: icon, "We couldn't find that page.", **Back to Dashboard** button. Keep it on-brand rather than a framework default.

**500 / Something Went Wrong (full-page)** — a full-page fallback for a crashed route, distinct from the inline auth error in Doc 1 §12. Calm tone, **Retry** button, **Contact Support** link.

**Job Details (read-only)** — a lighter version of the Job Match Dashboard (Doc 2 §18) for re-reading a past job description without full analysis chrome, opened from the Jobs page's "View" action.

**Help & Support** — searchable FAQ + contact form, linked from the sidebar's "Help" item (already in the nav, never designed).

**Notification Preferences** — controls which notifications are sent (email vs in-app, digest frequency). Could live at `/settings/preferences` or fold into Doc 2 §32's "Preferences" section.
