# CourseCue — User Experience (UX) Specification

---

## 1. Design Philosophy & Academic Aesthetic

CourseCue is built specifically for university students navigating high academic workloads. The visual language emphasizes **clarity, focus, calm efficiency, and trust**.

### Design Principles
1. **Calm Academic Authority:** No childish gamification, aggressive alarms, or distracting decorative elements. Clean typography, subtle borders, and generous whitespace prevent sensory overload.
2. **Review First, Trust Always:** AI acts as a reliable draft assistant. The user is always in the driver's seat; no deadline is ever committed without explicit user confirmation.
3. **Instant Temporal Clarity:** Relative terms ("in 3 days", "due tomorrow") are paired with absolute dates ("Dec 5, 11:59 PM") and distinct urgency badges.
4. **Frictionless Navigation:** Fast keyboard accessibility, clear affordances, and zero dead-end screens.

---

## 2. Design System & Tokens

### Color Palette
- **Primary Accent (Indigo):**
  - Light mode: `indigo-600` (`#4F46E5`), hover `indigo-700` (`#4338CA`), light tint `indigo-50` (`#EEF2FF`)
  - Dark mode: `indigo-500` (`#6366F1`), hover `indigo-400` (`#818CF8`), dark tint `indigo-950/40`
- **Neutrals:**
  - Light mode: Page background `slate-50` (`#F8FAFC`), Card surface `white` (`#FFFFFF`), Borders `slate-200` (`#E2E8F0`), Text primary `slate-900` (`#0F172A`), Text secondary `slate-500` (`#64748B`)
  - Dark mode: Page background `slate-950` (`#020617`), Card surface `slate-900` (`#0F172A`), Borders `slate-800` (`#1E293B`), Text primary `slate-50` (`#F8FAFC`), Text secondary `slate-400` (`#94A3B8`)
- **Semantic Feedback:**
  - Success / Completed: `emerald-600` (`#059669`) / `emerald-50` / `emerald-950/50`
  - Warning / Due Soon ($\le 48\text{h}$): `amber-600` (`#D97706`) / `amber-50` / `amber-950/50`
  - Overdue: `rose-600` (`#E11D48`) / `rose-50` / `rose-950/50`
  - Informational / Ambiguity: `sky-600` (`#0284C7`) / `sky-50`

### Typography
- Primary Font Family: `Inter`, `Geist`, or system-ui fallback (`system-ui, -apple-system, sans-serif`).
- Scale:
  - Page Titles: `text-2xl font-bold tracking-tight` (24px/32px)
  - Section Headings: `text-lg font-semibold` (18px/24px)
  - Body: `text-sm font-normal leading-relaxed` (14px/20px)
  - Microcopy / Badges: `text-xs font-medium` (12px/16px)

### Spacing & Elevation
- Container Max-Width: `max-w-6xl mx-auto px-4 sm:px-6 lg:px-8`
- Border Radius: `rounded-lg` (8px) for buttons and inputs, `rounded-xl` (12px) for cards and modals.
- Shadows: Subtle borders (`border border-slate-200 dark:border-slate-800`) combined with `shadow-sm`. No heavy drop shadows.

---

## 3. Information Architecture & Navigation

```mermaid
graph TD
    Auth[Sign In / Sign Up / Forgot Password] --> Onboard{Onboarding Complete?}
    Onboard -->|No| OnboardingFlow[4-Step Onboarding]
    OnboardingFlow --> Dashboard
    Onboard -->|Yes| Dashboard
    
    subgraph Authenticated App Shell
        Dashboard[/dashboard]
        Capture[/capture]
        CapturesReview[/captures/:id]
        Deadlines[/deadlines]
        CalendarView[/calendar]
        CoursesView[/courses]
        SettingsView[/settings]
    end

    Dashboard --> Capture
    Dashboard --> Deadlines
    Dashboard --> CalendarView
    Capture --> CapturesReview
    CapturesReview --> Dashboard
```

### Main Navigation Bar
- **Desktop:** Left vertical sidebar (fixed 256px width) containing:
  - CourseCue logo & wordmark
  - Primary links with Lucide icons:
    - `LayoutDashboard` $\to$ Dashboard
    - `Sparkles` or `Camera` $\to$ Capture (highlighted CTA badge)
    - `CheckSquare` $\to$ Deadlines
    - `Calendar` $\to$ Calendar
    - `GraduationCap` $\to$ Courses
    - `Settings` $\to$ Settings
  - Bottom area: User avatar / display name, active semester badge, theme toggle, and Sign Out button.
- **Mobile (< 768px):**
  - Sticky top header: Logo, quick "+ Capture" button, user menu.
  - Sticky bottom tab bar: Dashboard, Capture, Deadlines, Calendar, Courses.

---

## 4. Detailed Screen Layouts & User Flows

