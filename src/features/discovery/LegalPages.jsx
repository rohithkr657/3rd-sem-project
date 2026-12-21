import React from 'react';
import { Card } from '../../components/ui/Card';

export function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
      <h1 className="text-3xl sm:text-4xl font-bold text-[#F8FAFC]">Privacy Policy</h1>
      <p className="text-sm text-[#A5B8C8]">Last updated: December 2026</p>
      <Card className="space-y-4 text-sm text-slate-300 leading-relaxed">
        <section>
          <h2 className="text-lg font-semibold text-white mb-1.5">1. Information We Collect</h2>
          <p>
            FIELDLOG collects account information (name, email, city/district/state) managed via
            Supabase Auth, and optional athletic profile details (bio, sports, positions, skill
            levels, age group, achievements, and uploaded media). Passwords are never stored in
            application database tables.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-white mb-1.5">2. Public Visibility &amp; Privacy</h2>
          <p>
            Only athlete profiles that are both <strong>verified by an administrator</strong> and
            set to <strong>public</strong> visibility appear in the discovery directory. Private
            email addresses, phone numbers, and exact dates of birth are strictly protected via
            PostgreSQL Row Level Security and are never exposed publicly.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-white mb-1.5">3. Protection of Minors</h2>
          <p>
            Athletes under 18 must obtain parent or guardian consent before creating a profile or
            uploading media. Private athlete media is stored in a restricted Supabase Storage bucket
            accessible only through authorized signed URLs.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-white mb-1.5">4. Inquiries &amp; Newsletter</h2>
          <p>
            Website inquiries are accessible only to authorized administrators. Newsletter
            subscriptions require explicit opt-in consent.
          </p>
        </section>
      </Card>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
      <h1 className="text-3xl sm:text-4xl font-bold text-[#F8FAFC]">Terms &amp; Conditions</h1>
      <p className="text-sm text-[#A5B8C8]">Last updated: December 2026</p>
      <Card className="space-y-4 text-sm text-slate-300 leading-relaxed">
        <section>
          <h2 className="text-lg font-semibold text-white mb-1.5">1. Platform Purpose</h2>
          <p>
            FIELDLOG is a local sports talent discovery platform connecting verified athletes with
            authorized coaches and scouts. It is not a betting, gambling, or general social media
            platform.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-white mb-1.5">2. Account Eligibility</h2>
          <p>
            Only athletes may register through public signup. Coach and scout accounts are issued
            strictly via administrator invitations. Attempting to falsify roles, achievements, or
            identity will result in account rejection or removal.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-white mb-1.5">3. Uploaded Content</h2>
          <p>
            Athletes retain responsibility for the photos, videos, and achievement claims they
            upload. Administrators reserve the right to flag or remove inappropriate or misleading
            media during moderation.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-white mb-1.5">4. Academic Mini Project Notice</h2>
          <p>
            This application is developed as a 3rd Semester Academic Mini Project demonstrating
            full-stack React, PostgreSQL, Supabase Auth, Storage, and Row Level Security.
          </p>
        </section>
      </Card>
    </div>
  );
}
