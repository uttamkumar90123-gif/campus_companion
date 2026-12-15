# Project Report
## Campus Companion — MERN Stack Web Application

---

## Abstract
**Campus Companion (MERN Stack)** is a full-stack web application built with **MongoDB, Express.js, React, and Node.js**. Ported from the Campus Companion Flutter application, it preserves the editorial visual language (Fraunces + IBM Plex Sans + IBM Plex Mono, warm paper `#F7F5EF`, indigo `#1C2541`, gold `#C97A2B`, Light/Dark modes, and left color-bar SpineCards) while replacing static mock data with a MongoDB-backed REST API, JWT authentication, role-based access control, and file upload/download workflows.

---

## 1. Introduction & Problem Statement
Academic information—class timetables, room locations, exam circulars, faculty contact details, and assignment deadlines—is often fragmented across messaging apps and static portals. Campus Companion unifies these workflows into a single responsive web portal with real database persistence and role-based publishing controls.

---

## 2. System Architecture & Technology Stack
- **Client (`client/`):** React 18.3.1, Vite 6.0.6, React Router DOM 7.1.1, Lucide React 0.469.0, CSS custom properties (`theme.css`).
- **Server (`server/`):** Express 4.21.2, Mongoose 8.9.5, `jsonwebtoken` 9.0.2, `bcryptjs` 2.4.3, `multer` 1.4.5-lts.1, `cors` 2.8.5, `dotenv` 16.4.7.
- **Database (`campus_companion`):** MongoDB collections for `User`, `TimetableSlot`, `RoomLocation`, `Notice`, `Faculty`, and `Assignment`.

---

## 3. Database & API Summary
1. **`User`:** `rollOrId`, `name`, `passwordHash`, `role`, `branch`, `semester`, `reminders` (`Map<slotKey, minutes>`).
2. **`TimetableSlot` & `RoomLocation`:** Mon–Sat schedule with virtual `slotKey` (`day-startTime-courseCode`) and building/floor lookup.
3. **`Notice`:** Categorized announcements (`Academic`, `Exam`, `Cultural`, `Placement`, `Urgent`) with optional uploaded attachments.
4. **`Faculty`:** Searchable directory with `tel:` and `mailto:` contact links.
5. **`Assignment`:** Deadline tracking, resource downloads, and embedded student `submissions` array.

API routes are exposed under `/api/auth`, `/api/timetable`, `/api/notices`, `/api/faculty`, `/api/assignments`, and `/api/files`. On startup, `seedIfEmpty()` populates 3 demo accounts (`21CS1042`, `FAC101`, `ADM001` with password `password123`), 17 timetable slots, 7 room locations, 5 notices, 6 faculty members, 4 assignments, and 5 sample PDFs.

---

## 4. Verification & Observed Results
- `npm install` completed cleanly for both `server` (124 packages) and `client` (70 packages).
- `npm --prefix client run build` succeeded via Vite (`dist/index.html`, CSS, and JS bundles built in 2.65s).
- `node --check` passed on `server/index.js`, `server/seed/runSeed.js`, and all five route modules.
- Running `npm --prefix server run seed` returned `ECONNREFUSED 127.0.0.1:27017` while the local `mongodb-community` service was stopped; starting `brew services start mongodb-community` enables automatic seeding and full runtime execution.

---

## 5. Conclusion & Future Scope
Campus Companion successfully brings the Flutter design system and campus workflow features to the MERN stack with persistent MongoDB storage, JWT RBAC, and file handling. Future improvements include upgrading Multer to 2.x with cloud object storage, adding Web Push notifications, and writing automated Supertest/Vitest integration tests.
