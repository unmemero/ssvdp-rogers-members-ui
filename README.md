# SVdP Rogers — Member Portal

React + TypeScript + Vite + **Mantine UI** frontend for the Society of Saint Vincent de Paul Mother Theresa Conference member portal, styled with the SSVP USA + SSVP Los Angeles 2026 brand palette in `src/theme.ts`.

Authentication is wired to `ssvdp-rogers-api` using Better Auth `HttpOnly` session cookies (Google OAuth and Email 6-digit OTP). Schedule sheets and other sections are still local UI placeholders until their backend endpoints are added.

## Local Development

1. Start the backend API in `../ssvdp-rogers-api` (`http://localhost:8787`). See `../ssvdp-rogers-api/README.md` for local D1 and `.dev.vars` setup.
2. Copy `.env.example` to `.env` if you have not already done so, and verify `VITE_API_URL` (defaults to `http://localhost:8787` in local dev):

   ```dotenv
   VITE_API_URL=http://localhost:8787
   ```

   > Only public, non-secret configuration belongs in Vite `VITE_*` variables.

3. Install dependencies and start the Vite dev server (`http://localhost:5173`):

   ```bash
   npm install
   npm run dev
   ```

Other useful commands:

- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)
- `npm test` — Run unit tests (RBAC permissions, EN/ES translation parity, and API client helpers)
- `npm run build` — Type-check and build production assets to `dist/`

## Authentication & Roles

All portal routes require an active session verified by `GET /api/me` on `ssvdp-rogers-api` (cookies sent via `credentials: 'include'`).

- **Google OAuth:** Redirects through Better Auth (`POST /api/auth/sign-in/social`) and returns to the portal (or `/login?error=...` on cancellation/rejection).
- **Email OTP:** Two-step 6-digit code flow (`POST /api/auth/email-otp/send-verification-otp` and `POST /api/auth/sign-in/email-otp`). When `LOCAL_TEST=true` on the API, the OTP code is printed to the API console instead of sent via Resend.
- **Conference roles** come from the active `members` record returned by `/api/me`:
  - Only `treasurer` can create new signup sheets.
  - Any member can sign up and edit/remove their own signup.
  - Officers (`president`, `vice-president`, `treasurer`, `secretary`) and `call-intake` can edit/remove or add signups for other members.

## Home Quick Links

Home quick links are stored in Cloudflare D1 and served by `ssvdp-rogers-api`:

- **All active members:** View and open links (`GET /api/quicklinks`).
- **`portal-admin`:** Add, edit (title, URL, sort order), and delete links directly from the Home page (`POST /api/quicklinks`, `PUT /api/quicklinks/:id`, `DELETE /api/quicklinks/:id`).

## Branding & Theme

Colors and typography live centrally in `src/theme.ts` (`createTheme` + `SSVP_COLORS`):

- **Primary / Anchor:** Vincentian Blue (`#006BA8`), Collar Blue (`#214C8E`), Civic Denim (`#173563`)
- **CTAs:** Call-to-Aid Orange (`#DD6628`, darkened to `#B84E17` for accessible white-text buttons)
- **Accents:** Trailhead Green (`#365C4C`), Secondhand Cyan (`#0F878A`), Cardinal Red (`#8E2929`), Blooming Iris (`#5A2A85`)

## Translations (`EN` / `ES`)

Static UI chrome (navigation, sign-in flow, buttons, form labels, role names, validation messages, and placeholders) is managed via `i18next` and `react-i18next`:

- Locale dictionaries: `src/locales/en/common.json` and `src/locales/es/common.json`
- i18n configuration & `<html lang>` sync: `src/i18n/index.ts` (persists preference in `localStorage`)
- Parity test: `src/i18n/translations.test.ts` fails `npm test` if English and Spanish keys, non-empty strings, or `{{placeholder}}` variables drift out of sync.
