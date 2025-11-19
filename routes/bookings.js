var express = require('express');
var router = express.Router();
var pool = require('../db/pool');

/* POST create new booking */
router.post('/', async (req, res, next) => {
  try {
    const {
      user_id, pet_id, service_id, booking_date, booking_time,
      special_notes, subtotal, tax, addons
    } = req.body;

    // Validate required fields
    if (!user_id || !pet_id || !service_id || !booking_date || !booking_time) {
      return res.status(400).json({ ok: false, error: 'Missing required fields' });
    }

    // Calculate total
    const total = parseFloat(subtotal || 0) + parseFloat(tax || 0);

    // Insert booking
    const bookingResult = await pool.query(
      `INSERT INTO bookings (user_id, pet_id, service_id, booking_date, booking_time, special_notes, subtotal, tax, total, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending')
       RETURNING *;`,
      [user_id, pet_id, service_id, booking_date, booking_time, special_notes, subtotal, tax, total]
    );

    const booking = bookingResult.rows[0];

    // Insert add-ons if provided
    if (addons && Array.isArray(addons)) {
      for (const addon of addons) {
        await pool.query(
          `INSERT INTO booking_addons (booking_id, addon_id, price_at_purchase)
           VALUES ($1, $2, $3);`,
          [booking.id, addon.id, addon.price]
        );
      }
    }

    console.log('✅ Booking created:', booking.id);
    res.status(201).json({
      ok: true,
      message: '✅ Booking confirmed! Check your email for details.',
      booking
    });
  } catch (err) {
    console.error('❌ Booking error:', err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

/* GET all bookings (with filters) */
router.get('/', async (req, res, next) => {
  try {
    const { user_id, status, date_from, date_to } = req.query;
    let query = 'SELECT * FROM bookings WHERE 1=1';
    const params = [];

    if (user_id) {
      query += ' AND user_id = $' + (params.length + 1);
      params.push(user_id);
    }
    if (status) {
      query += ' AND status = $' + (params.length + 1);
      params.push(status);
    }
    if (date_from) {
      query += ' AND booking_date >= $' + (params.length + 1);
      params.push(date_from);
    }
    if (date_to) {
      query += ' AND booking_date <= $' + (params.length + 1);
      params.push(date_to);
    }

    query += ' ORDER BY booking_date DESC LIMIT 100;';

    const result = await pool.query(query, params);
    res.json({ ok: true, count: result.rows.length, bookings: result.rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

/* GET booking by ID */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT b.*, s.name as service_name, p.name as pet_name, u.email as user_email
       FROM bookings b
       JOIN services s ON b.service_id = s.id
       JOIN pets p ON b.pet_id = p.id
       JOIN users u ON b.user_id = u.id
       WHERE b.id = $1;`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ ok: false, error: 'Booking not found' });
    }

    res.json({ ok: true, booking: result.rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

/* PUT update booking status */
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ ok: false, error: 'Status required' });
    }

    const result = await pool.query(
      'UPDATE bookings SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *;',
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ ok: false, error: 'Booking not found' });
    }

    res.json({ ok: true, booking: result.rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;