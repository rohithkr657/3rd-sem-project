import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BadgeCheck,
  Play,
  Shield,
  Trophy,
  Users,
  Video,
  Award,
  Search,
  Send,
  ArrowRight,
} from 'lucide-react';
import editorialHero from '../../assets/editorial-hero.jpg';
import spotlightAthlete from '../../assets/spotlight-athlete.jpg';
import spotlightCoach from '../../assets/spotlight-coach.jpg';
import { getPlatformStats, discoverAthletes } from '../../services/discoveryService';
import { listSports } from '../../services/sportsService';
import { getPublicAvatarUrl } from '../../services/mediaService';
import { formatLocation, getInitials } from '../../utils/formatters';
import { Modal } from '../../components/ui/Modal';

const HERO_PILLS = [
  { label: 'Athlete Profiles', to: '/register' },
  { label: 'Verified Talent', to: '/discover' },
  { label: 'Coach Scouting', to: '/contact' },
  { label: 'Trial Invitations', to: '/about' },
  { label: 'Multi-Sport', to: '/sports' },
];

export function HomePage() {
  const [storyOpen, setStoryOpen] = useState(false);
  const [stats, setStats] = useState({
    verified_athletes: 0,
    active_sports: 0,
    coaches_and_scouts: 0,
    achievements_recorded: 0,
  });
  const [featuredAthletes, setFeaturedAthletes] = useState([]);
  const [sports, setSports] = useState([]);

  useEffect(() => {
    getPlatformStats().then(setStats).catch(() => {});
    discoverAthletes({ limit: 3 }).then(setFeaturedAthletes).catch(() => {});
    listSports().then((s) => setSports(s.slice(0, 8))).catch(() => {});
  }, []);

  return (
    <div className="bg-[#0D1319] text-white">
      {/* ================================================================= */}
      {/* FULL-WIDTH ROUNDED EDITORIAL HERO MATCHING REFERENCE              */}
      {/* ================================================================= */}
      <div className="p-2 sm:p-3.5 lg:p-5">
        <section className="relative min-h-[calc(100svh-1.75rem)] lg:min-h-[calc(100svh-2.5rem)] w-full rounded-[26px] sm:rounded-[34px] overflow-hidden flex flex-col justify-between bg-[#182631] border border-white/12 shadow-[0_32px_90px_rgba(0,0,0,0.55)]">
          {/* Action Sports Photography with subtle slow zoom */}
          <img
            src={editorialHero}
            alt="Athletes in dynamic mid-action on a sunlit field"
            className="absolute inset-0 w-full h-full object-cover object-center animate-hero-zoom"
          />

          {/* Balanced editorial contrast overlays */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0D1319]/78 via-[#0D1319]/30 to-[#0D1319]/20"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0D1319]/88 via-transparent to-[#0D1319]/42"
          />

          {/* Top Row Spacer + Floating Story Preview Card (Top-Right) */}
          <div className="relative z-10 max-w-7xl w-full mx-auto px-6 sm:px-10 pt-24 sm:pt-28 flex justify-end">
            <button
              type="button"
              onClick={() => setStoryOpen(true)}
              className="hidden sm:flex items-center gap-3 p-2 pr-4 rounded-2xl glass-pill hover:border-[#E86A2C]/60 transition-all cursor-pointer animate-float-gentle group max-w-[300px] text-left"
            >
              <div className="relative w-20 h-14 rounded-xl overflow-hidden shrink-0">
                <img
                  src={spotlightAthlete}
                  alt="FIELDLOG preview"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-white text-[#0D1319] flex items-center justify-center shadow">
                  <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                </span>
              </div>
              <p className="text-[11px] leading-snug text-white/90 font-medium">
                FIELDLOG offers more than a profile — it&apos;s your opportunity.
              </p>
            </button>
          </div>

          {/* Center Row: Left Editorial Headline & CTAs + Right Floating Pill Cluster */}
          <div className="relative z-10 max-w-7xl w-full mx-auto px-6 sm:px-10 py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="max-w-[520px]">
              <h1 className="hero-stagger-1 font-display text-3xl sm:text-[42px] lg:text-[50px] font-bold tracking-[-0.03em] leading-[1.08] text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.35)]">
                Your Sport Talent
                <br />
                Deserves an Opportunity.
              </h1>

              <p className="hero-stagger-2 text-sm sm:text-[15px] text-white/85 mt-4 leading-relaxed max-w-[440px] drop-shadow-[0_2px_12px_rgba(0,0,0,0.4)]">
                Showcase your sporting journey, connect with coaches and scouts, and turn your
                talent into real opportunities with FIELDLOG.
              </p>

              {/* Primary White Pill + Circular Arrow Button + Secondary Join CTA */}
              <div className="hero-stagger-3 flex flex-wrap items-center gap-3 mt-7">
                <Link
                  to="/discover"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-white hover:bg-[#E86A2C] text-[#0D1319] hover:text-white text-sm font-semibold shadow-[0_12px_30px_rgba(0,0,0,0.32)] transition-all duration-200 active:scale-[0.98]"
                >
                  Explore Athletes
                </Link>
                <Link
                  to="/discover"
                  aria-label="Go to Discover Athletes"
                  className="w-11 h-11 rounded-full bg-white hover:bg-[#E86A2C] text-[#0D1319] hover:text-white flex items-center justify-center shadow-[0_10px_26px_rgba(0,0,0,0.3)] transition-all duration-200 group"
                >
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center px-5 py-3 rounded-full glass-pill hover:border-white/50 text-white text-sm font-medium transition-all duration-200"
                >
                  Join FIELDLOG
                </Link>
              </div>
            </div>

            {/* Right Floating Sport & Feature Tag Cluster */}
            <div className="flex flex-wrap lg:justify-end gap-2 max-w-[360px] animate-float-delayed">
              {HERO_PILLS.map((pill) => (
                <Link
                  key={pill.label}
                  to={pill.to}
                  className="px-4 py-1.5 rounded-full glass-pill hover:bg-white hover:text-[#0D1319] text-xs font-medium text-white/90 transition-all duration-200"
                >
                  {pill.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Bottom Oversized Decorative Editorial Wordmark */}
          <div className="relative z-10 w-full overflow-hidden pt-2 select-none pointer-events-none">
            <div className="max-w-7xl mx-auto px-6 sm:px-10 flex justify-center sm:justify-end mb-1">
              <span className="text-[11px] font-medium tracking-wider text-white/65">
                ® Local Sports Talent Platform
              </span>
            </div>
            <p
              aria-hidden="true"
              className="font-display font-extrabold lowercase text-center text-white/30 leading-[0.72] tracking-[-0.055em] animate-wordmark-drift whitespace-nowrap"
              style={{ fontSize: 'clamp(76px, 18.5vw, 230px)' }}
            >
              fieldlog
            </p>
          </div>
        </section>
      </div>

      {/* ================================================================= */}
      {/* LIVE SUPABASE PLATFORM STATS                                      */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14">
        <div className="rounded-[28px] glass-panel px-6 py-7 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x divide-white/10">
          {[
            { label: 'Verified Athletes', value: stats.verified_athletes, icon: BadgeCheck },
            { label: 'Active Sports', value: stats.active_sports, icon: Trophy },
            { label: 'Coaches & Scouts', value: stats.coaches_and_scouts, icon: Users },
            { label: 'Public Achievements', value: stats.achievements_recorded, icon: Award },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center gap-4 lg:justify-center lg:px-6">
                <div className="w-11 h-11 rounded-full bg-[#E86A2C]/14 border border-[#E86A2C]/38 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#E86A2C]" />
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-white font-display leading-none">
                    {item.value}
                  </p>
                  <p className="text-xs text-white/60 mt-1">{item.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================================= */}
      {/* ATHLETES & COACHES SPLIT EDITORIAL CARDS                          */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Link
            to="/register"
            className="group relative rounded-[28px] overflow-hidden border border-white/12 hover:border-[#E86A2C]/55 min-h-[340px] flex flex-col justify-end p-8 transition-all duration-300"
          >
            <img
              src={spotlightAthlete}
              alt="Emerging athlete on stadium track"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D1319] via-[#0D1319]/60 to-transparent" />
            <div className="relative z-10 space-y-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E86A2C]">
                For Athletes
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Build Your Verified Sports Profile
              </h2>
              <p className="text-sm text-white/75 max-w-md">
                Record multiple sports, achievements, and highlight videos in protected storage.
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-white group-hover:text-[#E86A2C] transition-colors pt-1">
                Start Free Registration <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
          </Link>

          <Link
            to="/contact"
            className="group relative rounded-[28px] overflow-hidden border border-white/12 hover:border-[#E86A2C]/55 min-h-[340px] flex flex-col justify-end p-8 transition-all duration-300"
          >
            <img
              src={spotlightCoach}
              alt="Coach and scout evaluating stadium talent"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D1319] via-[#0D1319]/60 to-transparent" />
            <div className="relative z-10 space-y-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E86A2C]">
                For Coaches &amp; Scouts
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Discover, Shortlist &amp; Invite Talent
              </h2>
              <p className="text-sm text-white/75 max-w-md">
                Invite-only scouting workspace with multi-filter discovery and official trial invitations.
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-white group-hover:text-[#E86A2C] transition-colors pt-1">
                Request Staff Access <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* ================================================================= */}
      {/* HOW IT WORKS                                                      */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16">
        <div className="max-w-2xl mb-10">
          <div className="flex items-center gap-2.5 mb-2">
            <span className="w-2 h-2 rounded-full bg-[#E86A2C]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E86A2C]">
              How FIELDLOG Works
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Built for Trust Between Athletes &amp; Evaluators
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { step: '01', icon: Users, title: 'Register & Build Profile', desc: 'Athletes sign up publicly, add multiple sports, positions, skill levels, and bio details.' },
            { step: '02', icon: Video, title: 'Upload Proof & Media', desc: 'Record achievements, photos, and performance videos in private, protected storage.' },
            { step: '03', icon: Shield, title: 'Admin Verification', desc: 'Only verified profiles set to public visibility appear in talent discovery.' },
            { step: '04', icon: Send, title: 'Get Discovered & Invited', desc: 'Invited coaches and scouts shortlist talent and send trial or evaluation invites.' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="rounded-[24px] glass-panel glass-card-hover p-6">
                <div className="flex items-center justify-between mb-5">
                  <div className="w-11 h-11 rounded-2xl bg-[#E86A2C]/14 border border-[#E86A2C]/38 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#E86A2C]" />
                  </div>
                  <span className="text-xs font-bold tracking-widest text-white/30 font-display">{item.step}</span>
                </div>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="text-sm text-white/60 mt-2 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================================= */}
      {/* SPORTS CATALOG                                                    */}
      {/* ================================================================= */}
      {sports.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E86A2C] mb-1">
                Multi-Sport Ecosystem
              </p>
              <h2 className="text-3xl font-bold text-white">Explore Sports</h2>
            </div>
            <Link to="/sports" className="text-sm font-semibold text-white hover:text-[#E86A2C] transition-colors whitespace-nowrap">
              View all sports →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {sports.map((sport) => (
              <Link
                key={sport.id}
                to={`/discover?sport=${sport.id}`}
                className="rounded-[22px] glass-panel glass-card-hover p-5 group"
              >
                <p className="font-bold text-white group-hover:text-[#E86A2C] transition-colors">
                  {sport.name}
                </p>
                <p className="text-xs text-white/60 mt-1.5 line-clamp-2 leading-relaxed">
                  {sport.description || 'Discover verified local talent.'}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* FEATURED VERIFIED ATHLETES                                        */}
      {/* ================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E86A2C] mb-1">
              Verified Directory
            </p>
            <h2 className="text-3xl font-bold text-white">Recently Verified Athletes</h2>
          </div>
          <Link to="/discover" className="text-sm font-semibold text-white hover:text-[#E86A2C] transition-colors whitespace-nowrap">
            Open directory →
          </Link>
        </div>

        {featuredAthletes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {featuredAthletes.map((athlete) => {
              const avatarUrl = getPublicAvatarUrl(athlete.avatar_path);
              const primarySport = (athlete.sports || [])[0];
              return (
                <Link
                  key={athlete.athlete_id}
                  to={`/athletes/${athlete.athlete_id}`}
                  className="rounded-[24px] glass-panel glass-card-hover p-5 flex flex-col justify-between"
                >
                  <div className="flex items-center gap-3.5">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={athlete.full_name} className="w-14 h-14 rounded-2xl object-cover border border-white/15" />
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-[#E86A2C]/20 border border-[#E86A2C]/40 flex items-center justify-center font-bold text-white">
                        {getInitials(athlete.full_name)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-white truncate">{athlete.full_name}</h3>
                        <BadgeCheck className="w-4 h-4 text-[#E86A2C] shrink-0" />
                      </div>
                      <p className="text-xs text-white/60 truncate">{formatLocation(athlete.city, athlete.district, athlete.state)}</p>
                      {primarySport && (
                        <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full bg-[#E86A2C]/18 text-[#FDBA94] text-[11px] font-medium">
                          {primarySport.sport_name}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-white/60 mt-4 line-clamp-2">
                    {athlete.bio || 'Verified local athlete on FIELDLOG.'}
                  </p>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-[28px] glass-panel text-center py-14 px-6">
            <div className="w-14 h-14 rounded-full bg-[#E86A2C]/14 border border-[#E86A2C]/38 flex items-center justify-center mx-auto mb-4">
              <Search className="w-6 h-6 text-[#E86A2C]" />
            </div>
            <h3 className="text-xl font-bold text-white">Verified athletes appear here once approved</h3>
            <p className="text-sm text-white/60 mt-2 max-w-lg mx-auto">
              FIELDLOG only displays real athlete profiles after administrator verification and
              explicit public visibility consent.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-[#E86A2C] text-[#0D1319] hover:text-white text-sm font-semibold transition-colors"
              >
                Join FIELDLOG <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/discover"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full glass-pill hover:border-white/50 text-white text-sm font-medium transition-colors"
              >
                Explore Athletes
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Final CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-10 pb-8">
        <div className="rounded-[32px] glass-panel p-8 sm:p-14 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 border-[#E86A2C]/25">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E86A2C] mb-2">
              Begin Your Journey
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
              Your Sport Talent Deserves an Opportunity.
            </h2>
            <p className="text-sm sm:text-base text-white/65 mt-3">
              Join FIELDLOG free as an athlete, or submit an inquiry to request invite-only Coach
              or Scout access.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white hover:bg-[#E86A2C] text-[#0D1319] hover:text-white text-sm font-semibold transition-all"
            >
              Join FIELDLOG <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/discover"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full glass-pill hover:border-white/50 text-white text-sm font-medium transition-colors"
            >
              Explore Athletes
            </Link>
          </div>
        </div>
      </section>

      <Modal
        open={storyOpen}
        onClose={() => setStoryOpen(false)}
        title="The FIELDLOG Story"
        subtitle="Built to connect emerging local athletes with real opportunities."
        maxWidth="max-w-xl"
      >
        <div className="space-y-4 text-sm text-white/80 leading-relaxed">
          <img
            src={editorialHero}
            alt="FIELDLOG vision"
            className="w-full h-52 object-cover rounded-2xl border border-white/10"
          />
          <p>
            Across schools, towns, and districts, countless talented athletes train every day
            without a structured way to showcase their achievements to serious coaches and scouts.
          </p>
          <p>
            <strong className="text-white">FIELDLOG</strong> bridges that gap with verified digital
            sports profiles, multi-sport tracking, protected highlight media, and an invite-only
            scouting network.
          </p>
          <div className="flex justify-end pt-2">
            <Link
              to="/register"
              onClick={() => setStoryOpen(false)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#E86A2C] text-[#0D1319] hover:text-white text-xs font-semibold transition-colors"
            >
              Join FIELDLOG <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </Modal>
    </div>
  );
}
