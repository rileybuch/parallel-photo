# Parallel Photos

Compare photos of different people side by side, aligned by age. Perfect for seeing how siblings looked at the same stage of life.

## Project Status

**Last Updated:** 2026-05-20

### Current State
This branch (`claude/photo-age-comparison-app-6aYjI`) contains the complete local-file-only photo comparison app. Users add up to 3 people with birth dates and drag-and-drop photo folders; photos are matched and displayed at the same relative age. All processing is client-side — no uploads, no network calls. Fully working but not yet merged to main. Google Photos integration lives on a separate branch (`claude/google-photos-integration-6aYjI`).

### Recent Changes
- Built the full app: `PersonSetup`, `PhotoViewer`, `AgeTimeline`, `LightBox`, `PhotoCard` components
- `photoLoader.ts` — reads EXIF data, filenames (IMG_20210704), or file timestamps to extract dates
- `ageUtils.ts` — smart age tolerance windows (±2 weeks under 6mo, up to ±1 year for teens)
- Keyboard navigation (← →) and full-screen lightbox for photos and videos

### Up Next / Open Questions
- Merge to main, or wait until Google Photos branch is ready to ship together?
- Google Photos integration is in progress on `claude/google-photos-integration-6aYjI`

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
