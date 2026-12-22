import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  MapPin,
  Ruler,
  Clock,
  Award,
  Bookmark,
  Send,
  ExternalLink,
  Trophy,
  Film,
  Zap,
  Shield,
} from 'lucide-react';
import arenaHeroRed from '../../assets/arena-hero-red.jpg';
import { getPublicAthleteProfile } from '../../services/discoveryService';
import { getPublicAvatarUrl } from '../../services/mediaService';
import { addToShortlist, sendInvitation } from '../../services/staffService';
import { useAuth } from '../../hooks/useAuth';
import { Spinner } from '../../components/ui/Spinner';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Textarea, Select } from '../../components/ui/Input';
import { MediaPreview } from '../../components/shared/MediaPreview';
import {
  ActivityMatrixCard,
  CapsuleBarCard,
  DualCurveMiniCard,
  MultiWaveScoreCard,
  RadialGaugeCard,
  SpectrumActivityCard,
} from '../../components/dashboard/AthleteGlassWidgets';
import {
  buildMonthlySeries,
} from '../../components/dashboard/SmoothLineChart';
import { formatDate, formatLocation, getFriendlyError, getInitials } from '../../utils/formatters';

export function PublicAthleteProfilePage() {
  const { athleteId } = useParams();
  const { user, profile } = useAuth();
  const isStaff = profile?.role === 'coach' || profile?.role === 'scout';

  const [athlete, setAthlete] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState(null);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteSubmitting, setInviteSubmitting] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    invitationType: profile?.role === 'scout' ? 'evaluation' : 'trial',
    title: '',
    message: '',
    proposedDate: '',
    location: '',
  });

  useEffect(() => {
    setLoading(true);
    setError('');
    getPublicAthleteProfile(athleteId)
      .then((res) => {
        if (!res) setError('This athlete profile is not publicly available or has not been verified yet.');
        else setAthlete(res);
      })
      .catch((err) => setError(getFriendlyError(err)))
      .finally(() => setLoading(false));
  }, [athleteId]);

  const handleShortlist = async () => {
    setActionMsg(null);
    try {
      await addToShortlist({ staffUserId: user.id, athleteId: athlete.athlete_id });
      setActionMsg({ type: 'success', text: `${athlete.full_name} added to your shortlist.` });
    } catch (err) {
      setActionMsg({
        type: 'error',
        text: getFriendlyError(err).includes('already exists')
          ? 'This athlete is already in your shortlist.'
          : getFriendlyError(err),
      });
    }
  };

  const handleSendInvite = async (e) => {
    e.preventDefault();
    setInviteSubmitting(true);
    setActionMsg(null);
    try {
      await sendInvitation({
        senderUserId: user.id,
        athleteId: athlete.athlete_id,
        invitationType: inviteForm.invitationType,
        title: inviteForm.title,
        message: inviteForm.message,
        proposedDate: inviteForm.proposedDate || null,
        location: inviteForm.location || null,
      });
      setInviteOpen(false);
      setInviteForm({
        invitationType: profile?.role === 'scout' ? 'evaluation' : 'trial',
        title: '',
        message: '',
        proposedDate: '',
        location: '',
      });
      setActionMsg({ type: 'success', text: 'Invitation sent successfully!' });
    } catch (err) {
      setActionMsg({ type: 'error', text: getFriendlyError(err) });
    } finally {
      setInviteSubmitting(false);
    }
  };

  if (loading) return <Spinner fullPage label="Loading player profile..." />;

  if (error || !athlete) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 space-y-4">
        <Alert type="warning" title="Profile unavailable">
          {error || 'Athlete profile not found.'}
        </Alert>
        <Link to="/discover">
          <Button variant="secondary" icon={ArrowLeft}>
            Back to Discover Athletes
          </Button>
        </Link>
      </div>
    );
  }

  const avatarUrl = getPublicAvatarUrl(athlete.avatar_path);
  const sports = athlete.sports || [];
  const primarySport = sports[0];
  const achievements = athlete.achievements || [];
  const media = athlete.media || [];
  const achSeries = buildMonthlySeries(achievements, 'achieved_on', 6);
  const mediaSeries = buildMonthlySeries(media, 'created_at', 6);

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="mb-5">
        <Link
          to="/discover"
          className="inline-flex items-center gap-2 text-xs font-medium text-white/60 hover:text-[#2563EB] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Discover Athletes
        </Link>
      </div>

      {actionMsg && (
        <div className="mb-5">
          <Alert type={actionMsg.type}>{actionMsg.text}</Alert>
        </div>
      )}

      {/* Large Rounded Dark Glass Athlete Portfolio Container */}
      <div className="rounded-[28px] sm:rounded-[34px] bg-[#060C16]/90 backdrop-blur-2xl border border-white/[0.12] p-5 sm:p-7 space-y-5 shadow-[0_28px_80px_rgba(0,0,0,0.65)]">
        {/* Cinematic Athlete Hero Header */}
        <div className="relative rounded-[26px] overflow-hidden border border-white/[0.12] bg-gradient-to-br from-[#10213A] via-[#08111E] to-[#0E2750] min-h-[300px] flex flex-col justify-between p-6 sm:p-8 shadow-2xl">
          <img
            src={avatarUrl || arenaHeroRed}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-28"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#08111E]/95 via-[#08111E]/72 to-[#060C16]/80"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 right-16 w-[380px] h-[220px] rounded-full bg-[#2563EB]/20 blur-[90px]"
          />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={athlete.full_name}
                  className="w-28 h-28 sm:w-32 sm:h-32 rounded-[24px] object-cover border-2 border-[#3B82F6]/60 shadow-[0_14px_40px_rgba(0,0,0,0.6)] shrink-0"
                />
              ) : (
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-[24px] bg-gradient-to-br from-[#2563EB] to-[#1E3A8A] flex items-center justify-center text-white font-extrabold text-4xl shrink-0 border-2 border-white/20 shadow-[0_14px_40px_rgba(37,99,235,0.35)]">
                  {getInitials(athlete.full_name)}
                </div>
              )}

              <div className="space-y-2.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2563EB]/20 border border-[#60A5FA]/45 text-[11px] font-semibold uppercase tracking-wider text-white">
                    <BadgeCheck className="w-3.5 h-3.5 text-[#60A5FA]" /> Verified Athlete
                  </span>
                  {primarySport && <Badge tone="blue">{primarySport.sport_name}</Badge>}
                  {primarySport?.position && <Badge tone="slate">{primarySport.position}</Badge>}
                </div>

                <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
                  {athlete.full_name}
                </h1>

                <p className="text-xs sm:text-sm text-[#9DB0C7] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#60A5FA] shrink-0" />
                  {formatLocation(athlete.city, athlete.district, athlete.state)}
                </p>
              </div>
            </div>

            {isStaff && (
              <div className="flex flex-wrap gap-2.5 shrink-0">
                <Button variant="accent" size="sm" icon={Send} onClick={() => setInviteOpen(true)}>
                  Send Invitation
                </Button>
                <Button variant="secondary" size="sm" icon={Bookmark} onClick={handleShortlist}>
                  Shortlist
                </Button>
              </div>
            )}
          </div>

          {athlete.bio && (
            <p className="relative z-10 text-sm text-white/80 leading-relaxed mt-5 max-w-2xl">
              {athlete.bio}
            </p>
          )}

          {/* Quick Attribute Pills */}
          <div className="relative z-10 mt-6 flex flex-wrap items-center gap-2.5 text-xs text-white/85">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.07] border border-white/15">
              <Shield className="w-3.5 h-3.5 text-[#60A5FA]" />
              Age Group: <strong className="text-white">{athlete.age_group || '—'}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.07] border border-white/15">
              <Ruler className="w-3.5 h-3.5 text-[#60A5FA]" />
              Height: <strong className="text-white">{athlete.height_cm ? `${athlete.height_cm} cm` : '—'}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.07] border border-white/15">
              <Clock className="w-3.5 h-3.5 text-[#60A5FA]" />
              Skill: <strong className="text-white capitalize">{primarySport?.skill_level || '—'}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.07] border border-white/15">
              <Trophy className="w-3.5 h-3.5 text-[#60A5FA]" />
              Experience:{' '}
              <strong className="text-white">
                {athlete.experience_years != null ? `${athlete.experience_years} yrs` : '—'}
              </strong>
            </span>
          </div>
        </div>

        {/* Reference 4-Column Dark Glass Bento Telemetry Grid */}
        {(() => {
          const filledSignals = [
            Boolean(athlete.bio),
            Boolean(avatarUrl),
            Boolean(athlete.age_group),
            Boolean(athlete.height_cm),
            sports.length > 0,
            achievements.length > 0,
            media.length > 0,
            athlete.experience_years != null,
          ].filter(Boolean).length;
          const profileScore = Math.round((filledSignals / 8) * 100);

          return (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-9 flex flex-col gap-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <ActivityMatrixCard
                    icon={Trophy}
                    title="Sports Activity"
                    caption="Verified"
                    value={sports.length}
                    unit="Registered Sports"
                    rows={[
                      { label: 'Sports', count: sports.length, color: 'primary' },
                      { label: 'Awards', count: achievements.length, color: 'light' },
                      { label: 'Media', count: media.length, color: 'primary' },
                    ]}
                  />
                  <DualCurveMiniCard
                    icon={Award}
                    title="Career Timeline"
                    caption="Last 6 months"
                    value={achievements.length}
                    unit="Public Achievements"
                    primarySeries={achSeries.values}
                    secondarySeries={mediaSeries.values}
                    labels={achSeries.labels}
                  />
                  <CapsuleBarCard
                    icon={Film}
                    title="Highlights"
                    caption="Media & awards"
                    value={media.length}
                    unit="Uploaded Media Files"
                    bars={[
                      { label: 'Sprt', value: sports.length, accent: true },
                      { label: 'Awrd', value: achievements.length, accent: true },
                      { label: 'Med', value: media.length, accent: true },
                      { label: 'Exp', value: athlete.experience_years || 0 },
                      { label: 'Ver', value: 1 },
                      { label: 'Pub', value: 1 },
                    ]}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 flex-1">
                  <MultiWaveScoreCard
                    title="Profile Strength"
                    score={`${profileScore}%`}
                    statusLabel={primarySport?.skill_level || 'Verified Athlete'}
                    statusSub="Derived from verified public attributes"
                    leftLabel="Sports"
                    leftValue={sports.length}
                    rightLabel="Media Files"
                    rightValue={media.length}
                  />
                  <SpectrumActivityCard
                    title="Evidence Spectrum"
                    score={achievements.length + media.length}
                    statusLabel="Verified Records"
                    statusSub="Tournament awards & highlight uploads"
                    leftLabel="Achievements"
                    leftValue={achievements.length}
                    rightLabel="Experience"
                    rightValue={athlete.experience_years != null ? `${athlete.experience_years}y` : '—'}
                  />
                </div>
              </div>

              <div className="lg:col-span-3">
                <RadialGaugeCard
                  percent={profileScore}
                  label="Portfolio"
                  headline="Profile Completeness"
                  subline={primarySport ? `${primarySport.sport_name} · Verified` : 'Verified FIELDLOG Athlete'}
                  image={avatarUrl || arenaHeroRed}
                />
              </div>
            </div>
          );
        })()}

        {/* Sports Breakdown Strip */}
        {sports.length > 0 && (
          <div className="rounded-[26px] bg-white/[0.04] border border-white/[0.09] p-5">
            <h2 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
              <Trophy className="w-4 h-4 text-[#2563EB]" /> Sports &amp; Disciplines
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {sports.map((s) => (
                <div key={s.id} className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white">{s.sport_name}</span>
                    {s.is_primary && <Badge tone="orange">Primary</Badge>}
                  </div>
                  <p className="text-xs text-white/60 mt-1.5">
                    Position: <span className="text-white">{s.position || 'Not specified'}</span>
                  </p>
                  <p className="text-xs text-white/60 mt-0.5 capitalize">
                    Skill Level: <span className="text-white">{s.skill_level}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Prominent Photo & Video Gallery */}
        <div className="rounded-[26px] bg-white/[0.04] border border-white/[0.09] p-5 sm:p-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4">
            <Film className="w-5 h-5 text-[#2563EB]" /> Performance Photo &amp; Video Gallery
          </h2>
          {media.length === 0 ? (
            <p className="text-sm text-white/55">No approved public photos or videos uploaded yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {media.map((item) => (
                <div key={item.id} className="rounded-2xl bg-white/[0.04] border border-white/10 p-3 space-y-2.5">
                  <MediaPreview item={item} className="w-full h-56" />
                  <div className="flex items-center justify-between gap-2 px-1">
                    <p className="text-xs font-medium text-white truncate">{item.caption || `${item.media_type} highlight`}</p>
                    <Badge tone="slate" className="capitalize">{item.media_type}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Achievements Activity Rows */}
        <div className="rounded-[26px] bg-white/[0.04] border border-white/[0.09] p-5 sm:p-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4">
            <Award className="w-5 h-5 text-[#2563EB]" /> Achievements &amp; Competition History
          </h2>
          {achievements.length === 0 ? (
            <p className="text-sm text-white/55">No public achievements added yet.</p>
          ) : (
            <div className="space-y-3">
              {achievements.map((ach) => (
                <div
                  key={ach.id}
                  className="rounded-[20px] bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-[#2563EB]/14 border border-[#2563EB]/35 flex items-center justify-center shrink-0">
                      <Award className="w-5 h-5 text-[#2563EB]" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-white text-sm">{ach.title}</h3>
                        {ach.achievement_level && <Badge tone="orange">{ach.achievement_level}</Badge>}
                      </div>
                      <p className="text-xs text-white/60 mt-0.5">{ach.competition_name}</p>
                      {ach.description && <p className="text-xs text-white/55 mt-1.5">{ach.description}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0 text-xs text-white/55">
                    <span>{formatDate(ach.achieved_on)}</span>
                    {ach.supporting_url && (
                      <a href={ach.supporting_url} target="_blank" rel="noreferrer" className="text-[#2563EB] hover:text-white inline-flex items-center gap-1">
                        Proof <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Send Invitation Modal */}
      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title={`Invite ${athlete.full_name}`}
        subtitle="Send an official trial or evaluation invitation."
      >
        <form onSubmit={handleSendInvite} className="space-y-4">
          <Select
            label="Invitation Type"
            value={inviteForm.invitationType}
            onChange={(e) => setInviteForm({ ...inviteForm, invitationType: e.target.value })}
          >
            <option value="trial">Trial Invitation</option>
            <option value="evaluation">Evaluation Invitation</option>
          </Select>
          <Input label="Title" required value={inviteForm.title} onChange={(e) => setInviteForm({ ...inviteForm, title: e.target.value })} />
          <Textarea label="Message" required value={inviteForm.message} onChange={(e) => setInviteForm({ ...inviteForm, message: e.target.value })} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Proposed Date" type="date" value={inviteForm.proposedDate} onChange={(e) => setInviteForm({ ...inviteForm, proposedDate: e.target.value })} />
            <Input label="Location" value={inviteForm.location} onChange={(e) => setInviteForm({ ...inviteForm, location: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" type="button" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button type="submit" loading={inviteSubmitting} icon={Send}>Send Invitation</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
