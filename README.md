<div align="center">

# GuideMatch AI — Fair & Explainable Project Guide Allocator

**TCS Hackathon 2026 · Intelligent Student–Faculty Allocation & Workload Balancing Platform**

*Matches final-year student cohorts with faculty project guides using configurable fairness weights, domain-expertise alignment, preference ranking, and real-time capacity bottleneck resolution.*

[![React](https://img.shields.io/badge/Frontend-React%2019%20%2B%20TypeScript-3178C6?style=for-the-badge&logo=react&logoColor=white)](package.json)
[![Vite](https://img.shields.io/badge/Bundler-Vite%208-646CFF?style=for-the-badge&logo=vite&logoColor=white)](vite.config.ts)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](src/index.css)
[![License](https://img.shields.io/badge/License-Apache%202.0-10B981?style=for-the-badge)](src/App.tsx)

</div>

---

## Overview

**GuideMatch AI** automates final-year project guide allocation for university cohorts while keeping the process **fair, transparent, and auditable**. Instead of manual spreadsheet matching or opaque black-box assignments, coordinators can:

- Balance **Interest Alignment**, **Student Preference Rank**, and **Faculty Workload Balance** via interactive fairness weights (`45 / 35 / 20` default).
- Inspect per-student **score breakdowns**, match status (`top`, `moderate`, `weak`), and human-readable **allocation rationales**.
- Detect oversubscribed research domains and resolve capacity bottlenecks via **manual guide overrides** or **temporary faculty slot adjustments**.
- Monitor cohort-wide **KPIs** (allocation rate, top-2 preference satisfaction, workload balance, over-limit & flagged counts).

---

## Key Features

### 1. Cohort Overview & KPI Scorecard (`HomePage`)
- Live cohort metrics strip ([KpiScorecardStrip.tsx](src/components/KpiScorecardStrip.tsx)): **Allocation Rate**, **Top-2 Preference Satisfaction**, **Workload Balance**, and **Flagged / Unplaced Students**.
- Visual analytics ([AnalyticsPlots.tsx](src/components/AnalyticsPlots.tsx)) showing domain demand vs. available guide slots across 6 research domains (`NLP & LLMs`, `Computer Vision & Edge AI`, `Distributed & Cloud Systems`, `Biomedical & Graph ML`, `Quantum Computing`, `Embedded Systems & RTOS`).
- One-click **Run Allocation** trigger with solver execution timing.

### 2. Explainable Allocations Explorer (`AllocationsPage`)
- Searchable, filterable table (`all`, `top`, `weak`, or filtered by faculty guide) of every student's assignment.
- Displays CGPA, research interests, assigned guide, choice rank (`1st` / `2nd` / `3rd` / `Override`), slot usage, composite score, and natural-language **match reason**.
- Supports **manual guide overrides** with automatic slot-count recalculation.

### 3. Faculty Workload & Capacity Management (`FacultyWorkloadPage`)
- Tracks each faculty member's domain group, expertise keywords, current load, and `baseMaxCapacity` vs. `maxCapacity`.
- Highlights oversubscribed guides and lets coordinators inspect all students assigned to a specific guide.

### 4. Fairness Weights & Solver Tuning (`FairnessWeightsPage`)
- Interactive sliders to adjust normalized weights for:
  - **Interest Alignment (`pInt`)**
  - **Preference Rank (`pPref`)**
  - **Workload Balance (`pBal`)**
- Re-runs the weighted allocator ([allocator.ts](src/utils/allocator.ts)) in real time and updates all KPIs and assignments.

### 5. Bottleneck Resolver (`BottleneckResolverModal`)
- Surfaces `weak` / unplaced student cases caused by oversubscribed domains and allows coordinators to grant temporary capacity slots or reassign guides cleanly.

---

## Architecture & Tech Stack

```mermaid
flowchart LR
    A[Cohort Data: Students & Faculty] --> B[Weighted Allocator Engine]
    W[Fairness Weights: Interest / Preference / Balance] --> B
    B --> C[Allocations & Score Breakdowns]
    B --> D[Cohort KPIs & Domain Demand]
    C --> E[Allocations & Faculty Views]
    D --> F[KPI Strip & Analytics Plots]
    E --> G[Manual Overrides & Bottleneck Resolver]
    G --> B
```

| Layer | Technologies |
|---|---|
| **UI Framework** | React 19, TypeScript 7, Motion, Lucide React |
| **Build & Styling** | Vite 8, Tailwind CSS v4, Autoprefixer |

---

## Project Structure

```text
├── src/
│   ├── components/
│   │   ├── AnalyticsPlots.tsx     # Domain demand & allocation distribution charts
│   │   ├── AppHeader.tsx          # Top navigation & solver status bar
│   │   ├── BottleneckResolverModal.tsx # Unplaced / oversubscribed slot resolver
│   │   └── KpiScorecardStrip.tsx  # Cohort-level KPI summary cards
│   ├── data/
│   │   └── cohortData.ts          # Initial student profiles, faculty guides & baseline allocations
│   ├── pages/
│   │   ├── HomePage.tsx           # Overview dashboard & quick actions
│   │   ├── AllocationsPage.tsx    # Filterable student-guide allocation table
│   │   ├── FacultyWorkloadPage.tsx# Faculty capacity & load balancing view
│   │   └── FairnessWeightsPage.tsx# Interactive weight sliders & solver tuning
│   ├── utils/
│   │   └── allocator.ts           # Weight normalization, KPI calculation, domain demand & weighted solver
│   ├── App.tsx                    # Root state, routing & override handlers
│   ├── types.ts                   # TypeScript interfaces for guides, students, KPIs & weights
│   └── main.tsx                   # React entry point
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
npm install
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
