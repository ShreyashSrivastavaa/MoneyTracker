# 💰 Money Tracker / Khata Book (Kirana Store Style)

A modern, full-stack Ledger & Expense Tracking web application built specifically for Kirana Stores, Small Businesses, and Personal Finance tracking.

---

## 🌟 Key Features

1. **Kirana / Khata Book Ledger Style**:
   - 🟢 **Mujhe Mile (Received / Jama / Cash-In)**
   - 🔴 **Maine Diye (Paid / Udhar / Kharcha / Cash-Out)**
   - 🔵 **Net Balance (Bacha Hua Paisa)**
2. **Authentication & Security**:
   - JWT-based authentication
   - Password hashing with Bcrypt
   - Secure profile & custom Store / Business name support
3. **Transaction Management (CRUD)**:
   - Quick Add modal with amount, date, category presets, and customer/vendor note
   - Live Search & Filtering (by type, category, date range)
   - Edit and Delete existing entries with safety confirmations
4. **Extended Analytics & Reports**:
   - 📊 Monthly Cash Flow comparison bar chart
   - 🥧 Category-wise expense breakdown with visual progress meters
   - 📥 **Export to CSV** for offline backup / accounting
5. **Responsive & Modern UI**:
   - Tailwind CSS with smooth transitions and responsive mobile FABs
   - Interactive feedback & celebratory effects (Confetti on payments received)

---

## 🛠️ Tech Stack

- **Frontend**: React 18 (Vite) + Tailwind CSS + Lucide Icons + Axios
- **Backend**: Node.js + Express.js
- **Database & ORM**: PostgreSQL + Prisma ORM
- **Auth**: JSON Web Tokens (JWT) + Bcrypt.js

---

## 📂 Project Structure

```
MoneyTracker/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma         # Database schema (User & Transaction models)
│   ├── src/
│   │   ├── config/db.js          # Prisma Client
│   │   ├── controllers/          # Auth, Transaction & Dashboard controllers
│   │   ├── middleware/           # JWT auth middleware
│   │   ├── routes/               # REST API endpoints
│   │   └── server.js             # Express app entry
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/           # Navbar, StatCards, Modals, Tables, Charts
│   │   ├── context/              # AuthContext (state, login, signup, logout)
│   │   ├── pages/                # Login, Signup, Dashboard
│   │   ├── services/api.js       # Axios client with interceptors
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── tailwind.config.js
│   └── package.json
└── package.json                  # Root runner scripts
```

---

## 🚀 Quick Setup & Run Instructions

### 1. Prerequisites
- **Node.js**: v18+ installed
- **PostgreSQL**: Local PostgreSQL running OR free cloud PostgreSQL (e.g. [Neon.tech](https://neon.tech), [Supabase](https://supabase.com))

---

### 2. Backend Setup

1. Go to `backend` directory:
   ```bash
   cd backend
   npm install
   ```

2. Configure your `.env` file:
   ```env
   PORT=5000
   NODE_ENV=development
   DATABASE_URL="postgresql://postgres:your_password@localhost:5432/moneytracker?schema=public"
   JWT_SECRET="your_secure_jwt_secret_key"
   JWT_EXPIRES_IN="7d"
   CORS_ORIGIN="http://localhost:5173"
   ```

3. Push Prisma schema to your PostgreSQL database:
   ```bash
   npm run prisma:generate
   npm run prisma:push
   ```

4. Start backend development server:
   ```bash
   npm run dev
   ```
   Backend will run on `http://localhost:5000` (Health Check: `http://localhost:5000/api/health`).

---

### 3. Frontend Setup

1. Open a new terminal and go to `frontend` directory:
   ```bash
   cd frontend
   npm install
   ```

2. Start frontend development server:
   ```bash
   npm run dev
   ```
   Frontend will run on `http://localhost:5173`.

---

## 📡 API Reference

### Auth Endpoints
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/signup` | Register new user / store owner |
| `POST` | `/api/auth/login` | Login and obtain JWT token |
| `GET` | `/api/auth/me` | Fetch authenticated user profile |

### Transaction Endpoints (Requires `Authorization: Bearer <token>`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/transactions` | Fetch filtered & paginated transactions |
| `POST` | `/api/transactions` | Create new transaction (`PAID` / `RECEIVED`) |
| `GET` | `/api/transactions/:id` | Get transaction by ID |
| `PUT` | `/api/transactions/:id` | Update transaction |
| `DELETE` | `/api/transactions/:id` | Delete transaction |
| `GET` | `/api/transactions/export/csv` | Download transactions as CSV |

### Dashboard Endpoint
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/dashboard` | Summary metrics, category breakdown & monthly trends |
