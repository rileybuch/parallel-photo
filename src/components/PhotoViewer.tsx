import { useState, useMemo } from 'react';
import type { Person, PhotoEntry } from '../types';
import { buildAgeStops, getPhotosNearAge } from '../utils/ageUtils';
import AgeTimeline from './AgeTimeline';
import PhotoCard from './PhotoCard';
import LightBox from './LightBox';
import { Settings2 } from 'lucide-react';

const BORDER_COLORS = [
  'border-blue-500',
  'border-emerald-500',
  'border-amber-500',
];

const LABEL_COLORS = [
  'text-blue-400',
  'text-emerald-400',
  'text-amber-400',
];

const HEADER_COLORS = [
  'bg-blue-500/10 border-blue-500/30',
  'bg-emerald-500/10 border-emerald-500/30',
  'bg-amber-500/10 border-amber-500/30',
];

interface Props {
  persons: Person[];
  onBack: () => void;
}

interface LightBoxState {
  photo: PhotoEntry;
  personIndex: number;
}

export default function PhotoViewer({ persons, onBack }: Props) {
  const [stopIndex, setStopIndex] = useState(0);
  const [lightbox, setLightbox] = useState<LightBoxState | null>(null);

  // Build the unified age timeline from all persons' photos
  const stops = useMemo(
    () => buildAgeStops(persons.map(p => p.photos)),
    [persons],
  );

  const currentAgeDays = stops[stopIndex] ?? 0;

  // For each person, find photos near the current age
  const rowPhotos = useMemo(
    () => persons.map(p => getPhotosNearAge(p.photos, currentAgeDays)),
    [persons, currentAgeDays],
  );

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top bar */}
      <div className="sticky top-0 z-30 bg-zinc-950/90 backdrop-blur border-b border-zinc-800 px-4 py-3 flex items-center gap-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <Settings2 size={16} />
          Setup
        </button>
        <div className="flex-1">
          <AgeTimeline stops={stops} currentIndex={stopIndex} onChange={setStopIndex} />
        </div>
      </div>

      {/* Person rows */}
      <div className="flex flex-col gap-6 p-6 flex-1">
        {persons.map((person, pi) => {
          const photos = rowPhotos[pi];
          return (
            <div key={person.id} className={`rounded-2xl border ${HEADER_COLORS[pi % HEADER_COLORS.length]} overflow-hidden`}>
              {/* Row header */}
              <div className="px-4 py-3 flex items-center gap-3 border-b border-white/5">
                <span className={`font-semibold ${LABEL_COLORS[pi % LABEL_COLORS.length]}`}>
                  {person.name || `Person ${pi + 1}`}
                </span>
                <span className="text-xs text-zinc-500">{photos.length} photo{photos.length !== 1 ? 's' : ''} in window</span>
              </div>

              {/* Photo scroll */}
              <div className="overflow-x-auto p-4">
                {photos.length === 0 ? (
                  <div className="flex items-center justify-center h-48 text-zinc-600 text-sm">
                    No photos in this age range
                  </div>
                ) : (
                  <div className="flex gap-3">
                    {photos.map(photo => (
                      <PhotoCard
                        key={photo.id}
                        photo={photo}
                        colorClass={BORDER_COLORS[pi % BORDER_COLORS.length]}
                        onExpand={p => setLightbox({ photo: p, personIndex: pi })}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <LightBox
          photo={lightbox.photo}
          personName={persons[lightbox.personIndex]?.name || `Person ${lightbox.personIndex + 1}`}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
