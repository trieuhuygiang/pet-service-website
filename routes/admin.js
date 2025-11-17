var express = require('express');
var router = express.Router();
var pool = require('../db/pool');
const authMiddleware = require('../middleware/authMiddleware');

/* GET admin dashboard (protected) */
router.get('/', authMiddleware.redirectIfNotAuthenticated, (req, res) => {
  res.render('admin', { 
    title: 'Admin Dashboard',
    admin: req.admin
  });
});

/* GET services */
router.get('/services', authMiddleware.requireAdminAuth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM services;');
    res.json({ ok: true, count: result.rows.length, services: result.rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

/* GET pets */
router.get('/pets', authMiddleware.requireAdminAuth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM pets;');
    res.json({ ok: true, count: result.rows.length, pets: result.rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;