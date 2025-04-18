const axios = require('axios');
require('dotenv').config();
const jwt = require('jsonwebtoken');
const db = require('../db');
const { spawn } = require('child_process');
const path = require('path');


    function getVideoIdFromUrl(url) {
        try {
          const parsedUrl = new URL(url);
      
          // Format: https://www.youtube.com/watch?v=VIDEO_ID
          if (parsedUrl.hostname.includes('youtube.com') && parsedUrl.searchParams.has('v')) {
            return parsedUrl.searchParams.get('v');
          }
      
          // Format: https://youtu.be/VIDEO_ID
          if (parsedUrl.hostname === 'youtu.be') {
            return parsedUrl.pathname.slice(1); // Remove leading slash
          }
      
          // Format: https://www.youtube.com/embed/VIDEO_ID
          if (parsedUrl.pathname.startsWith('/embed/')) {
            return parsedUrl.pathname.split('/embed/')[1];
          }
      
          return null;
        } catch (err) {
          return null;
        }
    }
      

const ValidatingVideo = async (req, res) => {
  const videoUrl = req.body.url;
  const videoId = getVideoIdFromUrl(videoUrl);

  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!videoId) {
    return res.status(400).json({ error: 'Invalid YouTube URL' });
  }


  const [rows]=await db.query("select * from blog_posts where video_id = ? and deleted = 'N' ",[
    videoId
  ]);

  if(rows.length>0){
    return res.status(400).json({message:'A blog post with this YouTube URL already exists'})
  }


  if (!token) return res.sendStatus(401); // No token

  try {
    const videoResponse = await axios.get(`https://www.googleapis.com/youtube/v3/videos`, {
      params: {
        part: 'snippet',
        id: videoId,
        key: process.env.YOUTUBEAPI
      }
    });

    const videoData = videoResponse.data.items[0];

    if (!videoData) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const channelId = videoData.snippet.channelId;
    const channelTitle = videoData.snippet.channelTitle;


    jwt.verify(token, process.env.JWT_SECRET, async (err, user) => {
        if (err) return res.sendStatus(403); 
      
        try {
          const [rows] = await db.query('SELECT youtube_channel_id FROM users WHERE google_id = ?', [
            user.id
          ]);
      
          if (rows.length === 0) {
            return res.status(404).json({ message: "User not found" });
          }
      
          const youtubeChannelId = rows[0].youtube_channel_id;
      
          if (channelId.trim() === youtubeChannelId.trim()) {


              const pythonPath = path.join(__dirname, '..', '..', 'venv', 'bin', 'python');
                  const scriptPath = path.join(__dirname, '..', 'python-scripts', 'analyze_video.py');
              
                  const python = spawn(pythonPath, [scriptPath, videoUrl]);
              
                  let output = '';
                  let errorOutput = '';
              
                  python.stdout.on('data', (data) => {
                      output += data.toString();
                  });
              
                  python.stderr.on('data', (data) => {
                      errorOutput += data.toString();
                  });
              
                  python.on('close', (code) => {
                      if (code === 0) {
                          try {
                              const json = JSON.parse(output);
                              res.status(200).json(json);
                          } catch (parseErr) {
                              res.status(500).json({ error: 'Failed to parse Python response', details: parseErr.message });
                          }
                      } else {
                          res.status(500).json({ error: 'Python script failed', details: errorOutput });
                      }
                  });
          } else {
            res.status(400).json({ message: "Invalid" });
          }
        } catch (error) {
          console.error(error);
          res.status(500).json({ message: "Server error" });
        }
      });

    // res.json({
    //   channelId,
    //   channelTitle,
    //   title: videoData.snippet.title,
    //   description: videoData.snippet.description
    // });

  } catch (error) {
    console.error('YouTube API Error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch video details' });
  }
};

module.exports = { ValidatingVideo };
