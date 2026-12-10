# CareerCopilot — AI Agent Instructions

## 1. Purpose

This file defines how AI coding agents should work inside the CareerCopilot repository.

AI agents must treat the following as the primary project context:
```
PRD.md
Architecture.md
Decisions.md
Agents.md
```

## 2. Core Product Rule

CareerCopilot helps users present their real qualifications better.

AI agents must never implement functionality that intentionally:
- Fabricates experience
- Fabricates skills
- Fabricates certifications
- Fabricates education
- Fabricates achievements
- Creates fake employment history
- Misrepresents a user's qualifications

## 3. Before Making Changes

Before implementing a feature, an agent should:
1. Read `PRD.md`.
2. Read `Architecture.md`.
3. Read relevant entries in `Decisions.md`.
4. Inspect the existing implementation.
5. Determine whether the requested change fits the architecture.
6. Avoid unnecessary refactoring.

Do not rewrite working parts of the application without a clear reason.

## 4. Development Philosophy

Prefer: Simple, Readable, Modular, Testable, Maintainable, Secure.

Over: Clever, Over-engineered, Highly abstract, Prematurely optimized.

## 5. Frontend Rules

Use React, Vite, Tailwind CSS, React Router, Framer Motion when appropriate.

Components should be reusable. Avoid creating giant components.

Prefer:
```
Page → Feature Component → Reusable UI Component
```

## 6. UI Rules

CareerCopilot should feel like a premium SaaS product.

**Use:**
- Strong typography
- Generous whitespace
- Consistent spacing
- Rounded cards
- Subtle shadows
- Restrained gradients
- One primary accent
- Clear hierarchy
- Smooth micro-interactions

**Avoid:**
- Excessive gradients
- Excessive glassmorphism
- Neon-heavy UI
- Unnecessary animations
- Huge decorative elements
- Generic AI dashboard designs

## 7. Responsive Design

Every UI feature should work on Mobile, Tablet, and Desktop. Do not build desktop-only layouts.

## 8. Backend Rules

Use:
```
Routes → Middleware → Controllers → Services → Models
```

Controllers should remain thin. Business logic belongs in services.

## 9. Database Rules

Every user-owned document must include a user ownership reference (`userId`).

Never trust a user-provided ID without verifying ownership.

## 10. API Rules

Use consistent API responses.

**Success**
```json
{ "success": true, "data": {} }
```

**Failure**
```json
{
  "success": false,
  "error": { "code": "ERROR_CODE", "message": "Readable message" }
}
```

## 11. Validation

Validate input on the backend even if the frontend validates it.

Validate: request body, query parameters, route parameters, file uploads, AI outputs, payment webhooks.

## 12. AI Rules

Never call the AI provider directly from the browser.

**Correct:** `React → Backend → AI Service → AI Provider`

**Incorrect:** `React → AI Provider`

## 13. AI Output Rules

AI output must be structured whenever possible.

```json
{
  "score": 84,
  "strengths": [],
  "missingSkills": [],
  "recommendations": []
}
```

Validate model output before using it. Malformed AI output must not crash the application.

## 14. Prompt Rules

Prompts should be: Explicit, Versioned, Structured, Deterministic where possible, Grounded in user-provided data.

Do not put important business rules only inside prompts. Business rules must also exist in backend code.

## 15. AI Hallucination Protection

Agents must implement instructions such as:
- Use only information present in the supplied resume.
- Do not invent qualifications.
- If evidence is missing, report it as missing.

AI-generated recommendations must distinguish: Existing evidence, Missing evidence, Suggested improvement.

## 16. Subscription Rules

Plan permissions must be enforced server-side.

Never rely on `if (user.plan === "pro")` only in the frontend.

The backend must verify: Authentication + Subscription + Feature permission + Usage limit.

## 17. Usage Tracking

Usage should be counted centrally.

```
Before AI operation → Check plan → Check usage → Allow / Reject
   → Perform operation → Record usage
```

Avoid duplicating limit logic across multiple controllers.

## 18. Security Rules

Never:
- Commit secrets
- Expose API keys
- Trust frontend authorization
- Store plaintext passwords
- Return unnecessary sensitive data
- Log sensitive user information
- Trust uploaded files blindly

## 19. File Upload Rules

Resume uploads must validate: MIME type, File extension, File size, File content where possible.

Only supported formats should be accepted. Initial supported format: **PDF**.

## 20. Error Handling

Every feature should consider: Loading, Empty, Success, Error, Retry.

Do not leave unhandled promise rejections. Do not silently swallow errors.

## 21. Naming Rules

Use descriptive names.

**Good:** `JobMatchAnalysis`, `ResumeOptimization`, `ApplicationTracker`

**Avoid:** `Thing`, `Data`, `Test2`, `ComponentNew`, `Helper` — unless the name is genuinely appropriate.

## 22. File Organization

Keep related functionality together.

```
services/jobService.js
pages/JobAnalyzer.jsx
components/jobs/JobScoreCard.jsx
components/jobs/MissingSkills.jsx
```

## 23. Reuse Before Duplication

Before creating a new component, check whether an existing component can be reused.

Before creating a new API utility, check existing services. Before creating a new hook, check existing hooks.

## 24. Changes Must Be Focused

When implementing a requested feature:
- Change only what is necessary.
- Avoid unrelated refactoring.
- Do not rename large parts of the codebase unnecessarily.
- Do not change the architecture without recording the decision.

## 25. Dependency Rules

Do not add a package simply because it makes a small task easier.

Before adding a dependency:
1. Check whether existing tools can solve the problem.
2. Consider bundle size.
3. Consider maintenance.
4. Consider security.
5. Consider whether the dependency is necessary.

## 26. Testing Expectations

Critical backend logic should have tests. Priority order:
1. Authentication
2. Authorization
3. Usage limits
4. Subscription permissions
5. AI output validation
6. Resume parsing
7. Application ownership

## 27. Documentation

When adding a significant feature, update documentation if needed — especially `PRD.md`, `Architecture.md`, and `Decisions.md`.

## 28. Decision Logging

If an implementation introduces a meaningful architectural or product decision, add an entry to `Decisions.md`. Do not silently change architecture.

## 29. Before Completing a Task

An agent should verify:
- Does the feature satisfy the PRD?
- Does it follow `Architecture.md`?
- Does it violate any decision?
- Are authentication and authorization correct?
- Are loading/error/empty states handled?
- Is it responsive?
- Are secrets protected?
- Are AI outputs validated?
- Are usage limits enforced?
- Are unrelated files untouched?

## 30. Preferred Implementation Order

For a new feature:
1. Data model
2. Backend service
3. Controller
4. Route
5. API service
6. React hook/state
7. UI
8. Loading/error states
9. Validation
10. Testing
11. Documentation

## 31. Agent Communication

When explaining implementation to the project owner, use simple language. Explain:
- What changed
- Why it changed
- Which files changed
- How to test it
- Any remaining limitation

Avoid unnecessary technical jargon.

## 32. Golden Rule

Do not build what merely looks impressive. Build what is correct, useful, maintainable, and demonstrably engineered.
