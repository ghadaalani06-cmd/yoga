# Local development and backend setup

## Frontend

This branch now includes a Next.js App Router application alongside the original static prototype.

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Fill in the Supabase project URL and anon/publishable key.
5. Run `npm run dev`.

The current Next.js screen uses clearly labelled in-memory demo data. Demo bookings do not create database rows or charge customers.

## Supabase project isolation

The target project is the existing `vision` project. The Still platform migration creates its own `still` and `still_private` schemas; it does not create or alter tables in `public`.

Before applying the migration, confirm the intended project ref is `ixamlnbwiloljjausfhi`. Apply:

`supabase/migrations/202612180002_still_schema_foundation.sql`

Then, in Supabase Dashboard → API Settings, add `still` to the exposed schemas. Do not expose `still_private`. The frontend Supabase clients explicitly select the `still` schema.

The migration has not been applied automatically. The database write step requires separate approval.

## Not ready for live bookings

The schema intentionally has no direct customer booking insert/delete policy. Before real reservations, implement a server-side transactional booking function that locks a class session, checks remaining capacity, validates customer eligibility and cancellation rules, and writes the booking atomically.

Also required before launch: real authentication screens and role checks, organization onboarding, staff invitations, service/session management, payment-provider integration and verified webhooks, notification delivery, waitlists, audit logs, monitoring, backup/restore tests, accessibility and security review.

Never put a service-role key in browser code. Only use the anon/publishable key in the browser. Keep all payment secrets server-side.
