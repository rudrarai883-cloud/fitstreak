# FitStreak

**Move More. Stay Consistent. Feel Better.**

FitStreak is a free, privacy-first activity tracker designed to help students notice their movement patterns and build a steady weekly activity habit. It works in the browser without an account, backend, API key, or paid service.

## The problem

Busy students can find it hard to keep track of everyday movement or see whether small activities add up. FitStreak makes it simple to log activity, follow a personal weekly goal, and celebrate consistency without turning movement into a competition.

## Features

- Log nine activity types with date, active minutes, and a self-reported energy rating.
- Edit and delete saved activities; records are sorted newest first.
- Search by activity name and combine category and date-range filters.
- Follow a configurable weekly active-minute goal and local-calendar rolling seven-day dashboard.
- Review weekly charts, category breakdowns, average active-day minutes, and energy insights.
- Get dynamic inactivity, goal-progress, and consistency reminders.
- Unlock activity badges, view streaks, and get data-based activity suggestions.
- Use a movement timer and save a completed session to the activity log.
- Toggle dark and light themes, export records as CSV, and add or remove clearly labeled demo data.
- Responsive layouts with desktop sidebar and mobile bottom navigation.

## Screenshots

![FitStreak dashboard with fictional demonstration data](docs/screenshots/dashboard.png)

The dashboard screenshot uses fictional demonstration records.

## Technology

- React 18 and TypeScript
- Vite
- Tailwind CSS 4 (Vite plugin) and custom responsive CSS
- Lucide React icons
- Recharts
- Browser LocalStorage

All libraries are open source. FitStreak does not use a paid API or require secrets.

## Run locally

Requirements: Node.js 20 or later and npm.

```bash
git clone https://github.com/rudrarai883-cloud/fitstreak.git
cd fitstreak
npm install
npm run dev
```

Open the local URL printed by Vite. Create a production build with:

```bash
npm run build
npm run preview
```

## Data and privacy

Activity entries and preferences are stored in this browser's LocalStorage. There is no login, account system, remote database, tracking service, or network sync. Data stays in the browser profile where it was entered and is not shared across browsers or devices. Clearing browser storage or using Reset FitStreak removes it. Use **Settings → Export as CSV** to keep a copy.

Demonstration activities are fictional, explicitly labeled, and added only after the user chooses the demo action. They can be removed independently from personal records.

## Testing

Run `npm run build` to type-check the application and create the production bundle. The activity form validates required values, positive whole minutes, valid local calendar dates, future dates, activity categories, and energy ratings before saving.

## Free deployment

The repository includes a GitHub Actions workflow that builds and deploys the static app to GitHub Pages on pushes to `main`. Enable **Settings → Pages → Build and deployment → GitHub Actions** once for the repository. No paid hosting plan or application secret is needed. When deployment finishes, GitHub Pages publishes the public link under the repository's Pages settings.

## AI tools and libraries

The app's coaching suggestions are a deterministic client-side function based on saved activities; no AI API is called. Libraries used: React, TypeScript, Vite, Tailwind CSS, Lucide React, and Recharts.
