# UniPath

**Your future university, discovered intelligently.**

UniPath is an AI-powered university discovery, scholarship matching, side-by-side comparison, and admission tracking web application built primarily for students in Pakistan, with an expandable structure for international universities.

Everything works locally on a Windows 11 laptop in **Local Demo Mode** (persisting student profiles, saved items, checklists, and counselling threads in browser `localStorage`) without requiring Firebase, a paid subscription, or an internet connection for core university and scholarship exploration.

---

## Key Features Included

- **University Explorer (`src/pages/ExplorerPage.tsx`)**: 35 demonstration institutions (29 Pakistani + 6 international) with live search and 10 filters (country, city, public/private sector, degree program, subject field, tuition ceiling, admission status, scholarship availability, minimum marks, and accreditation).
- **7-Factor Smart University Fit Engine (`src/pages/FinderPage.tsx`, `src/utils/fitEngine.ts`)**: Evaluates student marks, aggregate percentage, target degree, preferred cities/countries, annual budget, and scholarship needs with customizable factor weights and transparent `Strong Matches`, `Possible Matches`, `Ambitious Options`, and `Currently Ineligible` tiers.
- **Scholarship Explorer (`src/pages/ScholarshipsPage.tsx`)**: 16 Pakistani and international scholarships across 9 categories with profile-match checks and coverage breakdowns.
- **University Comparison & Performance Intelligence (`ComparePage.tsx`, `PerformancePage.tsx`)**: Side-by-side comparisons (2–4 universities), cost/fit bar charts, and graduation/retention/employment records that strictly display `"Data unavailable"` when verified figures are missing.
- **UniPath AI Counsellor (`CounsellorPage.tsx`, `server.ts`)**: Grounded chat backed by a server-side Express route (`POST /api/counsellor`) using `@google/genai`. When offline or when `GEMINI_API_KEY` is not set, it transparently falls back to direct database lookup links without fabricating AI replies.
- **Admission Tracker (`TrackerPage.tsx`)**: Application status stages, personal deadlines, editable document checklists, and notes persisted in browser `localStorage`.

---

## Requirements for Windows 11

Before running UniPath on a Windows 11 laptop, install:

