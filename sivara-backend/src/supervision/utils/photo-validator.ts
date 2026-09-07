/**
 * Photo file validation utilities for teaching evidence
 * Validates file types and sizes for uploaded photo evidence
 */

/**
 * Allowed image MIME types for photo evidence
 */
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
] as const;

/**
 * Allowed image file extensions for photo evidence
 */
export const ALLOWED_IMAGE_EXTENSIONS = [
  '.jpg',
  '.jpeg',
  '.png',
  '.gif',
  '.webp',
] as const;

/**
 * Maximum file size for photo evidence in bytes (10MB)
 */
export const MAX_PHOTO_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

/**
 * Maximum file size for photo evidence in megabytes
 */
export const MAX_PHOTO_SIZE_MB = 10;

/**
 * Validates if a file's MIME type is an allowed image type
 * @param mimeType - The MIME type to validate
 * @returns true if the MIME type is allowed, false otherwise
 */
export function isValidImageType(mimeType: string): boolean {
  if (!mimeType || typeof mimeType !== 'string') {
    return false;
  }
  return ALLOWED_IMAGE_TYPES.includes(
    mimeType.toLowerCase() as (typeof ALLOWED_IMAGE_TYPES)[number],
  );
}

/**
 * Validates if a file extension is an allowed image extension
 * @param filename - The filename or extension to validate
 * @returns true if the extension is allowed, false otherwise
 */
export function isValidImageExtension(filename: string): boolean {
  if (!filename || typeof filename !== 'string') {
    return false;
  }
  const extension = filename.toLowerCase();
  return ALLOWED_IMAGE_EXTENSIONS.some((ext) => extension.endsWith(ext));
}

/**
 * Validates if a file size is within the allowed limit
 * @param sizeInBytes - The file size in bytes
 * @returns true if the size is within the limit, false otherwise
 */
export function isValidPhotoSize(sizeInBytes: number): boolean {
  if (typeof sizeInBytes !== 'number' || sizeInBytes < 0) {
    return false;
  }
  return sizeInBytes <= MAX_PHOTO_SIZE_BYTES;
}

/**
 * Validates a photo file for both type and size
 * @param file - The file object with mimetype and size properties
 * @returns An object with isValid boolean and optional error message
 */
export function validatePhotoFile(file: {
  mimetype: string;
  size: number;
  originalname?: string;
}): { isValid: boolean; error?: string } {
  if (!file) {
    return { isValid: false, error: 'No file provided' };
  }

  // Validate file type
  if (!isValidImageType(file.mimetype)) {
    return {
      isValid: false,
      error: 'Invalid file type. Allowed types: JPEG, PNG, GIF, WEBP',
    };
  }

  // Validate file extension if filename is provided
  if (file.originalname && !isValidImageExtension(file.originalname)) {
    return {
      isValid: false,
      error:
        'Invalid file extension. Allowed extensions: .jpg, .jpeg, .png, .gif, .webp',
    };
  }

  // Validate file size
  if (!isValidPhotoSize(file.size)) {
    return {
      isValid: false,
      error: `File size exceeds ${MAX_PHOTO_SIZE_MB}MB limit`,
    };
  }

  return { isValid: true };
}
