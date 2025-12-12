# Password Reset Feature Implementation

## Overview
A complete "Forgot Password" flow has been implemented to allow users to reset their password when they've forgotten it.

## Features Implemented

### 1. **Database Schema Update**
- Added `reset_token` field to store hashed reset tokens
- Added `reset_token_expiry` field to track token expiration (1 hour)
- File: `db/schema.sql`

### 2. **Password Reset Routes**
Created `/routes/passwordReset.js` with the following endpoints:

#### GET `/auth/forgot-password`
- Displays the forgot password form
- Users enter their email address

#### POST `/auth/forgot-password`
- Validates email input
- Checks if user exists in database
- For security, doesn't reveal if email exists or not
- Generates a secure reset token
- Stores hashed token and expiration time in database
- Logs reset link to console (ready for email integration)
- Reset link format: `http://localhost:3001/auth/reset-password/{userId}/{token}`
- Token expires in 1 hour

#### GET `/auth/reset-password/:userId/:token`
- Displays password reset form
- Validates token and expiration
- Prevents access if:
  - User doesn't exist
  - Token is invalid or missing
  - Token has expired

#### POST `/auth/reset-password/:userId/:token`
- Validates new password and confirmation
- Requires minimum 6 characters
- Updates user password with bcrypt hashing
- Clears reset token and expiration
- Redirects to success page

### 3. **Frontend Views**

#### `forgotPassword.ejs`
- Email input form
- Error and success messages
- Link back to sign in
- Professional styling

#### `resetPassword.ejs`
- Password and confirm password fields
- Real-time validation
- Password requirements display
- Error handling
- Link back to sign in

#### `resetPasswordSuccess.ejs`
- Success confirmation page
- Redirect to sign in
- Professional success icon

### 4. **Updated Files**

#### `app.js`
- Imported `passwordResetRouter`
- Registered routes at `/auth` endpoint

#### `public/signIn.html`
- Updated "Forgot password?" link to point to `/auth/forgot-password`

## How to Use

### For Users
1. Click "Forgot password?" on the sign-in page
2. Enter their email address
3. Click "Send Reset Link"
4. Check console for reset link (in production, would receive email)
5. Click link to reset password page
6. Enter new password and confirm
7. Password is updated and can log in with new credentials

### For Developers
To enable email sending, update the POST `/auth/forgot-password` route to send email using a service like:
- Nodemailer
- SendGrid
- AWS SES
- Mailgun

Replace the console.log with actual email sending:
```javascript
// Send email instead of logging
const resetLink = `${process.env.BASE_URL || 'http://localhost:3001'}/auth/reset-password/${user.id}/${resetToken}`;
await sendEmail({
  to: email,
  subject: 'Password Reset Request',
  html: `Click here to reset your password: <a href="${resetLink}">${resetLink}</a>`
});
```

## Security Features
✅ Reset tokens are hashed with bcrypt
✅ Tokens expire after 1 hour
✅ Email existence not revealed (prevents user enumeration)
✅ Passwords hashed with bcrypt
✅ Token cleared after successful reset
✅ HTTPS recommended in production

## Token Flow
1. User requests reset → Token generated
2. Token hashed → Stored in DB
3. User receives email with raw token
4. User clicks link with raw token
5. App receives token, hashes it, compares with DB hash
6. If valid and not expired → Show reset form
7. User submits new password
8. App updates password, clears token

## Database Changes Required
Run the following to update your database:
```sql
ALTER TABLE users ADD COLUMN reset_token VARCHAR(255);
ALTER TABLE users ADD COLUMN reset_token_expiry TIMESTAMP;
```

Or regenerate the database with the updated schema.sql
