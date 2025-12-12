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
var passwordResetRouter = require('./routes/passwordReset');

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
app.use('/auth', passwordResetRouter);

//
app.use('/api/user', accountRouter);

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
