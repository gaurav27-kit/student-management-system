# Student Management System

A full-stack, responsive **Student Management System** with secure HTTP-only cookie authentication, a public landing page, registration & login flows, real-time dashboard analytics, and complete student CRUD backed by **MySQL** and **Prisma ORM**.

---

## Features

- **Public Landing Page (`/`):** Modern hero section, project introduction, key feature highlights, and **Login** / **Get Started** navigation.
- **Secure Authentication (`/register`, `/login`):**
  - User registration with `bcryptjs` password hashing and duplicate email prevention (`409 Conflict`).
  - Login credential verification issuing signed JWT tokens stored in **HTTP-only cookies** (`sms_token`).
  - Protected routes (`ProtectedRoute`) and automatic session persistence via `GET /api/auth/me`.
  - Logout endpoint clearing the HTTP-only cookie and returning users to the landing page.
- **Dashboard Analytics (`/dashboard`):** Displays total, active, and graduated student counts, department count, proportional department & enrollment status breakdowns, and recent admissions.
- **Students Directory (`/students`):** Responsive desktop table and mobile card view with debounced search (name, email, roll number) plus department and status filters.
- **Add & Edit Student Forms (`/students/new`, `/students/:id/edit`):** Reusable validated forms covering all 12 student fields with client-side validation and backend field-level error highlighting.
- **Student Details & Delete Confirmation (`/students/:id`):** Detailed student profile view with safe deletion confirmation modal.

---

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, React Router v7, Axios, Lucide Icons
- **Backend:** Node.js, Express.js, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, Zod
- **Database & ORM:** MySQL Server + Prisma ORM (`@prisma/client`)

---

## Project Structure

```text
student-management-system/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       │   └── db.js
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── dashboardController.js
│       │   └── studentController.js
│       ├── middleware/
│       │   ├── authMiddleware.js
│       │   └── errorHandler.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── dashboardRoutes.js
│       │   └── studentRoutes.js
│       └── validators/
│           ├── authValidator.js
│           └── studentValidator.js
└── frontend/
    ├── .env.example
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── vercel.json
    ├── vite.config.js
    ├── public/
    │   └── _redirects
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── AlertBanner.jsx
        │   ├── ConfirmDeleteModal.jsx
        │   ├── EmptyState.jsx
        │   ├── Layout.jsx
        │   ├── LoadingSpinner.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── PublicRoute.jsx
        │   ├── StatCard.jsx
        │   ├── StatusBadge.jsx
        │   └── StudentForm.jsx
        ├── constants/
        │   └── studentOptions.js
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        │   ├── AddStudentPage.jsx
        │   ├── DashboardPage.jsx
        │   ├── EditStudentPage.jsx
        │   ├── LandingPage.jsx
        │   ├── LoginPage.jsx
        │   ├── RegisterPage.jsx
        │   ├── StudentDetailsPage.jsx
        │   └── StudentsListPage.jsx
        └── services/
            └── api.js
```

---

## Prerequisites

- **Node.js** v18 or higher (`node -v`)
- **npm** v9 or higher (`npm -v`)
- **MySQL Server** (8.0+ recommended) and **MySQL Workbench**

---

## Local Setup & Installation

### 1. Create the Database in MySQL Workbench

1. Open **MySQL Workbench** and connect to your local MySQL Server (`localhost:3306`).
2. Run:
   ```sql
   CREATE DATABASE IF NOT EXISTS student_management;
   ```
3. Confirm `student_management` appears under **Schemas** in the Navigator panel.

### 2. Configure Backend & Run Prisma Migrations

1. Navigate to `backend/` and install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Create `backend/.env` from `backend/.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Update `backend/.env` with your MySQL credentials and a strong random `JWT_SECRET` (URL-encode special characters like `@`, `#`, `:`, or `/` in your password):
   ```env
   PORT=5000
   DATABASE_URL="mysql://YOUR_MYSQL_USER:YOUR_MYSQL_PASSWORD@localhost:3306/student_management"
   CLIENT_URL="http://localhost:5173"
   JWT_SECRET="replace_with_a_long_random_secret_key"
   JWT_EXPIRES_IN="7d"
   ```
