import { useEffect, useRef } from 'react';
import { formatAge } from '../utils/ageUtils';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  stops: number[];       // sorted age-in-days values
  currentIndex: number;
  onChange: (index: number) => void;
}

export default function AgeTimeline({ stops, currentIndex, onChange }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);

  // Scroll the active thumb into view
  useEffect(() => {
    thumbRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [currentIndex]);

  function prev() {
    if (currentIndex > 0) onChange(currentIndex - 1);
  }
  function next() {
    if (currentIndex < stops.length - 1) onChange(currentIndex + 1);
  }

  // Keyboard navigation
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  if (stops.length === 0) return null;

  const current = stops[currentIndex];

  return (
    <div className="flex flex-col items-center gap-3 py-4 select-none">
      {/* Current age label */}
      <div className="text-2xl font-bold text-zinc-100 tabular-nums tracking-tight">
        {formatAge(current)}
      </div>
      <div className="text-xs text-zinc-500">{currentIndex + 1} / {stops.length} age stops</div>

      {/* Navigation row */}
      <div className="flex items-center gap-3 w-full max-w-2xl px-2">
        <button
          onClick={prev}
          disabled={currentIndex === 0}
          className="shrink-0 p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-30 disabled:cursor-not-allowed transition"
        >
          <ChevronLeft size={20} />
        </button>

        {/* Scrollable track */}
        <div
          ref={trackRef}
          className="flex-1 overflow-x-auto flex gap-1 pb-1 scrollbar-hide"
          style={{ scrollSnapType: 'x mandatory' }}
        >
          {stops.map((age, i) => {
            const isActive = i === currentIndex;
            const isNearby = Math.abs(i - currentIndex) <= 10;
            if (!isNearby && stops.length > 50) {
              // Render a thin placeholder for far-away stops to keep DOM light
              return (
                <div
                  key={age}
                  onClick={() => onChange(i)}
                  className="h-2 w-1 shrink-0 rounded-full bg-zinc-800 cursor-pointer hover:bg-zinc-600 self-center"
                  style={{ scrollSnapAlign: 'center' }}
                />
              );
            }
            return (
              <div
                key={age}
                ref={isActive ? thumbRef : undefined}
                onClick={() => onChange(i)}
                style={{ scrollSnapAlign: 'center' }}
                className={`shrink-0 cursor-pointer rounded-md px-2 py-1 text-xs transition-all ${
                  isActive
                    ? 'bg-violet-600 text-white font-semibold scale-110'
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                }`}
              >
                {formatAge(age)}
              </div>
            );
          })}
        </div>

        <button
          onClick={next}
          disabled={currentIndex === stops.length - 1}
          className="shrink-0 p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-30 disabled:cursor-not-allowed transition"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <p className="text-xs text-zinc-600">Use ← → arrow keys to navigate</p>
    </div>
  );
}
