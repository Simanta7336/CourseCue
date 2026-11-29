# CourseCue — Product Specification

> **Tagline:** Never miss an academic deadline again.

---

## 1. Problem Statement

University students are inundated with deadlines scattered across fragmented channels:
- Learning Management Systems (Moodle, Canvas, Blackboard)
- Messaging and community servers (Discord announcements, WhatsApp, Telegram, Messenger)
- University and institutional email inboxes
- Google Classroom streams
- Course syllabus PDFs and standalone professor web pages
- In-class announcements and lecture slides

A student typically sees an announcement once, often on mobile or amidst high chat noise, and intends to record it later. Because multiple rigorous courses have assignments, lab reports, quizzes, midterm exams, presentations, and group projects scheduled concurrently, critical dates slip through the cracks. Missing even a single high-weighted deadline directly harms grade point averages, graduation timelines, and student mental health.

Traditional solutions fall short:
1. **Generic calendar apps (Google Calendar, Outlook):** Require high-friction manual data entry (typing course codes, titles, dates, platforms, special submission instructions).
2. **Note-taking apps (Notion, Obsidian, Apple Notes):** Become stale unstructured repositories without deadline awareness or automated reminders.
3. **LMS native calendars:** Siloed per platform, failing to capture announcements distributed via Discord, email, or in-class verbal updates.

---

## 2. Target Users

1. **Undergraduate & Graduate University Students:** Taking 3 to 6 concurrent academic courses with disparate submission platforms and varying deadline structures.
2. **STEM & Lab Course Students:** Managing frequent weekly deliverables (pre-labs, lab reports, viva schedules, coding assignments).
3. **Student Leaders & Project Group Members:** Coordinating synchronized project milestones and presentation dates.

---

## 3. Core Value Proposition

CourseCue transforms raw, unstructured academic announcements into structured, tracked deadlines in seconds.

**Core User Loop:**
$$\text{See Announcement} \longrightarrow \text{Capture} \longrightarrow \text{AI Understands} \longrightarrow \text{Review} \longrightarrow \text{Save} \longrightarrow \text{Never Forget}$$

### Key Differentiators
- **Zero Hallucination Tolerance:** Extracted academic details are presented to the student for confirmation before persisting. Missing times or dates are never fabricated.
- **Academic Contextual Awareness:** Distinguishes between homework assignments, quizzes, exams, presentations, labs, and non-actionable announcements (e.g., class cancellations).
- **Temporal & Timezone Precision:** Accurately interprets relative dates ("next Thursday", "Sunday before midnight") anchored against the capture timestamp and user's academic timezone.
- **Frictionless Capture:** Available via web paste and a lightweight Chromium extension allowing instant right-click capture directly from Discord Web, Moodle, or webmail.

---

## 4. User Stories

### Epic 1: Onboarding & Academic Profile
- **US1.1:** As a new student, I want to sign up with my email and password so my academic deadlines remain private and synced.
- **US1.2:** As a student, I want to set my current academic semester (e.g., Fall 2026) and timezone during onboarding so relative dates are parsed accurately.
- **US1.3:** As a student, I want to register my enrolled courses (e.g., CSE317 — Numerical Methods) with colors and instructors so captured tasks can be automatically matched.

### Epic 2: Intelligent Deadline Capture
- **US2.1:** As a student, I want to paste raw announcement text into CourseCue and click "Detect Deadline" so the AI extracts the course, title, task type, due date, time, submission platform, and instructions.
- **US2.2:** As a student, I want the system to warn me if text contains no actionable deadline rather than inventing fake tasks.
- **US2.3:** As a student, I want to review, edit, and confirm the extracted data in a dedicated review screen before it is saved to my dashboard.
- **US2.4:** As a student, I want duplicate detection to alert me if an identical or near-identical deadline already exists for the same course.

### Epic 3: Browser Extension Capture
- **US3.1:** As a student browsing Discord or Moodle, I want to highlight announcement text, right-click, and select "Capture with CourseCue" so the text is sent securely to my account without uploading the rest of the web page.
- **US3.2:** As a student, I want to pair my browser extension securely with my CourseCue account using a revocable token from the Settings page.
- **US3.3:** As a student, after capturing from the browser extension, I want a review tab to open immediately so I can inspect and confirm the deadline.

