import { useState, useCallback } from 'react';
import type { Person, AppView } from './types';
import PersonSetup from './components/PersonSetup';
import PhotoViewer from './components/PhotoViewer';
import { revokePhotoUrls } from './utils/photoLoader';
import { PlusCircle, Play, GitCompareArrows } from 'lucide-react';

const COLORS = ['blue', 'emerald', 'amber'];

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

  const updatePerson = useCallback((index: number, updated: Person) => {
    setPersons(prev => {
      const next = [...prev];
      if (next[index].photos.length > 0 && updated.photos !== next[index].photos) {
        revokePhotoUrls(next[index].photos);
      }
      next[index] = updated;
      return next;
    });
  }, []);

  const removePerson = useCallback((index: number) => {
    setPersons(prev => {
      revokePhotoUrls(prev[index].photos);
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
          <li>Drag an entire folder of photos onto each person's drop zone.</li>
          <li>Dates are read from EXIF data, filenames (IMG_20210704), or file modification time.</li>
          <li>The age tolerance window grows as kids get older — ±2 weeks under 6mo, up to ±1 year for teens.</li>
          <li>Use ← → arrow keys to navigate through ages in the viewer.</li>
          <li>Click any photo or video to open it full size.</li>
          <li>Photos are never uploaded — everything stays on your device.</li>
        </ul>
      </div>
    </div>
  );
}
