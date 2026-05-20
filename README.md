# Parallel Photos

Compare photos of different people side by side, aligned by age. Perfect for seeing how siblings looked at the same stage of life.

## Project Status

**Last Updated:** 2026-05-20

### Current State
This branch (`claude/google-photos-integration-6aYjI`) extends the local-file app with Google Photos OAuth integration. Users can connect their Google account via OAuth PKCE and pick albums per person, alongside the existing drag-and-drop local folder support. The full OAuth flow and token exchange are implemented but not yet merged to main. Requires the user to supply their own Google Cloud OAuth Client ID (free, one-time setup).

### Recent Changes
- Added `GooglePhotosAuth` component with OAuth PKCE setup UI, sign-in, and sign-out
- Added `AlbumPicker` component for browsing and selecting Google Photos albums
- Added `oauth.ts` (PKCE helpers, sessionStorage token management) and `googlePhotos.ts` (Photos Library API calls)
- Updated `photoLoader.ts` to handle both local files and Google Photos sources
- Downgraded Vite to v6 for `@tailwindcss/vite` compatibility

### Up Next / Open Questions
- Test end-to-end OAuth flow with a real Google Cloud Client ID
- Google Photos `baseUrl` tokens expire ~1 hour — need refresh or re-fetch strategy
- Decide: require each user to set up their own Google Cloud project, or use a shared backend proxy?
- Merge to main once validated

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
