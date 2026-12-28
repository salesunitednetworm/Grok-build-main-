# PermitPulse

Aged permit lead storefront for HELP Technologies LLC.

Contractors can browse verified county inventory, inspect labeled sample previews, build county packs, and reserve a batch. HVAC, roofing, and solar stay in separate trade files.

The solar file covers the Dec 13–15, 2026 pull for NC, SC, FL, TX, CA, VA, IL, DC, NY, and PA: 118,821 homeowners, each with a unique phone on file. Standard leads are $0.45 per phone, minimum 500 phones. Exclusive county lock is $0.75 per phone for the full county file. Counties with 50 to 499 phones sell as an exclusive lock only. Smaller files stay on reserve. Live homeowner rows are not published on the storefront.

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
