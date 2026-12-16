# Seatly

Web app for booking event tickets. Customers browse events, pick seats on an interactive map and get a QR ticket. Admins manage events and bookings, and check tickets at the door.

Built with React 19, Vite and Tailwind CSS 4. It runs on the [Tazkarti API](https://github.com/YassinAmr7/tazkarti-api) (ASP.NET Core and PostgreSQL), which lives in its own repo.

## Features

**Customers**

- Browse, search and filter events, with quick search on `Ctrl`/`Cmd` + `K` or `/`
- Choose up to 10 seats per booking on a live seat map
- Download tickets as PDF or image, print them, or add the event to a calendar
- View and cancel bookings
- Light and dark themes

**Admins**

- Dashboard with revenue, ticket sales and occupancy charts
- Create, edit, activate and deactivate events
- Search, filter and cancel bookings
- Scan ticket QR codes with the camera to check that they are valid

## Getting started

You need Node.js 20.19+ or 22.12+, and the API running locally. Follow the [API's README](https://github.com/YassinAmr7/tazkarti-api#running-locally) to set it up.

```bash
git clone https://github.com/Adarot450/Seatly-frontend.git
cd Seatly-frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173. The API only accepts requests from that address by default, so if Vite picks another port, add it to `Cors:AllowedOrigins` in the API.

### Test accounts

In development the API seeds these accounts:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@tazkarti.com` | `Admin@123` |
| Client | `client@tazkarti.com` | `Client@123` |

### Configuration

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:5248/api` | Base URL of the API |

Vite reads this at build time, so rebuild after changing it.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run Oxlint |

## Project structure

```
src/
  api/          API client and one file per resource
  components/   UI, grouped by feature (admin, booking, events, home, ...)
  context/      auth and toast providers
  hooks/        data fetching and shared behaviour
  lib/          formatting, seat layout, tickets, theme and other helpers
  pages/        one component per route, admin pages in pages/admin
  router/       route definitions
  schemas/      Zod form validation
```
