"""Gunicorn settings. Run with:  uv run gunicorn app:app

Override any value with environment variables, e.g. PORT=8080 WEB_CONCURRENCY=4.
"""
import multiprocessing
import os

bind = f"0.0.0.0:{os.environ.get('PORT', '8000')}"
workers = int(os.environ.get("WEB_CONCURRENCY", min(multiprocessing.cpu_count() * 2 + 1, 4)))
# Threads let one worker keep serving pages while another visitor streams a long video.
threads = int(os.environ.get("GUNICORN_THREADS", 4))
timeout = 120
accesslog = "-"
errorlog = "-"
