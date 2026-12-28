# ADCMS — Automated Dues Clearance Management System

> Full-stack web application that digitizes college student no-dues clearance across **Student**, **Faculty & Department Staff**, **HOD**, **Principal**, and **Admin** portals with parallel approvals, Excel bulk processing, and automated PDF certificate generation.

![ADCMS Admin Dashboard](docs/admin-dashboard.png)

---

## Key Features

- **5 Role-Based Dashboards (RBAC):**
  - **Student:** Submit exam/exit clearance requests, track real-time approval status across departments, and download verified PDF No-Due Clearance Certificates.
  - **Faculty & Department Staff** (*Library, Finance, Transport, Faculty*): Approve or reject requests with remarks individually, or process large batches via Excel upload.
  - **HOD:** Manage academic sessions, enroll students, assign faculty/subject roles, and provide departmental final sign-off.
  - **Principal:** Monitor institution-wide clearance progress and review final clearances.
  - **Admin:** Manage user accounts, academic sessions, system health overview, and configuration.
- **Parallel Clearance Workflow:** Department verifications run concurrently instead of sequential paper routing.
- **Bulk Excel Import:** Ready-to-use templates in [`docs/templates/`](docs/templates/) for bulk clearance status updates (`clearance_template.xlsx`) and faculty assignments (`faculty_assignment_template.xlsx`).
- **Automated PDF Certificates:** Generates formatted No-Due Clearance Certificates via `pdfkit` once all required approvals are completed.
- **Security & Reliability:** JWT authentication, `bcrypt` password hashing, `helmet` security headers, Zod schema validation, and React Error Boundary fallback recovery.
- **Quick Demo Access:** One-click demo account selector built into the login page for exploring every role immediately.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | TypeScript, React 19, Vite, Tailwind CSS v4, Zustand, React Router |
| **Backend** | Node.js, Express, JWT, bcryptjs, Helmet, Multer, Zod |
| **Database** | Prisma ORM, SQLite (`better-sqlite3`) |
| **Documents** | PDFKit (clearance certificates), SheetJS `xlsx` (Excel imports) |
| **CI** | GitHub Actions (`tsc --noEmit` + `vite build`) |

---

## Getting Started

### Prerequisites
- **Node.js** 20+ and **npm**

### Local Setup

```bash
git clone https://github.com/NithikDharshanR/ADCMS.git
cd ADCMS
npm install
cp .env.example .env
# Update JWT_SECRET in .env to a strong secret before production use
npm run dev
```

Open **`http://localhost:3000/`**. The SQLite database (`database.sqlite`) initializes and seeds automatically on first run.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the unified Express + Vite dev server on port `3000` |
| `npm run build` | Generate Prisma client and build the production frontend bundle |
| `npm run lint` | Run TypeScript typechecking (`tsc --noEmit`) |
| `npm test` | Run Jest test suite |

---

## Demo Accounts

All seeded accounts share the default password: **`Password@123`** *(click any role in the **Quick Demo Accounts** panel on `/login` to auto-fill)*:

| Role | Email |
| :--- | :--- |
| Student | `student.a@college.edu` |
| Faculty | `faculty.cs1@college.edu` |
| Library Staff | `library.staff@college.edu` |
| Finance Staff | `finance.staff@college.edu` |
| Transport Staff | `transport.staff@college.edu` |
| HOD | `hod.cs@college.edu` |
| Principal | `principal@college.edu` |
| Admin | `admin@college.edu` |

---

## Project Structure

```text
├── .github/workflows/ci.yml   # GitHub Actions typecheck & build pipeline
├── docs/
│   ├── admin-dashboard.png    # Dashboard preview screenshot
│   └── templates/             # Sample Excel bulk upload templates
├── prisma/schema.prisma       # Prisma ORM schema
├── server.ts                  # Express + Vite unified entry point
└── src/
    ├── components/            # Layout, ErrorBoundary, ProtectedRoute, UI kit
    ├── config/                # SQLite initialization, seed data, Prisma client
    ├── controllers/           # REST API controllers
    ├── middleware/            # Auth, RBAC, and error middleware
    ├── pages/                 # Landing, Login, and 5 role-based dashboards
    ├── routes/                # Express API route definitions
    ├── services/              # Backend & frontend API services
    ├── store/                 # Zustand auth store
    └── utils/                 # Excel parser & PDF certificate generator
```

---

## License

MIT License — see [LICENSE](LICENSE).
