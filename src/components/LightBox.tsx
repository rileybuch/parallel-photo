import { useEffect } from 'react';
import type { PhotoEntry } from '../types';
import { formatAge } from '../utils/ageUtils';
import { X, CalendarDays } from 'lucide-react';

interface Props {
  photo: PhotoEntry;
  personName: string;
  onClose: () => void;
}

export default function LightBox({ photo, personName, onClose }: Props) {
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors"
      >
        <X size={28} />
      </button>

      <div
        className="relative max-w-5xl max-h-full flex flex-col items-center gap-4"
        onClick={e => e.stopPropagation()}
      >
        {photo.isVideo ? (
          <video
            src={photo.url}
            controls
            autoPlay
            className="max-h-[80vh] max-w-full rounded-xl"
          />
        ) : (
          <img
            src={photo.url}
            alt={formatAge(photo.ageDays)}
            className="max-h-[80vh] max-w-full object-contain rounded-xl"
          />
        )}

        <div className="flex items-center gap-4 text-zinc-300 text-sm">
          <span className="font-semibold text-white">{personName}</span>
          <span>·</span>
          <span className="font-semibold">{formatAge(photo.ageDays)}</span>
          <span>·</span>
          <div className="flex items-center gap-1">
            <CalendarDays size={14} />
            {photo.dateTaken.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>
      </div>
    </div>
  );
}
