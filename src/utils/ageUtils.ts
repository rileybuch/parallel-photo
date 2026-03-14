import type { PhotoEntry } from '../types';

/** Returns age in total days given a birth date and a photo date */
export function ageDays(birthDate: Date, photoDate: Date): number {
  return Math.round((photoDate.getTime() - birthDate.getTime()) / (1000 * 60 * 60 * 24));
}

/** Format a day-count into a human-readable age string */
export function formatAge(days: number): string {
  if (days < 0) return 'Before birth';
  if (days < 7) return `${days}d`;
  if (days < 30) return `${Math.round(days / 7)}w ${days % 7}d`;
  const totalMonths = Math.floor(days / 30.44);
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const remainingDays = Math.round(days - totalMonths * 30.44);

  const parts: string[] = [];
  if (years > 0) parts.push(`${years}y`);
  if (months > 0) parts.push(`${months}mo`);
  if (years === 0 && remainingDays > 0) parts.push(`${remainingDays}d`);
  return parts.join(' ') || '0d';
}

/**
 * Tolerance window in days for matching photos at a given age.
 * The window grows as kids age because development slows.
 */
export function toleranceDays(ageDays: number): number {
  if (ageDays < 180) return 14;        // 0–6 months: ±2 weeks
  if (ageDays < 730) return 30;        // 6mo–2yr: ±1 month
  if (ageDays < 1825) return 90;       // 2–5yr: ±3 months
  if (ageDays < 3650) return 180;      // 5–10yr: ±6 months
  return 365;                           // 10+yr: ±1 year
}

/**
 * Given a target age in days and a person's photo list,
 * returns all photos within the tolerance window of that age.
 */
export function getPhotosNearAge(
  photos: PhotoEntry[],
  targetAgeDays: number,
): PhotoEntry[] {
  const tol = toleranceDays(targetAgeDays);
  return photos
    .filter(p => Math.abs(p.ageDays - targetAgeDays) <= tol)
    .sort((a, b) => Math.abs(a.ageDays - targetAgeDays) - Math.abs(b.ageDays - targetAgeDays));
}

/** Returns a sorted array of unique age milestones (in days) across all persons */
export function buildAgeTimeline(personPhotos: PhotoEntry[][]): number[] {
  const ageSet = new Set<number>();
  for (const photos of personPhotos) {
    for (const p of photos) {
      ageSet.add(p.ageDays);
    }
  }
  return Array.from(ageSet).sort((a, b) => a - b);
}

/**
 * Returns a condensed list of "key age points" by bucketing photos
 * so we don't show thousands of individual days.
 */
export function buildAgeStops(personPhotos: PhotoEntry[][]): number[] {
  const all = buildAgeTimeline(personPhotos);
  if (all.length === 0) return [];

  const stops: number[] = [all[0]];
  let last = all[0];

  for (const age of all) {
    const gap = toleranceDays(age);
    if (age - last >= gap) {
      stops.push(age);
      last = age;
    }
  }
  return stops;
}
