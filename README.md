# Still — UAE wellness marketplace and studio operating system

Still is a Dubai-first platform concept combining a customer wellness marketplace with business software for studios, gyms and wellness providers.

## Product surfaces

- **Customer experience:** discover classes, filter by activity, view schedules and save demo bookings.
- **Studio portal preview:** review classes and sample bookings.
- **Platform foundation:** Next.js App Router, TypeScript, Supabase Auth/Postgres integration helpers and a tenant-aware database migration.
- **UAE defaults:** AED, Dubai timezone, and an architecture intended to support English/Arabic and RTL.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`. See [docs/SETUP.md](docs/SETUP.md).

## Development status

This is an early product build, not production booking software. The current Next.js UI uses in-memory sample data. Demo bookings are not persisted to Supabase, do not notify a studio and do not collect payment.

The isolated Still database migration is `supabase/migrations/202612180002_still_schema_foundation.sql`. It is prepared but has not been applied. It creates the platform's own `still` schema and does not modify the existing `public` tables in the shared Supabase project.

## Roadmap

1. Authentication, customer profiles and secure studio onboarding.
2. Organization/location/staff management and timetable CRUD.
3. Capacity-safe transactional booking, cancellation and waitlists.
4. Memberships, class packs, checkout and UAE payment gateway webhooks.
5. Notifications, CRM, attendance, reports and platform administration.
6. Arabic/RTL polish, accessibility, security, privacy and launch readiness.

Do not use the demo for real customer data, live reservations or payment collection. Never expose a Supabase service-role key in browser code.
