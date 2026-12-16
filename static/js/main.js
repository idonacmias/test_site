// ---------- Nav background once scrolled ----------
const nav = document.getElementById("nav");
const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ---------- Gentle reveal on scroll ----------
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
  revealEls.forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 90}ms`; io.observe(el); });
} else {
  revealEls.forEach((el) => el.classList.add("visible"));
}

// ---------- Breathing guide (matches the 8s CSS animation) ----------
const breathText = document.getElementById("breathText");
if (breathText) {
  let inhale = true;
  setInterval(() => {
    inhale = !inhale;
    breathText.style.opacity = 0;
    setTimeout(() => {
      breathText.textContent = inhale ? "Breathe in" : "Breathe out";
      breathText.style.opacity = 1;
    }, 500);
  }, 4000);
}

// ---------- Lightbox: images (with prev/next) and sample videos ----------
const lightbox = document.getElementById("lightbox");
const lbMedia = document.getElementById("lightboxMedia");
const lbCaption = document.getElementById("lightboxCaption");
const lbCount = document.getElementById("lightboxCount");
const lbPrev = lightbox && lightbox.querySelector(".prev");
const lbNext = lightbox && lightbox.querySelector(".next");
const phIcons = document.getElementById("phIcons");
const tiles = [...document.querySelectorAll("[data-lightbox]")];
const videoThumbs = [...document.querySelectorAll("[data-video-src]")];
let lbSet = null;  // the list being browsed (tiles or videoThumbs), null for a single item
let lbIndex = -1;

function imageContent(tile) {
  if (tile.dataset.src) {
    const img = document.createElement("img");
    img.src = tile.dataset.src;
    img.alt = "";
    return img;
  }
  const ph = document.createElement("div");
  ph.className = `ph hue-${tile.dataset.hue}`;
  const svg = phIcons.content.querySelector(`[data-icon="${tile.dataset.icon}"] svg`);
  if (svg) ph.appendChild(svg.cloneNode(true));
  return ph;
}

function videoContent(thumb) {
  const v = document.createElement("video");
  v.src = thumb.dataset.videoSrc;
  v.controls = true;
  v.playsInline = true;
  v.autoplay = true;
  v.addEventListener("play", () => stopOthers(v));
  return v;
}

function openLightbox(content, caption, set = null, index = -1) {
  lbSet = set; lbIndex = index;
  lbMedia.replaceChildren(content);
  lbCaption.textContent = caption || "";
  const browsing = set && set.length > 1;
  lbPrev.hidden = lbNext.hidden = !browsing;
  lbCount.textContent = browsing ? `${index + 1} / ${set.length}` : "";
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
}

function show(set, i) {
  const n = set.length;
  i = ((i % n) + n) % n; // wrap around both ways
  if (set === tiles) {
    openLightbox(imageContent(tiles[i]), tiles[i].dataset.title, set, i);
    // Load the neighbouring images in advance so moving left/right feels instant
    [i - 1, i + 1].forEach((j) => {
      const src = tiles[((j % n) + n) % n].dataset.src;
      if (src) new Image().src = src;
    });
  } else {
    openLightbox(videoContent(set[i]), "", set, i);
  }
}
const step = (d) => { if (lbSet) show(lbSet, lbIndex + d); };

function closeLightbox() {
  lightbox.hidden = true;
  lbMedia.replaceChildren(); // removing the video also stops it
  lbSet = null;
  document.body.style.overflow = "";
}

if (lightbox) {
  tiles.forEach((tile, i) => tile.addEventListener("click", () => show(tiles, i)));
  videoThumbs.forEach((thumb, i) => thumb.addEventListener("click", () => show(videoThumbs, i)));
  lbPrev.addEventListener("click", () => step(-1));
  lbNext.addEventListener("click", () => step(1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox || e.target.closest(".lightbox-close")) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
  });
  // Swipe on touch screens
  let touchX = null;
  lightbox.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    touchX = null;
  });

  document.querySelectorAll("[data-video-mock]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const el = document.createElement("div");
      el.className = `soon ${[...btn.classList].find((c) => c.startsWith("hue-"))}`;
      el.innerHTML = "<strong>Coming soon</strong><span>This video is on its way. Until then, try a track below.</span>";
      openLightbox(el, btn.dataset.title);
    });
  });
}

// ---------- Only one video or audio track plays at a time ----------
let current = null; // the audio track row that is playing

function stopOthers(except) {
  document.querySelectorAll("video").forEach((v) => { if (v !== except && !v.paused) v.pause(); });
  if (current && current !== except) { current.player.pause(); current.setPlaying(false); current = null; }
}

// ---------- Audio gallery ----------
const fmt = (s) => {
  if (!isFinite(s)) return "–:––";
  s = Math.max(0, Math.round(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/* A real audio file. */
class FileTrack {
  constructor(src, onTick, onEnd) {
    this.audio = new Audio(src);
    this.audio.preload = "metadata";
    this.audio.addEventListener("timeupdate", () => onTick(this.audio.currentTime, this.audio.duration));
    this.audio.addEventListener("loadedmetadata", () => onTick(0, this.audio.duration));
    this.audio.addEventListener("ended", onEnd);
  }
  play() { this.audio.play(); }
  pause() { this.audio.pause(); }
  seek(fraction) { if (isFinite(this.audio.duration)) this.audio.currentTime = fraction * this.audio.duration; }
}

document.querySelectorAll("[data-track]").forEach((row) => {
  const btn = row.querySelector(".track-play");
  const fill = row.querySelector(".track-fill");
  const time = row.querySelector(".track-time");
  const bar = row.querySelector(".track-bar");
  const title = row.querySelector("strong").textContent;

  const onTick = (t, d) => {
    fill.style.width = d ? `${(t / d) * 100}%` : "0";
    time.textContent = row.classList.contains("playing") || t > 0 ? `${fmt(t)} / ${fmt(d)}` : fmt(d);
  };
  const setPlaying = (on) => {
    row.classList.toggle("playing", on);
    btn.setAttribute("aria-label", `${on ? "Pause" : "Play"} ${title}`);
  };
  const onEnd = () => { setPlaying(false); if (current === row) current = null; };

  const player = new FileTrack(row.dataset.src, onTick, onEnd);
  row.player = player;
  row.setPlaying = setPlaying;

  btn.addEventListener("click", () => {
    if (row.classList.contains("playing")) {
      player.pause(); setPlaying(false); current = null;
      return;
    }
    stopOthers(row);
    player.play(); setPlaying(true); current = row;
  });

  bar.addEventListener("click", (e) => {
    const rect = bar.getBoundingClientRect();
    player.seek(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)));
  });
});