4. Generate Prisma Client and apply all migrations (`students` and `auth_users` tables):
   ```bash
   npx prisma generate
   npx prisma migrate dev
   ```
5. Refresh **Schemas → student_management → Tables** in MySQL Workbench to confirm `students`, `auth_users`, and `_prisma_migrations` exist.
6. Start the backend server:
   ```bash
   npm run dev
   ```
   The API runs at `http://localhost:5000`.

### 3. Configure & Start Frontend

1. Open a new terminal, navigate to `frontend/`, and install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Create `frontend/.env` from `frontend/.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Confirm `frontend/.env` contains:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
4. Start the Vite dev server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | Express server port | `5000` |
| `DATABASE_URL` | MySQL connection string for Prisma | `mysql://root:password@localhost:3306/student_management` |
| `CLIENT_URL` | Allowed CORS origin(s), comma-separated | `http://localhost:5173` or `https://your-app.vercel.app` |
| `JWT_SECRET` | Secret key used to sign & verify JWT tokens | Long random 32+ byte hex string |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |
| `NODE_ENV` | Set to `production` in cloud hosting for `Secure; SameSite=None` cookies | `production` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_API_URL` | Backend REST API base URL | `http://localhost:5000/api` |

> **Security Note:** `.env` and `.env.*` files are excluded in root, `backend/`, and `frontend/` `.gitignore` files. Never commit `.env` credentials or `JWT_SECRET` to GitHub.

---

## Authentication & API Documentation

Base URL: `http://localhost:5000/api`

### Authentication Flow

1. `POST /api/auth/register` validates input with Zod, hashes the password with `bcryptjs` (12 salt rounds), saves the user in `auth_users`, signs a JWT, and sets an **HTTP-only cookie** (`sms_token`).
2. `POST /api/auth/login` verifies credentials with `bcrypt.compare` and sets a fresh HTTP-only `sms_token` cookie.
3. `GET /api/auth/me` verifies the cookie via `authMiddleware` and returns the safe user profile (`id`, `fullName`, `email`, `createdAt` — never `passwordHash`).
4. `POST /api/auth/logout` clears the HTTP-only cookie.
5. All `/api/students/*` and `/api/dashboard/*` routes require a valid `sms_token` cookie (returning `401 Unauthorized` when missing or invalid). `/api/health` remains public.

### Endpoints Summary

| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | No | Health check |
| `POST` | `/api/auth/register` | No | Register account & set HTTP-only JWT cookie |
| `POST` | `/api/auth/login` | No | Authenticate user & set HTTP-only JWT cookie |
| `POST` | `/api/auth/logout` | No | Clear HTTP-only JWT cookie |
| `GET` | `/api/auth/me` | Yes | Return currently authenticated user |
| `GET` | `/api/students` | Yes | List students (`?search=`, `?department=`, `?status=`) |
| `GET` | `/api/students/:id` | Yes | Fetch student by UUID |
| `POST` | `/api/students` | Yes | Create student |
| `PUT` | `/api/students/:id` | Yes | Update student by UUID |
| `DELETE` | `/api/students/:id` | Yes | Delete student by UUID |
| `GET` | `/api/dashboard/stats` | Yes | Fetch totals, department/status breakdowns & recent students |

### HTTP Status Codes

- `200 OK` — Successful read, update, delete, login, or logout
- `201 Created` — Account or student created
- `400 Bad Request` — Zod validation error, invalid UUID format, or malformed JSON
- `401 Unauthorized` — Missing/invalid/expired auth cookie or wrong login credentials
- `403 Forbidden` — Disallowed CORS origin
- `404 Not Found` — Student record or route not found
- `409 Conflict` — Duplicate account email, student email, or roll number
- `500 Internal Server Error` — Unexpected server error

---

## Free Deployment Guide (Vercel + Render + Managed MySQL)

All providers below offer **no-credit-card-required free tiers**:

### 1. Database — **TiDB Cloud Starter** (MySQL-Compatible)
> *Note: Free MySQL tiers on providers such as Aiven have been discontinued. **TiDB Cloud Starter** offers 5 GiB row storage and 50M Request Units/month free with no credit card and speaks the MySQL wire protocol. (**Clever Cloud DEV** is an alternative small free Percona MySQL sandbox.)*

