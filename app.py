"""Sound Healing — a calm landing page with image, video and audio galleries.

Run with uv:
    uv sync
    uv run app.py
Then open http://127.0.0.1:5000

Adding your own media
---------------------
Drop files into these folders and they appear on the page automatically,
sorted by file name (file names are never shown on the page):

    static/media/images/   .jpg .jpeg .png .webp .gif
    static/media/videos/   .mp4 .webm .mov   (optional poster: same name + .jpg/.png)
    static/media/audio/    .mp3 .wav .ogg .m4a .aac .flac .opus

While the image or video folder is empty, the page shows soft placeholders.
While the audio folder is empty, the Listen section says recordings are coming soon.
"""
import os
from pathlib import Path

from flask import Flask, render_template, url_for

app = Flask(__name__)

BASE = Path(__file__).parent
MEDIA = BASE / "static" / "media"

IMAGE_EXT = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
VIDEO_EXT = {".mp4", ".webm", ".mov"}
AUDIO_EXT = {".mp3", ".wav", ".ogg", ".m4a", ".aac", ".flac", ".opus"}

SITE = {
    "title": "Sound Healing",
    "tagline": "Breathe in. Slow down. Let the sound hold you.",
    "intro": (
        "Gentle tones of singing bowls, gongs and chimes, gathered here for "
        "moments of calm. Take a breath, press play, and simply listen."
    ),
}

# Placeholders shown until real files are added. "hue" picks a soft color.
MOCK_IMAGES = [
    {"title": "Crystal singing bowls", "icon": "bowl", "hue": "sage"},
    {"title": "Morning gong bath", "icon": "gong", "hue": "sky"},
    {"title": "Chimes in the breeze", "icon": "chimes", "hue": "lavender"},
    {"title": "Ocean drum", "icon": "wave", "hue": "peach"},
    {"title": "Candlelit circle", "icon": "moon", "hue": "lavender"},
    {"title": "Tibetan bowls", "icon": "bowl", "hue": "sky"},
    {"title": "Forest session", "icon": "leaf", "hue": "sage"},
    {"title": "Sunrise tones", "icon": "sun", "hue": "peach"},
]

MOCK_VIDEOS = [
    {"title": "A full sound bath journey", "length": "24:10", "hue": "sky",
     "text": "Lie back and drift through layers of bowls and gongs."},
    {"title": "Five-minute reset", "length": "5:02", "hue": "sage",
     "text": "A short pause for a busy day."},
    {"title": "Meet the instruments", "length": "8:45", "hue": "lavender",
     "text": "The sounds of each bowl, gong and chime, one by one."},
]



def media_files(folder: str, extensions: set) -> list:
    directory = MEDIA / folder
    if not directory.is_dir():
        return []
    return sorted(p for p in directory.iterdir() if p.is_file() and p.suffix.lower() in extensions)


def static_url(path: Path) -> str:
    return url_for("static", filename=path.relative_to(BASE / "static").as_posix())


def load_images():
    files = media_files("images", IMAGE_EXT)
    if not files:
        return MOCK_IMAGES, True
    return [{"src": static_url(p)} for p in files], False


def load_videos():
    files = media_files("videos", VIDEO_EXT)
    if not files:
        return MOCK_VIDEOS, True
    videos = []
    for p in files:
        poster = next((p.with_suffix(ext) for ext in (".jpg", ".jpeg", ".png", ".webp")
                       if p.with_suffix(ext).exists()), None)
        videos.append({
            "src": static_url(p),
            "poster": static_url(poster) if poster else None,
        })
    return videos, False


def load_tracks():
    files = media_files("audio", AUDIO_EXT)
    return [{"title": f"Track {i}", "src": static_url(p)} for i, p in enumerate(files, 1)]


@app.context_processor
def inject_site():
    return {"site": SITE}


@app.route("/")
def index():
    images, images_mock = load_images()
    videos, videos_mock = load_videos()
    tracks = load_tracks()
    return render_template(
        "index.html",
        images=images, images_mock=images_mock,
        videos=videos, videos_mock=videos_mock,
        tracks=tracks,
    )


@app.errorhandler(404)
def not_found(_error):
    return render_template("404.html"), 404


if __name__ == "__main__":
    app.run(debug=os.environ.get("FLASK_DEBUG", "1") == "1")
