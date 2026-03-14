import exifr from 'exifr';
import type { PhotoEntry } from '../types';
import { ageDays as calcAgeDays } from './ageUtils';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/heic', 'image/heif', 'image/webp', 'image/avif'];
const VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];

function isMedia(file: File): boolean {
  return IMAGE_TYPES.includes(file.type) || VIDEO_TYPES.includes(file.type);
}

function isVideo(file: File): boolean {
  return VIDEO_TYPES.includes(file.type);
}

async function extractDate(file: File): Promise<Date | null> {
  // Videos – try to get date from filename or file last modified
  if (isVideo(file)) {
    return extractDateFromFilename(file.name) ?? new Date(file.lastModified);
  }

  try {
    const exif = await exifr.parse(file, { pick: ['DateTimeOriginal', 'CreateDate', 'DateTime'] });
    if (exif?.DateTimeOriginal) return new Date(exif.DateTimeOriginal);
    if (exif?.CreateDate) return new Date(exif.CreateDate);
    if (exif?.DateTime) return new Date(exif.DateTime);
  } catch {
    // fall through
  }

  return extractDateFromFilename(file.name) ?? new Date(file.lastModified);
}

/** Try to parse a date out of common filename patterns like IMG_20210704, 2021-07-04, 20210704 */
function extractDateFromFilename(name: string): Date | null {
  // YYYY-MM-DD
  const iso = name.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    const d = new Date(`${iso[1]}-${iso[2]}-${iso[3]}`);
    if (!isNaN(d.getTime())) return d;
  }
  // YYYYMMDD
  const compact = name.match(/(\d{4})(\d{2})(\d{2})/);
  if (compact) {
    const d = new Date(`${compact[1]}-${compact[2]}-${compact[3]}`);
    if (!isNaN(d.getTime())) return d;
  }
  return null;
}

export async function loadFilesForPerson(
  files: File[],
  birthDate: Date,
  onProgress?: (loaded: number, total: number) => void,
): Promise<PhotoEntry[]> {
  const mediaFiles = files.filter(isMedia);
  const results: PhotoEntry[] = [];

  for (let i = 0; i < mediaFiles.length; i++) {
    const file = mediaFiles[i];
    const dateTaken = await extractDate(file);
    if (!dateTaken) continue;

    const days = calcAgeDays(birthDate, dateTaken);
    // Only include photos taken after birth (or very close to it)
    if (days < -30) continue;

    results.push({
      id: `${file.name}-${file.lastModified}`,
      file,
      dateTaken,
      ageDays: Math.max(0, days),
      url: URL.createObjectURL(file),
      isVideo: isVideo(file),
    });

    onProgress?.(i + 1, mediaFiles.length);
  }

  return results.sort((a, b) => a.ageDays - b.ageDays);
}

/** Release object URLs to avoid memory leaks. Skips Google Photos entries (no local object URL). */
export function revokePhotoUrls(photos: PhotoEntry[]): void {
  for (const p of photos) {
    if (p.file !== null) URL.revokeObjectURL(p.url);
  }
}
