import { useRef, useState } from 'react';
import type { Person, PhotoEntry } from '../types';
import { loadFilesForPerson } from '../utils/photoLoader';
import AlbumPicker from './AlbumPicker';
import { Upload, Loader2, X, User, HardDrive, Cloud } from 'lucide-react';

const COLORS: { label: string; value: string; bg: string; border: string; text: string }[] = [
  { label: 'Blue', value: 'blue', bg: 'bg-blue-500/20', border: 'border-blue-500', text: 'text-blue-400' },
  { label: 'Emerald', value: 'emerald', bg: 'bg-emerald-500/20', border: 'border-emerald-500', text: 'text-emerald-400' },
  { label: 'Amber', value: 'amber', bg: 'bg-amber-500/20', border: 'border-amber-500', text: 'text-amber-400' },
];

type PhotoSource = 'local' | 'google';

interface Props {
  index: number;
  person: Person;
  onChange: (updated: Person) => void;
  onRemove: () => void;
  canRemove: boolean;
  /** Pass a Google Photos token when connected; null/undefined = not connected */
  googleToken?: string | null;
}

export default function PersonSetup({ index, person, onChange, onRemove, canRemove, googleToken }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<{ loaded: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<PhotoSource>(person.gpAlbumId ? 'google' : 'local');

  const color = COLORS[index % COLORS.length];

  function handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    onChange({ ...person, name: e.target.value });
  }

  function handleBirthDateChange(e: React.ChangeEvent<HTMLInputElement>) {
    onChange({ ...person, birthDate: e.target.value, photos: [], gpAlbumId: undefined });
  }

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    if (!person.birthDate) {
      setError('Please set a birth date before loading photos.');
      return;
    }
    setError(null);
    setLoading(true);
    setProgress({ loaded: 0, total: files.length });
    try {
      const birthDate = new Date(person.birthDate + 'T00:00:00');
      const fileArray = Array.from(files);
      const photos = await loadFilesForPerson(fileArray, birthDate, (loaded, total) => {
        setProgress({ loaded, total });
      });
      onChange({ ...person, photos, gpAlbumId: undefined });
    } catch (e) {
      setError(`Failed to load photos: ${(e as Error).message}`);
    } finally {
      setLoading(false);
      setProgress(null);
    }
  }

  async function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const items = Array.from(e.dataTransfer.items);
    const files = e.dataTransfer.files;
    if (typeof items[0]?.webkitGetAsEntry === 'function') {
      const allFiles: File[] = [];
      await Promise.all(items.map(item => traverseEntry(item.webkitGetAsEntry(), allFiles)));
      const dt = new DataTransfer();
      allFiles.forEach(f => dt.items.add(f));
      await handleFiles(dt.files);
    } else {
      await handleFiles(files);
    }
  }

  function handleAlbumSelected(albumId: string, photos: PhotoEntry[]) {
    onChange({ ...person, photos, gpAlbumId: albumId });
  }

  return (
    <div className={`rounded-2xl border ${color.border} ${color.bg} p-5 flex flex-col gap-4 relative`}>
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${color.bg} border ${color.border}`}>
          <User size={16} className={color.text} />
        </div>
        <span className={`text-xs font-semibold uppercase tracking-widest ${color.text}`}>
          Person {index + 1}
        </span>
        {canRemove && (
          <button
            onClick={onRemove}
            className="ml-auto text-zinc-500 hover:text-zinc-300 transition-colors"
            aria-label="Remove person"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Name */}
      <div className="flex flex-col gap-1">
        <label className="text-xs text-zinc-400">Name</label>
        <input
          type="text"
          value={person.name}
          onChange={handleNameChange}
          placeholder={`e.g. Son ${index + 1}`}
          className="bg-zinc-800/60 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
        />
      </div>

      {/* Birth Date */}
      <div className="flex flex-col gap-1">
        <label className="text-xs text-zinc-400">Birth Date</label>
        <input
          type="date"
          value={person.birthDate}
          onChange={handleBirthDateChange}
          className="bg-zinc-800/60 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-zinc-500 [color-scheme:dark]"
        />
      </div>

      {/* Source toggle (only show Google option when connected) */}
      {googleToken && (
        <div className="flex rounded-lg overflow-hidden border border-zinc-700 text-xs font-medium">
          <button
            onClick={() => setSource('local')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 transition-colors ${
              source === 'local' ? 'bg-zinc-700 text-zinc-100' : 'bg-zinc-900 text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <HardDrive size={13} /> Local folder
          </button>
          <button
            onClick={() => setSource('google')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 transition-colors ${
              source === 'google' ? 'bg-zinc-700 text-zinc-100' : 'bg-zinc-900 text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Cloud size={13} /> Google Photos
          </button>
        </div>
      )}

      {/* Photo source UI */}
      {source === 'local' || !googleToken ? (
        /* Local folder drop zone */
        <div
          onDragOver={e => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => !loading && inputRef.current?.click()}
          className="border-2 border-dashed border-zinc-700 hover:border-zinc-500 rounded-xl p-6 flex flex-col items-center gap-2 cursor-pointer transition-colors text-center"
        >
          {loading ? (
            <>
              <Loader2 size={24} className="text-zinc-400 animate-spin" />
              <p className="text-sm text-zinc-400">
                {progress ? `Loading ${progress.loaded} / ${progress.total} files…` : 'Processing…'}
              </p>
            </>
          ) : person.photos.length > 0 && !person.gpAlbumId ? (
            <>
              <Upload size={20} className={color.text} />
              <p className="text-sm font-medium text-zinc-300">{person.photos.length} photos loaded</p>
              <p className="text-xs text-zinc-500">Drop or click to replace</p>
            </>
          ) : (
            <>
              <Upload size={20} className="text-zinc-500" />
              <p className="text-sm text-zinc-400">Drop a folder or select files</p>
              <p className="text-xs text-zinc-600">JPG, PNG, HEIC, MP4, MOV supported</p>
            </>
          )}
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/*,video/*"
            className="hidden"
            onChange={e => handleFiles(e.target.files)}
          />
        </div>
      ) : (
        /* Google Photos album picker */
        <AlbumPicker
          token={googleToken}
          birthDate={person.birthDate}
          selectedAlbumId={person.gpAlbumId}
          onAlbumSelected={handleAlbumSelected}
          colorText={color.text}
          colorBorder={color.border}
        />
      )}

      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

/** Recursively traverse a FileSystemEntry and collect all files */
async function traverseEntry(entry: FileSystemEntry | null, out: File[]): Promise<void> {
  if (!entry) return;
  if (entry.isFile) {
    const file = await new Promise<File>((res, rej) => (entry as FileSystemFileEntry).file(res, rej));
    out.push(file);
  } else if (entry.isDirectory) {
    const reader = (entry as FileSystemDirectoryEntry).createReader();
    const entries = await new Promise<FileSystemEntry[]>((res, rej) => reader.readEntries(res, rej));
    await Promise.all(entries.map(e => traverseEntry(e, out)));
  }
}
