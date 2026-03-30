# FitPulse Pro

FitPulse Pro is a browser-based fitness tracker built with React and Vite. It combines workout logging, meal tracking, hydration, sleep monitoring, profile-based BMI/BMR insights, and a gamified dashboard in a single responsive interface.

## Features

- User sign in and registration stored locally in the browser
- Personalized dashboard with calorie, hydration, workout, BMI, and sleep summaries
- Workout logging with exercise, sets, reps, weight, duration, and calories burned
- Nutrition tracking with daily calories and macro totals
- Sleep tracking with hours, quality, and notes
- Profile management with fitness goals, activity level, avatar upload, BMI, and BMR
- Dark mode support and a collapsible sidebar layout

## Tech Stack

- React 19
- Vite 6
- Recharts for charts and trend visualizations
- Lucide React for icons
- Tailwind CSS via CDN classes in `index.html`
- `localStorage` and `sessionStorage` for persistence

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm

### Installation

```bash
npm install
```

### Run Locally

```bash
npm run dev
```

Then open the local Vite URL shown in your terminal, typically `http://localhost:5173`.

### Production Build

```bash
npm run build
npm run preview
```

## How Data Is Stored

This project does not use a backend or database. User accounts and fitness data are saved in the browser using `localStorage`, while the active signed-in user is kept in `sessionStorage`.

That means:

- data persists on the same browser/device
- clearing browser storage removes saved accounts and logs
- data is not synced across devices

## Project Structure

```text
.
├── App.jsx
├── index.jsx
├── index.html
├── components/
│   ├── Auth.jsx
│   ├── Dashboard.jsx
│   ├── DietTracker.jsx
│   ├── Gamification.jsx
│   ├── Profile.jsx
│   ├── SleepTracker.jsx
│   └── WorkoutTracker.jsx
└── package.json
```

## Scripts

- `npm run dev` starts the development server
- `npm run build` creates a production build
- `npm run preview` previews the production build locally
- `npm start` runs Vite as well

## Notes

- The current implementation is frontend-only.
- No environment variables are required for the current version.
- Authentication is for local/demo use and is not secure for production.
