# SVdP Rogers — Member Portal

React + TypeScript + Vite + **Mantine UI** frontend husk for the Society of Saint Vincent de Paul Rogers Conference member portal, styled with the SSVP USA + SSVP Los Angeles 2026 brand palette in `src/theme.ts`.

> **Current status:** Local UI husk only — all data lives in browser memory and local JSON/mock files with **zero backend/API calls**. Authentication and persistence will be wired to `ssvdp-rogers-api` later.

## Local Development

```bash
npm install
npm run dev
```

Other useful commands:

- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)
- `npm test` — Run unit tests (RBAC permission rules)
- `npm run build` — Type-check and build production assets to `dist/`

## Configuring Home Quick Links

Edit `src/data/quicklinks.json` to add, remove, or reorder quick links shown on the Home page. Each entry requires `title` and `url`:

```json
[
  {
    "title": "ServWare Login",
    "url": "https://servware.org"
  }
]
```

## Branding & Theme

Colors and typography live centrally in `src/theme.ts` (`createTheme` + `SSVP_COLORS`):

- **Primary / Anchor:** Vincentian Blue (`#006BA8`), Collar Blue (`#214C8E`), Civic Denim (`#173563`)
- **CTAs:** Call-to-Aid Orange (`#DD6628`, darkened to `#B84E17` for accessible white-text buttons)
- **Accents:** Trailhead Green (`#365C4C`), Secondhand Cyan (`#0F878A`), Cardinal Red (`#8E2929`), Blooming Iris (`#5A2A85`)

## Testing Roles Locally (Role Preview Bar)

Because there is no backend authentication yet, a **Local Role Preview Bar** appears directly beneath the site header. Use it to:

1. Switch the active mock member (`Maria Lopez`, `John Smith`, or `Elena Garcia`) to test owning vs. non-owning signups.
2. Toggle any combination of the 7 conference roles (`member`, `president`, `vice-president`, `treasurer`, `secretary`, `call-intake`, `portal-admin`) to verify Schedule permissions live:
   - Only `treasurer` can create new signup sheets.
   - Any member can sign up and edit/remove their own signup.
   - Officers (`president`, `vice-president`, `treasurer`, `secretary`) and `call-intake` can edit/remove or add signups for other members.

## Translations (`EN` / `ES`)

Static UI chrome (navigation, buttons, form labels, role names, validation messages, and placeholders) is managed via `i18next` and `react-i18next`:

- Locale dictionaries: `src/locales/en/common.json` and `src/locales/es/common.json`
- i18n configuration & `<html lang>` sync: `src/i18n/index.ts` (persists preference in `localStorage`)
- Parity test: `src/i18n/translations.test.ts` fails `npm test` if English and Spanish keys, non-empty strings, or `{{placeholder}}` variables drift out of sync.
