# Software Requirements Specification (SRS)
## Campus Companion: Academic Portal in the MERN Stack

| Attribute | Specification |
| :--- | :--- |
| Project Title | Campus Companion (MERN Stack Web Application) |
| Document Version | 1.0 (Final Examination Submission) |
| Standard Followed | IEEE Std 830-1998 (Software Requirements Specifications) |
| Technology Stack | MongoDB, Express.js 4.21.2, React 18.3.1 (Vite 6.0.6), Node.js |
| Repository Root | `campus_companion_mern/` (`server/` and `client/`) |

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) provides a complete technical and functional description of the **Campus Companion** web application built using the MERN stack (MongoDB, Express.js, React, and Node.js). It is prepared for project evaluators, software engineers, database designers, and QA testers to verify implemented behavior against source code.

### 1.2 Scope
Campus Companion replaces fragmented college communication channels with a unified browser-based portal. Ported from an earlier Flutter reference scaffold, it adds persistent MongoDB storage, stateless JSON Web Token (JWT) authentication, server-side Role-Based Access Control (RBAC), and multipart file uploads and downloads across six functional modules: Authentication, Dashboard, Timetable (with cross-week search, room location lookup, and class reminders), Categorized Notices, Faculty Directory, and Assignments Management.

### 1.3 Definitions, Acronyms, and Abbreviations
- **MERN**: MongoDB, Express.js, React, and Node.js full-stack JavaScript architecture.
- **JWT**: JSON Web Token (RFC 7519) sent via the HTTP `Authorization: Bearer <token>` header.
- **RBAC**: Role-Based Access Control restricting write operations by user role (`student`, `faculty`, `admin`).
- **ODM**: Object Data Modeling library (Mongoose) mapping schemas to MongoDB collections.
- **SPA**: Single-Page Application rendered in the browser by React and bundled by Vite.
- **`slotKey`**: Composite timetable key formatted as `<day>-<startTime>-<courseCode>`, e.g., `Mon-09:00-CS301`.
- **`SpineCard`**: Editorial card layout pattern featuring a 4 px colored left border encoding status or notice category.

### 1.4 References
- IEEE Std 830-1998: IEEE Recommended Practice for Software Requirements Specifications.
- Campus Companion Flutter Scaffold: Original design tokens, data models, and screen specifications.
- Project Source Code & Documentation under `campus_companion_mern/server/` and `campus_companion_mern/client/`.

### 1.5 Overview
Section 2 covers system perspective, user roles, operating environment, constraints, and dependencies. Section 3 details user, communication, and REST API interfaces. Section 4 specifies functional requirements (`FR-1` to `FR-7`). Section 5 defines the six MongoDB schemas. Section 6 states non-functional requirements, followed by the Requirements Traceability Matrix in Section 7 and Appendix A.

---

## 2. Overall Description

### 2.1 Product Perspective
Campus Companion follows a three-tier client-server architecture:
1. **Presentation Layer (`client/`):** React 18 SPA served on port `5173` via Vite, proxying `/api` requests to port `5001`.
2. **Application Layer (`server/`):** Node.js ES Module server with Express 4.21.2 on port `5001`, enforcing JWT authentication, RBAC checks, and Multer file storage.
3. **Data Layer:** MongoDB on `mongodb://127.0.0.1:27017/campus_companion` accessed via Mongoose 8.9.5.

### 2.2 Product Functions Summary
1. **User Authentication:** Bcrypt password login, new account registration, and demo quick-sign-in.
2. **Dashboard Summary:** Daily class count, notice count, assignment count, "Next up" class card, and latest three notices.
3. **Timetable & Reminders:** Mon–Sat schedule, cross-week search, room building/floor lookup, and persisted class reminders (`5`, `10`, `15`, `30` min).
4. **Notices & Events:** Category filter chips, keyword search, attachment downloads, and Faculty/Admin publishing and deletion.
5. **Faculty Directory:** Initials avatars, department/designation/cabin info, search filtering, and `tel:`/`mailto:` links.
6. **Assignments & Submissions:** Deadline urgency calculation, static PDF downloads, student file submissions, and Faculty/Admin creation.

### 2.3 User Classes and Characteristics
| User Class | Role ID | Authorized Operations |
| :--- | :--- | :--- |
| Student | `student` | View all modules, search timetable/notices/faculty, save/delete personal reminders, download PDFs, submit assignment files. |
| Faculty | `faculty` | All Student read/reminder features plus creating timetable slots, posting/deleting notices, and creating/deleting assignments. |
| Administrator | `admin` | Full permissions across all modules including deleting timetable slots and adding faculty directory records. |

