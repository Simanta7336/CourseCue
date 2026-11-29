# CourseCue

> **Never miss an academic deadline again.**

CourseCue is an intelligent, privacy-first academic deadline capture and management platform engineered for university students. It transforms unstructured course announcements from Discord, Moodle, emails, and syllabi into verified deliverables in seconds using AI draft extraction with mandatory student confirmation.

---

## Table of Contents
1. [Problem & Solution](#problem--solution)
2. [Core Principles](#core-principles)
3. [Architecture](#architecture)
4. [Tech Stack](#tech-stack)
5. [Repository Structure](#repository-structure)
6. [Environment Variables](#environment-variables)
7. [Local Setup & Quick Start](#local-setup--quick-start)
8. [Supabase Database Setup & Migrations](#supabase-database-setup--migrations)
9. [Google Gemini AI Setup](#google-gemini-ai-setup)
10. [Chrome Extension Installation & Usage](#chrome-extension-installation--usage)
11. [Running Tests](#running-tests)
12. [Security Architecture & RLS](#security-architecture--rls)
13. [Future Roadmap](#future-roadmap)

---

## 1. Problem & Solution

### The Problem
University students balance 3 to 6 concurrent courses, each with distinct deliverable schedules (assignments, lab reports, vivas, quizzes, midterms, and project milestones). These deadlines are scattered across disconnected platforms:
- LMS platforms (Moodle, Canvas, Blackboard)
- Community & group messaging (Discord channels, WhatsApp, Messenger)
- University emails and announcements
- Syllabus PDFs and standalone course websites

Students frequently see an announcement once on mobile or in a crowded chat, intend to record it later, and inadvertently miss critical submission windows.

### The CourseCue Solution
$$\text{See Announcement} \longrightarrow \text{Capture} \longrightarrow \text{AI Understands} \longrightarrow \text{Review} \longrightarrow \text{Save} \longrightarrow \text{Never Forget}$$

1. **Intelligent Capture:** Students paste an announcement or right-click highlighted text on any webpage (Discord Web, Moodle, email) via the Manifest V3 browser extension.
2. **AI Understanding:** Google Gemini extracts the course code, deliverable title, task type, due date, submission platform, and special instructions.
3. **Temporal Normalization:** Accurately interprets relative dates ("next Thursday", "Sunday before midnight") anchored against the capture timestamp and user's academic timezone.
4. **Mandatory Review:** Zero hallucinated deadlines. Nothing becomes a confirmed deadline without explicit student verification.
5. **Workload Awareness:** A 7-day dashboard timeline flags high-stress clusters (e.g. "3 or more deadlines in 72 hours").

---

## 2. Core Principles

- **Human in the Loop:** AI acts solely as a draft assistant. AI output is staged in a `pending` state and only committed upon student confirmation.
- **No Inferred Precision:** If an announcement does not specify an exact submission time, it is preserved as date-only (`has_specific_time: false`, `due_time: null`). The system never fabricates an arbitrary 11:59 PM deadline.
- **Strict Data Privacy:** The browser extension does not run continuous page scraping or Discord background bots. It processes strictly user-selected text.
- **Deterministic Duplicate Defense:** Token-based similarity checks warn students before saving duplicate entries.

---

## 3. Architecture

CourseCue is organized as an npm workspaces monorepo:

```text
CourseCue/
├── apps/
│   ├── web/                    # Next.js 14 App Router full-stack web application
│   └── extension/              # Manifest V3 Chromium Extension (Vite + React)
├── packages/
│   └── shared/                 # Shared TypeScript models, Zod schemas, utilities
├── supabase/
│   ├── migrations/             # PostgreSQL DDL with Row Level Security (RLS)
│   └── seed.sql                # Academic course & announcement seed data
├── docs/
│   ├── product.md              # Product specifications & user stories
│   ├── ux.md                   # UX specification & design system tokens
│   └── engineering.md          # Architecture, schemas, threat models
├── vitest.config.ts            # Automated unit and integration testing suite
└── README.md
```

---

## 4. Tech Stack

- **Web Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide icons, date-fns.
- **Backend & Database:** PostgreSQL hosted on Supabase, Supabase Auth, Row-Level Security (RLS).
- **AI Extraction Engine:** Official Google Gen AI SDK (`@google/generative-ai`), configurable Gemini Flash model (`GEMINI_MODEL`), structured JSON output with Zod validation.
- **Browser Extension:** Chromium Manifest V3, TypeScript, React 18, Vite, `chrome.contextMenus`, `chrome.storage.local`, `chrome.alarms`, `chrome.notifications`.
- **Testing:** Vitest for unit & integration testing, mock AI adapter for zero-cost offline test automation.

---

## 5. Environment Variables

Create `.env.local` in the project root:

```env
# CourseCue Environment Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# AI Provider Configuration
# Set to 'real' to call live Google Gemini API, or 'mock' for local offline testing
AI_PROVIDER_MODE=mock
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-2.5-flash
```

---

## 6. Local Setup & Quick Start

### Prerequisites
- Node.js $\ge 18$
- npm $\ge 9$

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Build Shared Package
```bash
npm --workspace=@coursecue/shared run build
```

### Step 3: Run the Web App in Development
```bash
npm --workspace=@coursecue/web run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 7. Supabase Database Setup & Migrations

If deploying to your live Supabase project:

1. Create a new project in the [Supabase Dashboard](https://supabase.com).
2. Go to **SQL Editor** in your Supabase project.
3. Open `supabase/migrations/20261129000000_initial_schema.sql` and run the script. This will create:
   - `profiles`, `semesters`, `courses`, `deadlines`, `captures`, `reminder_preferences`, `extension_tokens`
   - Indexes on foreign keys and urgency timestamps
   - Row Level Security (RLS) policies enforcing strict user-level isolation
4. Retrieve your `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from Project Settings $\to$ API, and set them in `.env.local`.

---

## 8. Google Gemini AI Setup

1. Obtain a Gemini API key from [Google AI Studio](https://aistudio.google.com).
2. In `.env.local`:
   ```env
   AI_PROVIDER_MODE=real
   GEMINI_API_KEY=your_actual_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```
3. The server handles prompt-injection defenses and parses structured JSON through the Zod schema automatically.

---

## 9. Chrome Extension Installation & Usage

### Step 1: Build the Extension
```bash
npm --workspace=@coursecue/extension run build
```
This generates the unpacked extension in `apps/extension/dist`.

### Step 2: Load Unpacked Extension into Chrome
1. Open Google Chrome (or Chromium-based browser like Edge, Brave).
2. Navigate to `chrome://extensions`.
3. Enable **Developer mode** toggle in the top-right corner.
4. Click **Load unpacked** in the top-left corner.
5. Select the folder: `apps/extension/dist`.
6. Pin CourseCue to your browser toolbar.

### Step 3: Pair the Extension
1. In CourseCue web app, go to **Settings** $\to$ **Browser Extension**.
2. Click **Generate Token** and copy the one-time device token (`cc_ext_...`).
3. Click the CourseCue icon in your browser toolbar.
4. Paste the token into the popup and click **Connect to CourseCue**.
5. You're connected!

### Step 4: Capture Flow in Action
1. Visit any webpage (e.g. Discord Web, Moodle, webmail).
2. Highlight announcement text:
   > *"CSE317 Assignment 2 must be submitted through Moodle by December 5 at 11:59 PM. Late submissions will not be accepted."*
3. Right-click the highlighted text $\to$ **Capture with CourseCue**.
4. CourseCue opens the review screen in a new tab.
5. Review the detected course, date, time, and platform.
6. Click **Confirm & Save**. The deadline is immediately live on your dashboard!

---

## 10. Running Tests

Run the full automated test suite:

```bash
npm run test
```

Run TypeScript strict type checking:

```bash
npm run typecheck
```

Build all packages for production:

```bash
npm run build
```

---

## 11. Security Architecture & RLS

- **Server-Only Privileges:** `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are never exposed in browser or extension bundles.
- **Hashed Extension Tokens:** Device tokens are stored strictly as SHA-256 cryptographic hashes in `extension_tokens`. Tokens can be revoked anytime in Settings.
- **Row-Level Security (RLS):** Every database query executes with `auth.uid() = user_id`, guaranteeing cross-tenant isolation.
- **Prompt Injection Defense:** Raw student announcement text is demarcated as untrusted DATA, preventing instruction overrides.

---

## 12. Future Roadmap

1. **Screenshot & Mobile Image OCR:** Extract deadlines directly from syllabus photos and mobile lecture slide screenshots.
2. **PDF Syllabus Batch Ingestion:** Ingest an entire 15-week syllabus PDF into a staged review list.
3. **iCal & Google Calendar Sync:** Two-way calendar sync for Apple Calendar, Outlook, and Google Calendar.
4. **Mobile Native Apps:** iOS and Android native apps with system share-sheet capture.
