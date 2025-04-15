const express=require('express');
const bodyParser=require('body-parser');
const cors=require('cors');
const db=require('./db');
const passport = require('passport');
const session = require('express-session');
const authRoutes = require('./routes/auth');
const videoRoutes = require('./routes/videoRoutes');
const validVideoRoutes = require('./routes/validVideoRoutes');
const blogRoutes = require('./routes/blogRoutes');
require('./auth/google');

require('dotenv').config();

const app=express();

// app.use(session({
//     secret: process.env.SESSION_SECRET,
//     resave: false,
//     saveUninitialized: true
// }));


app.use(bodyParser.json());
app.use(bodyParser.urlencoded({extended:true}));
app.use(passport.initialize());
//app.use(passport.session());
app.use(cors());

app.use('/auth', authRoutes);
app.use('/api/video', videoRoutes);
app.use('/api/valid', validVideoRoutes);
app.use('/api/blog',blogRoutes);


app.get('/', (req, res) => {
    res.send(`<a href="/auth/google">Login with Google</a>`);
  });

  app.listen(3000, () => {
    console.log('🚀 Server started on http://localhost:3000');
  });  