### 2.4 Operating Environment & 2.5 Constraints
- **Ports:** Client `5173`, Express API `5001`, MongoDB `27017`.
- **Upload Cap:** Multer restricts file uploads to 10 MB (`10 * 1024 * 1024` bytes) stored in `server/uploads/`.
- **JWT Expiration:** Signed tokens expire after `7d`.
- **CORS:** Restricted to `CLIENT_ORIGIN` (`http://localhost:5173`) with credentials enabled.

### 2.6 Assumptions and Dependencies
- **Server:** `express@^4.21.2`, `mongoose@^8.9.5`, `jsonwebtoken@^9.0.2`, `bcryptjs@^2.4.3`, `multer@^1.4.5-lts.1`, `cors@^2.8.5`, `dotenv@^16.4.7`.
- **Client:** `react@^18.3.1`, `react-dom@^18.3.1`, `react-router-dom@^7.1.1`, `lucide-react@^0.469.0`, `vite@^6.0.6`.

---

## 3. External Interface Requirements

### 3.1 User Interfaces
- **Typography:** `Fraunces` (headings), `IBM Plex Sans` (body/UI), `IBM Plex Mono` (times and relative timestamps).
- **Theme Tokens (`theme.css`):** Light mode (`--paper: #F7F5EF`, `--paper-raised: #FFFFFF`, `--ink: #26272B`, `--ink-soft: #5B5D66`, `--indigo: #1C2541`, `--gold: #C97A2B`, `--teal: #2F6E68`, `--red: #B23A2E`, `--purple: #5B4B8A`, `--line: #E3DFD3`) and Dark mode (`--paper: #14161F`, `--paper-raised: #1B1E2B`, `--ink: #EDEBE2`, `--ink-soft: #9FA3B8`, `--line: #2A2D3D`), persisted in `localStorage` key `cc_theme`.
- **Responsive Breakpoint (`820px`):** Desktop (`>= 820px`) renders a `220px` left indigo sidebar; mobile (`< 820px`) renders a sticky top header and fixed 5-tab bottom bar.

### 3.2 REST API Interface Specification
| Method & Route | Guard | Request Input | Response & Status Codes |
| :--- | :--- | :--- | :--- |
| `GET /api/health` | Public | None | `200`: `{ status: "ok", service: "campus-companion-api" }` |
| `POST /api/auth/register` | Public | `rollOrId`, `name`, `password`, `role`, `branch`, `semester` | `201`: `{ token, user }`; `400` missing fields; `409` duplicate ID |
| `POST /api/auth/login` | Public | `rollOrId`, `password`, `role`, `demo` | `200`: `{ token, user }`; `400` missing ID; `401` invalid login |
| `GET /api/auth/me` | `protect` | Bearer JWT | `200`: `{ user }`; `401` invalid/missing token |
| `GET /api/timetable` | `protect` | `?day=Mon..Sat&q=search` | `200`: Sorted `TimetableSlot[]` |
| `POST /api/timetable` | `protect`, `faculty`/`admin` | `day`, `startTime`, `endTime`, `courseCode`, `courseName`, `room`, `instructor` | `201`: Created slot; `400` invalid; `403` forbidden |
| `DELETE /api/timetable/:id` | `protect`, `admin` | `:id` | `200`: `{ deleted: true }`; `403` forbidden |
| `GET /api/timetable/locations/:room` | `protect` | `:room` | `200`: `{ found: true, building, floor, roomNumber }` or `{ found: false, room }` |
| `GET /api/timetable/reminders` | `protect` | None | `200`: `{ [slotKey]: minutes }` |
| `PUT /api/timetable/reminders/:slotKey` | `protect` | `{ minutes: 5 \| 10 \| 15 \| 30 }` | `200`: Updated map; `400` invalid minutes |
| `DELETE /api/timetable/reminders/:slotKey` | `protect` | `:slotKey` | `200`: Updated map |
| `GET /api/notices` | `protect` | `?category=&q=search` | `200`: `Notice[]` sorted newest first |
| `POST /api/notices` | `protect`, `faculty`/`admin` | `multipart/form-data`: `title`, `body`, `category`, `tag`, `attachment` | `201`: Created notice; `400` missing fields; `403` forbidden |
| `DELETE /api/notices/:id` | `protect`, `faculty`/`admin` | `:id` | `200`: `{ deleted: true }` |
| `GET /api/faculty` | `protect` | `?q=search` | `200`: `Faculty[]` sorted by `name` |
| `POST /api/faculty` | `protect`, `admin` | `name`, `department`, `designation`, `courseTaught`, `cabin`, `email`, `phone` | `201`: Created member; `400` invalid; `403` forbidden |
| `GET /api/assignments` | `protect` | None | `200`: `Assignment[]` sorted by `deadline` ascending |
| `POST /api/assignments` | `protect`, `faculty`/`admin` | `multipart/form-data`: `subjectCode`, `title`, `deadline`, `file` | `201`: Created assignment; `400` missing fields; `403` forbidden |
| `POST /api/assignments/:id/submit` | `protect` | `multipart/form-data`: `submission` | `201`: Updated assignment; `404` not found |
| `DELETE /api/assignments/:id` | `protect`, `faculty`/`admin` | `:id` | `200`: `{ deleted: true }` |
| `GET /api/files/:filename` | Static | `:filename` | `200`: File stream; `404` if missing |