- Create a **Starter** cluster at [TiDB Cloud](https://tidbcloud.com/) and create database `student_management`.
- Copy the MySQL connection string on port `4000` and append `?sslaccept=strict`:
  ```env
  mysql://USERNAME:PASSWORD@HOST:4000/student_management?sslaccept=strict
  ```
- **Limitation:** Dormant starter clusters may pause after inactivity and wake automatically on connection; public access requires TLS (`?sslaccept=strict`).

### 2. Backend — **Render (Free Web Service)**
- Connect your GitHub repository to [Render](https://render.com/) using the **Free** plan (750 instance-hours/month, no credit card):
  - **Root Directory:** `backend`
  - **Build Command:** `npm install && npx prisma migrate deploy`
  - **Start Command:** `npm start`
- Set Environment Variables in Render:
  - `NODE_ENV` = `production` *(required so HTTP-only cookies are issued with `Secure; SameSite=None`)*
  - `DATABASE_URL` = your TiDB Cloud connection string (`...?sslaccept=strict`)
  - `JWT_SECRET` = strong random secret key
  - `JWT_EXPIRES_IN` = `7d`
  - `CLIENT_URL` = your deployed Vercel URL (e.g., `https://your-app.vercel.app`)
- **Limitation:** Spins down after 15 minutes of inactivity (~30–50s cold start on first request).

### 3. Frontend — **Vercel (Hobby Plan)**
- Import your GitHub repository in [Vercel](https://vercel.com/) (free Hobby plan, no credit card):
  - **Root Directory:** `frontend`
  - **Build Command:** `npm run build`
  - **Output Directory:** `dist`
- Set Environment Variable:
  - `VITE_API_URL` = `https://your-backend.onrender.com/api`
- SPA routing fallback is preconfigured in [frontend/vercel.json](file:///c:/Development/Projects/student-management-system/frontend/vercel.json) (and [frontend/public/_redirects](file:///c:/Development/Projects/student-management-system/frontend/public/_redirects) for Netlify).
- **Important Cross-Origin Cookie Note:** Because Vercel (`*.vercel.app`) and Render (`*.onrender.com`) are different domains, `SameSite=None; Secure; HttpOnly` cookies are used in production. If a user enables strict third-party cookie blocking in their browser (e.g., Safari ITP), allow site cookies or serve frontend and `/api` under the same custom domain.

---

## Final Internship Submission & Testing Checklist

- [ ] Public Landing Page (`/`) renders cleanly with Login and Get Started buttons
- [ ] Registration (`/register`) validates inputs, prevents duplicate emails (`409`), hashes passwords in `auth_users`, and sets HTTP-only cookie
- [ ] Login (`/login`) handles invalid credentials (`401`) and redirects to `/dashboard` on success
- [ ] Refreshing `/dashboard` or `/students` preserves authentication via `GET /api/auth/me`
- [ ] Unauthenticated requests to `/dashboard`, `/students`, `/api/students`, and `/api/dashboard/stats` redirect to `/login` or return `401`
- [ ] Logged-in user's name appears in the dashboard layout and Logout clears the cookie and redirects to `/`
- [ ] Student CRUD (Add, View, Edit, Delete with confirmation), search, department/status filters, and dashboard statistics work end-to-end with MySQL
- [ ] `.env` files are ignored by Git and never committed (`git status` verified)

### Recommended Screenshots to Capture
1. **Landing Page (`/`):** Hero section and 4 feature cards.
2. **Registration & Login Pages (`/register`, `/login`):** Form validation and sign-in screen.
3. **Dashboard (`/dashboard`):** Populated KPI cards, department/status breakdowns, and user name + logout button.
4. **Students Listing & Filters (`/students`):** Search and department/status filter controls.
5. **Add / Edit Student & Student Details (`/students/:id`):** Form and profile view.
6. **Delete Confirmation Modal & Mobile Responsive View:** Confirmation dialog and mobile card/drawer layout.
7. **MySQL Workbench:** `students` and `auth_users` tables showing persisted rows (with `password_hash` stored as a bcrypt hash).
