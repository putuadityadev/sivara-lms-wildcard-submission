// src/lib/fileDownload.ts
// Download an auth-protected backend file into the cache and open it with the OS viewer.
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { api, API_BASE_URL } from '../api/client';
import { useSession } from '../stores/session';
import { getExtension, mimeFromName } from './attachments';

const DOWNLOAD_DIR = 'downloads';

export function sanitizeFileName(name: string): string {
  const cleaned = name
    .normalize('NFKD')
    .replace(/[^\w.\- ]+/g, '')
    .trim()
    .replace(/\s+/g, '_');
  return (cleaned || 'berkas').slice(0, 80);
}

/** Ensure the name ends with an extension so the OS can pick a viewer app. */
function withExtension(name: string, mimeType: string): string {
  if (getExtension(name)) return name;
  const extByMime: Record<string, string> = {
    'application/pdf': 'pdf',
    'image/jpeg': 'jpg',
    'image/png': 'png',
  };
  const ext = extByMime[mimeType];
  return ext ? `${name}.${ext}` : name;
}

function authHeaders(): Record<string, string> {
  const { slug, accessToken } = useSession.getState();
  const headers: Record<string, string> = {};
  if (slug) headers['X-Tenant-Context'] = slug;
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  return headers;
}

async function download(url: string, target: File): Promise<File> {
  return File.downloadFileAsync(url, target, { headers: authHeaders(), idempotent: true });
}

export interface OpenRemoteFileOptions {
  /** API path relative to API_BASE_URL, e.g. `/material-details/{id}/download`. */
  path: string;
  fileName: string;
  mimeType?: string;
}

/**
 * Downloads an authenticated file and opens it. Retries once after refreshing the
 * access token when the server answers 401 (the axios interceptor performs the refresh).
 */
export async function downloadAndOpen({ path, fileName, mimeType }: OpenRemoteFileOptions): Promise<void> {
  const mime = mimeType || mimeFromName(fileName);
  const dir = new Directory(Paths.cache, DOWNLOAD_DIR);
  dir.create({ idempotent: true });
  const target = new File(dir, withExtension(sanitizeFileName(fileName), mime));
  const url = `${API_BASE_URL}${path}`;

  let file: File;
  try {
    file = await download(url, target);
  } catch (err: any) {
    if (!/\b401\b/.test(String(err?.message))) throw err;
    // Trigger the transparent refresh in the axios response interceptor, then retry.
    await api.get('/auth/me');
    file = await download(url, target);
  }

  if (await File.canPreview(file, { mimeType: mime })) {
    await File.preview(file, { mimeType: mime, title: fileName });
    return;
  }
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, { mimeType: mime, dialogTitle: fileName });
    return;
  }
  throw new Error('Tidak ada aplikasi untuk membuka berkas ini.');
}

/** Remove cached downloads (e.g. from a "Hapus Cache" action). */
export function clearDownloadCache(): void {
  const dir = new Directory(Paths.cache, DOWNLOAD_DIR);
  if (dir.exists) dir.delete();
}