### 4.1 Onboarding Flow (4 Steps)
```mermaid
sequenceDiagram
    participant User
    participant Step1 as 1. Profile & Timezone
    participant Step2 as 2. Current Semester
    participant Step3 as 3. Course Setup
    participant Step4 as 4. Ready Confirmation
    
    User->>Step1: Enter Display Name, Confirm Browser Timezone
    Step1->>Step2: Enter Semester Name (e.g. Fall 2026), Dates
    Step2->>Step3: Add 1+ Courses (Code, Name, Color)
    Step3->>Step4: Completion Screen with Dual CTAs
    Step4->>User: "Go to Dashboard" OR "Capture your first deadline"
```
- **Step 1: Welcome & Timezone:**
  - Title: "Welcome to CourseCue"
  - Inputs: Display Name, Timezone selector (pre-filled with `Intl.DateTimeFormat().resolvedOptions().timeZone`).
- **Step 2: Current Semester:**
  - Title: "What semester are you in?"
  - Inputs: Semester Name (placeholder: "Fall 2026"), Start Date, End Date.
- **Step 3: Enrolled Courses:**
  - Title: "Add your courses"
  - Interactive multi-row table/cards to enter Course Code (e.g. `CSE317`), Course Name (e.g. `Numerical Methods`), Instructor (optional), and Color key. Provides "+ Add another course" button and quick demo seeds.
- **Step 4: Ready:**
  - Celebration checkmark with encouraging text.
  - Primary CTA: "Go to Dashboard"
  - Secondary CTA: "Capture your first deadline"

---

### 4.2 Dashboard (`/dashboard`)
1. **Header Area:**
   - Personalized greeting: `"Good morning, [Display Name]"`
   - Subtext: `"Here's what's coming up this week."`
   - Action Buttons: `[+ Capture Deadline]` (primary), `[+ Add Manually]` (secondary outline).
2. **Summary Metric Cards:**
   - 4-column responsive grid:
     - **Due Today:** Count of non-completed deadlines due today (highlighted amber if $>0$).
     - **This Week:** Deliverables due within the next 7 days.
     - **Upcoming:** All pending future deadlines.
     - **Overdue:** Outstanding uncompleted deadlines whose due timestamp has passed (highlighted rose if $>0$).
3. **Workload Awareness ("Your Week"):**
   - 7-day mini-timeline strip (Monday through Sunday) displaying pill counts for each day.
   - Alert Banner: If 3 or more deadlines fall within a 72-hour window:
     > 💡 *Busy stretch ahead — you have X deadlines over the next 3 days.*
4. **"Next Up" Chronological Feed:**
   - Grouped sections: **Today**, **Tomorrow**, **This Week**, **Later**.
   - Each Deadline Card:
     - Course Code badge (with course color tag).
     - Task Title & Type badge (`Assignment`, `Quiz`, `Exam`, `Presentation`, `Lab`, `Project`, etc.).
     - Due date & relative time remaining (e.g., `"Due Dec 5 • 11:59 PM (3 days left)"`).
     - Specific time vs. "Time not specified" indicator.
     - Submission platform badge (`Moodle`, `Discord`, `Email`, etc.).
     - Quick Action: `[Mark Complete]` checkbox and `[Edit]` button.
     - Completed tasks animate into completed state and move to the completed tab.

---

### 4.3 Capture Screen (`/capture`)
- **Heading:** "Capture a Deadline"
- **Subtitle:** "Paste an announcement from Discord, Moodle, email, or a course site. CourseCue will organize it for you."
- **Input Area:**
  - Clean, spacious `textarea` with clear focus ring.
  - Placeholder:
    > "Paste an announcement from Discord, Moodle, email, etc.  
    > Example: 'CSE317 Assignment 2 must be submitted through Moodle by December 5 at 11:59 PM. Late submissions will not be accepted.'"
  - Character counter and sample announcements accordion for quick testing.
- **Action Button:** `[Detect Deadline]` (with Sparkles icon).
- **Loading State:**
  - Engaging skeleton loader showing parsing stages:
    - `"Analyzing announcement..."` $\to$ `"Extracting course & dates..."` $\to$ `"Checking duplicates..."`

---

### 4.4 Review & Confirmation Screen (`/captures/[id]` or Inline)
- **Status Banner:**
  - High confidence: `"Deadline detected — please review and confirm"`
  - Uncertain / Ambiguities: Sky alert `"Please check this information: [Ambiguity description]"`
  - Duplicate detected: Amber alert `"Possible duplicate — You may have already saved this deadline: [Existing Title] ([Date])"` with options `[Keep Existing]` or `[Save Anyway]`.
- **Review Form (Two Columns):**
  - **Left Column (Editable Form):**
    - Course Selector (auto-matched course selected; option to pick another or create a new course).
    - Task Title (e.g., `Assignment 2`).
    - Task Type dropdown (`Assignment`, `Quiz`, `Exam`, `Presentation`, `Project`, `Lab`, `Report`, `Viva`, `Reading`, `Other`).
    - Due Date picker.
    - Has Specific Time toggle (`Yes`/`No`) and Time input (disabled when time not specified).
    - Submission Platform input (`Moodle`, `Canvas`, `Email`, etc.).
    - Submission URL input (optional).
    - Description / Instructions textarea.
  - **Right Column (Source Context):**
    - Collapsible card showing original announcement text.
    - Source badge (`Pasted Text`, `Chrome Extension`, etc.).
    - Extraction metadata (confidence score, capture timestamp).
