import { useEffect, useState } from 'react';
import type { GpAlbum } from '../utils/googlePhotos';
import { listAllAlbums, fetchAlbumPhotos, gpItemsToPhotoEntries } from '../utils/googlePhotos';
import type { PhotoEntry } from '../types';
import { formatAge } from '../utils/ageUtils';
import { Images, Loader2, CheckCircle2, RefreshCw } from 'lucide-react';

interface Props {
  token: string;
  birthDate: string;
  selectedAlbumId: string | undefined;
  onAlbumSelected: (albumId: string, photos: PhotoEntry[]) => void;
  colorText: string;
  colorBorder: string;
}

export default function AlbumPicker({
  token,
  birthDate,
  selectedAlbumId,
  onAlbumSelected,
  colorText,
  colorBorder,
}: Props) {
  const [albums, setAlbums] = useState<GpAlbum[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingPhotos, setLoadingPhotos] = useState<string | null>(null);
  const [photoProgress, setPhotoProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [selectedName, setSelectedName] = useState<string | undefined>();

  useEffect(() => {
    fetchAlbums();
  }, [token]);

  async function fetchAlbums() {
    setLoading(true);
    setError(null);
    try {
      const data = await listAllAlbums(token);
      // Sort by album title for easier browsing
      data.sort((a, b) => a.title.localeCompare(b.title));
      setAlbums(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function selectAlbum(album: GpAlbum) {
    if (!birthDate) {
      setError('Set a birth date first.');
      return;
    }
    setLoadingPhotos(album.id);
    setPhotoProgress(0);
    setError(null);
    try {
      const items = await fetchAlbumPhotos(album.id, token, {
        onProgress: n => setPhotoProgress(n),
      });
      const birth = new Date(birthDate + 'T00:00:00');
      const photos = gpItemsToPhotoEntries(items, birth);
      setSelectedName(album.title);
      onAlbumSelected(album.id, photos);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoadingPhotos(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-zinc-400 py-3">
        <Loader2 size={16} className="animate-spin" />
        Loading albums…
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-xs text-red-400">{error}</p>
        <button onClick={fetchAlbums} className="text-xs text-zinc-400 hover:text-zinc-200 flex items-center gap-1">
          <RefreshCw size={12} /> Retry
        </button>
      </div>
    );
  }

  if (!albums || albums.length === 0) {
    return (
      <p className="text-xs text-zinc-500 py-2">
        No albums found. Create an album in Google Photos containing this person's photos.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label className="text-xs text-zinc-400">Select Google Photos album</label>
        <button onClick={fetchAlbums} className="text-zinc-600 hover:text-zinc-400 transition-colors">
          <RefreshCw size={12} />
        </button>
      </div>

      {selectedAlbumId && selectedName && (
        <div className={`flex items-center gap-2 text-xs ${colorText} font-medium`}>
          <CheckCircle2 size={14} />
          Using album: <span className="font-semibold">{selectedName}</span>
        </div>
      )}

      <div className={`max-h-52 overflow-y-auto rounded-xl border ${colorBorder} divide-y divide-zinc-800`}>
        {albums.map(album => {
          const isSelected = album.id === selectedAlbumId;
          const isLoading = loadingPhotos === album.id;
          const count = parseInt(album.mediaItemsCount) || 0;

          return (
            <button
              key={album.id}
              onClick={() => selectAlbum(album)}
              disabled={!!loadingPhotos}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${
                isSelected
                  ? 'bg-zinc-700/60 text-zinc-100'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-300'
              } disabled:opacity-60 disabled:cursor-not-allowed`}
            >
              {album.coverPhotoBaseUrl ? (
                <img
                  src={`${album.coverPhotoBaseUrl}=w48-h48-c`}
                  className="w-10 h-10 rounded-md object-cover shrink-0"
                  alt=""
                />
              ) : (
                <div className="w-10 h-10 rounded-md bg-zinc-800 flex items-center justify-center shrink-0">
                  <Images size={18} className="text-zinc-600" />
                </div>
              )}

              <div className="flex flex-col flex-1 min-w-0">
                <span className="text-sm font-medium truncate">{album.title}</span>
                <span className="text-xs text-zinc-500">{count > 0 ? `${count} items` : 'unknown count'}</span>
              </div>

              {isLoading && (
                <div className="flex items-center gap-1.5 text-xs text-zinc-400 shrink-0">
                  <Loader2 size={13} className="animate-spin" />
                  {photoProgress > 0 && <span>{photoProgress}</span>}
                </div>
              )}
              {isSelected && !isLoading && (
                <CheckCircle2 size={16} className={`shrink-0 ${colorText}`} />
              )}
            </button>
          );
        })}
      </div>

      {/* Age range hint after loading */}
      {selectedAlbumId && (() => {
        // Show hint about creating People-based albums
        return (
          <p className="text-[10px] text-zinc-600 leading-relaxed">
            Tip: In Google Photos, open a person's face page → select all → "Create album" to easily build per-person albums.
          </p>
        );
      })()}
    </div>
  );
}

// Unused but exported for possible use by parent
export function ageRangeLabel(photos: PhotoEntry[]): string {
  if (photos.length === 0) return '';
  const min = photos[0].ageDays;
  const max = photos[photos.length - 1].ageDays;
  return `${formatAge(min)} – ${formatAge(max)}`;
}
