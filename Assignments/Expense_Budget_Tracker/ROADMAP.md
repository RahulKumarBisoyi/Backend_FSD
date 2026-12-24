# 6-Day Development & Commit Roadmap (54 Commits)

Target: Minimum 50 meaningful commits across **Tuesday (2026-12-22)** to **Sunday (2026-12-27)** (~9 commits/day).
Rule: Stage ONLY files inside `Assignments/Expense_Budget_Tracker/` on branch `main`. Never stage `.VSCodeCounter` or unrelated root deletions.

## Day 1 — Tuesday, 2026-12-22 (Backend Foundation & Auth)
- [x] 1. Initialize Expense Budget Tracker workspace, gitignore, and README
- [x] 2. Initialize backend Node.js project with Express and Mongoose dependencies
- [x] 3. Add environment configuration template and app constants
- [x] 4. Configure MongoDB database connection helper
- [x] 5. Create Express server entry point and health check endpoint
- [x] 6. Add User Mongoose schema with password hashing
- [x] 7. Implement JWT authentication middleware and error handler
- [x] 8. Implement auth controller for register, login, and profile
- [x] 9. Add auth API routes and wire into Express app

## Day 2 — Wednesday, 2026-12-23 (Models, CRUD APIs & Analytics)
- [x] 10. Add Expense Mongoose schema with category and date indexing
- [x] 11. Add Budget Mongoose schema for monthly category limits
- [x] 12. Add category defaults and input validation helpers
- [x] 13. Implement expense controller with create and paginated list
- [x] 14. Add expense filtering by category, type, search query, and date range
- [x] 15. Implement expense update and delete endpoints with ownership check
- [x] 16. Implement budget CRUD controller and monthly spend aggregation
- [x] 17. Add analytics summary endpoint for charts and category breakdown
- [x] 18. Wire expense, budget, and analytics routes into Express app

## Day 3 — Thursday, 2026-12-24 (CSV, Seeds, Backend Tests & React Setup)
- [x] 19. Add CSV export endpoint for filtered expenses
- [x] 20. Add database seed script for sample categories and demo transactions
- [ ] 21. Add backend API unit and integration tests using Node test runner
- [ ] 22. Initialize React Vite frontend project (`client/`)
- [ ] 23. Configure frontend styling theme, CSS variables, and responsive layout
- [ ] 24. Add Axios API client with JWT token interceptor
- [ ] 25. Implement AuthContext for login, register, and persistent session
- [ ] 26. Add ProtectedRoute wrapper and App router configuration
- [ ] 27. Build responsive Navbar and Sidebar navigation shell

## Day 4 — Friday, 2026-12-25 (Auth UI, Transactions & Filters)
- [ ] 28. Build Login page with form validation and error feedback
- [ ] 29. Build Register page with password confirmation and feedback
- [ ] 30. Build Dashboard summary cards for income, expenses, and balance
- [ ] 31. Build Add and Edit Transaction modal form component
- [ ] 32. Build TransactionList table with category badges and actions
- [ ] 33. Add multi-criteria FilterBar for search, type, category, and date range
- [ ] 34. Add pagination and sorting controls to TransactionList
- [ ] 35. Connect CSV export download button on Transactions view
- [ ] 36. Add Toast notification system for user feedback

## Day 5 — Saturday, 2026-12-26 (Budgets, Charts & UX Polish)
- [ ] 37. Build monthly BudgetProgress card with over-budget warnings
- [ ] 38. Build Budgets management page to set and edit category limits
- [ ] 39. Add Category Breakdown Donut chart component
- [ ] 40. Add Monthly Spending vs Income trend bar chart
- [ ] 41. Integrate interactive charts into Analytics Dashboard view
- [ ] 42. Add Profile and currency/preferences view
- [ ] 43. Add empty states, loading skeletons, and 404 fallback page
- [ ] 44. Improve mobile responsiveness and keyboard accessibility
- [ ] 45. Run frontend production build and fix lint/UI edge cases

## Day 6 — Sunday, 2026-12-27 (Deployment Config, Verification & Final Docs)
- [ ] 46. Add Express static serving option for unified deployment
- [ ] 47. Add Render deployment blueprint (`render.yaml`)
- [ ] 48. Add Vercel SPA rewrite configuration for frontend
- [ ] 49. Add CORS and security headers hardening for production
- [ ] 50. Add root convenience scripts for running client and server together
- [ ] 51. Verify backend tests and full frontend production build
- [ ] 52. Add API endpoint documentation table to README.md
- [ ] 53. Add hosting instructions and Live Deployment Link section to README.md
- [ ] 54. Final project review and mark ROADMAP checklist complete
