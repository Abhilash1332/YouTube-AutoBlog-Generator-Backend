const express = require('express');
const passport = require('passport');
const router = express.Router();

// Google login
router.get('/google', passport.authenticate('google', {
  scope: ['profile', 'email'],
  prompt: 'consent select_account'
}));

// Google callback
router.get('/google/callback',
  passport.authenticate('google', {
    successRedirect: '/auth/protected',
    failureRedirect: '/auth/failure'
  })
);

// Success protected route
router.get('/protected', (req, res) => {
  if (!req.user) return res.redirect('/auth/failure');
  res.status(200).send({userDetails:req.user});
});

// Logout
router.get('/logout', (req, res) => {
  req.logout(() => {
    res.redirect('/');
  });
});

// Failure
router.get('/failure', (req, res) => {
  res.status(500).send('Failed to authenticate...');
});

module.exports = router;
