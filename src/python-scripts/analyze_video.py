import sys
import json
import re
from youtube_transcript_api import YouTubeTranscriptApi, TranscriptsDisabled
import yt_dlp

def extract_video_id(url):
    match = re.search(r"(?:v=|youtu\.be/)([a-zA-Z0-9_-]{11})", url)
    return match.group(1) if match else None

def get_video_metadata(url):
    ydl_opts = {
        'quiet': True,
        'skip_download': True,
    }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        try:
            info = ydl.extract_info(url, download=False)
            return {
                "title": info.get("title"),
                "description": info.get("description"),
                "thumbnail": info.get("thumbnail"),
                "upload_date": info.get("upload_date"),  # format: YYYYMMDD
                "duration": info.get("duration"),  # in seconds
            }
        except Exception as e:
            return {
                "error": f"Failed to fetch video metadata: {str(e)}"
            }

def get_transcript(video_id):
    try:
        transcript_list = YouTubeTranscriptApi.list_transcripts(video_id)
        transcripts = list(transcript_list)

        available_languages = [{
            "language_code": t.language_code,
            "is_generated": t.is_generated,
            "is_translatable": t.is_translatable
        } for t in transcripts]

        selected_transcript = transcripts[0]
        transcript_data = selected_transcript.fetch()

        plain_text = " ".join([entry.text for entry in transcript_data])

        serializable_transcript = [
            {
                "text": entry.text,
                "start": entry.start,
                "duration": entry.duration
            }
            for entry in transcript_data
        ]

        return {
            "transcript_available": True,
            "language_used": selected_transcript.language_code,
            "available_languages": available_languages,
            "plain_text": plain_text
        }

    except TranscriptsDisabled:
        return {
            "transcript_available": False,
            "message": "Transcripts are disabled for this video"
        }
    except Exception as e:
        return {
            "transcript_available": False,
            "error": str(e)
        }

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No video URL provided"}))
        sys.exit(1)

    url = sys.argv[1]
    video_id = extract_video_id(url)
    if not video_id:
        print(json.dumps({"error": "Invalid YouTube URL"}))
        sys.exit(1)

    transcript_data = get_transcript(video_id)
    metadata = get_video_metadata(url)

    result = {
        "video_metadata": metadata,
        "transcript_info": transcript_data
    }

    print(json.dumps(result, ensure_ascii=False, indent=2))
