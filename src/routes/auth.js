const express = require('express');
const passport = require('passport');
const router = express.Router();
const jwt = require('jsonwebtoken');

// Google login
router.get('/google', passport.authenticate('google', {
  scope: ['profile', 'email'],
  prompt: 'consent select_account'
}));

// Google callback - issue JWT here directly
router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/auth/failure' }),
  (req, res) => {
    const user = req.user; // coming from passport strategy
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );
    
    // Send JWT and user info to client
    res.status(200).json({ token, user });
  }
);

// Failure route
router.get('/failure', (req, res) => {
  res.status(500).send('Failed to authenticate...');
});

// Logout
router.post('/logout', (req, res) => {
  res.status(200).json({ message: 'Logged out successfully' });
});

module.exports = router;
