// src/lib/attachments.ts
// Picking, compressing, and validating a single submission attachment.
// Mirrors backend rules in sivara-backend/src/assignment/assignment-submission.controller.ts
// (FileInterceptor('file'), 25 MB limit, extension/MIME whitelist, no HEIC).
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { File } from 'expo-file-system';

export const MAX_ATTACHMENT_BYTES = 25 * 1024 * 1024;
const MAX_IMAGE_EDGE = 1920;

const MIME_BY_EXT: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  txt: 'text/plain',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  zip: 'application/zip',
};

export const DOCUMENT_MIME_WHITELIST = Array.from(new Set(Object.values(MIME_BY_EXT)));

export interface Attachment {
  uri: string;
  name: string;
  mimeType: string;
  size: number;
  isImage: boolean;
}

export class AttachmentError extends Error {}

export function getExtension(name: string): string {
  const match = /\.([a-z0-9]+)$/i.exec(name);
  return match ? match[1].toLowerCase() : '';
}

export function mimeFromName(name: string, fallback = 'application/octet-stream'): string {
  return MIME_BY_EXT[getExtension(name)] || fallback;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function timestamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
}

function fileSize(uri: string, reported?: number | null): number {
  if (reported && reported > 0) return reported;
  try {
    return new File(uri).size ?? 0;
  } catch {
    return 0;
  }
}

function assertWithinLimit(size: number) {
  if (size > MAX_ATTACHMENT_BYTES) {
    throw new AttachmentError(
      `Ukuran berkas ${formatBytes(size)} melebihi batas 25 MB. Pilih berkas yang lebih kecil.`
    );
  }
}

/** Downscale to MAX_IMAGE_EDGE and re-encode as JPEG (also converts HEIC, which the backend rejects). */
async function toCompressedJpeg(
  asset: ImagePicker.ImagePickerAsset,
  assignmentId: string
): Promise<Attachment> {
  const ctx = ImageManipulator.manipulate(asset.uri);
  const longest = Math.max(asset.width || 0, asset.height || 0);
  if (longest > MAX_IMAGE_EDGE) {
    ctx.resize(
      (asset.width || 0) >= (asset.height || 0)
        ? { width: MAX_IMAGE_EDGE, height: null }
        : { width: null, height: MAX_IMAGE_EDGE }
    );
  }
  const image = await ctx.renderAsync();
  const result = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 });

  const size = fileSize(result.uri);
  assertWithinLimit(size);

  return {
    uri: result.uri,
    name: `tugas-${assignmentId.slice(0, 8)}-${timestamp()}.jpg`,
    mimeType: 'image/jpeg',
    size,
    isImage: true,
  };
}

/** Returns null when the user cancels. Throws AttachmentError for permission/validation problems. */
export async function takePhoto(assignmentId: string): Promise<Attachment | null> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) {
    throw new AttachmentError(
      'Izin kamera ditolak. Aktifkan izin kamera untuk Sivara di Pengaturan perangkat.'
    );
  }
  const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 });
  if (result.canceled || !result.assets?.[0]) return null;
  return toCompressedJpeg(result.assets[0], assignmentId);
}

export async function pickFromGallery(assignmentId: string): Promise<Attachment | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 1,
    allowsMultipleSelection: false,
  });
  if (result.canceled || !result.assets?.[0]) return null;
  return toCompressedJpeg(result.assets[0], assignmentId);
}

export async function pickDocument(): Promise<Attachment | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: DOCUMENT_MIME_WHITELIST,
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (result.canceled || !result.assets?.[0]) return null;

  const asset = result.assets[0];
  const ext = getExtension(asset.name);
  if (!MIME_BY_EXT[ext]) {
    throw new AttachmentError(
      'Format berkas tidak didukung. Gunakan PDF, Word, Excel, PowerPoint, TXT, JPG/PNG/WEBP, atau ZIP.'
    );
  }

  const size = fileSize(asset.uri, asset.size);
  assertWithinLimit(size);

  const mimeType = MIME_BY_EXT[ext];
  return {
    uri: asset.uri,
    name: asset.name,
    mimeType,
    size,
    isImage: mimeType.startsWith('image/'),
  };
}
