const express = require('express');
const passport = require('passport');
const router = express.Router();
const jwt = require('jsonwebtoken');
const db = require('../db');
const {getISTDateTime} = require('../utils/timeHelper');

const istTime = getISTDateTime();


// Google login
router.get('/google', passport.authenticate('google', {
  scope: ['profile', 'email', 'https://www.googleapis.com/auth/youtube.readonly'],
  prompt: 'consent select_account'
}));

// Google callback - issue JWT here directly
router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/auth/failure' }),
  (req, res) => {
    const user = req.user; // coming from passport strategy
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET
    );
    // Send JWT and user info to client
    console.log(token);
    const redirectUrl = `findiin://auth_success?token=${token}&name=${encodeURIComponent(user.name)}&email=${encodeURIComponent(user.email)}&photo=${encodeURIComponent(user.photo)}`;
    res.redirect(redirectUrl);
  }
);

// Failure route
router.get('/failure', (req, res) => {
  res.status(500).send('Failed to authenticate...');
});

// Logout
router.post('/logout', async(req, res) => {


  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.sendStatus(401).json({ error: 'Invalid Token' });;

  jwt.verify(token, process.env.JWT_SECRET, async (err, user) => {
    if (err) return res.status(403).json({message:'Token invalid'});
      await db.query('UPDATE users SET logout_date = ?,active_flag = ? WHERE google_id = ?', [
        istTime,
        'no',
        user.id
      ]);
      res.status(200).json({ message: 'Logged out successfully' });
  })  
});

module.exports = router;
