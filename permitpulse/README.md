# PermitPulse

Aged permit lead storefront for HELP Technologies LLC.

Contractors can browse verified county inventory, inspect labeled sample previews, build county packs, and place a demo order. HVAC, roofing, and solar stay in separate trade files.

The solar file covers the Dec 13–15, 2026 pull for NC, SC, FL, TX, CA, VA, IL, DC, NY, and PA: 118,821 homeowners, each with a unique phone on file. Counties with at least 500 phones can sell a 500-lead starter batch at $0.45 per phone. Counties with 50 to 499 phones can sell an exclusive pack. Smaller files stay on reserve. Live homeowner rows are not published on the storefront.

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
