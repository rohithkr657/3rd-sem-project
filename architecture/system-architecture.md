# FIELDLOG — System Architecture

FIELDLOG is a modular monolithic web application built with **React + Vite + JavaScript + Tailwind CSS** on the frontend and **Supabase (PostgreSQL, Auth, Storage, RLS, Edge Functions)** as the sole backend.

## Layers

1. **Presentation Layer (`src/components/`, `src/features/*/`)**
   - Public website pages (Home, About, Sports, Discover, Public Athlete Profile, Contact, Legal).
   - Role-specific dashboards (Athlete, Coach, Scout, Admin).
   - Reusable dark sports-tech UI primitives (Button, Card, Input, Select, Textarea, Badge, Modal, Alert, EmptyState, Spinner).
2. **Application Layer (`src/app/`, `src/hooks/`, `src/utils/`)**
   - React Router DOM routing with `ProtectedRoute` role checks.
   - `AuthProvider` managing Supabase Auth session persistence and profile hydration.
   - Validation, formatting, and profile completion calculation.
3. **Data Access Layer (`src/services/`)**
   - Dedicated service modules isolating all Supabase queries, RPC calls, and storage operations from UI components.
4. **Backend & Security Layer (Supabase)**
   - PostgreSQL 17 relational database (`3rd sem`, region `ap-south-1`).
   - Row Level Security (RLS) enforced on all 12 application tables.
   - Private schema (`private`) holding internal authorization helpers and protection triggers.
   - Storage buckets: `profile-images` (public avatars, 5 MB) and `athlete-media` (private, 50 MB, RLS + signed URLs).
   - Edge Functions (`supabase/functions/invite-staff`, `supabase/functions/submit-inquiry`).
