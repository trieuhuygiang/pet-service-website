var express = require('express');
var router = express.Router();
var pool = require('../db/pool');

// Middleware to check if user is logged in
function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }
  next();
}

/* GET user profile */
router.get('/profile', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, email, first_name, last_name, phone, street_address, city, state, zip_code, role FROM users WHERE id = $1',
      [req.session.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ ok: false, error: 'User not found' });
    }

    res.json({ ok: true, user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

/* PUT update profile */
router.put('/profile', requireAuth, async (req, res) => {
  try {
    const { firstName, lastName, phone, streetAddress, city, state, zipCode } = req.body;

    const result = await pool.query(
      `UPDATE users 
       SET first_name = $1, last_name = $2, phone = $3, street_address = $4, 
           city = $5, state = $6, zip_code = $7, updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING *;`,
      [firstName, lastName, phone, streetAddress, city, state, zipCode, req.session.userId]
    );

    res.json({ ok: true, user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

/* GET user's pets */
router.get('/pets', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM pets WHERE user_id = $1 ORDER BY is_primary DESC, created_at ASC',
      [req.session.userId]
    );

    res.json({ ok: true, pets: result.rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

/* POST add new pet */
router.post('/pets', requireAuth, async (req, res) => {
  try {
    const { petName, species, breed, age, weight, vaccinated } = req.body;

    const result = await pool.query(
      `INSERT INTO pets (user_id, name, species, breed, age, weight, vaccinated, is_primary)
       VALUES ($1, $2, $3, $4, $5, $6, $7, FALSE)
       RETURNING *;`,
      [req.session.userId, petName, species, breed, age, weight, vaccinated === 'yes']
    );

    res.json({ ok: true, pet: result.rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

/* PUT update pet */
router.put('/pets/:id', requireAuth, async (req, res) => {
  try {
    const { name, petName, species, breed, age, weight, vaccinated } = req.body;
    const { id } = req.params;
    const userId = req.session.userId;
    
    // Accept both 'name' and 'petName' for flexibility
    const petNameValue = name || petName;

    // Check if pet belongs to user
    const petResult = await pool.query(
      'SELECT * FROM pets WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (petResult.rows.length === 0) {
      return res.status(404).json({ ok: false, error: 'Pet not found or does not belong to you' });
    }

    const result = await pool.query(
      `UPDATE pets 
       SET name = $1, species = $2, breed = $3, age = $4, weight = $5, vaccinated = $6
       WHERE id = $7 AND user_id = $8
       RETURNING *;`,
      [petNameValue, species, breed, age, weight, vaccinated === 'yes' || vaccinated === true, id, userId]
    );

    res.json({ ok: true, pet: result.rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

/* DELETE pet */
router.delete('/pets/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.session.userId;

    // Check if pet belongs to user
    const petResult = await pool.query(
      'SELECT * FROM pets WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (petResult.rows.length === 0) {
      return res.status(404).json({ ok: false, error: 'Pet not found or does not belong to you' });
    }

    await pool.query(
      'DELETE FROM pets WHERE id = $1',
      [id]
    );

    res.json({ ok: true, message: 'Pet deleted successfully' });
  } catch (err) {
    console.error('❌ Delete pet error:', err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

/* GET emergency contacts */
router.get('/emergency-contacts', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM emergency_contacts WHERE user_id = $1 ORDER BY is_primary DESC, created_at ASC',
      [req.session.userId]
    );

    res.json({ ok: true, contacts: result.rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

/* POST add emergency contact */
router.post('/emergency-contacts', requireAuth, async (req, res) => {
  try {
    const { name, phone, email, relationship } = req.body;

    const result = await pool.query(
      `INSERT INTO emergency_contacts (user_id, name, phone, email, relationship, is_primary)
       VALUES ($1, $2, $3, $4, $5, FALSE)
       RETURNING *;`,
      [req.session.userId, name, phone, email, relationship]
    );

    res.json({ ok: true, contact: result.rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

/* GET user's bookings */
router.get('/bookings', requireAuth, async (req, res) => {
  try {
    // Get bookings with service and pet details
    const bookingsResult = await pool.query(
      `SELECT b.*, s.name as service_name, s.base_price as service_price, p.name as pet_name
       FROM bookings b
       JOIN services s ON b.service_id = s.id
       JOIN pets p ON b.pet_id = p.id
       WHERE b.user_id = $1
       ORDER BY b.booking_date DESC;`,
      [req.session.userId]
    );

    const bookings = bookingsResult.rows;

    // For each booking, get the add-ons
    for (let booking of bookings) {
      const addonsResult = await pool.query(
        `SELECT sa.id, sa.name, ba.price_at_purchase
         FROM booking_addons ba
         JOIN service_addons sa ON ba.addon_id = sa.id
         WHERE ba.booking_id = $1;`,
        [booking.id]
      );
      booking.addons = addonsResult.rows;
    }

    res.json({ ok: true, bookings: bookings });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

/* DELETE user's booking (only if pending) */
router.delete('/bookings/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.session.userId;

    // Check if booking exists and belongs to user
    const bookingResult = await pool.query(
      'SELECT * FROM bookings WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ ok: false, error: 'Booking not found or does not belong to you' });
    }

    const booking = bookingResult.rows[0];

    // Only allow deletion of pending and approved bookings
    if (booking.status !== 'pending' && booking.status !== 'approved') {
      return res.status(400).json({ ok: false, error: `Cannot delete ${booking.status} bookings. Only pending and approved bookings can be deleted.` });
    }

    // Delete booking (this will cascade to booking_addons due to foreign key constraint)
    await pool.query(
      'DELETE FROM bookings WHERE id = $1',
      [id]
    );

    res.json({ ok: true, message: 'Booking deleted successfully' });
  } catch (err) {
    console.error('❌ Delete booking error:', err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

/* POST process payment for booking */
router.post('/bookings/:id/pay', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_method } = req.body;

    // Check booking exists and belongs to user
    const bookingResult = await pool.query(
      'SELECT * FROM bookings WHERE id = $1 AND user_id = $2',
      [id, req.session.userId]
    );

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ ok: false, error: 'Booking not found' });
    }

    const booking = bookingResult.rows[0];

    // Check booking is approved
    if (booking.status !== 'approved') {
      return res.status(400).json({ ok: false, error: 'Booking must be approved before payment' });
    }

    // Check booking is not already paid
    if (booking.payment_status === 'paid') {
      return res.status(400).json({ ok: false, error: 'Booking already paid' });
    }

    // Update booking with payment info
    const result = await pool.query(
      `UPDATE bookings 
       SET payment_status = 'paid', payment_method = $1, payment_date = NOW(), updated_at = NOW()
       WHERE id = $2
       RETURNING *;`,
      [payment_method, id]
    );

    console.log(`✅ Payment processed for booking #${id}, user ${req.session.userId}, amount: $${booking.total}`);
    res.json({ ok: true, message: 'Payment processed successfully', booking: result.rows[0] });
  } catch (err) {
    console.error('❌ Payment processing error:', err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;