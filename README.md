# PayFlow 🚀

**Payroll management for small businesses — built with the MERN stack**

Live: [payflow-frontend-hton.onrender.com](https://payflow-frontend-hton.onrender.com)

---

## Tech Stack

- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT auth, PDFKit
- **Frontend**: React (Vite), Tailwind CSS v4, React Router, Axios, boneyard-js

---

## Getting Started (Local)

### Prerequisites

- Node.js v18+
- MongoDB running locally (`mongodb://127.0.0.1:27017`)

### 1. Backend

```bash
npm install
npm run dev        # http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

---

## Features

| Feature | Description |
|---|---|
| 🔐 Auth | JWT-based register/login for companies and employees |
| 👥 Employees | Full CRUD, active/inactive toggle, bank details |
| 📅 Attendance | Monthly calendar, click-to-cycle status (P/A/PL/H), bulk save |
| ⏱ Overtime | Per-employee monthly overtime hours, auto or manual rate |
| 💰 Adjustments | Flexible bonuses & deductions per employee per month |
| 🧮 Payroll Engine | One-click generation with pro-rated salary for mid-cycle joiners |
| 📄 Payslips | Downloadable PDF with full salary breakdown |
| 📊 Dashboard | Stats overview + payroll summary |
| ⚙️ Settings | Configure salary cycle, working days, statutory deductions |
| 📱 Employee Portal | Mobile-optimized dashboard for daily attendance marking |
| 💀 Skeleton Loading | boneyard-js shimmer screens on all data-fetching pages |

---

## Payroll Formula

```
finalSalary = baseSalary
            - unpaidLeaveDeductions
            + overtimePay
            + bonuses
            - deductions
            - taxAmount
            - pfAmount
            - professionalTax
```

- `perDaySalary = monthlySalary / workingDays`
- `hourlyRate = monthlySalary / (workingDays × workingHoursPerDay)`
- Pro-rating applied automatically for mid-cycle joiners

---

## API Endpoints

```
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me

GET/POST       /api/employees
PUT/DELETE     /api/employees/:id

POST /api/attendance          (bulk save)
GET  /api/attendance?month=
GET  /api/attendance/:empId

POST /api/overtime
GET  /api/overtime?month=

POST /api/adjustments
GET  /api/adjustments?month=
DELETE /api/adjustments/:id

POST /api/payroll/generate
GET  /api/payroll/:month
GET  /api/payroll/:month/:employeeId/payslip  (PDF download)

GET/PUT /api/company-settings

POST /api/employee-auth/login
GET  /api/employee-data/me
GET  /api/employee-data/attendance/:month
POST /api/employee-data/attendance
GET  /api/employee-data/payslip/:month
GET  /api/employee-data/payroll-months
```

---

## Project Structure

```
payFlow/
├── backend/
│   ├── controllers/   # Auth, Employees, Attendance, Overtime, Adjustments, Payroll, Settings
│   ├── models/        # User, Employee, Attendance, Overtime, Adjustment, Payroll, CompanySettings
│   ├── routes/        # Express routers
│   ├── middleware/    # JWT auth middleware
│   ├── services/      # payrollService.js – core calculation logic
│   └── server.js
├── frontend/
│   └── src/
│       ├── pages/           # Dashboard, Employees, Attendance, Payroll, Settings
│       │   └── employee/    # EmployeeDashboard, MobileEmployeeDashboard, Login
│       ├── components/      # Skeletons, Layout, Portal
│       ├── context/         # AuthContext, EmployeeAuthContext
│       └── services/        # api.js (Axios)
├── package.json
└── README.md
```

---

## Deployment

Hosted on [Render.com](https://render.com) with MongoDB Atlas.

| Service | URL |
|---|---|
| Frontend | `https://payflow-frontend-hton.onrender.com` |
| Backend | `https://payflow-backend-i89k.onrender.com` |

**Required env vars:**

Backend: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRE`, `FRONTEND_URL`, `NODE_ENV`

Frontend: `VITE_API_URL`
