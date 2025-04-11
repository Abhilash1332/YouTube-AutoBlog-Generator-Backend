const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const db = require('../db'); 
require('dotenv').config();

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: '/auth/google/callback'
}, async (accessToken, refreshToken, profile, done) => {
  try {
    const email = profile.emails[0].value;
    const name = profile.displayName;
    const googleId = profile.id;

    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);

    if (rows.length === 0) {
      await db.query('INSERT INTO users (name, email, google_id) VALUES (?, ?, ?)', [
        name,
        email,
        googleId
      ]);
    }

    // Either fetch the inserted user or return a clean user object
    const user = {
      id: googleId,
      name,
      email
    };

    return done(null, user); // only this user goes to req.user
  } catch (err) {
    return done(err);
  }
}));
