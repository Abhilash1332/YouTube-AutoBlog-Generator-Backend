import sys
import json
import re
from youtube_transcript_api import YouTubeTranscriptApi, TranscriptsDisabled
import yt_dlp
from dotenv import load_dotenv
load_dotenv()
from openai import OpenAI
import os
import tiktoken
import google.generativeai as genai
import re


# api_key = os.getenv("OPEN_AI_KEY")
# client = OpenAI(api_key=api_key)
# encoding = tiktoken.encoding_for_model("gpt-3.5-turbo")

genai.configure(api_key=os.getenv("GEMINI"))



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

# def chunk_text(text, max_tokens=2000):
#     words = text.split()
#     chunks = []
#     chunk = []
#     tokens = 0

#     for word in words:
#         tokens += len(encoding.encode(word))
#         chunk.append(word)
#         if tokens >= max_tokens:
#             chunks.append(" ".join(chunk))
#             chunk = []
#             tokens = 0
#     if chunk:
#         chunks.append(" ".join(chunk))
#     return chunks




def summarize_transcript(transcript, language_code='en'):

    # transcript = re.sub(r'[\u200c\u200b]', '', transcript)
    # transcript = re.sub(r'[^a-zA-Z0-9\s,.!?]', '', transcript)


    model = genai.GenerativeModel("gemini-2.0-flash")

    prompt = f"""
        Summarize the following transcript in {language_code}.

        - Limit the summary to **60 words maximum**
        - Write in a clear, blog-style tone.
        - Exclude greetings like like/share/subscribe.
        - Focus only on the key points and insights.
        - Do NOT include any Zero Width characters such as "\u200c" or "\u200b". Only use the standard space character (U+0020) for spacing between words.
        - Do NOT include any Zero Width characters such as "\u200c" or "\u200b". These MUST be completely absent from the entire output, including within words. Use only standard, visible spacing.
        - As a final step, please ensure that the output contains absolutely no instances of the following characters: "\u200c", "\u200b". If they appear, remove them.
        - ✦ Do NOT start with phrases like "Here is a summary", "According to the transcript", or similar meta statements.
        - Do NOT use emojis, special symbols, or characters that may render as �, ☐, or appear as blank squares.
        - Only use standard, readable characters supported in mobile and web fonts for the selected language.
        - Do NOT include any information that is not present in the transcript. Avoid hallucinating or assuming context based on the title, thumbnail, or external sources.
        - Start directly with the summary content.

        Transcript:
        {transcript}
        """

    response = model.generate_content(prompt)


    return  response.text

def blogify_text(transcript, language_code='en'):

    model = genai.GenerativeModel("gemini-2.0-flash")

    prompt = f"""
        Convert the following transcript into a blog post in [language_code].Ensure NO Zero Width characters (\u200c, \u200b) are present in the output.

        - Keep it concise, clear, and easy to read.
        - Extract and include all important points, but avoid unnecessary details or overly long paragraphs.
        - Maintain a natural and engaging tone, suitable for a general audience.
        - Structure it with a brief introduction, informative body, and short conclusion.
        - Do NOT include meta phrases like "Here's a blog post" or "As per the transcript".
        - Do NOT add any phrases related to liking, sharing, commenting, or subscribing.
        - Do NOT include any Zero Width characters such as "\u200c" or "\u200b". Only use the standard space character (U+0020) for spacing between words.
        - Do NOT include any Zero Width characters such as "\u200c" or "\u200b". These MUST be completely absent from the entire output, including within words. Use only standard, visible spacing.
        - As a final step, please ensure that the output contains absolutely no instances of the following characters: "\u200c", "\u200b". If they appear, remove them.
        - Do NOT use emojis, special symbols, or characters that may render as �, ☐, or appear as blank squares.
        - Only use standard, readable characters supported in mobile and web fonts for the selected language.
        - Do NOT include any information that is not present in the transcript. Avoid hallucinating or assuming context based on the title, thumbnail, or external sources.
        - Write it like a real blog — start directly with the topic.

        Transcript:
        {transcript}

        """
  
    response = model.generate_content(prompt)
    return  response.text    
    

# def summarize_transcript(transcript, language_code='te'):
#     chunks = chunk_text(transcript)
#     summaries = []

#     system_prompt = f"""
# You are a professional summarizer fluent in {language_code}.
# Summarize the transcript in a coherent, insightful manner, focusing on:

# - Scientific and factual content
# - Insights about extraterrestrial existence, their technology, and their impact on Earth
# - Refrain from summarizing greetings, "like, share, subscribe" lines, or promotional content
# - Write clearly and logically, maintaining flow and continuity across paragraphs.
# - Provide a well-rounded summary without omitting key details or introducing confusion.
#   Respond only in {language_code}. Write clearly and fully.
# """

#     for i, chunk in enumerate(chunks):
#         response = client.chat.completions.create(
#             model="gpt-3.5-turbo",
#             messages=[
#                 {"role": "system", "content": system_prompt},
#                 {"role": "user", "content": f"Transcript chunk:\n{chunk}"}
#             ],
#             max_tokens=1000,
#             temperature=0.5
#         )
#         summaries.append(response.choices[0].message.content.strip())

#     # Step 3: Combine summaries
#     combined = "\n\n".join(summaries)

#     if len(encoding.encode(combined)) > 2000:
#         # Final summary step in 60 words
#         final_summary_prompt = f"""
# You are an expert summarizer in {language_code}.

# Your task is to produce a meaningful, concise, and accurate summary of the provided transcript. Focus on:

# - The core ideas, factual insights, and key discussions.
# - Ignore filler content, greetings, "like, share, subscribe," or unrelated promotional content.
# - Make the summary sound like a coherent and professional article, addressing important facts, not just generalizations.
# - Ensure the summary **stays logically connected** and **complete**, offering a **clear understanding of the key points**.
# - The summary should be between 100 words, making sure to capture all 
# - Write fluently and clearly in {language_code}.
# """

#         final_response = client.chat.completions.create(
#             model="gpt-4",  # Or "gpt-3.5-turbo" if needed
#             messages=[
#                 {"role": "system", "content": final_summary_prompt},
#                 {"role": "user", "content": combined}
#             ],
#             max_tokens=700,
#             temperature=0.5
#         )
#         return final_response.choices[0].message.content.strip()

#     return combined





# def blogify_text(text, language_code='en'):
#     system_prompt = f"You convert transcripts into blog-style articles in the language: {language_code}."

#     response = client.chat.completions.create(
#         model="gpt-3.5-turbo",
#         messages=[
#             {"role": "system", "content": system_prompt},
#             {"role": "user", "content": f"Convert the following into a blog-style article:\n{text}"}
#         ],
#         max_tokens=800,
#         temperature=0.7
#     )
#     return response.choices[0].message.content.strip()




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

    language_code = transcript_data.get("language_used", "en")

    summary = summarize_transcript(transcript_data.get("plain_text", ""), language_code)
    blog_article = blogify_text(transcript_data.get("plain_text", ""), language_code)
    
    result = {
        "video_metadata": metadata,
        "transcript_info": transcript_data,
        "summary": summary,
        "blog_article": blog_article
    }

    print(json.dumps(result, ensure_ascii=False, indent=2))
