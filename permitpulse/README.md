# PermitPulse

Aged permit lead storefront for HELP Technologies LLC.

Contractors can browse verified county inventory, inspect labeled sample previews, build county packs, and place a demo order. HVAC, roofing, and solar stay in separate trade files.

## Local development

```bash
npm install
npm run dev
```

Orders, sample requests, and county reservations persist in local PGlite (`.pglite/`) when `DATABASE_URL` is unset.

## Scripts

- `npm run dev` — local storefront
- `npm run lint` — ESLint
- `npm test` — inventory, pricing, and sample-file checks
- `npm run build` — production build and database migrations

## Sample data

Downloadable CSVs are marked `SAMPLE PREVIEW` and use fictional names with 555 phone numbers. Live homeowner records are not published on this storefront.