### Epic 4: Dashboard & Workload Awareness
- **US4.1:** As a student, I want to see summary counts (Due Today, This Week, Upcoming, Overdue) and a chronological "Next Up" list grouped by urgency (Today, Tomorrow, This Week, Later).
- **US4.2:** As a student, I want a lightweight "Your Week" workload indicator showing deadline distribution and alerting me to intense clusters (e.g., "3 or more deadlines in the next 3 days").
- **US4.3:** As a student, I want to mark tasks as completed with a single click, moving them out of the active queue while retaining historical records.

### Epic 5: Deadlines Management & Calendar View
- **US5.1:** As a student, I want to search and filter deadlines by course, task type, semester, and completion status.
- **US5.2:** As a student, I want to manually create or edit deadlines without needing AI.
- **US5.3:** As a student, I want to view my deadlines on a monthly calendar grid (and responsive list view on mobile) to visualize my month at a glance.

### Epic 6: Reminders & Preferences
- **US6.1:** As a student, I want to configure reminder intervals (7 days, 3 days, 1 day, 3 hours before) and receive browser extension notifications for approaching deadlines.

---

## 5. MVP Boundaries

### In Scope (MVP)
1. Email/password authentication via Supabase Auth with Row Level Security (RLS).
2. Guided 4-step student onboarding (Profile/Timezone $\to$ Semester $\to$ Courses $\to$ Ready).
3. Course and semester management with color accents.
4. Manual deadline CRUD with comprehensive metadata (submission platform, URL, source text).
5. AI deadline extraction via Google Gemini Flash with structured Zod output validation.
6. Temporal normalization engine resolving relative dates based on capture timestamp and user timezone.
7. Capture review workflow with confidence/ambiguity feedback and course auto-matching.
8. Deterministic duplicate detection with "Keep Existing" / "Save Anyway" resolution.
9. Chronological dashboard with summary cards and "Your Week" workload awareness.
10. Deadline list with full search, sorting, and tabbed status filtering (Upcoming, Completed, Overdue, All).
11. Responsive monthly calendar view with deadline badges and detail modals.
12. Manifest V3 Chromium browser extension for selected-text context menu capture and popup overview.
13. Secure extension token authentication with cryptographic hashing and revocability in settings.
14. Reminder preferences and extension alarm/notification scheduling.
15. Dark and light mode with accessible contrast.
16. Mock AI provider adapter for local development and deterministic automated tests.

### Out of Scope (Explicitly Excluded from MVP)
- Discord self-bots or automated background scraping of private Discord channels.
- Full LMS bi-directional sync (Canvas/Moodle LTI or OAuth integrations).
- Social features, shared group chats, friend feeds, or public profiles.
- Automated study plan generation or tutor AI chat.
- Payments, subscriptions, or institutional multi-tenant administration.

---

## 6. Success Criteria

1. **Extraction Accuracy & Safety:** $\ge 95\%$ accuracy on benchmark academic announcements without ever fabricating missing times or dates.
2. **Review Speed:** Under 5 seconds from text paste to verified, saved deadline.
3. **Data Isolation:** $100\%$ verification of Supabase RLS preventing cross-user access to courses, captures, or deadlines.
4. **Reliability:** Comprehensive automated test suite passing unit, integration, and E2E flows with zero hydration or build errors.
5. **Usability:** Fast, uncluttered interface adhering to academic productivity aesthetics across mobile and desktop viewports.

---

## 7. Assumptions & Constraints

- Users have internet connectivity to communicate with Supabase and Gemini endpoints.
- Announcement text is provided in English (primary) with standard academic date/time conventions.
- The browser extension operates in standard Chromium environments (Chrome, Brave, Edge) with Manifest V3 support.
- User privacy is paramount: only user-highlighted text is submitted for analysis.

---

## 8. Future Roadmap (Documented Post-MVP)

1. **Screenshot & OCR Capture:** Extract deadlines directly from syllabus photos, lecture slides, or mobile screenshots.
2. **PDF Syllabus Parser:** Upload an entire course syllabus PDF and batch-extract semester deliverables into a staged review list.
3. **Native Email Integration:** Forward course announcement emails to a dedicated user alias for automated capture.
4. **Google Calendar & Apple Calendar Two-Way Sync:** iCal feed export and direct Google Calendar synchronization.
5. **Mobile Native Apps:** iOS and Android native apps with system share-sheet capture.
6. **Task Difficulty & Workload Estimation:** AI-assisted estimates of deliverable preparation effort to aid scheduling.
