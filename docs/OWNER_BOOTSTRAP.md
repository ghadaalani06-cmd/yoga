# Platform owner bootstrap

There is no public platform-admin signup. To grant the first owner access:

1. Create your personal account through Supabase Auth (or the customer sign-in/onboarding flow once it is implemented).
2. In the Supabase SQL editor for project `vision`, identify your exact Auth user UUID:
   `select id, email from auth.users where email = 'YOUR_EMAIL';`
3. Insert only that exact UUID into the private allow-list:
   `insert into still_private.platform_admins (user_id) values ('YOUR_AUTH_USER_UUID');`
4. Sign in at `/login?role=admin`.

Keep this table private. Do not grant platform-admin access based on user-editable profile metadata or a signup form. Remove access by deleting that user's row from `still_private.platform_admins`.

The database migration creates the private allow-list and server-checked helper. The product schema is `still`; add it to Supabase API > Exposed schemas for client Data API access. Do not expose `still_private`. Use only the publishable/anon key in web and mobile clients.
