# CareerCopilot — Architecture & Product Decisions

This document records important decisions made during development.

The purpose is to prevent the project from repeatedly reconsidering the same architectural choices.

---

## Decision 001 — Product Direction
**Decision:** CareerCopilot will be an AI-powered job application copilot rather than a simple AI resume generator.
**Status:** Accepted
**Reason:** A resume generator alone is easy to replicate and does not demonstrate the full job-search workflow. CareerCopilot combines Resume + Job Analysis + Matching + Optimization + Cover Letter + Interview Prep + Application Tracking + Analytics. This creates a stronger product and technical portfolio project.

## Decision 002 — Modular Monolith
**Decision:** The initial backend will use a modular monolith rather than microservices.
**Status:** Accepted
**Reason:** The project is initially developed by a small team and does not require distributed services. A modular monolith provides faster development, easier debugging, simpler deployment, and lower infrastructure complexity. Services can be extracted later if required.

## Decision 003 — React + Vite
**Decision:** Use React with Vite for the frontend.
**Status:** Accepted
**Reason:** React provides a strong component ecosystem and Vite provides fast development and simple configuration.

## Decision 004 — Tailwind CSS
**Decision:** Use Tailwind CSS for UI styling.
**Status:** Accepted
**Reason:** Tailwind enables rapid iteration, consistent spacing, responsive design, reusable design patterns, and easy component styling.

## Decision 005 — Framer Motion
**Decision:** Use Framer Motion for interface animations and micro-interactions.
**Status:** Accepted
**Reason:** CareerCopilot requires a polished SaaS experience. Animations should remain subtle and functional. GSAP may be introduced later only when complex animation requirements justify it.

## Decision 006 — Node.js + Express
**Decision:** Use Node.js and Express for the backend.
**Status:** Accepted
**Reason:** The team already works with JavaScript/Node and Express provides a simple API architecture.

## Decision 007 — MongoDB
**Decision:** Use MongoDB as the primary database.
**Status:** Accepted
**Reason:** CareerCopilot stores flexible AI-generated structures such as resume parsing results, job requirements, AI analysis, recommendations, and interview questions. MongoDB's document model fits these structures well.

## Decision 008 — Mongoose
**Decision:** Use Mongoose for MongoDB schema management.
**Status:** Accepted
**Reason:** Mongoose provides schema definitions, validation, middleware, query helpers, and consistent data models.

## Decision 009 — Backend-Owned AI Integration
**Decision:** All AI requests must go through the backend.
**Status:** Accepted
**Reason:** This protects API keys, usage limits, business logic, prompt logic, and AI output validation. Architecture: `Frontend → Backend → AI Service → LLM Provider`.

## Decision 010 — Structured AI Responses
**Decision:** AI features should return structured JSON whenever practical.
**Status:** Accepted
**Reason:** Structured responses make AI features easier to validate, store, render, test, and maintain.

## Decision 011 — AI Must Not Fabricate Qualifications
**Decision:** CareerCopilot must never invent user qualifications.
**Status:** Accepted
**Reason:** Fabricated resume information could cause users to misrepresent themselves to employers. AI must distinguish between existing evidence, missing evidence, and recommendation.

## Decision 012 — Resume Files Outside MongoDB
**Decision:** Original resume files should be stored in file/object storage rather than directly inside MongoDB.
**Status:** Accepted
**Reason:** Binary files are better handled by dedicated storage. MongoDB should store metadata and references.

## Decision 013 — Server-Side Authorization
**Decision:** All resource ownership and feature permissions must be enforced by the backend.
**Status:** Accepted
**Reason:** Frontend checks can be bypassed. The server is the source of truth for user ownership, subscription permissions, usage limits, and protected operations.

## Decision 014 — Three Initial Subscription Plans
**Decision:** CareerCopilot will initially expose exactly three plans: Free, Pro, Pro Annual.
**Status:** Accepted
**Reason:** A small number of plans reduces pricing complexity. A Student plan may be considered later.

## Decision 015 — Pro Pricing
**Decision:** Initial Pro pricing: ₹299/month, ₹2,499/year.
**Status:** Accepted
**Reason:** The pricing is intended to remain accessible to students and early-career users while supporting the product's AI costs. Pricing may change after actual usage and infrastructure costs are understood.

