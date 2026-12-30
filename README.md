# AI Smart Money Manager

An advanced, full-stack **MERN** personal finance assistant that helps you track expenses, visualize spending trends, enforce monthly budget alerts, and get actionable **AI-powered saving insights**.

Built with a startup-grade **Dark / Light Mode** interface, responsive mobile design, skeleton loaders, interactive Recharts visualizations, and a clean MVC Express backend connected to **MongoDB Atlas**.

---

## Features

### Dashboard
- **4 Real-Time KPI Cards**: Total Spent This Month (with MoM % trend pill), Monthly Budget, Remaining Balance, and Total Transactions (with average transaction value)
- **Smart Budget Progress Bar**: Automatically switches to an **Orange Warning** at **80%+** and a **Red Alert ("Budget Exceeded!")** at **100%+**
- **Category Breakdown Pie/Donut Chart**: Food, Travel, Shopping, Rent, Health, Entertainment, and Others with center total and interactive legend
- **6-Month Comparison Bar Chart**: Highlights the active month against the previous 5 months with a dashed budget reference line
- **Recent Transactions**: Displays the last 5 logged expenses with category icons and payment method badges
- **Quick AI Snapshot Card**: Financial Health Score preview and top insight right on the dashboard

### Add Expense
- Fields: **Title**, **Amount (Rs.)**, **Category**, **Date**, **Payment Method** (`UPI`, `Card`, `Cash`), and optional **Note**
- Inline validation (required title, valid positive numeric amount, required date)
- **Live Transaction Preview** and **Monthly Budget Impact** simulator before submitting

### Expense Ledger (List Page)
- Debounced **Search** by title or note
- **Filter** by category (dropdown + quick filter chips)
- **Sort** by Date or Amount (ascending / descending toggle)
- Filtered total summary bar
- **Edit** expenses via a pre-filled modal & **Delete** with a safe confirmation dialog
- Clean empty state (`"No expenses yet"`) with one-click **Load Demo Data**

### AI Insights (AI Budget Advisor)
- Calculates a **Financial Health Score (0–100)** with breakdown (Budget Discipline, Burn Rate Pace, Category Balance, Monthly Trend)
- Identifies the **highest spending category**, calculates exact percentage share, and compares against last month
- Generates **3 Smart Insights** with estimated savings in `Rs.` (e.g., *"You spent 45% on Food, try to reduce by 20% to save Rs.2,000 next month"*)
- Generates a personalized **Saving Tip** tailored to spending patterns (UPI micro-spends, weekend spikes, food delivery, shopping impulse control, or budget pacing)
- **This Month vs Last Month** grouped category comparison chart & daily burn-rate forecast

### Budget Settings
- Set or adjust monthly budget with numeric input, interactive slider, and quick presets
- Shows live **Remaining Balance**, **Daily Safe Spend** (remaining ÷ days left), and real-time warning/exceeded alert previews

### UX & Polish
- **Dark / Light Mode** toggle persisted in `localStorage`
- **Mobile Responsive** collapsible sidebar navigation & card view for transactions
- **Loading Skeletons**, inline error states, retry buttons, and animated toast notifications

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, Tailwind CSS, Recharts, React Router, Axios, Lucide Icons |
| **Backend** | Node.js, Express.js, dotenv, CORS |
| **Database** | MongoDB Atlas + Mongoose ODM |

---

## Folder Structure

```text
AI Smart Money Manager/
├── .env.example
├── .gitignore
├── README.md
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   └── src/
│       ├── config/db.js
│       ├── models/
│       │   ├── Expense.js
│       │   └── Budget.js
│       ├── controllers/
│       │   ├── expenseController.js
│       │   └── budgetController.js
│       ├── routes/
│       │   ├── expenseRoutes.js
│       │   └── budgetRoutes.js
│       ├── services/
│       │   └── aiInsightService.js
│       ├── middleware/
│       │   └── errorHandler.js
│       └── seed/
│           └── seedData.js
└── client/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── postcss.config.js
    ├── tailwind.config.js
    └── src/
        ├── main.jsx
        ├── index.css
        ├── App.jsx
        ├── context/ThemeContext.jsx
        ├── services/api.js
        ├── constants/categories.js
        ├── utils/formatters.js
        ├── components/
        │   ├── layout/ (Sidebar, Header)
        │   ├── dashboard/ (StatCard, BudgetProgressBanner, CategoryPieChart, MonthlyBarChart, RecentTransactions, QuickInsightBox)
        │   ├── expenses/ (ExpenseFormModal, DeleteConfirmModal)
        │   └── common/ (Toast, EmptyState, LoadingSkeleton)
        └── pages/ (Dashboard, Expenses, AddExpense, AiInsights, BudgetSettings)
```

