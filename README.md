<div align="center">

# AcadLink — Fair & Explainable Faculty Guide Allocator

**Multi-objective student–faculty matching, workload balancing, and role-isolated academic governance.**

*Connects final-year students with research advisors by balancing topic similarity, ranked preferences, and strict advisor capacity limits inside isolated Student, Faculty, and Coordinator portals.*

[![React](https://img.shields.io/badge/Frontend-React%2019%20%2B%20TypeScript-3178C6?style=for-the-badge&logo=react&logoColor=white)](package.json)
[![Firebase](https://img.shields.io/badge/Auth%20%26%20DB-Firebase%20%2B%20Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](firestore.rules)
[![Vite](https://img.shields.io/badge/Bundler-Vite%208-646CFF?style=for-the-badge&logo=vite&logoColor=white)](vite.config.ts)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](src/index.css)

</div>

---

## Interface Showcase

### Role-Scoped Landing & Portal Hub
Overview of the matching workflow (**Submit Profiles → Weighted Optimization → Strict Role Privacy**) with direct entry into Student, Faculty Advisor, and Main Coordinator portals.

![AcadLink Home and Portals](docs/screenshots/01-home-top.png)

### Role-Isolated Google Authentication
Google Sign-In backed by Firebase Auth and Firestore security rules—ensuring students, faculty advisors, and coordinators only access data permitted for their verified role.

![AcadLink Role-Isolated Sign In](docs/screenshots/02-signin.png)

---

## Core Capabilities

### 1. Weighted Multi-Objective Allocation Engine ([allocator.ts](src/utils/allocator.ts))
- Scores every student–advisor pair across three normalized fairness dimensions (`45 / 35 / 20` default):
  - **Interest Alignment (`pInt`):** Keyword and domain overlap between student research topics and faculty expertise.
  - **Preference Rank (`pPref`):** Ranked Top-3 advisor choices submitted by students.
  - **Workload Balance (`pBal`):** Capacity-aware distribution to prevent advisor overload.
- Runs iterative swap optimization and surfaces per-student **score breakdowns** and natural-language **match rationales**.

### 2. Strictly Isolated Role Portals
| Portal | Capabilities |
|---|---|
| **Student Portal** ([StudentProfilePage.tsx](src/pages/StudentProfilePage.tsx)) | Submit CGPA, project keywords, and ranked Top-3 advisor choices; view private match result & reasoning; send reviews. |
| **Faculty Advisor Portal** ([FacultyProfilePage.tsx](src/pages/FacultyProfilePage.tsx)) | Set expertise keywords and advisee slot caps; inspect assigned advisee roster; share feedback. |
| **Main Coordinator Portal** | Run full-cohort matching, inspect KPI scorecards & domain demand plots, tune fairness weights, resolve capacity bottlenecks, and moderate reviews. |

### 3. Coordinator Analytics & Bottleneck Resolution
- **KPI Scorecard Strip** ([KpiScorecardStrip.tsx](src/components/KpiScorecardStrip.tsx)): Tracks Allocation Rate, Top-2 Preference Satisfaction, Workload Balance, and Flagged Students.
- **Domain Demand Analytics** ([AnalyticsPlots.tsx](src/components/AnalyticsPlots.tsx)): Compares student demand against available guide slots across research domains.
- **Bottleneck Resolver** ([BottleneckResolverModal.tsx](src/components/BottleneckResolverModal.tsx)): Identifies oversubscribed domains and resolves unplaced/weak matches via manual overrides or temporary slot adjustments.
- **Review & Feedback Moderation** ([ReviewsPage.tsx](src/pages/ReviewsPage.tsx)): Dedicated review queue scoped by role.

---

## Architecture & Tech Stack

```mermaid
flowchart LR
    A[Student & Faculty Profiles] --> B[Weighted Allocator Engine]
    W[Fairness Weights: Interest / Preference / Balance] --> B
    B --> C[Allocations & Score Breakdowns]
    B --> D[Cohort KPIs & Domain Demand]
    F[Firebase Auth + Firestore Rules] --> E[Role-Isolated Portals]
    C --> E
    D --> E
    E --> G[Overrides & Bottleneck Resolver]
    G --> B
```

| Layer | Technologies |
|---|---|
| **UI Framework** | React 19, TypeScript 7, Motion, Lucide React |
| **Auth & Persistence** | Firebase Authentication (Google), Cloud Firestore (`firestore.rules`) |
| **Build & Styling** | Vite 8, Tailwind CSS v4, Autoprefixer |
| **Testing & Linting** | `tsc --noEmit`, ESLint 10, `allocator.test.ts` |

---

## Project Structure

```text
├── docs/
│   └── screenshots/                  # UI snapshots embedded in this README
├── src/
│   ├── components/
│   │   ├── AnalyticsPlots.tsx        # Domain demand & allocation distribution charts
│   │   ├── AppHeader.tsx             # Role-scoped navigation & solver status bar
│   │   ├── BottleneckResolverModal.tsx # Unplaced / oversubscribed slot resolver
│   │   ├── ErrorBoundary.tsx         # Resilient UI error boundary
│   │   └── KpiScorecardStrip.tsx     # Cohort-level KPI summary cards
│   ├── data/
│   │   └── cohortData.ts             # Initial student profiles, faculty guides & baseline data
│   ├── pages/
│   │   ├── HomePage.tsx              # Portal hub & matching workflow overview
│   │   ├── LoginPage.tsx             # Google sign-in & role onboarding
│   │   ├── AllocationsPage.tsx       # Coordinator allocation explorer & overrides
│   │   ├── FacultyWorkloadPage.tsx   # Faculty capacity & load balancing view
│   │   ├── FairnessWeightsPage.tsx   # Interactive weight sliders & solver tuning
│   │   ├── StudentProfilePage.tsx    # Student preferences & private match view
│   │   ├── FacultyProfilePage.tsx    # Faculty expertise & advisee roster
│   │   └── ReviewsPage.tsx           # Role-scoped feedback & review moderation
│   ├── utils/
│   │   ├── allocator.ts              # Weight normalization, KPIs, domain demand & solver
│   │   └── allocator.test.ts         # Unit tests for allocation logic
│   ├── firebase.ts                   # Firebase initialization & Firestore helpers
│   ├── App.tsx                       # Root state, routing & role guards
│   ├── types.ts                      # TypeScript interfaces
│   └── main.tsx                      # React entry point
├── firestore.rules                   # Role-isolated Firestore security rules
├── index.html
├── package.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**

### 1. Clone the repository
```bash
git clone https://github.com/LuxxyJr/AcadLink.git
cd AcadLink
```

### 2. Install dependencies
```bash
npm install --legacy-peer-deps
```

### 3. Run the development server
```bash
npm run dev
```
The app starts on `http://localhost:3000`.

### 4. Type-check & build for production
```bash
npm run lint
npm run build
```
