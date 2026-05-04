const express = require('express');
const cors    = require('cors');
const path    = require('path');
require('dotenv').config();

const connectDB = require('./config/db');

const app = express();

// ── Connect MongoDB ────────────────────────────────────────────────────────────
connectDB();

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ── EJS templating engine (JSP equivalent for Node.js) ────────────────────────
// JSP (Java Server Pages) renders HTML server-side from Java.
// EJS (Embedded JavaScript) does the same in Node.js — same concept, same role.
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ── API Routes ─────────────────────────────────────────────────────────────────
app.use('/api/jobs',    require('./routes/jobs'));
app.use('/api/resumes', require('./routes/resumes'));

// ── Server-rendered report pages (JSP-style, rendered by EJS) ─────────────────
app.use('/reports', require('./routes/reports'));

// ── Serve React build in production ───────────────────────────────────────────
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  app.get('*', (req, res) =>
    res.sendFile(path.join(__dirname, '../client/build/index.html'))
  );
}

// ── Start ──────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running → http://localhost:${PORT}`);
  console.log(`Comparison reports → http://localhost:${PORT}/reports/comparison/<jobId>`);
});
