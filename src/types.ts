export interface Person {
  id: string;
  name: string;
  color: string; // tailwind color key for UI accents
  birthDate: string; // ISO date string YYYY-MM-DD
  photos: PhotoEntry[];
}

export interface PhotoEntry {
  id: string;
  file: File;
  dateTaken: Date;
  /** Age in days when this photo was taken */
  ageDays: number;
  url: string; // object URL for display
  isVideo: boolean;
}

export interface ComparisonConfig {
  persons: Person[]; // 1–3 persons
}

export type AppView = 'setup' | 'viewer';
