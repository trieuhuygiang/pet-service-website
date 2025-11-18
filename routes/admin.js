var express = require('express');
var router = express.Router();
var pool = require('../db/pool');
var bcrypt = require('bcrypt');

// Middleware to check if admin is logged in
function requireAdminAuth(req, res, next) {
  if (!req.session || !req.session.adminId) {
    return res.redirect('/admin/login');
  }
  next();
}

/* GET admin login page */
router.get('/login', (req, res) => {
  if (req.session && req.session.adminId) {
    return res.redirect('/admin');
  }
  
  // ✅ DISABLE LAYOUT FOR LOGIN PAGE
  res.render('admin-login', { 
    layout: false, // This prevents header/footer
    title: 'Admin Login',
    error: req.query.error || null
  });
});

/* POST admin login (handled in app.js now) */
// No need for this route anymore, it's in app.js

/* GET admin logout */
router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/admin/login');
});

/* GET admin dashboard (protected) */
router.get('/', requireAdminAuth, async (req, res) => {
  res.render('admin', { 
    layout: false, // ✅ Also disable layout for admin dashboard
    title: 'Admin Dashboard',
    adminName: req.session.adminName || 'Admin'
  });
});

/* GET services */
router.get('/services', requireAdminAuth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM services;');
    res.json({ ok: true, count: result.rows.length, services: result.rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

/* GET pets */
router.get('/pets', requireAdminAuth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM pets;');
    res.json({ ok: true, count: result.rows.length, pets: result.rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;