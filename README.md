# Parallel Photos

Compare photos of different people side by side, aligned by age. Perfect for seeing how siblings looked at the same stage of life.

## Features

- **Age-aligned comparison** — Browse photos of up to 3 people simultaneously, all shown at the same relative age (e.g. "1 year 4 months").
- **Smart tolerance windows** — The matching window grows as kids get older: ±2 weeks under 6 months, ±1 month up to 2 years, ±3 months up to 5 years, etc.
- **Folder drag & drop** — Drop an entire photo folder onto each person's card; the app reads dates from EXIF, filenames, or file timestamps.
- **Photo & video support** — JPG, PNG, HEIC, WebP, MP4, MOV, and more.
- **Lightbox viewer** — Click any photo or video to expand it full screen.
- **Keyboard navigation** — Use ← → arrow keys to step through ages in the viewer.
- **100% local** — Photos are never uploaded. Everything stays on your device.

## Usage

```bash
npm install
npm run dev
```

Open http://localhost:5173, add up to 3 people with their birth dates and photo folders, then click **Compare Photos**.

## Tech stack

- React 19 + TypeScript
- Vite + Tailwind CSS v4
- [exifr](https://github.com/MikeKovarik/exifr) for EXIF date extraction
- [lucide-react](https://lucide.dev) for icons
