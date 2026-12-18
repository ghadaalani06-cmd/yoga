# Still product surfaces

## Apps
- `apps/customer-mobile`: Expo / React Native customer app for iOS and Android.
- `app/**`: Next.js business portal and private platform-owner dashboard.
- All clients use the isolated Supabase `still` schema.

## Access model
- Customer: authenticated account; own profile and bookings.
- Business: organization membership in `still.organization_members`; access constrained by organization RLS.
- Platform owner: allow-listed user in `still_private.platform_admins`; no public admin signup.
- Do not trust a role supplied by a signup form or user-editable metadata.

## Configure
Web:
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Mobile:
`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`

Add `still` to Supabase API exposed schemas for Data API access. Never expose a service-role key in either client.

## Current milestone boundaries
The customer mobile app includes a visual discovery shell and sign-in screen. The business portal includes membership-gated workspace and timetable read view. The platform owner dashboard includes allow-list-gated access and basic platform counts. Payment, booking transactions, schedule CRUD, onboarding, notifications and app-store release are not yet implemented.
