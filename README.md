# Campus Companion — MERN Stack

A full-stack **MERN (MongoDB, Express, React, Node.js)** port of the **Campus Companion** Flutter application. It preserves the same editorial visual system (Fraunces + IBM Plex Sans + IBM Plex Mono, `#F7F5EF` paper surfaces, `#1C2541` indigo shell, `#C97A2B` gold accents, Light/Dark mode, and left color-bar SpineCards) while replacing mock data with a MongoDB-backed REST API, JWT authentication, role-based access control, and file uploads/downloads.

## Structure

```text
campus_companion_mern/
├── server/                 # Node.js + Express + Mongoose API
│   ├── index.js            # Express app & MongoDB connection
│   ├── middleware/         # JWT auth, RBAC, Multer file uploads
│   ├── models/             # User, TimetableSlot, RoomLocation, Notice, Faculty, Assignment
│   ├── routes/             # /api/auth, /api/timetable, /api/notices, /api/faculty, /api/assignments
│   └── seed/               # Automatic + manual DB seed script & sample PDFs
└── client/                 # React + Vite frontend
    └── src/
        ├── api/            # Fetch wrapper with JWT headers
        ├── context/        # Auth, theme (light/dark), toast notifications
        ├── components/     # AppShell (responsive sidebar/bottom nav), SpineCard, TagPill
        ├── pages/          # Login, Dashboard, Timetable, Notices, Faculty, Assignments
        └── styles/         # Theme CSS tokens matching Flutter AppTheme
```

## Quick Start

1. **Ensure MongoDB is running** locally on `mongodb://127.0.0.1:27017` (or set `MONGO_URI` in `server/.env`).
2. **Install dependencies** for both `server` and `client`:
   ```bash
   npm run install-all
   ```
3. **Start the Express API** (auto-seeds MongoDB on first run):
   ```bash
   npm run server
   ```
4. **Start the React Vite dev server** (in another terminal):
   ```bash
   npm run client
   ```
5. Open `http://localhost:5173`.

## Seeded Accounts

All seeded accounts use password `password123`:

| Role | Roll / Staff ID | Capabilities |
| :--- | :--- | :--- |
| Student | `21CS1042` | View timetable, search across week, save class reminders in MongoDB, submit assignments |
| Faculty | `FAC101` | All student features + add classes, publish/delete notices, post assignments |
| Admin | `ADM001` | Full management across timetable, notices, faculty directory, and assignments |

## API Endpoints

- `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me`
- `GET/POST /api/timetable`, `DELETE /api/timetable/:id`
- `GET /api/timetable/locations/:room`
- `GET /api/timetable/reminders`, `PUT/DELETE /api/timetable/reminders/:slotKey`
- `GET/POST /api/notices`, `DELETE /api/notices/:id`
- `GET/POST /api/faculty`
- `GET/POST /api/assignments`, `POST /api/assignments/:id/submit`, `DELETE /api/assignments/:id`
- `GET /api/files/:filename`
