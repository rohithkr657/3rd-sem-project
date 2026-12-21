import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Target, Users } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

export function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#E86A2C]">About FIELDLOG</p>
        <h1 className="text-3xl sm:text-5xl font-bold text-[#F8FAFC]">
          Bridging Grassroots Talent and Real Opportunity
        </h1>
        <p className="text-base sm:text-lg text-[#A5B8C8] leading-relaxed">
          FIELDLOG is a focused local sports talent discovery platform created as a 3rd Semester
          Academic Mini Project. Every year, thousands of promising athletes in schools, towns, and
          districts go unnoticed simply because they lack a structured, credible digital sports
          profile accessible to verified coaches and scouts.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card>
          <Target className="w-6 h-6 text-[#E86A2C] mb-3" />
          <h3 className="text-lg font-semibold text-white">Focused Purpose</h3>
          <p className="text-sm text-[#A5B8C8] mt-2 leading-relaxed">
            FIELDLOG is intentionally built around athlete profiles, multi-sport tracking,
            achievements, media showcases, verification, and trial/evaluation invitations — not
            tournaments, betting, or noisy social feeds.
          </p>
        </Card>
        <Card>
          <ShieldCheck className="w-6 h-6 text-[#E86A2C] mb-3" />
          <h3 className="text-lg font-semibold text-white">Verification First</h3>
          <p className="text-sm text-[#A5B8C8] mt-2 leading-relaxed">
            Every athlete profile starts as a private draft. Only after an administrator reviews
            and verifies the profile — and the athlete enables public visibility — does it appear
            in talent discovery.
          </p>
        </Card>
        <Card>
          <Lock className="w-6 h-6 text-[#E86A2C] mb-3" />
          <h3 className="text-lg font-semibold text-white">Privacy by Design</h3>
          <p className="text-sm text-[#A5B8C8] mt-2 leading-relaxed">
            Email addresses, phone numbers, and exact dates of birth are strictly protected by
            PostgreSQL Row Level Security and are never exposed on public athlete discovery views.
          </p>
        </Card>
        <Card>
          <Users className="w-6 h-6 text-[#E86A2C] mb-3" />
          <h3 className="text-lg font-semibold text-white">Invite-Only Staff</h3>
          <p className="text-sm text-[#A5B8C8] mt-2 leading-relaxed">
            Public signup is strictly restricted to athletes. Coach and scout accounts are created
            exclusively through admin-issued, expiring invitations to protect athletes from
            unverified outreach.
          </p>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link to="/register">
          <Button size="lg">Register as Athlete</Button>
        </Link>
        <Link to="/discover">
          <Button variant="secondary" size="lg">Explore Directory</Button>
        </Link>
      </div>
    </div>
  );
}
