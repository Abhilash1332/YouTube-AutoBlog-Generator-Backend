
database :  findinproject


CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255) UNIQUE,
  google_id VARCHAR(255)
);



google login link 
http://localhost:3000/auth/google/callback


//python packages

pip install yt-dlp openai-whisper requests pillow


/api
post
http://localhost:3000/api/video/analyze

{
  "url": "https://www.youtube.com/watch?v=tK4qSZHc9dk"
}



cd findinproject/
  783  python3 -m venv venv
  784  sudo apt install python3.12-venv
  785  python3 -m venv venv
  786  source venv/bin/activate
  787  pip install yt-dlp openai-whisper requests pillow
deactivate


Apr11


source venv/bin/activate
pip install youtube-transcript-api
deactivate

npm install jsonwebtoken
