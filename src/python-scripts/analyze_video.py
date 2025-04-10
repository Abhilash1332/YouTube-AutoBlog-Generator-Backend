import sys
import json
import yt_dlp
import whisper
import subprocess
import os

def get_info(url):
    ydl_opts = {'quiet': True, 'skip_download': True}
    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(url, download=False)

    return {
        "title": info.get("title"),
        "description": info.get("description"),
        "thumbnail": info.get("thumbnail"),
        "duration": info.get("duration"),
        "upload_date": info.get("upload_date")
    }

def download_audio(url):
    subprocess.run(
        [
            'yt-dlp',
            '-f', 'bestaudio',
            '--extract-audio',
            '--audio-format', 'mp3',
            '--audio-quality', '0',
            '-o', 'audio.%(ext)s',
            url
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL
    )


def transcribe():
    model = whisper.load_model("base")
    result = model.transcribe("audio.mp3")
    return result["text"]

if __name__ == "__main__":
    try:
        video_url = sys.argv[1]
        info = get_info(video_url)
        download_audio(video_url)
        transcript = transcribe()
        output = {
            "video_details": info,
            "transcript": transcript
        }
        print(json.dumps(output))
    except Exception as e:
        print(json.dumps({"error": "Python script failed", "details": str(e)}))
