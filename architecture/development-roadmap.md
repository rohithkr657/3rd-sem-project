# FIELDLOG — Development Roadmap

## Completed (v1.0)
- Supabase project `3rd sem` (`fgwsmatltwfnwdxvusvb`) created in Mumbai (`ap-south-1`).
- 12 normalized PostgreSQL tables with enums, constraints, indexes, and RLS.
- Storage buckets (`profile-images`, `athlete-media`) with ownership & privacy policies.
- 15 seeded sports categories.
- React + Vite + JavaScript + Tailwind CSS modular frontend.
- Public pages, real authentication, role-based dashboards (Athlete, Coach, Scout, Admin).
- Contact/inquiry persistence, newsletter subscription, shortlists, invitations, media uploads, verification queue, audit logs.
- Edge Function source code for `invite-staff` and `submit-inquiry`.

## Next Enhancements
- Deploy `invite-staff` and `submit-inquiry` Edge Functions using the Supabase CLI (`npx supabase functions deploy`).
- Add automated email delivery (e.g. Resend SMTP) for staff invitations and verification status notifications.
- Add pagination controls and exportable athlete profile PDFs for scouts.
- Add end-to-end Playwright tests covering every role workflow.
