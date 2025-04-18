const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const db = require('../db'); 
require('dotenv').config();
const axios = require('axios');
const {getISTDateTime} = require('../utils/timeHelper');

const istTime = getISTDateTime();

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: '/auth/google/callback'
}, async (accessToken, refreshToken, profile, done) => {
  try {
    const email = profile.emails[0].value;
    const name = profile.displayName;
    const googleId = profile.id;
    const photo = profile.photos[0].value;

      try {
        const youtubeResponse = await axios.get('https://www.googleapis.com/youtube/v3/channels', {
          headers: {
            Authorization: `Bearer ${accessToken}`
          },
          params: {
            part: 'snippet',
            mine: true
          }
        });

        if (youtubeResponse.data.items.length > 0) {
          const channel = youtubeResponse.data.items[0];
          await db.query(
            'UPDATE users SET youtube_channel_id = ?, youtube_channel_title = ?, youtube_channel_description = ?, youtube_channel_profile = ? WHERE google_id = ?',
            [channel.id, channel.snippet.title, channel.snippet.description, channel.snippet.thumbnails.high.url ,googleId]
          );
        } 
      } catch (err) {
        console.error('Error fetching YouTube channel:', err.response?.data || err.message);
      }

    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);

    if (rows.length === 0) {
      await db.query('INSERT INTO users (name, email, google_id, profile, created_date, active_flag) VALUES (?, ?, ?, ?, ?, ?)', [
        name,
        email,
        googleId,
        photo,
        istTime,
        'yes'
      ]);
    }else{
      await db.query('UPDATE users SET last_login_date = ?, active_flag = ? where google_id = ?',[
        istTime,
        'yes',
        googleId
      ])
    }

    // Either fetch the inserted user or return a clean user object
    const user = {
      id: googleId,
      name,
      email,
      photo
    };

    return done(null, user); // only this user goes to req.user
  } catch (err) {
    return done(err);
  }
}));