---

## 4. System Features and Functional Requirements

- **FR-1 Authentication & Session (`LoginPage.jsx`, `auth.js`):**
  - `FR-1.1` Demo quick-sign-in normalizes `rollOrId` to uppercase, creates or updates the user role in MongoDB, and issues a 7-day JWT.
  - `FR-1.2` Password login validates against `User.passwordHash` via `bcrypt.compare()`.
  - `FR-1.3` Registration rejects duplicate IDs (`409`) and hashes passwords with 10 salt rounds.
  - `FR-1.4` Startup session check restores state from `cc_token` via `GET /api/auth/me`.
- **FR-2 Dashboard (`DashboardPage.jsx`):**
  - `FR-2.1` Renders greeting with `rollOrId` and local formatted date.
  - `FR-2.2` Fetches Monday slots, notices, and assignments in parallel for 3 stat boxes.
  - `FR-2.3` Displays "Next up" `SpineCard` and top 3 latest notices with navigation actions.
- **FR-3 Timetable, Search, Room Locator, Reminders (`TimetablePage.jsx`, `timetable.js`):**
  - `FR-3.1` Mon–Sat tabbed schedule sorted chronologically.
  - `FR-3.2` Cross-week search dims day tabs (`0.35` opacity) and groups matches by day.
  - `FR-3.3` "View location" modal queries `/api/timetable/locations/:room`.
  - `FR-3.4` "Set reminder" modal persists `5`, `10`, `15`, or `30` min lead times on `User.reminders` and turns the card spine gold.
  - `FR-3.5` Faculty/Admin "Add class" modal creates slots via `POST /api/timetable`.
- **FR-4 Notices (`NoticesPage.jsx`, `notices.js`):**
  - `FR-4.1` Category chips (`All`, `Urgent`, `Exam`, `Academic`, `Placement`, `Cultural`) + keyword search.
  - `FR-4.2` Category color mapping (`Urgent` red, `Exam` indigo, `Academic` teal, `Cultural` purple, `Placement` gold).
  - `FR-4.3` Faculty/Admin notice publishing (with optional file upload) and deletion.
- **FR-5 Faculty Directory (`FacultyPage.jsx`, `faculty.js`):**
  - `FR-5.1` Computed initials avatar (stripping `Dr.`, `Prof.`, `Ms.`, `Mr.`) with department, designation, course, and cabin.
  - `FR-5.2` Real-time search and direct `tel:` / `mailto:` actions.
  - `FR-5.3` Admin "Add faculty" modal.
- **FR-6 Assignments (`AssignmentsPage.jsx`, `assignments.js`):**
  - `FR-6.1` Urgency badges: `<= 24h` Urgent (red), `<= 4d` Soon (gold), `> 4d` On track (teal).
  - `FR-6.2` PDF downloads via `/api/files/:filename`.
  - `FR-6.3` Student file upload modal posting to `/api/assignments/:id/submit`.
  - `FR-6.4` Faculty/Admin assignment creation modal and submission count display.
- **FR-7 Automatic Startup Seeding (`seedData.js`):**
  - `FR-7.1` `seedIfEmpty()` seeds empty collections on startup and generates 5 sample PDFs in `server/uploads/`.
  - `FR-7.2` `npm run seed` executes `seedIfEmpty({ force: true })`.

---

## 5. Database Schema (6 Mongoose Models)

