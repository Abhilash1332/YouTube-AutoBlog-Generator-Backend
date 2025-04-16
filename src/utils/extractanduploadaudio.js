const ytdlp = require('yt-dlp-exec');
const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs');
const path = require('path');
const { S3 } = require('aws-sdk');
const db = require('../db');
const {getVideoIdFromUrl} =require('../utils/getVideoId');


const s3 = new S3({
  accessKeyId: process.env.AWS_ACCESS_KEY,
  secretAccessKey: process.env.AWS_SECRET_KEY,
  region: process.env.AWS_REGION
});

// Extract audio and upload to S3
const extractAndUploadAudio = async (youtubeUrl, blogId) => {
  try {
    const videoId = getVideoIdFromUrl(youtubeUrl);
    const tempFilePath = path.join(__dirname, `../temp/${videoId}.mp3`);

    // Step 1: Download audio using yt-dlp
    await ytdlp(youtubeUrl, {
      extractAudio: true,
      audioFormat: "mp3",
      output: tempFilePath
    });

    // Step 2: Upload to S3
    const fileContent = fs.readFileSync(tempFilePath);
    const s3Key = `audio/${videoId}/${videoId}.mp3`;

    await s3.upload({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: s3Key,
      Body: fileContent,
      ContentType: 'audio/mpeg',
    }).promise();

    const audioUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${s3Key}`;

    // Step 3: Update audio_status in DB
    await db.query(
      `UPDATE blog_posts SET audio_url = ?, audio_status = 'Completed' WHERE id = ?`,
      [audioUrl, blogId]
    );

    // Step 4: Cleanup temp file
    fs.unlinkSync(tempFilePath);

    console.log(`✅ Audio processing complete for Blog ID ${blogId}`);
  } catch (error) {
    console.error(`❌ Error processing audio for Blog ID ${blogId}`, error);

    // Optional: Set audio_status = 'failed'
    await db.query(
      `UPDATE blog_posts SET audio_status = 'failed' WHERE id = ?`,
      [blogId]
    );
  }
};

module.exports = { extractAndUploadAudio };
