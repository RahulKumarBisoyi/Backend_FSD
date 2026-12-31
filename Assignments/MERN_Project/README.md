# Expense & Budget Tracker (MERN Stack)

A full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** Expense & Budget Tracker (**LedgerFlow**) built as the FSD Training Capstone Project.

## Live Deployment Link

- **Live App URL:** https://backendfsd-mernproject-hsgg5hfwd-rrr-8623.vercel.app/
- **GitHub Repository:** https://github.com/RahulKumarBisoyi/Backend_FSD/tree/main/Assignments/MERN_Project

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

1. **Install dependencies** from `Assignments/MERN_Project`:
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

## Hosting Instructions (Vercel + MongoDB Atlas)

1. Provision a free cluster on **MongoDB Atlas**, allow network access (`0.0.0.0/0`), and copy your connection string (`MONGO_URI`).
2. Import the repository on **Vercel** with **Root Directory** set to `Assignments/MERN_Project` (`vercel.json` and `api/index.js` handle both the React frontend and Express API).
3. Add the required environment variables in Vercel:
   - `NODE_ENV`: `production`
   - `MONGO_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: A long random secret key
   - `JWT_EXPIRES_IN`: `7d`
4. Deploy — Vercel builds `client/dist` and routes `/api/*` requests to `api/index.js`.
