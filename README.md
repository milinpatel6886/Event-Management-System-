# EventPro — SaaS Event Management Platform

Multi-tenant SaaS for event management companies. React + Node.js + MongoDB.

---

## ⚡ Quick Start (5 minutes)

### Step 1 — Configure environment
```bash
cd server
cp .env.example .env
```
Open `server/.env` and set **at minimum**:
```
MONGO_URI=mongodb://localhost:27017/eventpro
JWT_SECRET=any_random_string_at_least_32_characters_long
```

### Step 2 — Install & seed backend
```bash
cd server
npm install
npm run seed      # Creates admin + demo accounts + 3 plans
npm run dev       # Starts API on http://localhost:5000
```

### Step 3 — Install & start frontend
```bash
# New terminal
cd client
npm install
npm run dev       # Starts React app on http://localhost:3000
```

### Step 4 — Open and login
Go to **http://localhost:3000** and use:

| Role        | Email                  | Password   |
|-------------|------------------------|------------|
| Super Admin | admin@eventpro.com     | Admin@123  |
| Demo Owner  | owner@demo.com         | Demo@123   |

> **Click the credential buttons on the login page** — they auto-fill the form.

---

## 🔧 Troubleshooting Login Issues

**"Invalid email or password"**
→ Run `npm run seed` first. The database must be seeded before login works.

**"Cannot connect" / network error**  
→ Make sure both terminals are running (`npm run dev` in both `/server` and `/client`)

**"JWT_SECRET is not set"**  
→ Your `.env` file is missing or `JWT_SECRET` is blank. It must be a non-empty string.

**Seed fails with "duplicate key"**  
→ The seed now clears the DB before inserting. Just run `npm run seed` again.

---

## 🏗️ Tech Stack

| Layer       | Technology                          |
|-------------|--------------------------------------|
| Frontend    | React 18, Vite, Tailwind CSS         |
| Charts      | Recharts                             |
| Backend     | Node.js 18+, Express 4               |
| Database    | MongoDB + Mongoose 8                 |
| Auth        | JWT (jsonwebtoken + bcryptjs)        |
| Real-time   | Socket.io 4                          |
| PDF Export  | PDFKit                               |
| Payments    | Stripe (optional — demo mode if off) |
| File Upload | Cloudinary ready                     |

---

## 📁 Project Structure

```
eventpro-saas/
├── server/
│   ├── .env.example          ← copy to .env
│   ├── app.js                ← Express setup (CORS, middleware, routes)
│   ├── server.js             ← HTTP server + Socket.io init
│   └── src/
│       ├── config/           ← db.js, constants.js
│       ├── controllers/      ← auth, admin, events, leads, tasks, clients,
│       │                        vendors, invoices, users, plans, subscriptions, dashboard
│       ├── middlewares/      ← auth (JWT), role (RBAC), tenant (companyId), quota (plan limits)
│       ├── models/           ← Company, User, Plan, Subscription, Event, Lead,
│       │                        Task, Client, Vendor, Invoice
│       ├── routes/           ← one file per resource
│       ├── services/         ← socket.service.js
│       └── utils/            ← jwt.js, response.js, seed.js
│
└── client/
    └── src/
        ├── api/              ← axios.js (instance), services.js (all API calls)
        ├── components/
        │   ├── common/       ← Modal, Table, Badge, StatCard, PageHeader
        │   └── layout/       ← ClientLayout (sidebar), AdminLayout
        ├── context/          ← AuthContext, SocketContext
        └── pages/
            ├── auth/         ← Login, Register
            ├── client/       ← Dashboard, Events, Leads, Tasks, Clients,
            │                    Vendors, Invoices, Team, Reports, Settings
            └── admin/        ← AdminDashboard, Companies, Plans
```

---

## 🌐 API Reference

### Auth (public)
```
POST   /api/auth/register    { companyName, name, email, password, phone }
POST   /api/auth/login       { email, password }
GET    /api/auth/me          → current user (requires token)
```

