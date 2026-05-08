require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const app = express();

// ── 1. Security headers ─────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: false }));

// ── 2. CORS — must be before everything else ────────────────────
const ALLOWED = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173',
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(cors({
  origin: function (origin, cb) {
    // Allow Postman / curl (no origin) and whitelisted origins
    if (!origin || ALLOWED.includes(origin)) return cb(null, true);
    return cb(new Error('Not allowed by CORS: ' + origin));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.options('*', cors());   // pre-flight for all routes

// ── 3. Body parsers — BEFORE rate limiter ──────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── 4. Logging ─────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// ── 5. Rate limiting (after body parsing) ──────────────────────
app.use('/api/', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === '/api/health',
  message: { success: false, message: 'Too many requests – try again later.' },
}));

// ── 6. Routes ──────────────────────────────────────────────────
app.use('/api/auth',          require('./src/routes/auth.routes'));
app.use('/api/admin',         require('./src/routes/admin.routes'));
app.use('/api/plans',         require('./src/routes/plan.routes'));
app.use('/api/subscriptions', require('./src/routes/subscription.routes'));
app.use('/api/events',        require('./src/routes/event.routes'));
app.use('/api/leads',         require('./src/routes/lead.routes'));
app.use('/api/tasks',         require('./src/routes/task.routes'));
app.use('/api/clients',       require('./src/routes/client.routes'));
app.use('/api/vendors',       require('./src/routes/vendor.routes'));
app.use('/api/invoices',      require('./src/routes/invoice.routes'));
app.use('/api/users',         require('./src/routes/user.routes'));
app.use('/api/dashboard',     require('./src/routes/dashboard.routes'));

// ── 7. Health check ────────────────────────────────────────────
app.get('/api/health', (_req, res) =>
  res.json({ success: true, message: 'EventPro API running', ts: new Date() })
);

// ── 8. 404 handler ─────────────────────────────────────────────
app.use((req, res) =>
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.path}` })
);

// ── 9. Global error handler ────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('Global error:', err.message);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

module.exports = app;