---

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API & MongoDB connection status |
| `GET` | `/api/expenses` | Get all expenses (supports `?search=`, `?category=`, `?sortBy=date\|amount`, `?order=asc\|desc`) |
| `POST` | `/api/expenses` | Create a new expense |
| `PUT` | `/api/expenses/:id` | Update an existing expense |
| `DELETE` | `/api/expenses/:id` | Delete an expense |
| `GET` | `/api/expenses/summary` | Dashboard summary (totalSpent, categoryWise, 6-month totals, recent 5) |
| `GET` | `/api/expenses/ai-insight` | AI Budget Advisor insights, health score, comparisons & saving tip |
| `POST` | `/api/expenses/seed` | Optional helper to load realistic 6-month demo data (empty DB) |
| `GET` | `/api/budget` | Get monthly budget and current month status |
| `POST` | `/api/budget` | Set or update the monthly budget |

---

## How to Run Locally

### Prerequisites
- **Node.js** v18+ and **npm**
- A **MongoDB Atlas** cluster (or local MongoDB URI)

### 1. Configure Environment Variables
Copy `server/.env.example` to `server/.env` and add your MongoDB Atlas connection string:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/ai-smart-money-manager?retryWrites=true&w=majority
PORT=5000
CLIENT_URL=http://localhost:5173
```

### 2. Start the Backend Server
```bash
cd server
npm install
npm run dev
```
The API will run at `http://localhost:5000`.

*(Optional)* Seed 6 months of realistic demo transactions from the terminal:
```bash
cd server
npm run seed
```
Or simply click **"Load Demo Data"** on the empty Dashboard / Expenses screen!

### 3. Start the Frontend Client
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser. Vite automatically proxies `/api` requests to `http://localhost:5000`.

---

## Screenshots

> Add screenshots of your running app in a `screenshots/` folder and replace the placeholders below.

| Dashboard (Dark Mode) | Dashboard (Light Mode) |
| --- | --- |
| `![Dashboard Dark](screenshots/dashboard-dark.png)` | `![Dashboard Light](screenshots/dashboard-light.png)` |

| AI Insights Advisor | Expense Ledger & Filters |
| --- | --- |
| `![AI Insights](screenshots/ai-insights.png)` | `![Expense Ledger](screenshots/expenses.png)` |

---

## Interview Talking Points

- **Clean MVC Separation**: Routes define endpoints, Controllers handle HTTP validation/responses, Models enforce Mongoose schemas & indexes, and `aiInsightService.js` encapsulates pure financial analytics logic (easily unit-testable).
- **Route Ordering Gotcha Handled**: Static routes (`/summary`, `/ai-insight`, `/seed`) are declared **before** `/:id` in `expenseRoutes.js` so Express doesn't treat `"summary"` as a MongoDB ObjectId.
- **Deterministic AI Insight Engine**: Computes category share, MoM deltas, daily burn rate, projected month-end spend, UPI micro-spend/weekend spikes, and a weighted 0–100 Financial Health Score with zero external API latency or cost.
- **Idempotent Budget Model**: Uses a unique `key: 'current'` field with `findOneAndUpdate(..., { upsert: true })` so updates never create duplicate budget documents.

---

## Future Improvements

- JWT Authentication & multi-user accounts with isolated budgets and expenses
- LLM Integration (Gemini / OpenAI) for conversational Q&A on personal spending history
- Recurring bills & subscription auto-detection with renewal reminders
- Receipt OCR scanning to auto-fill Add Expense fields from a photo
- CSV / PDF monthly financial report export
- Multi-currency support and savings goal buckets

## 🤖 AI Development Experience - Built with Code0

This project was built with **Code0 (code0.ai)** as my AI pair-programmer. I used it for scaffolding, debugging, and refactoring - while I made all product decisions, architecture choices, and final reviews.

### 3-5 Specific Tasks Where I Used Code0:

1.  **Project Scaffolding:** Generated the initial MERN folder structure - Express server, Mongoose models (Expense, Budget), and Vite + React + Tailwind frontend setup.
2.  **AI Insight Engine:** Used Code0 to design the deterministic insight logic - category share, month-over-month delta, daily burn rate, projected month-end spend, and 0-100 Financial Health Score.
3.  **Dashboard UI & Charts:** Generated reusable components - Stat Cards, Category Pie Chart, Monthly Bar Chart, and Budget Progress Banner with loading skeletons and empty states.
4.  **Debugging Deployment:** Used Code0 to fix Render deployment errors - Root Directory case issue (`Client` vs `client`), CORS, and `VITE_API_BASE_URL` environment variable setup.
5.  **README & Documentation:** Used Code0 to structure this README, API table, interview talking points, and known limitations documentation.

**What I learned:** AI speeds up boilerplate and debugging, but I had to verify every API, test every flow manually, and fix environment issues myself.

## 📸 Screenshots

**Live Demo:** https://ai-smart-money-manager-frontend.onrender.com

**GitHub:** https://github.com/lavanyagowdaa-hub/AI-SMART-MONEY-MANAGER

## Screenshots
![Dashboard](./dashboard.png)


