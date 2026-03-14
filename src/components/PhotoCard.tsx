import { useState } from 'react';
import type { PhotoEntry } from '../types';
import { formatAge } from '../utils/ageUtils';
import { Play, ZoomIn, CalendarDays } from 'lucide-react';

interface Props {
  photo: PhotoEntry;
  colorClass: string; // e.g. 'border-blue-500'
  onExpand?: (photo: PhotoEntry) => void;
}

export default function PhotoCard({ photo, colorClass, onExpand }: Props) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className={`relative rounded-xl overflow-hidden border ${colorClass} bg-zinc-900 cursor-pointer group flex-shrink-0`}
      style={{ width: 220, height: 280 }}
      onClick={() => onExpand?.(photo)}
    >
      {photo.isVideo ? (
        <video
          src={photo.url}
          className="w-full h-full object-cover"
          muted
          preload="metadata"
          onLoadedData={() => setLoaded(true)}
        />
      ) : (
        <img
          src={photo.url}
          alt={formatAge(photo.ageDays)}
          className={`w-full h-full object-cover transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setLoaded(true)}
          loading="lazy"
        />
      )}

      {/* Skeleton while loading */}
      {!loaded && !photo.isVideo && (
        <div className="absolute inset-0 bg-zinc-800 animate-pulse" />
      )}

      {/* Video play icon */}
      {photo.isVideo && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-black/50 rounded-full p-3">
            <Play size={28} className="text-white fill-white" />
          </div>
        </div>
      )}

      {/* Hover expand icon */}
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="bg-black/60 rounded-md p-1">
          <ZoomIn size={14} className="text-white" />
        </div>
      </div>

      {/* Age + date label */}
      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent px-3 py-2">
        <p className="text-white text-xs font-semibold">{formatAge(photo.ageDays)}</p>
        <div className="flex items-center gap-1 text-zinc-400 text-[10px]">
          <CalendarDays size={10} />
          {photo.dateTaken.toLocaleDateString()}
        </div>
      </div>
    </div>
  );
}