1. **Node.js (LTS recommended: v20.x or v22.x / v24.x)**
   - Download from [https://nodejs.org](https://nodejs.org) (choose the **LTS** Windows Installer `.msi`).
   - During installation, keep **"Add to PATH"** checked.
2. **Visual Studio Code (VS Code)**
   - Download from [https://code.visualstudio.com](https://code.visualstudio.com).
   - Recommended VS Code extensions for hackathon editing: *ESLint*, *Tailwind CSS IntelliSense*, and *TypeScript* (built into VS Code).

> **Offline / USB Drive Tip:** Before copying the project onto a USB flash drive, you can skip or delete the `node_modules/` and `dist/` folders so copying takes seconds instead of several minutes. Once you copy the project folder onto your Windows 11 laptop (e.g., `C:\Projects\UniPath`), run `npm install` once while online, or keep a pre-installed `node_modules/` copy if your hackathon venue has no internet at all.

---

## Step-by-Step Setup on Windows 11 (VS Code + Terminal)

### 1. Open the Project in VS Code

1. Copy the **UniPath** folder from your USB drive onto your laptop (for example, `Desktop\UniPath` or `C:\Projects\UniPath`).
2. Open **VS Code**.
3. Click **File -> Open Folder...** and select the `UniPath` folder.
4. Open the integrated terminal in VS Code by pressing **`Ctrl + ~`** (or clicking **Terminal -> New Terminal** in the top menu).

### 2. Check Node.js and npm

In the VS Code terminal (PowerShell or Command Prompt), verify Node.js is installed:

```powershell
node -v
npm -v
```

*(If PowerShell blocks `npm` with an execution policy error, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once in PowerShell, or switch the VS Code terminal dropdown from PowerShell to **Command Prompt**.)*

### 3. Install Dependencies

Install all frontend and backend dependencies declared in `package.json`:

```powershell
npm install
```

### 4. Configure Environment Variables (Optional for Offline Demo Mode)

Create a local `.env` file from `.env.example`:

- **PowerShell:**
  ```powershell
  Copy-Item .env.example .env
  ```
- **Command Prompt (CMD):**
  ```cmd
  copy .env.example .env
  ```

Open `.env` if you want to customize settings:

```env
PORT=3000
GEMINI_API_KEY="MY_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
```

- **Running completely offline or without a key:** Leave `GEMINI_API_KEY` as `"MY_GEMINI_API_KEY"` (or blank). Every UniPath feature—Discovery, Fit Engine, Scholarships, Comparison, Performance, Tracker, and Saved Items—works 100% locally in Demo Mode, and the AI Counsellor gracefully offers direct UniPath database matches.
- **Enabling live Gemini AI Counsellor (Free Tier):** Obtain a free-tier API key from Google AI Studio, paste it into `.env` as `GEMINI_API_KEY="your-key-here"`, and restart the server. **Never** place `GEMINI_API_KEY` inside `src/` frontend files or commit `.env` to Git.

### 5. Start the Application Locally

Run the full-stack development server (Express API + Vite React frontend on port `3000`):

```powershell
npm run dev
```

You should see:

```text
UniPath server running at http://localhost:3000 (development)
```

Hold **`Ctrl`** and click `http://localhost:3000` in the VS Code terminal (or open it in Chrome/Edge).

---

## Available npm Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Starts the Express backend + Vite dev server with hot reload on `http://localhost:3000`. |
| `npm test` | Runs unit tests for the Fit Engine, scholarship matcher, and filters (`node:test`). |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) with zero output if clean. |
| `npm run build` | Builds the production React bundle into `dist/` and copies local campus assets. |
| `npm run start:prod` | Serves the built `dist/` app + `/api/*` backend locally in production mode (Windows-compatible). |
| `npm start` | Production entrypoint (`node server.ts`, requires Node.js 22.18+ with native TS execution). |
| `npm run clean` | Cross-platform cleanup of `dist/` and temporary build files. |

---

## Project Structure & Hackathon Editing Guide

UniPath separates **data**, **scoring logic**, **state persistence**, **backend routes**, and **UI pages** so you can update content or build new hackathon features quickly:

```text
UniPath/
├── server.ts                    # Express server (port 3000), /api/health, /api/counsellor (Gemini SDK)
├── index.html                   # App title, meta tags, Google Fonts (falls back to system fonts offline)
├── package.json                 # Dependencies and Windows-compatible scripts
├── .env.example                 # Environment variable template (safe to share)
├── .gitignore                   # Excludes node_modules, dist, and .env secrets
└── src/
    ├── assets/images/           # Local campus & advising JPG assets (work offline)
    ├── types/unipath.ts         # Shared TypeScript interfaces for universities, programs, scholarships, profile
    ├── data/
    │   ├── universities.ts      # 35 Pakistani & international university records (easy to add/edit)
    │   ├── programs.ts          # Degree programs mapped to universityId
    │   ├── scholarships.ts      # 16 Pakistani & international scholarship records
    │   └── statistics.ts        # Graduation, retention, and employment metrics (null => "Data unavailable")
    ├── utils/
    │   ├── fitEngine.ts         # 7-factor Fit Score formula, eligibility checks, tier classification
    │   ├── fitEngine.test.ts    # Unit tests verifying scoring, missing-criteria safety, and sponsored neutrality
    │   ├── scholarshipMatcher.ts# Scholarship eligibility indicator helper
    │   ├── filters.ts           # Multi-criteria directory filtering and sorting
    │   └── formatters.ts        # PKR/currency formatting, deadlines, countdown helpers
    ├── context/
    │   └── UniPathContext.tsx   # Global React state + localStorage persistence (unipath_state_v1)
    ├── components/
    │   ├── AppShell.tsx         # Desktop sidebar, mobile drawer, top navigation bar
    │   └── SharedUI.tsx         # Logo, monograms, status & verification text indicators
    └── pages/
        ├── LandingPage.tsx      # Public landing page & quick search
        ├── AuthPage.tsx         # Local demo sign-in & registration
        ├── DashboardPage.tsx    # Personalized student dashboard
        ├── ExplorerPage.tsx     # Searchable & filterable university directory
        ├── UniversityDetailsPage.tsx
        ├── FinderPage.tsx       # Interactive AI University Fit Engine
        ├── ScholarshipsPage.tsx
        ├── ScholarshipDetailsPage.tsx
        ├── ComparePage.tsx      # Side-by-side 2–4 university comparison + charts
        ├── PerformancePage.tsx  # Institutional graduation & employment intelligence
        ├── CounsellorPage.tsx   # AI Counsellor chat UI calling /api/counsellor
        ├── TrackerPage.tsx      # Application stage & document checklist tracker
        ├── SavedPage.tsx        # Bookmarked universities & scholarships
        ├── ProfilePage.tsx      # Student academic marks, budget, and privacy preferences
        └── SettingsPage.tsx     # JSON export, workspace reset, and Firebase migration guide
```

### How to Customize Quickly During a Hackathon

- **Add or edit universities:** Open `src/data/universities.ts`, copy an existing `University` object, give it a unique `id`/`slug`, and add its degree programs to `src/data/programs.ts`.
- **Add or edit scholarships:** Open `src/data/scholarships.ts` and append a `Scholarship` object with `linkedUniversityIds`.
- **Tweak recommendation scoring:** Edit `DEFAULT_FIT_WEIGHTS` or `evaluateUniversityFit` in `src/utils/fitEngine.ts`, then run `npm test` to verify everything passes.
- **Customize UI or add pages:** Edit components inside `src/pages/` and register new routes in `src/types/unipath.ts`, `src/components/AppShell.tsx`, and `src/App.tsx`.
- **Test production mode before demoing:**
  ```powershell
  npm run build
  npm run start:prod
  ```
  Then visit `http://localhost:3000`.
