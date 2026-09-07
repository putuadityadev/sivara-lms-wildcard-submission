/**
 * YouTube URL validation and video ID extraction utilities
 * Supports three main YouTube URL formats:
 * 1. Standard: https://www.youtube.com/watch?v=VIDEO_ID
 * 2. Short: https://youtu.be/VIDEO_ID
 * 3. Embed: https://www.youtube.com/embed/VIDEO_ID
 */

/**
 * Regular expression pattern for validating YouTube URLs
 * Matches youtube.com/watch, youtu.be/, and youtube.com/embed formats
 */
export const YOUTUBE_URL_REGEX =
  /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)[\w-]{11}/;

/**
 * Regular expression for extracting the 11-character video ID from YouTube URLs
 */
const VIDEO_ID_EXTRACTION_REGEX =
  /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/;

/**
 * Validates if a given URL is a valid YouTube URL
 * @param url - The URL to validate
 * @returns true if the URL matches YouTube format, false otherwise
 */
export function isValidYouTubeUrl(url: string): boolean {
  if (!url || typeof url !== 'string') {
    return false;
  }
  return YOUTUBE_URL_REGEX.test(url);
}

/**
 * Extracts the 11-character video ID from a YouTube URL
 * @param url - The YouTube URL to extract the video ID from
 * @returns The video ID if found, null otherwise
 */
export function extractYouTubeVideoId(url: string): string | null {
  if (!url || typeof url !== 'string') {
    return null;
  }

  const match = url.match(VIDEO_ID_EXTRACTION_REGEX);
  return match ? match[1] : null;
}
