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
  SmoothLineChart,
  MiniSparkline,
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
          className="inline-flex items-center gap-2 text-xs font-medium text-white/60 hover:text-[#E86A2C] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Discover Athletes
        </Link>
      </div>

      {actionMsg && (
        <div className="mb-5">
          <Alert type={actionMsg.type}>{actionMsg.text}</Alert>
        </div>
      )}

      {/* Large Rounded Glass Portfolio Container matching Reference Dashboard */}
      <div className="rounded-[28px] sm:rounded-[34px] glass-panel p-5 sm:p-7 space-y-5">
        {/* Top Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left 7 Cols: Cinematic Player Hero Panel */}
          <div className="lg:col-span-7 relative rounded-[26px] overflow-hidden border border-white/[0.12] bg-gradient-to-br from-[#16202A] via-[#0F172A] to-[#271710] min-h-[380px] flex flex-col justify-between p-6 sm:p-8 shadow-2xl">
            <img
              src={arenaHeroRed}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-28 mix-blend-lighten"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0D1319]/94 via-[#0D1319]/72 to-transparent"
            />

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-6">
              {/* Prominent Athlete Photograph */}
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={athlete.full_name}
                  className="w-28 h-28 sm:w-36 sm:h-36 rounded-[24px] object-cover border-2 border-[#E86A2C]/60 shadow-[0_14px_40px_rgba(0,0,0,0.6)] shrink-0"
                />
              ) : (
                <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-[24px] bg-gradient-to-br from-[#E86A2C] to-[#8C3510] flex items-center justify-center text-white font-extrabold text-4xl shrink-0 border-2 border-white/20 shadow-[0_14px_40px_rgba(232,106,44,0.3)]">
                  {getInitials(athlete.full_name)}
                </div>
              )}

              <div className="space-y-2.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E86A2C]/18 border border-[#E86A2C]/45 text-[11px] font-semibold uppercase tracking-wider text-white">
                    <BadgeCheck className="w-3.5 h-3.5 text-[#E86A2C]" /> Verified Player
                  </span>
                  {primarySport && <Badge tone="slate">{primarySport.sport_name}</Badge>}
                </div>

                <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                  {athlete.full_name}
                </h1>

                <p className="text-xs sm:text-sm text-white/65 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#E86A2C] shrink-0" />
                  {formatLocation(athlete.city, athlete.district, athlete.state)}
                </p>

                {isStaff && (
                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <Button size="sm" icon={Send} onClick={() => setInviteOpen(true)}>
                      Send Invitation
                    </Button>
                    <Button variant="secondary" size="sm" icon={Bookmark} onClick={handleShortlist}>
                      Shortlist Player
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {athlete.bio && (
              <p className="relative z-10 text-sm text-white/75 leading-relaxed mt-5 max-w-xl line-clamp-3">
                {athlete.bio}
              </p>
            )}

            {/* Overlaid Frosted 4-Metric Strip */}
            <div className="relative z-10 mt-6 rounded-[22px] bg-white/[0.08] backdrop-blur-xl border border-white/[0.14] px-4 sm:px-5 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Sports', value: sports.length, dot: '#E86A2C' },
                { label: 'Achievements', value: achievements.length, dot: '#F08C58' },
                { label: 'Media Files', value: media.length, dot: '#38BDF8' },
                {
                  label: 'Experience',
                  value: athlete.experience_years != null ? `${athlete.experience_years}y` : '—',
                  dot: '#F8FAFC',
                },
              ].map((m) => (
                <div key={m.label}>
                  <p className="text-xl sm:text-2xl font-extrabold text-white font-display leading-none">
                    {m.value}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: m.dot }} />
                    <span className="text-[11px] text-white/65">{m.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right 5 Cols: Stacked Glass Analytics Cards */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="rounded-[26px] bg-white/[0.04] border border-white/[0.10] backdrop-blur-xl p-5 flex-1">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white">Career Timeline</span>
                  <Zap className="w-3.5 h-3.5 text-[#E86A2C]" />
                </div>
                <Badge tone="orange">Verified Data</Badge>
              </div>
              <SmoothLineChart
                labels={achSeries.labels}
                primarySeries={achSeries.values}
                secondarySeries={mediaSeries.values}
                primaryColor="#E86A2C"
                secondaryColor="#F8FAFC"
              />
              <div className="flex items-center gap-4 text-[11px] text-white/55 mt-1">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#E86A2C]" /> Achievements
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-white/80" /> Media Uploads
                </span>
              </div>
            </div>

            <div className="rounded-[26px] bg-white/[0.04] border border-white/[0.10] backdrop-blur-xl p-5 grid grid-cols-2 gap-4 items-center">
              <div className="space-y-2">
                <p className="text-xs font-medium text-white/70">Player Attributes</p>
                <div className="space-y-1.5 text-xs text-white/85">
                  <p className="flex items-center gap-2">
                    <Shield className="w-3.5 h-3.5 text-[#E86A2C]" />
                    Age Group: <strong>{athlete.age_group || '—'}</strong>
                  </p>
                  <p className="flex items-center gap-2">
                    <Ruler className="w-3.5 h-3.5 text-[#E86A2C]" />
                    Height: <strong>{athlete.height_cm ? `${athlete.height_cm} cm` : '—'}</strong>
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#E86A2C]" />
                    Skill: <strong className="capitalize">{primarySport?.skill_level || '—'}</strong>
                  </p>
                </div>
              </div>
              <div className="rounded-[20px] bg-black/30 border border-white/10 p-4 text-center">
                <Trophy className="w-6 h-6 text-[#E86A2C] mx-auto mb-1.5" />
                <p className="text-sm font-bold text-white">{primarySport?.sport_name || 'Multi-Sport'}</p>
                <p className="text-[11px] text-white/55 mt-0.5">{primarySport?.position || 'Versatile'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sports Breakdown Strip */}
        {sports.length > 0 && (
          <div className="rounded-[26px] bg-white/[0.04] border border-white/[0.09] p-5">
            <h2 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
              <Trophy className="w-4 h-4 text-[#E86A2C]" /> Sports &amp; Disciplines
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
            <Film className="w-5 h-5 text-[#E86A2C]" /> Performance Photo &amp; Video Gallery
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
            <Award className="w-5 h-5 text-[#E86A2C]" /> Achievements &amp; Competition History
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
                    <div className="w-11 h-11 rounded-2xl bg-[#E86A2C]/14 border border-[#E86A2C]/35 flex items-center justify-center shrink-0">
                      <Award className="w-5 h-5 text-[#E86A2C]" />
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
                    <MiniSparkline values={[1, 2, 1, 3, 2]} color="#E86A2C" />
                    <span>{formatDate(ach.achieved_on)}</span>
                    {ach.supporting_url && (
                      <a href={ach.supporting_url} target="_blank" rel="noreferrer" className="text-[#E86A2C] hover:text-white inline-flex items-center gap-1">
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
