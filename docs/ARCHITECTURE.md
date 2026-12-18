# Still — Product architecture

## Product direction

Still is a Dubai-first, multi-tenant wellness marketplace and studio operating system. It serves customers, wellness businesses and platform administrators. It is an original product inspired by common category workflows; it must not copy Mindbody branding, proprietary assets or source code.

## Current repository baseline

The current `main` branch is a static HTML prototype (`index.html`) with browser-local demo data. It is not production booking software. It has no verified backend, secure authentication, durable shared data or live payment processing.

## Target architecture

- **Web:** Next.js App Router, TypeScript, responsive UI, Tailwind CSS.
- **Data and identity:** Supabase Auth + PostgreSQL + Storage.
- **Tenancy:** Every business-owned record carries an `organization_id`. Membership-based authorization and PostgreSQL Row Level Security (RLS) enforce tenant boundaries.
- **Roles:** platform administrator (separate platform-level authorization), organization owner, admin, manager, instructor, front desk, and customer.
- **Money:** integer minor units (fils/cents), ISO currency codes, AED default, provider abstraction for UAE-supported payment gateways. Never store card numbers or CVVs.
- **Time:** store timestamps in UTC; render using each location's IANA timezone (Dubai default: `Asia/Dubai`).
- **Integrations:** payment provider, email/SMS/WhatsApp, maps/geocoding and accounting exports behind server-side adapters.

## Main domains

1. Identity and profiles
2. Organizations, locations and staff memberships
3. Services, class templates and scheduled sessions
4. Availability, bookings, waitlists and attendance
5. Customer memberships, packages, credits and renewals
6. Checkout, payment intents, refunds, invoices and reconciliation
7. CRM, communications, promotions and loyalty
8. Point of sale and staff commissions
9. Reporting, audit events and platform subscriptions
10. Platform operations, support and compliance

## Phased delivery

### Phase 1 — Foundation
- Establish the target architecture and database conventions.
- Add tenant-aware core tables and initial RLS policies.
- Keep booking writes disabled until a transactional capacity-safe RPC exists.
- Set up environments, secrets, migrations and automated checks before production data.

### Phase 2 — Business operations
- Secure onboarding and organization creation.
- Locations, staff invitations, role management and service catalogue.
- Class templates, recurring schedules, session generation and calendar.
- Customer directory and operational dashboard.

### Phase 3 — Marketplace and booking
- Public business and class discovery with filters and location search.
- Customer accounts and profile management.
- Availability reads, transactional booking RPC, capacity enforcement, waitlists, cancellation rules and attendance.

### Phase 4 — Payments and revenue
- UAE payment gateway integration after merchant account and provider selection.
- Webhook signature verification, idempotency, refunds, receipts and reconciliation.
- Memberships, class packs, credits, recurring billing and platform commissions.

### Phase 5 — Retention and operations
- Email/SMS/WhatsApp notifications, reminders and marketing consent.
- POS, promotions, gift cards, loyalty and staff commissions.
- Analytics, exports and operational reporting.

### Phase 6 — Launch readiness
- Platform admin console, support tools and audit trail.
- Security review, privacy and retention policies, accessibility, load testing and disaster recovery.
- UAE legal, tax, consumer-protection and payment-provider review before launch.

## UAE / GCC decisions

- AED is the default display and settlement currency for the initial market.
- Support English and Arabic, including RTL layout.
- Store country, emirate, city, address and location timezone separately.
- Keep currency, tax configuration, payment provider and notification provider configurable by market.
- Obtain appropriate advice on UAE privacy, consumer, tax, licensing and payment obligations before live operations.

## Security and implementation rules

- Never expose Supabase service-role keys or payment secrets in the browser.
- Enable RLS on every tenant-scoped table.
- Do not trust client-supplied prices, organization IDs, roles or payment status.
- Confirm payments only from verified provider webhooks.
- Use idempotency keys for payment and booking operations.
- Record security-sensitive changes in an append-only audit log.
- Do not accept real bookings until transactional capacity checks, cancellation logic, monitoring and support procedures are implemented.

## Phase 1 migration

The initial SQL migration is in `supabase/migrations/202612180001_foundation.sql`. It creates profiles, organizations, organization memberships, locations, services, class sessions and bookings, with initial RLS policies. Booking inserts intentionally remain unavailable until the safe booking RPC is implemented.
