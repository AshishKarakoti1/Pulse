# Pulse

[Explore the demo](https://pulse-psi-sand.vercel.app/demo) · [Open Pulse](https://pulse-psi-sand.vercel.app)

Pulse is a web analytics dashboard for tracking traffic across multiple websites. Add a small JavaScript snippet to your site to see which pages visitors open, where they come from, and how traffic changes over time.

The public demo uses sample data. You can explore the reports without creating an account.

## Dashboard

- Compare traffic across date ranges and inspect daily trends on an interactive chart.
- See how many visitors recorded a page view in the last five minutes.
- Explore top pages, referral sources, devices, browsers, and operating systems.
- Switch between websites in a private dashboard with light and dark themes.

## How tracking works

1. Register a website in Pulse and copy its tracking snippet into the site's HTML.
2. [tracker.js](client/public/tracker.js) detects page loads and client-side navigation, then sends page views to `POST /api/track`.
3. [Express](server/routes/track.js) validates incoming events and stores page views in MongoDB.
4. [MongoDB aggregation pipelines](server/services/analytics.js) summarize traffic for the selected website and date range. React fetches the reports with TanStack Query and displays them with Recharts.

### What counts as a visitor?

Pulse uses a site-specific identifier derived from the IP address and user agent with a secret key that changes each UTC day. Three page views from the same identifier in five minutes count as three views and one active visitor.

Visitor counts are estimates. Two people sharing a network and browser configuration can appear as one visitor, and the same person can count again after midnight UTC.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router |
| Data and charts | Fetch API, TanStack Query, Recharts |
| Backend | Node.js, Express, Zod, Node crypto |
| Database and sessions | MongoDB, Mongoose, Express Session, connect-mongo |
| Tracker | Vanilla JavaScript, History API |

## Run locally

Use Node.js 22.12 or newer on the 22.x line, npm, and a MongoDB connection string. The commands below use PowerShell.

### 1. Clone the repository and install dependencies

```powershell
git clone https://github.com/AshishKarakoti1/Pulse.git
cd Pulse
npm ci --prefix server
npm ci --prefix client
Copy-Item server/.env.example server/.env
```

### 2. Configure the API

In `server/.env`, set `MONGODB_URI` to your MongoDB connection string. Run the following command twice. Use one output for `SESSION_SECRET` and the other for `VISITOR_SECRET`.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Keep the remaining defaults for local development. Keep secrets in `server/.env` and out of Git.

### 3. Start both services

From the repository root, start the API in one terminal.

```powershell
npm run dev --prefix server
```

In a second terminal at the repository root, start the frontend.

```powershell
npm run dev --prefix client
```

Open [the local demo](http://localhost:5173/demo) to explore sample reports. To collect your own data, open [Pulse](http://localhost:5173), create an account, and register a website. The client uses `http://localhost:5000/api` by default.
