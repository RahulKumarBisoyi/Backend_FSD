# Expense & Budget Tracker (MERN Stack)

A full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** Expense & Budget Tracker (**LedgerFlow**) built as the FSD Training Capstone Project.

## Live Deployment Link

- **Live App URL:** _Pending deployment (to be updated after hosting on Render / Vercel + MongoDB Atlas)_
- **GitHub Repository:** https://github.com/RahulKumarBisoyi/Backend_FSD/tree/main/Assignments/Expense_Budget_Tracker

## Core Features

- **User Authentication:** JWT-based registration, login, and protected routes with bcrypt password hashing.
- **Expense & Income Tracking:** Create, edit, delete, and categorize transactions with payment methods and notes.
- **Multi-Criteria Filtering:** Filter transactions by type (`income`/`expense`), category, search text, and date range, plus sorting, pagination, and RFC 4180 CSV export.
- **Monthly Budgets:** Set monthly category spending limits and track progress with near-limit and over-budget alerts.
- **Interactive Analytics:** Interactive SVG category breakdown donut chart and monthly income vs. expense trend bar chart.
- **Responsive & Accessible UI:** Light/dark theme tokens, keyboard-accessible modal dialogs, responsive stacked tables, and toast notifications.

## Tech Stack

- **Database:** MongoDB & Mongoose
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `cors`
- **Frontend:** React 19 (Vite), React Router v7, Axios, Lucide React, custom interactive SVG charts

## API Endpoints

All `/api/expenses`, `/api/budgets`, `/api/analytics`, and `/api/auth/me` routes require an `Authorization: Bearer <token>` header.

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check (`status`, `service`, `timestamp`) |
| `POST` | `/api/auth/register` | Public | Register a new user and return JWT + profile |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT + profile |
| `GET` | `/api/auth/me` | Protected | Fetch authenticated user profile |
| `PATCH` | `/api/auth/me` | Protected | Update display name or preferred currency |
| `GET` | `/api/expenses/categories` | Protected | List default expense/income categories & payment methods |
| `GET` | `/api/expenses` | Protected | Paginated list with `search`, `type`, `category`, `startDate`, `endDate`, `sortBy`, `sortOrder` |
| `GET` | `/api/expenses/export` | Protected | Download filtered transactions as CSV attachment |
| `POST` | `/api/expenses` | Protected | Create a new income or expense transaction |
| `GET` | `/api/expenses/:id` | Protected | Get a single transaction (ownership checked) |
| `PUT` / `PATCH` | `/api/expenses/:id` | Protected | Update a transaction (ownership checked) |
| `DELETE` | `/api/expenses/:id` | Protected | Delete a transaction (ownership checked) |
| `GET` | `/api/budgets` | Protected | Get monthly category budgets with spent/remaining/status |
| `POST` | `/api/budgets` | Protected | Create or update a category budget for a month/year |
| `PUT` / `PATCH` | `/api/budgets/:id` | Protected | Update a budget limit by ID |
| `DELETE` | `/api/budgets/:id` | Protected | Delete a budget by ID |
| `GET` | `/api/analytics/summary` | Protected | Monthly overview, category breakdown, trend, and recent items |

## Local Development

1. **Install dependencies** from `Assignments/Expense_Budget_Tracker`:
   ```bash
   npm run install:all
   ```
2. **Configure environment variables:**
   - Copy `server/.env.example` to `server/.env` and set `MONGO_URI` and `JWT_SECRET`.
   - Copy `client/.env.example` to `client/.env` (optional in local dev since Vite proxies `/api` to `http://localhost:5000`).
3. **Seed demo data (optional):**
   ```bash
   npm run seed
   ```
   Creates demo user `demo@expensetracker.dev` / `Demo@1234` with sample transactions and monthly budgets.
4. **Start both server and client:**
   ```bash
   npm run dev
   ```
5. **Run verification suite (backend tests + frontend lint + production build):**
   ```bash
   npm test
   ```

## Hosting Instructions

### Option A: Unified Deployment on Render (`render.yaml`)

1. Provision a free cluster on **MongoDB Atlas** and copy your connection string (`MONGO_URI`).
2. Create a new **Blueprint** or **Web Service** on **Render** pointing to this repository (`render.yaml` is pre-configured at `Assignments/Expense_Budget_Tracker/render.yaml`).
3. Set the required environment variables in Render:
   - `MONGO_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: Auto-generated or a long random string
   - `CLIENT_URL`: Your Render service URL (e.g., `https://expense-budget-tracker.onrender.com`)
   - `SERVE_CLIENT`: `true` (serves `client/dist` directly from Express)
4. Once deployed, update the **Live App URL** at the top of this README.

### Option B: Split Hosting (Vercel Frontend + Render API)

1. Deploy `server/` on **Render** with `SERVE_CLIENT=false` and `CLIENT_URL=https://<your-vercel-app>.vercel.app`.
2. Deploy `client/` on **Vercel** (`client/vercel.json` handles SPA rewrites to `index.html`).
3. Set `VITE_API_URL=https://<your-render-api>.onrender.com/api` in Vercel's environment variables.
