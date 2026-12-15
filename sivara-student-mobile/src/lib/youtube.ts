// src/lib/youtube.ts
const ID_RE = /^[A-Za-z0-9_-]{11}$/;

/** Extract an 11-char YouTube video id from watch, youtu.be, embed, shorts, or live URLs. */
export function getYoutubeVideoId(url?: string | null, knownId?: string | null): string | null {
  if (knownId && ID_RE.test(knownId)) return knownId;
  if (!url) return null;

  const patterns = [
    /[?&]v=([A-Za-z0-9_-]{11})/,
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /\/(?:embed|shorts|live|v)\/([A-Za-z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = re.exec(url);
    if (m) return m[1];
  }
  return null;
}

export function youtubeEmbedUrl(videoId: string): string {
  // Same parameters as the web MaterialDetailModal iframe.
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1`;
}

export function youtubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}