## Decision 016 — Usage-Based Feature Limits
**Decision:** Free users will have monthly usage limits.
**Status:** Accepted
**Reason:** AI operations have variable infrastructure costs. Usage limits protect the system from uncontrolled costs while giving users access to the product.

## Decision 017 — No Dark Patterns
**Decision:** Billing and cancellation UX must remain transparent.
**Status:** Accepted
**Reason:** CareerCopilot should build trust. When users cancel: Current Pro access continues until billing period ends, then Free plan.

## Decision 018 — Application Statuses
**Decision:** Initial application statuses: Saved, Applied, Screening, Interview, Offer, Rejected, Withdrawn.
**Status:** Accepted
**Reason:** These cover the main application lifecycle without creating unnecessary complexity.

## Decision 019 — Resume Optimization Workflow
**Decision:** AI resume optimization will use: Original → Suggestion → Accept / Reject / Edit.
**Status:** Accepted
**Reason:** Users should remain in control of their resume. AI should assist rather than silently modify important content.

## Decision 020 — Explainable Match Score
**Decision:** Job match scores must be accompanied by supporting information.
**Status:** Accepted
**Reason:** A score without explanation provides limited value. Users should see matching skills, missing skills, experience match, education match, weak evidence, and recommendations.

## Decision 021 — No Guaranteed ATS Claims
**Decision:** CareerCopilot must not claim that a resume will definitely pass a real company's ATS.
**Status:** Accepted
**Reason:** Real ATS systems differ and their exact scoring mechanisms are usually unknown. CareerCopilot should present ATS analysis as an estimate or compatibility assessment.

## Decision 022 — AI Prompt Versioning
**Decision:** Important prompts will be versioned (e.g. `job-analysis-v1`, `resume-analysis-v1`, `cover-letter-v1`).
**Status:** Accepted
**Reason:** Prompt changes can affect output quality. Versioning makes debugging and experimentation easier.

## Decision 023 — API Response Standard
**Decision:** API responses will use `{ "success": true, "data": {} }` or `{ "success": false, "error": { "code": "...", "message": "..." } }`.
**Status:** Accepted
**Reason:** A consistent response format simplifies frontend API handling.

## Decision 024 — No Premature Microservices
**Decision:** Do not split AI, resume processing, billing, or analytics into separate deployable services during the initial build.
**Status:** Accepted
**Reason:** Premature distribution increases complexity without providing meaningful benefits at the current scale.

## Decision 025 — Deployment Strategy
**Decision:** Initial deployment target: Frontend → Vercel, Backend → Render/Railway, Database → MongoDB Atlas.
**Status:** Accepted
**Reason:** This provides a simple deployment architecture suitable for an MVP and portfolio project.

## Decision 026 — Real Payments Later
**Decision:** Payment integration will be added after the core product works. Potential providers: Razorpay, Stripe.
**Status:** Accepted
**Reason:** The final provider will be selected based on launch requirements, supported payment methods, fees, and implementation needs.

## Decision 027 — Portfolio Quality
**Decision:** CareerCopilot should be engineered as a real product rather than a demonstration-only CRUD project.
**Status:** Accepted
**Requirements:** The project should demonstrate Authentication, Authorization, Database design, REST APIs, File processing, AI integration, Structured AI output, Usage limits, Subscription architecture, Analytics, Error handling, Security, Responsive UI, Deployment.

## Decision 028 — Documentation as Source of Truth
**Decision:** `PRD.md`, `Architecture.md`, `Agents.md`, and `Decisions.md` define the project's current direction.
**Status:** Accepted
**Note:** If implementation conflicts with these documents, the conflict should be resolved deliberately rather than silently ignored.

## Decision 029 — MVP Before Expansion
**Decision:** The team will complete the core application workflow before implementing advanced features.
**Status:** Accepted
**Priority order:** Authentication → Resume → Job Analysis → AI Optimization → Cover Letter → Interview Prep → Application Tracker → Analytics → Billing → Advanced AI.

## Decision 030 — Product Principle
**Decision:** CareerCopilot is an assistant, not an autonomous applicant.
**Status:** Accepted
**Note:** The user remains responsible for reviewing AI output, confirming qualifications, editing generated content, deciding where to apply, and submitting applications. AI assists the process but does not replace user judgment.
