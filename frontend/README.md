# MediResource

Hospital resource management platform built to coordinate emergency department capacity, operation theatre schedules, patient flow, bed allocation, doctors, surgeries, and critical equipment.

## Current Phase

**Phase 01 — Frontend Foundation & Design System**

This phase establishes the Vite + React project structure, dependency baseline, design tokens, global stylesheet, responsive welcome screen, and application metadata. No backend integration or feature modules have been implemented yet.

## Tech Stack

- **Framework:** React (JavaScript)
- **Build Tool:** Vite
- **Styling:** Plain CSS with custom design tokens (`tokens.css` & `global.css`)
- **Icons:** Lucide React
- **Routing:** React Router DOM (installed for upcoming phases)
- **HTTP Client:** Axios (installed for upcoming phases)
- **Data Visualization:** Chart.js & `react-chartjs-2` (installed for upcoming phases)
- **Typography:** Manrope (headings) and Inter (body) with system fallbacks

## Folder Structure

```text
frontend/
  index.html
  package.json
  vite.config.js
  src/
    assets/
    components/
      common/
      layout/
    pages/
    data/
    services/
    styles/
      tokens.css
      global.css
    App.jsx
    main.jsx
```

## Installation

From the `frontend/` directory:

```bash
npm install
```

Dependencies installed for this and upcoming phases:

```bash
npm install react-router-dom axios lucide-react chart.js react-chartjs-2
```

## Run Commands

Start the local development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

Run lint checks:

```bash
npm run lint
```

## Future Modules

- **Emergency Department:** Triage patient flow, acute bed allocation, and on-call doctor coordination.
- **Operation Theatre:** Surgery scheduling, suite readiness tracking, surgical team coordination, and equipment management.
- **Resource Intelligence:** Capacity analytics, utilization dashboards, operational alerts, and cross-department reporting.