1. **`User` (`users`):** `rollOrId` (String, req, unique, trim, uppercase), `name` (String, req, trim), `passwordHash` (String, req), `role` (`student|faculty|admin`, def `student`), `branch` (def `CSE`), `semester` (def `5`), `reminders` (`Map<Number>`, def `{}`), `timestamps`.
2. **`TimetableSlot` (`timetableslots`):** `day` (`Mon..Sat`, req), `startTime` (req), `endTime` (req), `courseCode` (req, trim), `courseName` (req, trim), `room` (req, trim), `instructor` (req, trim), `branch` (def `CSE`), `semester` (def `5`), virtual `slotKey`, `timestamps`.
3. **`RoomLocation` (`roomlocations`):** `room` (req, unique, trim), `building` (req, trim), `floor` (req, trim), `roomNumber` (req, trim), `timestamps`.
4. **`Notice` (`notices`):** `title` (req, trim), `body` (req, trim), `category` (`Academic|Exam|Cultural|Placement|Urgent`, def `Academic`), `tag` (def `All branches`, trim), `attachmentUrl` (def `null`), `timestamp` (Date, def `Date.now`), `createdBy` (def `Admin`), `timestamps`.
5. **`Faculty` (`faculties`):** `name`, `department`, `designation`, `courseTaught`, `cabin`, `email`, `phone` (all String, req, trim), `timestamps`.
6. **`Assignment` (`assignments`):** `subjectCode` (req, trim), `title` (req, trim), `deadline` (Date, req), `fileName` (req, trim), `fileUrl` (def `null`), `createdBy` (def `Faculty`), `submissions` (`[{ studentRoll, fileName, fileUrl, submittedAt }]`, `_id: false`), `timestamps`.

---

## 6. Non-Functional Requirements
- **NFR-1 Security:** Bcrypt hashing (10 rounds); HTTP `401` on invalid/missing JWT; HTTP `403` on unauthorized role; `passwordHash` omitted from responses.
- **NFR-2 Performance:** Vite production build bundles 1,599 modules in 2.65 s; instant client-side search filtering.
- **NFR-3 Reliability:** Central Express error middleware returns structured JSON error payloads; startup seeding ensures baseline availability.
- **NFR-4 Usability:** Backdrop-dismissible modals, clearable search bars, persistent Light/Dark mode, and toast feedback.
- **NFR-5 Maintainability:** Modular separation of models, middleware, routes, API client, context, reusable UI components, and page views.

---

## 7. Requirements Traceability Matrix (RTM)
| Requirement ID | Description | Backend Module | Frontend Module |
| :--- | :--- | :--- | :--- |
| FR-1.1 – FR-1.4 | Auth, Demo Mode, Registration, Session | `routes/auth.js`, `middleware/auth.js` | `LoginPage.jsx`, `AppContext.jsx` |
| FR-2.1 – FR-2.3 | Dashboard Stats, Next Class, Latest Notices | `timetable.js`, `notices.js`, `assignments.js` | `DashboardPage.jsx` |
| FR-3.1 – FR-3.5 | Timetable, Week Search, Locations, Reminders | `routes/timetable.js`, `RoomLocation.js` | `TimetablePage.jsx` |
| FR-4.1 – FR-4.3 | Notice Filters, Attachments, Post/Delete | `routes/notices.js`, `middleware/upload.js` | `NoticesPage.jsx` |
| FR-5.1 – FR-5.3 | Faculty Search, Call/Mail, Admin Add | `routes/faculty.js`, `Faculty.js` | `FacultyPage.jsx` |
| FR-6.1 – FR-6.4 | Assignments, Urgency, Download, Submit | `routes/assignments.js`, `Assignment.js` | `AssignmentsPage.jsx` |
| FR-7.1 – FR-7.2 | Startup Auto-Seed & Sample PDFs | `seed/seedData.js`, `runSeed.js` | N/A |

---

## Appendix A: Seeded Dataset and Evaluation Credentials
Default password for all seeded accounts: `password123`.
- **Users (3):** `21CS1042` (Student, Aarav Sharma), `FAC101` (Faculty, Dr. A. Mehta), `ADM001` (Admin, Campus Admin).
- **Timetable Slots (17):** Mon (4), Tue (3), Wed (3), Thu (3), Fri (3), Sat (1).
- **Room Locations (7):** Room 214, Room 210, Room 108, Lab 1, Lab 2, Lab 3, Seminar Hall.
- **Notices (5):** Exam datesheet (`datesheet.pdf`), Rain advisory (`Urgent`), TCS drive (`Placement`), Aarohan 2026 (`Cultural`), DBMS manual (`Academic`).
- **Faculty (6):** Dr. A. Mehta, Prof. R. Iyer, Dr. P. Rao, Dr. V. Shah, Prof. N. Kulkarni, Ms. K. Bose.
- **Assignments (4):** CS301 (`bst_assignment.pdf`), CS305 (`scheduling_report.pdf`), CS303 (`srs_template.pdf`), MA204 (`problemset4.pdf`).
