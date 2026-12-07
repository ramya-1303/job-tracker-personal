# Job Tracker

A calm, local-first tracker for your job search. Everything lives in your browser — no accounts, no backend, no analytics, and no network requests after the app loads.

## Features

- **Applications with real context** — company, role, dates, source, location, salary, job link, contacts, important emails, and notes.
- **A pipeline that fits you** — nine default stages plus your own: add, rename, recolor, reorder, and delete unused stages. Renames update the whole history.
- **List and board views** — a sortable table by default, or a Kanban board with drag-and-drop between columns. Your choice is remembered.
- **A detail drawer** — edit fields, change stage with an optional date and note, review the timeline, save emails and contacts, and write notes.
- **Search, filter, sort** — find by company or role, narrow to one stage, and sort by applied or updated date.
- **Useful signals** — follow-ups due today or overdue, stale applications still marked Applied after 14 days, and totals for applied, active, interviews, and offers.
- **Backups** — export JSON (full backup) or CSV for spreadsheets, and import JSON with a merge or replace choice.
- **Sample data** — load a realistic example set from the empty state.
- **Light and dark** — follows your system by default, with a manual toggle.
- **Keyboard friendly** — `N` for a new application, `/` to search, `Esc` to close dialogs.

## Getting started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The first launch is empty; use **Add application** or **Load sample data**.

```bash
npm run build    # type-check and produce a production build in dist/
npm run preview  # serve the production build locally
npm run lint     # oxlint
```

## Where your data lives

- Applications, stages, emails, contacts, and notes are stored in **IndexedDB** in this browser, in a database named `job-tracker`.
- Theme and view preferences are stored in `localStorage`.
- Nothing is uploaded. Clearing this site's storage will remove the data, so export a JSON backup before clearing browser data or switching browsers/devices.

## Project structure

```
src/
  components/   UI building blocks (list, board, drawer, dialogs, forms)
  hooks/        applications, stages, and theme state
  lib/          types, constants, IndexedDB storage, import/export, utilities
  App.tsx       page composition, filters, shortcuts, and flows
```

Built with Vite, React, TypeScript, Tailwind CSS, and `idb`. Inter is bundled locally, so the app works fully offline.

## Notes

- CSV is export-only; JSON is the format for backups and imports.
- Importing JSON merges or replaces data entirely in the browser. Merge adds imported applications as new records rather than overwriting existing ones.
- This is a personal, single-browser tool by design — there is no sync or multi-user support.
