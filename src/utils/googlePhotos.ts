/** Thin wrapper around the Google Photos Library REST API */
import type { PhotoEntry } from '../types';
import { ageDays } from './ageUtils';

const BASE = 'https://photoslibrary.googleapis.com/v1';

export interface GpAlbum {
  id: string;
  title: string;
  mediaItemsCount: string; // returned as a string by the API
  coverPhotoBaseUrl?: string;
}

export interface GpMediaItem {
  id: string;
  filename: string;
  mimeType: string;
  baseUrl: string; // expires ~1 hour; append =w2048 for full size
  mediaMetadata: {
    creationTime: string; // RFC 3339
    width: string;
    height: string;
    photo?: {
      cameraMake?: string;
      cameraModel?: string;
    };
    video?: {
      status: string;
    };
  };
}

async function gpFetch<T>(path: string, token: string, options?: RequestInit): Promise<T> {
  const resp = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
  });
  if (!resp.ok) {
    if (resp.status === 401) throw new Error('UNAUTHORIZED');
    const body = await resp.text();
    throw new Error(`Google Photos API error ${resp.status}: ${body}`);
  }
  return resp.json() as Promise<T>;
}

/** Fetch all albums (paginated). Includes user-created albums. */
export async function listAllAlbums(token: string): Promise<GpAlbum[]> {
  const albums: GpAlbum[] = [];
  let pageToken: string | undefined;

  do {
    const params = new URLSearchParams({ pageSize: '50' });
    if (pageToken) params.set('pageToken', pageToken);

    const data = await gpFetch<{ albums?: GpAlbum[]; nextPageToken?: string }>(
      `/albums?${params}`,
      token,
    );
    if (data.albums) albums.push(...data.albums);
    pageToken = data.nextPageToken;
  } while (pageToken);

  return albums;
}

export interface FetchAlbumPhotosOptions {
  onProgress?: (fetched: number) => void;
  signal?: AbortSignal;
}

/**
 * Fetch all media items in an album.
 * Handles pagination automatically.
 */
export async function fetchAlbumPhotos(
  albumId: string,
  token: string,
  opts: FetchAlbumPhotosOptions = {},
): Promise<GpMediaItem[]> {
  const items: GpMediaItem[] = [];
  let pageToken: string | undefined;

  do {
    if (opts.signal?.aborted) break;

    const body: Record<string, unknown> = { albumId, pageSize: 100 };
    if (pageToken) body.pageToken = pageToken;

    const data = await gpFetch<{ mediaItems?: GpMediaItem[]; nextPageToken?: string }>(
      '/mediaItems:search',
      token,
      { method: 'POST', body: JSON.stringify(body) },
    );

    if (data.mediaItems) {
      items.push(...data.mediaItems);
      opts.onProgress?.(items.length);
    }
    pageToken = data.nextPageToken;
  } while (pageToken);

  return items;
}

/**
 * Convert GpMediaItem list into PhotoEntry format.
 * Google Photos baseUrls expire after ~1h but are fine for a single session.
 */
export function gpItemsToPhotoEntries(items: GpMediaItem[], birthDate: Date): PhotoEntry[] {
  return items
    .map((item): PhotoEntry | null => {
      const dateTaken = new Date(item.mediaMetadata.creationTime);
      const days = ageDays(birthDate, dateTaken);
      if (days < -30) return null;

      const isVideo = !!item.mediaMetadata.video;
      const displayUrl = isVideo
        ? `${item.baseUrl}=dv`           // video download URL
        : `${item.baseUrl}=w800-h800`;   // 800px image

      return {
        id: item.id,
        file: null,
        dateTaken,
        ageDays: Math.max(0, days),
        url: displayUrl,
        isVideo,
        gpBaseUrl: item.baseUrl,
      };
    })
    .filter((x): x is PhotoEntry => x !== null)
    .sort((a, b) => a.ageDays - b.ageDays);
}
