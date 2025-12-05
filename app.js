var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
//
var session = require('express-session');

// bcrypt import
var bcrypt = require('bcrypt');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');

// Booking routes and admin routes
var bookingsRouter = require('./routes/bookings');
var adminRouter = require('./routes/admin');



// ADD AUTH ROUTES
var authRouter = require('./routes/auth');

// account page routes
var accountRouter = require('./routes/account');

var app = express();

// Add this line to include express-ejs-layouts
const expressLayouts = require('express-ejs-layouts');
const pool = require('./db/pool');


// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Use express-ejs-layouts
app.use(expressLayouts);
app.set('layout', 'layout'); // uses views/layout.ejs by default

// app.use(logger('dev'));
// app.use(express.json());
// app.use(express.urlencoded({ extended: false }));
// app.use(cookieParser());
// app.use(express.static(path.join(__dirname, 'public')));
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// ADDED SESSION MIDDLEWARE HERE
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 // 24 hours
  }
}));

app.use('/', indexRouter);
app.use('/users', usersRouter);

// app.use('/', indexRouter);
// app.use('/users', usersRouter);

// added for additional DB routers
app.use('/bookings', bookingsRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/admin', adminRouter);
app.use('/api/admin', adminRouter);
app.use('/api/services', adminRouter);
app.use('/api/pets', adminRouter);

// REGISTER AUTH ROUTES (BEFORE /auth/login in app.js)
app.use('/auth', authRouter);

//
app.use('/api/user', accountRouter);

//-------------------------------------------------//
// ADD AUTH LOGIN ROUTE HERE (BEFORE everything)
app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;

  console.log(`🔐 Login attempt for: ${email}`); // Debug log

  try {
    // Query user from database
    const result = await pool.query(
      'SELECT id, email, password_hash, first_name, last_name, role FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      console.log(`❌ User not found: ${email}`);
      return res.status(401).json({ ok: false, error: 'Invalid credentials' });
    }

    const user = result.rows[0];

    // ✅ CHECK IF USER HAS ADMIN ROLE
    if (user.role !== 'admin') {
      console.log(`❌ User ${email} is not admin (role: ${user.role})`);
      return res.status(403).json({ ok: false, error: 'Access denied: Not an admin' });
    }

    // ✅ COMPARE PASSWORD WITH BCRYPT (10 rounds were used during hashing)
    console.log(`🔐 Comparing password for: ${email}`);
    const match = await bcrypt.compare(password, user.password_hash);

    if (!match) {
      console.log(`❌ Invalid password for: ${email}`);
      return res.status(401).json({ ok: false, error: 'Invalid credentials' });
    }

    // ✅ SET SESSION
    req.session.adminId = user.id;
    req.session.adminEmail = user.email;
    req.session.adminName = `${user.first_name} ${user.last_name}`;
    req.session.adminRole = user.role;

    console.log(`✅ Login successful for: ${email} (ID: ${user.id})`);

    res.json({ ok: true, message: 'Login successful', redirect: '/admin' });
  } catch (err) {
    console.error('❌ Login error:', err);
    res.status(500).json({ ok: false, error: 'Server error' });
  }
});
//------------------------//

app.use(express.static(path.join(__dirname, 'public')));

// const path = require('path');
// app.use(express.static(path.join(__dirname, 'public')));  // must be BEFORE the 404 handler

app.get('/health/db', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT current_database() AS db, now() AS ts;');
    res.json({ ok: true, db: rows[0].db, time: rows[0].ts });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
