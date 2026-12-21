# FIELDLOG — Database Design

All tables reside in the `public` schema with Row Level Security (RLS) enabled.

| Table | Purpose | Key Constraints |
|---|---|---|
| `profiles` | Common user profile linked to `auth.users` | PK `id`, UNIQUE `email`, enum `user_role` |
| `athlete_profiles` | Athlete-specific details & verification state | UNIQUE `user_id`, enums `verification_status`, `profile_visibility` |
| `sports` | Master sports catalog (15 seeded categories) | UNIQUE `name`, UNIQUE `slug` |
| `athlete_sports` | Junction table linking athletes to multiple sports | UNIQUE `(athlete_id, sport_id)`, enum `skill_level` |
| `achievements` | Athlete awards and competition records | FK `athlete_id`, optional FK `sport_id` |
| `media` | Photos and videos stored in Supabase Storage | UNIQUE `storage_path`, enums `media_type`, `moderation_status` |
| `shortlists` | Coach/scout athlete shortlists | UNIQUE `(staff_user_id, athlete_id)` |
| `invitations` | Trial and evaluation invitations | enums `invitation_type`, `invitation_status` |
| `staff_invitations` | Admin-issued invite-only Coach/Scout tokens | UNIQUE `token_hash`, role CHECK IN `coach`/`scout` |
| `admin_audit_logs` | Immutable audit trail of admin actions | FK `actor_user_id`, JSONB `details` |
| `website_inquiries` | Contact and general inquiry submissions | enums `inquiry_type`, `inquiry_status` |
| `newsletter_subscriptions` | Consented newsletter signups | UNIQUE `email`, `consent_given = true` CHECK |
