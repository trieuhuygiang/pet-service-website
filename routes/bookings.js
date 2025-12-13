var express = require('express');
var router = express.Router();
var pool = require('../db/pool');
var bcrypt = require('bcrypt');

/* POST create new booking */
router.post('/', async (req, res, next) => {
  try {
    const {
      service_id, service_name, booking_date, booking_time,
      special_notes, subtotal, tax, total, addons,
      // Owner details
      owner_name, owner_email, owner_phone, zip_code,
      // Pet details
      pet_name, pet_species, pet_breed, pet_age, pet_weight, pet_vaccinated
    } = req.body;

    // Basic validation
    if (!owner_email || !pet_name || !service_id || !booking_date || !booking_time) {
      return res.status(400).json({ ok: false, error: 'Missing required fields' });
    }

    // Validate service exists
    const serviceCheck = await pool.query('SELECT id FROM services WHERE id = $1', [service_id]);
    if (serviceCheck.rows.length === 0) {
      return res.status(400).json({ ok: false, error: 'Invalid service ID' });
    }

    // Validate addon IDs if provided
    if (addons && Array.isArray(addons) && addons.length > 0) {
      const addonIds = addons.map(a => a.id);
      const addonCheck = await pool.query(
        `SELECT id FROM service_addons WHERE id = ANY($1)`,
        [addonIds]
      );
      if (addonCheck.rows.length !== addonIds.length) {
        return res.status(400).json({ ok: false, error: 'Invalid addon ID detected' });
      }
    }

    // Start transaction
    await pool.query('BEGIN');

    try {
      let user_id;
      let pet_id;

      // 1. Find or create user
      const userResult = await pool.query(
        'SELECT id FROM users WHERE email = $1',
        [owner_email]
      );

      if (userResult.rows.length > 0) {
        user_id = userResult.rows[0].id;
      } else {
        // Create new user with a temporary password
        const tempPassword = Math.random().toString(36).slice(-12);
        const passwordHash = await bcrypt.hash(tempPassword, 10);
        
        const newUserResult = await pool.query(
          `INSERT INTO users (email, password_hash, first_name, phone, zip_code, role) 
           VALUES ($1, $2, $3, $4, $5, 'customer') RETURNING id`,
          [owner_email, passwordHash, owner_name, owner_phone, zip_code]
        );
        user_id = newUserResult.rows[0].id;
        console.log('✅ User created:', owner_email, '(ID:', user_id, ')');
      }

      // 2. Find or create pet
      const petResult = await pool.query(
        'SELECT id FROM pets WHERE user_id = $1 AND name = $2',
        [user_id, pet_name]
      );

      if (petResult.rows.length > 0) {
        pet_id = petResult.rows[0].id;
      } else {
        // Create new pet
        const newPetResult = await pool.query(
          `INSERT INTO pets (user_id, name, species, breed, age, weight, vaccinated) 
           VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
          [user_id, pet_name, pet_species, pet_breed, pet_age, pet_weight, pet_vaccinated]
        );
        pet_id = newPetResult.rows[0].id;
        console.log('✅ Pet created:', pet_name, '(ID:', pet_id, ')');
      }

      // 3. Create booking
      const bookingResult = await pool.query(
        `INSERT INTO bookings (user_id, pet_id, service_id, booking_date, booking_time, special_notes, subtotal, tax, total, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending')
         RETURNING *;`,
        [user_id, pet_id, service_id, booking_date, booking_time, special_notes || null, subtotal, tax, total]
      );

      const booking = bookingResult.rows[0];

      // 4. Insert add-ons if provided
      if (addons && Array.isArray(addons)) {
        for (const addon of addons) {
          await pool.query(
            `INSERT INTO booking_addons (booking_id, addon_id, price_at_purchase)
             VALUES ($1, $2, $3);`,
            [booking.id, addon.id, addon.price]
          );
        }
      }

      // Commit transaction
      await pool.query('COMMIT');

      // Create session for the user so they can view their booking
      req.session.userId = user_id;
      req.session.userEmail = owner_email;
      req.session.userName = owner_name;
      req.session.userRole = 'customer';

      console.log('✅ Booking created:', booking.id, 'for', owner_email);
      res.status(201).json({
        ok: true,
        message: '✅ Booking confirmed! Check your email for details.',
        booking: booking
      });

    } catch (err) {
      // Rollback transaction on error
      await pool.query('ROLLBACK');
      throw err;
    }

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