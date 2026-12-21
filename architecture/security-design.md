# FIELDLOG — Security Design

1. **Zero Frontend Secrets**: Only `VITE_SUPABASE_URL` and the publishable key (`sb_publishable_...`) are exposed to the client. Service-role keys are never bundled.
2. **Role Integrity**:
   - `private.handle_new_user()` always assigns `role = 'athlete'` on public signup, ignoring `raw_user_meta_data`.
   - `private.protect_profile_columns()` prevents non-admins from changing `id`, `email`, or `role`.
   - `private.protect_athlete_verification()` allows athletes to transition only `draft`/`rejected` → `pending`, never `verified`.
3. **Privacy-Preserving Discovery**:
   - `profiles` and `athlete_profiles` restrict `SELECT` to the owner and admins so `email` and `date_of_birth` are never publicly queryable.
   - Public discovery runs through `public.list_discoverable_athletes` and `public.get_public_athlete_profile`, which enforce `verification_status = 'verified' AND visibility = 'public'` and omit private columns.
4. **Storage Protection**:
   - `athlete-media` is a private bucket. Objects are served via signed URLs and restricted by storage RLS policies checking folder ownership (`auth.uid()`), admin role, or approved public media of verified public athletes.
5. **Immutable Audit Logs**: `admin_audit_logs` has no `UPDATE` or `DELETE` policies.
6. **Bootstrapping an Admin Account**:
   - Sign up an account normally, then run once in Supabase SQL Editor:
     ```sql
     UPDATE public.profiles SET role = 'admin' WHERE email = 'your-admin-email@example.com';
     DELETE FROM public.athlete_profiles WHERE user_id = (SELECT id FROM public.profiles WHERE email = 'your-admin-email@example.com');
     ```