### Admin (SUPER_ADMIN role only)
```
GET    /api/admin/dashboard
GET    /api/admin/companies?status=&search=&page=&limit=
PATCH  /api/admin/companies/:id/status   { status: 'active'|'suspended' }
GET    /api/admin/revenue
```

### Plans
```
GET    /api/plans            → active plans (public)
GET    /api/plans/all        → all plans (admin only)
POST   /api/plans            { name, price, maxEvents, maxUsers, features[] }
PUT    /api/plans/:id
DELETE /api/plans/:id
```

### Subscriptions
```
GET    /api/subscriptions/current
POST   /api/subscriptions/checkout   { planId }
POST   /api/subscriptions/webhook    (Stripe webhook)
```

### Events
```
GET    /api/events?status=&search=&page=&limit=
GET    /api/events/:id
POST   /api/events    { name, eventType, startDate, endDate, location, budget, clientId, ... }
PUT    /api/events/:id
DELETE /api/events/:id
```

### Leads
```
GET    /api/leads?status=&search=&page=&limit=
GET    /api/leads/:id
POST   /api/leads    { name, email, phone, source, status, budget, ... }
PUT    /api/leads/:id
DELETE /api/leads/:id
POST   /api/leads/:id/convert   → converts lead to client
```

### Tasks
```
GET    /api/tasks?status=&assignedTo=&eventId=&priority=
POST   /api/tasks    { title, assignedTo, eventId, status, priority, deadline }
PUT    /api/tasks/:id
DELETE /api/tasks/:id
```

### Clients / Vendors / Invoices / Users
```
GET/POST        /api/clients
GET/PUT/DELETE  /api/clients/:id

GET/POST        /api/vendors
PUT/DELETE      /api/vendors/:id

GET/POST        /api/invoices
PUT/DELETE      /api/invoices/:id
GET             /api/invoices/:id/pdf    → streams PDF

GET             /api/users
POST            /api/users              → invite team member
GET             /api/users/:id
PUT             /api/users/:id
PATCH           /api/users/:id/toggle   → activate/deactivate
```

### Dashboard
```
GET    /api/dashboard     → upcoming events, stats, revenue chart, lead pipeline
```

---

## 🔐 Security Architecture

- **JWT** — all protected routes require `Authorization: Bearer <token>`
- **RBAC** — `SUPER_ADMIN`, `COMPANY_OWNER`, `EVENT_MANAGER`, `SALES_MANAGER`, `ACCOUNTANT`, `STAFF`
- **Multi-tenancy** — every DB query includes `companyId` filter (injected by tenant middleware)
- **Plan quotas** — event/user limits enforced server-side before creation
- **Rate limiting** — 300 req / 15 min per IP
- **Helmet** — security headers on all responses
- **CORS** — whitelist-based origin checking

---

## 💳 Stripe Integration

Without Stripe configured, plans activate immediately (demo mode).

To enable real payments:
1. Create a Stripe account → get `STRIPE_SECRET_KEY`
2. Create products + prices in Stripe dashboard
3. Add `stripePriceId` to each plan in MongoDB
4. Set `STRIPE_WEBHOOK_SECRET` in `.env`
5. Run: `stripe listen --forward-to localhost:5000/api/subscriptions/webhook`

---

## 🔔 Socket.io Events

After login, the client joins room `company:<companyId>`.

| Event        | Direction       | Payload               |
|--------------|-----------------|----------------------|
| join:company | Client → Server | companyId (string)   |
| task:created | Server → Client | { message, task }    |
| task:updated | Server → Client | { task }             |

---

## 🚀 Production Deployment

```bash
# Backend
NODE_ENV=production npm start

# Frontend
cd client && npm run build
# Deploy dist/ to Vercel, Netlify, or serve via nginx
```

Set `CLIENT_URL=https://yourdomain.com` in `.env` for CORS.
