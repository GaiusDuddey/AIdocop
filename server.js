const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.static(__dirname));

const pool = new Pool({
  host: 'postgres',
  port: 5432,
  database: 'n8n',
  user: 'n8n',
  password: 'n8npass',
  ssl: false
});

app.get('/api/invoices', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM invoices ORDER BY created_at DESC');
    res.json(result.rows);
  } catch(e) { console.error('invoices error:', e.message); res.json([]); }
});

app.get('/api/audit', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM audit_log ORDER BY timestamp DESC');
    res.json(result.rows);
  } catch(e) { console.error('audit error:', e.message); res.json([]); }
});

app.get('/api/stats', async (req, res) => {
  try {
    const total = await pool.query('SELECT COUNT(*) FROM invoices');
    const approved = await pool.query("SELECT COUNT(*) FROM invoices WHERE status='auto_approved'");
    const pending = await pool.query("SELECT COUNT(*) FROM invoices WHERE status='pending_review'");
    const avgConf = await pool.query('SELECT AVG(confidence) FROM invoices');
    res.json({
      total: total.rows[0].count,
      approved: approved.rows[0].count,
      pending: pending.rows[0].count,
      avg_confidence: parseFloat(avgConf.rows[0].avg).toFixed(2)
    });
  } catch(e) { console.error('stats error:', e.message); res.json({ total: 0, approved: 0, pending: 0, avg_confidence: 0 }); }
});

app.listen(3000, () => console.log('Dashboard running at http://localhost:3000'));