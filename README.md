# Sound Healing

A calm, single-page Flask site with an image gallery, a video gallery and an audio gallery.

## Run it

```bash
uv sync
uv run app.py
```

## Run in production (Gunicorn)

```bash
uv sync
uv run gunicorn app:app
```

This serves the site on port 8000 using the settings in `gunicorn.conf.py`.
Change them with environment variables, e.g. `PORT=8080 WEB_CONCURRENCY=4 uv run gunicorn app:app`.

## Adding your media

Drop files into these folders and refresh. Files are sorted by name
(file names are never shown on the page).

| Folder | File types | Notes |
|---|---|---|
| `static/media/images/` | jpg, jpeg, png, webp, gif | Shown in a masonry gallery with a click-to-enlarge view |
| `static/media/videos/` | mp4, webm, mov | Add `name.jpg` next to `name.mp4` to use it as the cover image |
| `static/media/audio/`  | mp3, wav, ogg, m4a, aac, flac, opus | Shown as a player list, one track plays at a time |

While the image or video folder is empty, the page shows placeholders. While the
audio folder is empty, the Listen section says recordings are coming soon.

## Customizing

- **Text**: `SITE` in `app.py` (title, tagline, intro). Placeholder captions are `MOCK_IMAGES` and `MOCK_VIDEOS`.
- **Colors**: the variables at the top of `static/css/style.css`.

## Layout

```
app.py              Flask app, media discovery, placeholder data
gunicorn.conf.py    Production server settings
templates/          base.html (layout), index.html (page), 404.html
static/css/         style.css
static/js/          main.js (breathing guide, lightbox, audio player)
static/media/       your images, videos and audio
```