- **Actions:**
  - `[Confirm & Save]` (Primary button)
  - `[Dismiss / Discard]` (Ghost button with confirmation dialog)

---

### 4.5 Deadlines Management (`/deadlines`)
- **Header:** Title, count, "+ Add Manually" button.
- **Filter Toolbar:**
  - Search input (live filtering by title, course, or description).
  - Course filter dropdown.
  - Task type filter dropdown.
  - Semester filter dropdown.
  - Sort dropdown (Soonest first, Latest first, Course code).
- **Tabs:** `Upcoming`, `Completed`, `Overdue`, `All`.
- **List / Table View:**
  - Clean rows with Course badge, Title, Due date, Platform link, Status, and action menu (Mark Complete / Reopen, Edit, Delete).

---

### 4.6 Calendar View (`/calendar`)
- **Header:** Month & Year indicator, `[<] Today [>]` navigation controls, View mode toggle (Month Grid / List Agenda).
- **Month Grid:**
  - Standard 7-column layout (Sun-Sat or Mon-Sun).
  - Days with deadlines show compact colored pills with course code and truncated title.
  - Clicking a day or pill opens a side drawer / modal with full deadline details.
- **Mobile Responsive Fallback:**
  - Automatically transitions to an intuitive agenda view listing each date that contains deliverables.

---

### 4.7 Course Management (`/courses`)
- Grid of Course Cards:
  - Header: Course code in bold, color swatch, action dropdown (Edit, Delete).
  - Body: Course title, Instructor name.
  - Stats: Active deadlines count, next upcoming deadline date.
  - Click card $\to$ filters deadlines for this course.
- Add Course Modal:
  - Code, Name, Instructor, Color picker.

---

### 4.8 Settings Screen (`/settings`)
- Segmented tabs / vertical sub-navigation:
  1. **Profile:** Display Name, Timezone selector, Email display.
  2. **Academic:** Active semester selector, semester management.
  3. **Reminders:** Checkboxes for 7 days, 3 days, 1 day, 3 hours before.
  4. **Appearance:** Light, Dark, System theme radio buttons.
  5. **Browser Extension:** Pairing code generator, list of paired devices with Last Used date and `[Revoke]` button.
  6. **Privacy & Account:** Privacy statement ("CourseCue processes only content you intentionally submit"), Account deletion button with typed confirmation.

---

## 5. Browser Extension UX

### Extension Popup (Compact 340px width)
- **Header:** CourseCue logo, connection status dot (`Connected` in green, `Not Connected` in slate).
- **If Connected:**
  - Primary button: `[Capture Selected Text]` (captures currently selected text on active tab).
  - Secondary button: `[Open Dashboard]`.
  - Next 3 upcoming deadlines list with due countdowns.
- **If Not Connected:**
  - Instructions: "Connect to your CourseCue account".
  - Pairing input: Enter token/pairing code from CourseCue Settings.
  - `[Connect Extension]` button.

### Context Menu UX
- Right-click on any highlighted text in any webpage $\to$ **"Capture with CourseCue"**.
- Chrome notification pops up: `"Processing announcement..."` followed by opening `https://coursecue.app/captures/[id]` in a new foreground tab for instant review.

---

## 6. Empty, Loading, and Error States

### Empty States
- **Dashboard (No Deadlines):**
  - Illustration / Icon: `CheckCircle2` in muted slate.
  - Headline: "You're all caught up."
  - Subtext: "Capture an announcement or add a deadline manually to get started."
  - Action buttons: `[Capture Deadline]` & `[Add Manually]`.
- **Courses (No Courses Added):**
  - Headline: "No courses enrolled yet."
  - Subtext: "Add your semester courses so CourseCue can match assignments automatically."
  - Action: `[Add Course]`.
- **Completed (No Completed Tasks):**
  - Headline: "Nothing completed yet."
  - Subtext: "Completed tasks will be archived here for your records."

### Loading States
- Content skeletons matching the exact geometry of cards, tables, and metric badges to eliminate layout shift (CLS).

### Error States
- **AI Extraction Failure / No Deadline Detected:**
  - Non-academic text: "No clear academic deadline was detected in this text. You can still create a deadline manually."
  - Extraction error: "We couldn't analyze this announcement. Your text hasn't been lost." `[Try Again]` `[Enter Manually]`.

---

## 7. Accessibility & Responsive Standards

- **WCAG 2.1 AA Compliance:** Minimum 4.5:1 contrast ratio for all text elements.
- **Keyboard Navigation:** Full tab order throughout forms, capture review, and calendar grids. Focus rings visible with `focus-visible:ring-2 focus-visible:ring-indigo-500`.
- **Non-Color Indicators:** Every status badge includes an icon and clear text (not relying solely on amber or red colors).
- **Screen Reader Support:** Semantic `<main>`, `<nav>`, `<aside>`, `<section>`, and aria attributes on dialogs and custom select dropdowns.
