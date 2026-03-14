export interface Person {
  id: string;
  name: string;
  color: string; // tailwind color key for UI accents
  birthDate: string; // ISO date string YYYY-MM-DD
  photos: PhotoEntry[];
  /** If populated, this person's photos came from a Google Photos album */
  gpAlbumId?: string;
}

export interface PhotoEntry {
  id: string;
  /** null for Google Photos sourced entries */
  file: File | null;
  dateTaken: Date;
  /** Age in days when this photo was taken */
  ageDays: number;
  url: string; // object URL (local) or Google Photos baseUrl (remote)
  isVideo: boolean;
  /** Present for Google Photos items; base URL before size suffix */
  gpBaseUrl?: string;
}

export interface ComparisonConfig {
  persons: Person[]; // 1–3 persons
}

export type AppView = 'setup' | 'viewer';

export interface GoogleAuthState {
  clientId: string;
  token: string | null;
}

