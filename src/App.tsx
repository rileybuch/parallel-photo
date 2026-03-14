import { useState, useCallback, useEffect } from 'react';
import type { Person, AppView } from './types';
import PersonSetup from './components/PersonSetup';
import PhotoViewer from './components/PhotoViewer';
import GooglePhotosAuth from './components/GooglePhotosAuth';
import { revokePhotoUrls } from './utils/photoLoader';
import { getStoredToken, exchangeCodeForToken, clearToken } from './utils/oauth';
import { PlusCircle, Play, GitCompareArrows } from 'lucide-react';

const COLORS = ['blue', 'emerald', 'amber'];
const CLIENT_ID_KEY = 'gp_client_id';

function makePerson(index: number): Person {
  return {
    id: crypto.randomUUID(),
    name: '',
    color: COLORS[index % COLORS.length],
    birthDate: '',
    photos: [],
  };
}

export default function App() {
  const [view, setView] = useState<AppView>('setup');
  const [persons, setPersons] = useState<Person[]>([makePerson(0), makePerson(1)]);

  // Google Photos auth state
  const [googleClientId, setGoogleClientId] = useState<string>(
    () => localStorage.getItem(CLIENT_ID_KEY) ?? '',
  );
  const [googleToken, setGoogleToken] = useState<string | null>(() => getStoredToken());
  const [oauthError, setOauthError] = useState<string | null>(null);

  // Handle OAuth redirect callback (?code=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const error = params.get('error');

    if (error) {
      setOauthError(`Google sign-in failed: ${error}`);
      window.history.replaceState({}, '', window.location.pathname);
      return;
    }

    if (code && googleClientId) {
      // Exchange the code for a token, then clean up the URL
      exchangeCodeForToken(code, googleClientId)
        .then(token => {
          setGoogleToken(token);
          window.history.replaceState({}, '', window.location.pathname);
        })
        .catch(e => {
          setOauthError(`Token exchange failed: ${(e as Error).message}`);
          window.history.replaceState({}, '', window.location.pathname);
        });
    }
  }, []); // run once on mount

  function handleClientIdChange(id: string) {
    setGoogleClientId(id);
    localStorage.setItem(CLIENT_ID_KEY, id);
  }

  function handleSignOut() {
    clearToken();
    setGoogleToken(null);
    // Clear any Google-sourced photos
    setPersons(prev =>
      prev.map(p =>
        p.gpAlbumId ? { ...p, photos: [], gpAlbumId: undefined } : p,
      ),
    );
  }

  const updatePerson = useCallback((index: number, updated: Person) => {
    setPersons(prev => {
      const next = [...prev];
      if (next[index].photos.length > 0 && updated.photos !== next[index].photos) {
        // Only revoke object URLs for locally-loaded photos
        const localPhotos = next[index].photos.filter(p => p.file !== null);
        revokePhotoUrls(localPhotos);
      }
      next[index] = updated;
      return next;
    });
  }, []);

  const removePerson = useCallback((index: number) => {
    setPersons(prev => {
      const localPhotos = prev[index].photos.filter(p => p.file !== null);
      revokePhotoUrls(localPhotos);
      return prev.filter((_, i) => i !== index);
    });
  }, []);

  const addPerson = useCallback(() => {
    setPersons(prev => [...prev, makePerson(prev.length)]);
  }, []);

  const canStart = persons.length >= 1 && persons.every(p => p.birthDate && p.photos.length > 0);

  if (view === 'viewer') {
    return <PhotoViewer persons={persons} onBack={() => setView('setup')} />;
  }

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-10 gap-8">
      {/* Header */}
      <div className="flex flex-col items-center gap-2 text-center max-w-xl">
        <div className="flex items-center gap-2 text-violet-400 mb-1">
          <GitCompareArrows size={28} />
        </div>
        <h1 className="text-3xl font-bold text-zinc-100 tracking-tight">Parallel Photos</h1>
        <p className="text-zinc-400 text-sm leading-relaxed">
          Compare photos of different people side by side, aligned by age.
          Perfect for seeing how siblings looked at the same stage of life.
        </p>
      </div>

      {/* Google Photos connection */}
      <div className="w-full max-w-3xl">
        <GooglePhotosAuth
          clientId={googleClientId}
          token={googleToken}
          onClientIdChange={handleClientIdChange}
          onSignOut={handleSignOut}
        />
        {oauthError && (
          <p className="mt-2 text-xs text-red-400">{oauthError}</p>
        )}
      </div>

      {/* Person setup cards */}
      <div className="w-full max-w-3xl flex flex-col gap-4">
        {persons.map((person, i) => (
          <PersonSetup
            key={person.id}
            index={i}
            person={person}
            onChange={updated => updatePerson(i, updated)}
            onRemove={() => removePerson(i)}
            canRemove={persons.length > 1}
            googleToken={googleToken}
          />
        ))}
      </div>

      {/* Add person / Start buttons */}
      <div className="w-full max-w-3xl flex flex-col gap-3">
        {persons.length < 3 && (
          <button
            onClick={addPerson}
            className="w-full flex items-center justify-center gap-2 border border-dashed border-zinc-700 hover:border-zinc-500 rounded-2xl py-4 text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            <PlusCircle size={18} />
            Add another person (up to 3)
          </button>
        )}

        <button
          onClick={() => setView('viewer')}
          disabled={!canStart}
          className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed text-white font-semibold rounded-2xl py-4 text-sm transition-colors"
        >
          <Play size={18} />
          {canStart ? 'Compare Photos' : 'Add birth dates & photos to continue'}
        </button>
      </div>

      {/* Tips */}
      <div className="w-full max-w-3xl rounded-2xl bg-zinc-900 border border-zinc-800 p-5 text-sm text-zinc-400">
        <p className="font-semibold text-zinc-300 mb-2">Tips</p>
        <ul className="list-disc list-inside space-y-1 text-xs leading-relaxed">
          <li>
            <strong className="text-zinc-300">Google Photos:</strong> Open a person's face page in Google Photos → select all photos → "Create album". Then pick that album here.
          </li>
          <li>
            <strong className="text-zinc-300">Local files:</strong> Drag an entire folder of photos onto each person's drop zone.
          </li>
          <li>Dates are read from EXIF data, filenames (IMG_20210704), or file modification time.</li>
          <li>The age tolerance window grows as kids get older — ±2 weeks under 6mo, up to ±1 year for teens.</li>
          <li>Use ← → arrow keys to navigate through ages in the viewer.</li>
          <li>Click any photo or video to open it full size.</li>
        </ul>
      </div>
    </div>
  );
}
