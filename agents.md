# Drive City — Agent Notes

## Project Overview
- **Frontend**: Vite + React + TypeScript + Tailwind CSS. Root: `/Users/Praveen/Downloads/drive-city`.
- **Backend**: Express + TypeScript, in-memory data store. Root: `/Users/Praveen/Downloads/drive-city/server`.
- **Dev URLs**: Vite at `http://localhost:5173/`, backend at `http://localhost:3001`.

## Functional Overview
Drive City is a driving-school management app. It supports:
- **Student management**: add, edit, and view student details including license type, registration type, and default instructor.
- **Instructor management**: maintain instructors and assign them to students/classes.
- **Calendar / scheduling**: book driving lessons, theory lessons, vacations, and other events.
- **Lesson tracking**: track completed and planned class hours against license-specific minimum requirements.
- **Internationalization**: bilingual UI in German and English.

## Architecture
- React SPA in `src/`. Main app shell in `src/App.tsx`.
- API client in `src/lib/api.ts`; Vite proxies `/api` to the backend (`vite.config.ts`).
- Backend Express routes defined in `server/src/index.ts`, seed data in `server/src/data.ts`.
- UI components live under `src/components/`; pages/views under `src/components/<feature>/`.

## i18n Conventions
- Keys are type-checked via `src/lib/i18n/types.ts`.
- Always update `types.ts`, `en.ts`, and `de.ts` together. Default locale is **German (`de`)**.
- Common key prefixes:
  - `students.*` — student list/detail page labels.
  - `booking.*` — booking / calendar dialog labels.
  - `classType.*` / `vehicleType.*` — class and vehicle type labels.
  - `common.*` — shared generic labels.

## UI Text Conventions
- All dropdown labels, placeholder text, and option items must use Title Case in English (e.g., "Class Type", "Driving Lesson").

## License Types & Manual Lesson Rules
- License types: `class-b`, `class-b197`, `class-b78`.
- Manual lessons are **only** required for `class-b197`.
- The **Manual / Schaltstunde** tab in `ClassTypeFilterTabs` is shown only when `licenseType === "class-b197"`.
- Requirements are defined in `src/lib/license-requirements.ts`.

## Data Conventions
- Frontend sample data: `src/data/sample-data.ts`.
- Backend seed data: `server/src/data.ts`. Keep them in sync when adding sample students/classes.
- Backend must be running for the UI to reflect data changes (`npm run dev` in `server/`).


## Verification
- Run `npm run typecheck` in the frontend root after i18n or component changes.
- Refresh the browser preview to see data / localization updates.

## Open / Watch Items
- None currently.
