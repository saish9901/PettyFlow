# PettyFlow 🚀

**One-click payroll management for small businesses (≤10 employees)**

---

## Tech Stack

- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT auth, PDFKit
- **Frontend**: React (Vite), Tailwind CSS v4, React Router, Axios

---

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB running locally (`mongodb://127.0.0.1:27017`)

### 1. Backend

```bash
# From project root
npm install        # Already done
npm run dev        # Starts Express on http://localhost:5000
```

The backend `.env` file is pre-configured. Update `MONGO_URI` and `JWT_SECRET` as needed.

### 2. Frontend

```bash
cd frontend
npm install        # Already done
npm run dev        # Starts Vite on http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Features

| Feature | Description |
|---|---|
| 🔐 Auth | JWT-based register/login |
| 👥 Employees | Full CRUD, active/inactive toggle, bank details |
| 📅 Attendance | Monthly calendar, click-to-cycle status (P/A/PL/H), bulk save |
| ⏱ Overtime | Per-employee monthly overtime, auto or manual rate |
| 💰 Adjustments | Flexible bonuses & deductions per employee per month |
| 🧮 Payroll Engine | One-click generation with full formula breakdown |
| 📄 Payslips | Downloadable PDF with full salary breakdown |
| 📊 Dashboard | Stats overview + quick generate |

---

## Payroll Formula

```
finalSalary = baseSalary
            - unpaidLeaveDeductions
            + overtimePay
            + bonuses
            - deductions
```

Where:
- `perDaySalary = monthlySalary / workingDays` (Mon–Sat = 26 days)
- `hourlyRate = monthlySalary / (workingDays × 8)`

---

## API Endpoints

```
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me

GET/POST       /api/employees
PUT/DELETE     /api/employees/:id

POST /api/attendance          (bulk save)
GET  /api/attendance?month=   (all employees)
GET  /api/attendance/:empId

POST /api/overtime
GET  /api/overtime?month=

POST /api/adjustments
GET  /api/adjustments?month=
DELETE /api/adjustments/:id

POST /api/payroll/generate
GET  /api/payroll/:month
GET  /api/payroll/:month/:employeeId/payslip
```

---

## Project Structure

```
pettyFlow/
├── backend/
│   ├── controllers/   # Auth, Employees, Attendance, Overtime, Adjustments, Payroll
│   ├── models/        # User, Employee, Attendance, Overtime, Adjustment, Payroll
│   ├── routes/        # Express routers
│   ├── middleware/    # JWT auth middleware
│   ├── services/      # payrollService.js – core calculation logic
│   └── server.js
├── frontend/
│   └── src/
│       ├── pages/     # Dashboard, Employees, Attendance, Adjustments, Payroll
│       ├── components/# Layout (sidebar)
│       ├── context/   # AuthContext
│       └── services/  # api.js (Axios)
├── package.json       # Backend deps + scripts
└── README.md
```
