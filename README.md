# HabitFlow — Complete Habit Tracking Application

HabitFlow is a responsive, local-first habit tracking web application built with React, TypeScript, Vite, Tailwind CSS, and Recharts. It combines a structured, low-clutter dashboard aesthetic with real date-based completion tracking, scheduled-day streak calculations, interactive analytics, a monthly log calendar, and full JSON backup/restore capabilities.

---

## Features

- **Main Dashboard**:
  - Time-aware personalized greeting and current date.
  - Dynamically calculated KPI cards: Total Habits, Completed Today, Best Current Streak (with personal best), and 7-day Completion Rate.
  - Interactive Daily Habits checklist with a date stepper to review or update historical dates.
  - Animated Daily Progress circular ring and 7-day Weekly Overview bar widget.
- **Complete Habit Management (CRUD)**:
  - **Create & Edit**: Modal form supporting habit name, description, 7 categories (`Health`, `Fitness`, `Learning`, `Productivity`, `Personal Development`, `Mindfulness`, `Other`), 7 color accents, 8 icons, frequency (`Daily`, `Weekly`, `Custom`), target weekday toggles (`Mon`–`Sun`), and optional daily reminder time.
  - **Read**: Dedicated `My Habits` view with status tabs (`All`, `Active`, `Completed`), live search, category filter bar, 14-day mini completion history strip, current streak, longest streak, and total completed days.
  - **Delete**: In-app confirmation dialog that removes the habit and cleans up its historical completion entries.
- **Schedule-Aware Streak Engine**:
  - Calculates current streak, longest streak, and total completed days directly from completion logs.
  - Consecutive scheduled days extend streaks; missed scheduled days reset streaks; non-scheduled weekdays (e.g., weekends for a `Mon–Fri` habit) never break a streak.
  - Current streak preserves active progress until the end of today when today's scheduled habit is still pending.
- **Analytics Dashboard**:
  - Powered by **Recharts** (`BarChart` for Weekly Completion, `AreaChart` for 6-Month Consistency Trend).
  - Timeframe selector (`Last 7 Days`, `Last 30 Days`, `Last 90 Days`), Category Breakdown bars, 12-week Daily Activity Heatmap, and graceful empty states.
- **Interactive Monthly Calendar**:
  - Month-to-month navigation with a quick `Today` reset button.
  - Visual indicators for fully completed, partially completed, and inactive/upcoming dates.
  - Selecting any date lists all habits scheduled for that date, showing completed vs. missed status with one-click toggling.
- **Settings & Data Management**:
  - Editable user profile (name and email), Light / Dark / System theme switcher, notification preference switches, JSON export/import backup, and an in-app confirmation modal to restore sample data or clear all records.

---

## Technology Stack

- **Frontend Framework**: React 19 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS v4 (custom CSS variables for Light and Dark modes)
- **Charts & Visualizations**: Recharts (`BarChart`, `AreaChart`, `ResponsiveContainer`, `Tooltip`)
- **Typography & Icons**: Manrope, Instrument Sans, Fragment Mono, Material Symbols Outlined
- **Persistence**: Browser `localStorage`

---

## Project Structure

```text
src/
├── assets/
│   └── images/                  # Generated profile avatar asset
├── components/
│   ├── ConfirmDialog.tsx        # Accessible confirmation modal for delete/reset
│   ├── HabitCard.tsx            # Habit card with 14-day history & streak badges
│   ├── HabitForm.tsx            # Add / Edit habit modal form with validation
│   ├── Header.tsx               # Sticky header with greeting, date, & notifications
│   ├── ProgressRing.tsx         # Daily circular completion ring
│   ├── Sidebar.tsx              # Responsive desktop sidebar & mobile drawer
│   ├── StatCard.tsx             # Reusable KPI metric card
│   ├── Toast.tsx                # Non-intrusive toast notifications
│   ├── UserAvatar.tsx           # Avatar image with initials fallback
│   └── WeeklyOverview.tsx       # 7-day completion bar overview
├── context/
│   └── HabitContext.tsx         # Centralized application state & actions
├── data/
│   └── seedData.ts              # Default sample habits & 120-day seed logs
├── pages/
│   ├── Analytics.tsx            # Recharts analytics, category breakdown, heatmap
│   ├── Calendar.tsx             # Monthly calendar & daily scheduled habit summary
│   ├── Dashboard.tsx            # Main dashboard with date switcher & progress ring
│   ├── MyHabits.tsx             # Habit CRUD management, search, & category filters
│   └── Settings.tsx             # Profile, theme, notifications, & JSON backup
├── types/
│   └── habit.ts                 # TypeScript interfaces & union types
├── utils/
│   ├── dateHelpers.ts           # Local ISO date & weekday helpers
│   ├── habitCalculations.ts     # Scheduled-day streak & analytics calculations
│   └── storage.ts               # LocalStorage load/save, sanitization, & backup parser
├── App.tsx                      # Root shell connecting navigation & pages
├── index.css                    # Tailwind v4 setup & Light/Dark theme tokens
└── main.tsx                     # React entry point
```

---

## Installation & Execution

### Prerequisites
- Node.js 18+ and npm

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```
The application runs locally at `http://localhost:3000`.

### Type Check & Production Build
```bash
npm run lint
npm run build
```

---

## Storage Explanation

HabitFlow operates 100% locally in the browser with no external backend or API keys required:

- All habits, date-indexed completion logs (`Record<string, string[]>`), user profile details, theme selection, and notification preferences are stored in browser `localStorage` under the key `habitflow_workspace_state_v2`.
- Completion records are deduplicated per date so marking a habit complete twice never creates duplicate entries.
- `src/utils/storage.ts` validates and sanitizes stored JSON on startup, gracefully falling back to default sample data if `localStorage` is empty or corrupted.
- Users can export a full `.json` snapshot from **Settings → Export Data** and restore it anytime via **Settings → Import Backup**.
