import React, { useEffect, useState, useCallback } from 'react';
import {
  LayoutGrid,
  User,
  Trophy,
  Award,
  Film,
  Mail,
  CheckCircle2,
  Eye,
  EyeOff,
  Upload,
  Trash2,
  Plus,
  ExternalLink,
  Send,
  Zap,
  ArrowUpRight,
} from 'lucide-react';
import spotlightAthlete from '../../assets/spotlight-athlete.jpg';
import { useAuth } from '../../hooks/useAuth';
import {
  getMyAthleteBundle,
  updatePersonalProfile,
  updateAthleteProfile,
  submitProfileForVerification,
  addAthleteSport,
  removeAthleteSport,
  addAchievement,
  deleteAchievement,
} from '../../services/athleteService';
import { listSports } from '../../services/sportsService';
import {
  uploadProfileAvatar,
  uploadAthleteMedia,
  deleteAthleteMedia,
  getPublicAvatarUrl,
} from '../../services/mediaService';
import { getMyInvitations, respondToInvitation } from '../../services/staffService';
import {
  ACHIEVEMENT_LEVELS,
  AGE_GROUPS,
  INDIAN_STATES,
  SKILL_LEVELS,
} from '../../utils/constants';
import { calculateProfileCompletion, isValidUrl } from '../../utils/validators';
import { formatDate, formatFileSize, getFriendlyError, getInitials } from '../../utils/formatters';
import { DashboardShell } from '../../components/dashboard/DashboardShell';
import { DashboardHeroPanel } from '../../components/dashboard/DashboardHeroPanel';
import {
  SmoothLineChart,
  MiniSparkline,
  buildMonthlySeries,
} from '../../components/dashboard/SmoothLineChart';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Textarea, Select } from '../../components/ui/Input';
import { StatusBadge, Badge } from '../../components/ui/Badge';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { MediaPreview } from '../../components/shared/MediaPreview';

export function AthleteDashboard() {
  const { user, refreshProfile } = useAuth();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [bundle, setBundle] = useState(null);
  const [allSports, setAllSports] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);

  const [personalForm, setPersonalForm] = useState({});
  const [athleteForm, setAthleteForm] = useState({});
  const [sportForm, setSportForm] = useState({
    sportId: '',
    position: '',
    skillLevel: 'intermediate',
    isPrimary: false,
  });
  const [achForm, setAchForm] = useState({
    title: '',
    competition_name: '',
    sport_id: '',
    achievement_level: 'District',
    achieved_on: '',
    description: '',
    supporting_url: '',
    is_public: true,
  });
  const [mediaForm, setMediaForm] = useState({
    mediaType: 'image',
    caption: '',
    isPublic: true,
    file: null,
  });

  const loadAll = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [b, s, inv] = await Promise.all([
        getMyAthleteBundle(user.id),
        listSports(),
        getMyInvitations(),
      ]);
      setBundle(b);
      setAllSports(s);
      setInvitations(inv);
      setPersonalForm({
        full_name: b.profile.full_name || '',
        city: b.profile.city || '',
        district: b.profile.district || '',
        state: b.profile.state || '',
      });
      setAthleteForm({
        bio: b.athleteProfile.bio || '',
        date_of_birth: b.athleteProfile.date_of_birth || '',
        age_group: b.athleteProfile.age_group || '',
        height_cm: b.athleteProfile.height_cm || '',
        experience_years: b.athleteProfile.experience_years ?? '',
        guardian_consent: Boolean(b.athleteProfile.guardian_consent),
      });
    } catch (err) {
      setFeedback({ type: 'error', text: getFriendlyError(err) });
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const notify = (type, text) => setFeedback({ type, text });

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await updatePersonalProfile(user.id, personalForm);
      await updateAthleteProfile(bundle.athleteProfile.id, {
        bio: athleteForm.bio.trim() || null,
        date_of_birth: athleteForm.date_of_birth || null,
        age_group: athleteForm.age_group || null,
        height_cm: athleteForm.height_cm ? Number(athleteForm.height_cm) : null,
        experience_years:
          athleteForm.experience_years !== '' ? Number(athleteForm.experience_years) : null,
        guardian_consent: Boolean(athleteForm.guardian_consent),
      });
      await Promise.all([loadAll(), refreshProfile()]);
      notify('success', 'Profile saved successfully.');
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaving(true);
    setFeedback(null);
    try {
      await uploadProfileAvatar(user.id, file);
      await Promise.all([loadAll(), refreshProfile()]);
      notify('success', 'Profile photo updated.');
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSaving(false);
      e.target.value = '';
    }
  };

  const handleToggleVisibility = async () => {
    const next = bundle.athleteProfile.visibility === 'public' ? 'private' : 'public';
    setSaving(true);
    setFeedback(null);
    try {
      await updateAthleteProfile(bundle.athleteProfile.id, { visibility: next });
      await loadAll();
      notify(
        'success',
        next === 'public'
          ? 'Visibility set to Public. You will appear in discovery once verified.'
          : 'Visibility set to Private.'
      );
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitVerification = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      await submitProfileForVerification(bundle.athleteProfile.id);
      await loadAll();
      notify('success', 'Profile submitted for administrator verification!');
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleAddSport = async (e) => {
    e.preventDefault();
    if (!sportForm.sportId) return notify('error', 'Please select a sport.');
    setSaving(true);
    setFeedback(null);
    try {
      await addAthleteSport({
        athleteId: bundle.athleteProfile.id,
        sportId: sportForm.sportId,
        position: sportForm.position,
        skillLevel: sportForm.skillLevel,
        isPrimary: sportForm.isPrimary,
      });
      setSportForm({ sportId: '', position: '', skillLevel: 'intermediate', isPrimary: false });
      await loadAll();
      notify('success', 'Sport added to your profile.');
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveSport = async (id) => {
    try {
      await removeAthleteSport(id);
      await loadAll();
      notify('success', 'Sport removed.');
    } catch (err) {
      notify('error', getFriendlyError(err));
    }
  };

  const handleAddAchievement = async (e) => {
    e.preventDefault();
    if (achForm.supporting_url && !isValidUrl(achForm.supporting_url)) {
      return notify('error', 'Supporting URL must start with http:// or https://');
    }
    setSaving(true);
    setFeedback(null);
    try {
      await addAchievement({
        athlete_id: bundle.athleteProfile.id,
        sport_id: achForm.sport_id || null,
        title: achForm.title.trim(),
        competition_name: achForm.competition_name.trim(),
        achievement_level: achForm.achievement_level || null,
        achieved_on: achForm.achieved_on || null,
        description: achForm.description.trim() || null,
        supporting_url: achForm.supporting_url.trim() || null,
        is_public: achForm.is_public,
      });
      setAchForm({
        title: '',
        competition_name: '',
        sport_id: '',
        achievement_level: 'District',
        achieved_on: '',
        description: '',
        supporting_url: '',
        is_public: true,
      });
      await loadAll();
      notify('success', 'Achievement saved!');
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAchievement = async (id) => {
    try {
      await deleteAchievement(id);
      await loadAll();
      notify('success', 'Achievement deleted.');
    } catch (err) {
      notify('error', getFriendlyError(err));
    }
  };

  const handleUploadMedia = async (e) => {
    e.preventDefault();
    if (!mediaForm.file) return notify('error', 'Please select a file to upload.');
    setSaving(true);
    setFeedback(null);
    try {
      await uploadAthleteMedia({
        userId: user.id,
        athleteId: bundle.athleteProfile.id,
        file: mediaForm.file,
        mediaType: mediaForm.mediaType,
        caption: mediaForm.caption,
        isPublic: mediaForm.isPublic,
      });
      setMediaForm({ mediaType: 'image', caption: '', isPublic: true, file: null });
      const fileInput = document.getElementById('athlete-media-file');
      if (fileInput) fileInput.value = '';
      await loadAll();
      notify('success', 'Media uploaded securely to Supabase Storage!');
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMedia = async (item) => {
    try {
      await deleteAthleteMedia(item);
      await loadAll();
      notify('success', 'Media deleted.');
    } catch (err) {
      notify('error', getFriendlyError(err));
    }
  };

  const handleRespondInvite = async (invitationId, status) => {
    setFeedback(null);
    try {
      await respondToInvitation({ invitationId, status });
      await loadAll();
      notify('success', `Invitation ${status}.`);
    } catch (err) {
      notify('error', getFriendlyError(err));
    }
  };

  if (loading || !bundle) return <Spinner fullPage label="Loading your athlete hub..." />;

  const { profile, athleteProfile, sports, achievements, media } = bundle;
  const completion = calculateProfileCompletion(profile, athleteProfile, sports, achievements, media);
  const avatarUrl = getPublicAvatarUrl(profile.avatar_path);
  const pendingInvites = invitations.filter((i) => i.status === 'pending').length;

  // Real monthly analytics computed from Supabase timestamps
  const mediaSeries = buildMonthlySeries(media, 'created_at', 6);
  const achSeries = buildMonthlySeries(achievements, 'created_at', 6);
  const invSeries = buildMonthlySeries(invitations, 'created_at', 6);

  const tabs = [
    { id: 'overview', label: 'Analytics', icon: LayoutGrid },
    { id: 'profile', label: 'Edit Profile', icon: User },
    { id: 'sports', label: 'My Sports', icon: Trophy, count: sports.length },
    { id: 'achievements', label: 'Achievements', icon: Award, count: achievements.length },
    { id: 'media', label: 'Media Gallery', icon: Film, count: media.length },
    { id: 'invitations', label: 'Invitations', icon: Mail, count: pendingInvites },
  ];

  const heroCta = ['draft', 'rejected'].includes(athleteProfile.verification_status)
    ? 'Submit for Verification'
    : 'Edit Profile';

  return (
    <DashboardShell
      title="Athlete Analytics"
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
      notificationCount={pendingInvites}
      onNotificationClick={() => setTab('invitations')}
      onSettingsClick={() => setTab('profile')}
    >
      {feedback && (
        <div className="mb-5">
          <Alert type={feedback.type}>{feedback.text}</Alert>
        </div>
      )}

      {tab === 'overview' && (
        <div className="space-y-5">
          {/* Top Bento Grid matching reference image */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7">
              <DashboardHeroPanel
                eyebrow={`Welcome back, ${profile.full_name}`}
                title={
                  <>
                    Elevate Your
                    <br />
                    Sports Profile
                  </>
                }
                ctaLabel={heroCta}
                onCtaClick={() =>
                  ['draft', 'rejected'].includes(athleteProfile.verification_status)
                    ? handleSubmitVerification()
                    : setTab('profile')
                }
                image={spotlightAthlete}
                onStatsArrowClick={() => setTab('profile')}
                stats={[
                  { label: 'Complete', value: `${completion}%`, dotColor: '#38BDF8', progress: completion },
                  { label: 'Sports', value: sports.length, dotColor: '#F472B6', progress: Math.min(100, sports.length * 33) },
                  { label: 'Achievements', value: achievements.length, dotColor: '#E86A2C', progress: Math.min(100, achievements.length * 25) },
                  { label: 'Invitations', value: invitations.length, dotColor: '#F08C58', progress: Math.min(100, invitations.length * 30) },
                ]}
              />
            </div>

            <div className="lg:col-span-5 flex flex-col gap-5">
              {/* Top-right Dual Line Chart */}
              <div className="rounded-[26px] bg-white/[0.06] backdrop-blur-xl border border-white/[0.11] p-5 flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white">Profile Activity</span>
                    <Zap className="w-3.5 h-3.5 text-[#E86A2C]" />
                  </div>
                  <StatusBadge status={athleteProfile.verification_status} />
                </div>
                <SmoothLineChart
                  labels={mediaSeries.labels}
                  primarySeries={mediaSeries.values}
                  secondarySeries={achSeries.values}
                  primaryColor="#E86A2C"
                  secondaryColor="#F4F8FB"
                />
                <div className="flex items-center gap-4 text-[11px] text-[#A5B8C8] mt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#E86A2C]" /> Media uploads
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-white/80" /> Achievements
                  </span>
                </div>
              </div>

              {/* Bottom-right Highlight Split KPI Card */}
              <div className="rounded-[26px] bg-white/[0.06] backdrop-blur-xl border border-white/[0.11] p-5 grid grid-cols-5 gap-4 items-center">
                <div className="col-span-3 space-y-2">
                  <p className="text-xs font-medium text-white/80">Visibility &amp; Invites</p>
                  <div className="flex items-center gap-2">
                    <MiniSparkline values={invSeries.values} color="#E86A2C" />
                    <span className="text-[11px] text-[#E86A2C] font-semibold">
                      {athleteProfile.visibility === 'public' ? 'Public' : 'Private'}
                    </span>
                  </div>
                  <p className="text-3xl font-extrabold text-[#FFFFFF] font-display leading-none">
                    {media.length} <span className="text-sm font-medium text-white/60">media</span>
                  </p>
                  <button
                    type="button"
                    onClick={handleToggleVisibility}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/80 hover:text-[#E86A2C] transition-colors cursor-pointer"
                  >
                    {athleteProfile.visibility === 'public' ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Switch to Private
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Switch to Public
                      </>
                    )}
                  </button>
                </div>
                <div className="col-span-2 rounded-[20px] bg-black/25 border border-white/10 p-3 flex flex-col items-center justify-center text-center h-full min-h-[112px]">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={profile.full_name} className="w-12 h-12 rounded-2xl object-cover border border-white/15 mb-2" />
                  ) : (
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#E86A2C] to-[#A84316] flex items-center justify-center text-white font-extrabold text-sm mb-2">
                      {getInitials(profile.full_name)}
                    </div>
                  )}
                  <span className="text-[11px] font-medium text-white/90 truncate max-w-full">
                    {sports[0]?.sports?.name || 'Add Sport'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {athleteProfile.verification_status === 'rejected' && athleteProfile.rejection_reason && (
            <Alert type="error" title="Verification changes requested">
              {athleteProfile.rejection_reason}
            </Alert>
          )}

          {/* Bottom Activity Panel matching reference list */}
          <div className="rounded-[26px] bg-white/[0.05] backdrop-blur-xl border border-white/[0.11] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="text-base font-bold text-white">Your recent achievements &amp; invitations</h3>
              <button
                type="button"
                onClick={() => setTab('achievements')}
                className="px-4 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs text-white/85 cursor-pointer transition-colors"
              >
                View all
              </button>
            </div>

            {achievements.length === 0 && invitations.length === 0 ? (
              <EmptyState
                icon={Award}
                title="No activity recorded yet"
                description="Add your sports, achievements, or upload performance media to build your profile history."
                action={<Button onClick={() => setTab('achievements')} icon={Plus}>Add Achievement</Button>}
              />
            ) : (
              <div className="space-y-3">
                {[
                  ...achievements.slice(0, 3).map((a) => ({
                    id: `ach-${a.id}`,
                    kind: 'Achievement',
                    title: a.title,
                    sub: a.competition_name,
                    metric: a.achievement_level || 'Award',
                    date: formatDate(a.achieved_on || a.created_at),
                    dot: '#F08C58',
                    targetTab: 'achievements',
                  })),
                  ...invitations.slice(0, 3).map((i) => ({
                    id: `inv-${i.id}`,
                    kind: 'Invitation',
                    title: i.title,
                    sub: `From ${i.sender_name} (${i.sender_role})`,
                    metric: i.status,
                    date: formatDate(i.created_at),
                    dot: i.status === 'accepted' ? '#E86A2C' : '#38BDF8',
                    targetTab: 'invitations',
                  })),
                ].map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => setTab(row.targetTab)}
                    className="w-full text-left rounded-[20px] bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.08] p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-[#0F161D]/70 border border-white/10 flex items-center justify-center shrink-0">
                        {row.kind === 'Achievement' ? (
                          <Award className="w-5 h-5 text-[#F08C58]" />
                        ) : (
                          <Mail className="w-5 h-5 text-[#E86A2C]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-white text-sm truncate">{row.title}</p>
                        <p className="text-xs text-[#A5B8C8] truncate">{row.sub}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-5 shrink-0 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-white/85 capitalize">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: row.dot }} />
                        {row.metric}
                      </span>
                      <span className="text-[#8B909B] hidden sm:inline">{row.date}</span>
                      <MiniSparkline values={[1, 2, 1, 3, 2]} color={row.dot} />
                      <ArrowUpRight className="w-4 h-4 text-white/50" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="space-y-4 text-center h-fit">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={profile.full_name}
                className="w-28 h-28 rounded-3xl object-cover mx-auto border border-white/15"
              />
            ) : (
              <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-[#E86A2C] to-[#A84316] flex items-center justify-center text-white font-extrabold text-3xl mx-auto">
                {getInitials(profile.full_name)}
              </div>
            )}
            <div>
              <h3 className="font-semibold text-white">{profile.full_name}</h3>
              <p className="text-xs text-[#A5B8C8]">{profile.email}</p>
            </div>
            <label className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-sm text-white cursor-pointer transition-colors">
              <Upload className="w-4 h-4" />
              Upload Profile Photo
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
            <p className="text-[11px] text-[#7D96AA]">JPG, PNG or WebP. Max 5 MB.</p>
          </Card>

          <Card className="lg:col-span-2">
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <Input
                label="Full Name"
                required
                value={personalForm.full_name}
                onChange={(e) => setPersonalForm({ ...personalForm, full_name: e.target.value })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="City"
                  value={personalForm.city}
                  onChange={(e) => setPersonalForm({ ...personalForm, city: e.target.value })}
                />
                <Input
                  label="District"
                  value={personalForm.district}
                  onChange={(e) => setPersonalForm({ ...personalForm, district: e.target.value })}
                />
                <Select
                  label="State"
                  value={personalForm.state}
                  onChange={(e) => setPersonalForm({ ...personalForm, state: e.target.value })}
                >
                  <option value="">Select state</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </Select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="Date of Birth (Private)"
                  type="date"
                  hint="Never shown publicly"
                  value={athleteForm.date_of_birth}
                  onChange={(e) => setAthleteForm({ ...athleteForm, date_of_birth: e.target.value })}
                />
                <Select
                  label="Age Group"
                  value={athleteForm.age_group}
                  onChange={(e) => setAthleteForm({ ...athleteForm, age_group: e.target.value })}
                >
                  <option value="">Select age group</option>
                  {AGE_GROUPS.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </Select>
                <Input
                  label="Height (cm)"
                  type="number"
                  min={100}
                  max={250}
                  value={athleteForm.height_cm}
                  onChange={(e) => setAthleteForm({ ...athleteForm, height_cm: e.target.value })}
                />
              </div>
              <Input
                label="Years of Experience"
                type="number"
                step="0.5"
                min={0}
                max={50}
                value={athleteForm.experience_years}
                onChange={(e) => setAthleteForm({ ...athleteForm, experience_years: e.target.value })}
              />
              <Textarea
                label="Athlete Biography"
                rows={4}
                value={athleteForm.bio}
                onChange={(e) => setAthleteForm({ ...athleteForm, bio: e.target.value })}
              />
              <label className="flex items-start gap-2.5 text-xs text-[#A5B8C8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={athleteForm.guardian_consent}
                  onChange={(e) => setAthleteForm({ ...athleteForm, guardian_consent: e.target.checked })}
                  className="mt-0.5 accent-[#E86A2C]"
                />
                If under 18, I confirm parent/guardian consent for this sports profile.
              </label>
              <Button type="submit" loading={saving}>
                Save Profile Changes
              </Button>
            </form>
          </Card>
        </div>
      )}

      {tab === 'sports' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="h-fit">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#E86A2C]" /> Add a Sport
            </h3>
            <form onSubmit={handleAddSport} className="space-y-4">
              <Select
                label="Sport"
                required
                value={sportForm.sportId}
                onChange={(e) => setSportForm({ ...sportForm, sportId: e.target.value })}
              >
                <option value="">Select sport</option>
                {allSports.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </Select>
              <Input
                label="Position / Event"
                placeholder="e.g., Midfielder, 100m Sprinter"
                value={sportForm.position}
                onChange={(e) => setSportForm({ ...sportForm, position: e.target.value })}
              />
              <Select
                label="Skill Level"
                value={sportForm.skillLevel}
                onChange={(e) => setSportForm({ ...sportForm, skillLevel: e.target.value })}
              >
                {SKILL_LEVELS.map((l) => (
                  <option key={l.value} value={l.value}>{l.label}</option>
                ))}
              </Select>
              <label className="flex items-center gap-2 text-xs text-[#A5B8C8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sportForm.isPrimary}
                  onChange={(e) => setSportForm({ ...sportForm, isPrimary: e.target.checked })}
                  className="accent-[#E86A2C]"
                />
                Mark as primary sport
              </label>
              <Button type="submit" loading={saving} className="w-full" icon={Plus}>
                Add Sport
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-2">
            <h3 className="font-semibold text-white mb-4">Your Sports ({sports.length})</h3>
            {sports.length === 0 ? (
              <EmptyState icon={Trophy} title="No sports added yet" description="Add one or more sports so coaches and scouts can find you." />
            ) : (
              <div className="space-y-3">
                {sports.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 bg-white/[0.05] border border-white/10 rounded-2xl p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white">{item.sports?.name}</span>
                        {item.is_primary && <Badge tone="orange">Primary</Badge>}
                      </div>
                      <p className="text-xs text-[#A5B8C8] mt-1">
                        Position: {item.position || 'Not specified'} · Level:{' '}
                        <span className="capitalize">{item.skill_level}</span>
                      </p>
                    </div>
                    <Button variant="danger" size="sm" icon={Trash2} onClick={() => handleRemoveSport(item.id)}>
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === 'achievements' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="h-fit">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#E86A2C]" /> Add Achievement
            </h3>
            <form onSubmit={handleAddAchievement} className="space-y-3.5">
              <Input label="Achievement Title" required value={achForm.title} onChange={(e) => setAchForm({ ...achForm, title: e.target.value })} />
              <Input label="Competition Name" required value={achForm.competition_name} onChange={(e) => setAchForm({ ...achForm, competition_name: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Select label="Sport" value={achForm.sport_id} onChange={(e) => setAchForm({ ...achForm, sport_id: e.target.value })}>
                  <option value="">Any / General</option>
                  {allSports.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </Select>
                <Select label="Level" value={achForm.achievement_level} onChange={(e) => setAchForm({ ...achForm, achievement_level: e.target.value })}>
                  {ACHIEVEMENT_LEVELS.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </Select>
              </div>
              <Input label="Date Achieved" type="date" value={achForm.achieved_on} onChange={(e) => setAchForm({ ...achForm, achieved_on: e.target.value })} />
              <Textarea label="Description" rows={3} value={achForm.description} onChange={(e) => setAchForm({ ...achForm, description: e.target.value })} />
              <Input label="Supporting Link (Optional)" type="url" placeholder="https://..." value={achForm.supporting_url} onChange={(e) => setAchForm({ ...achForm, supporting_url: e.target.value })} />
              <Button type="submit" loading={saving} className="w-full" icon={Plus}>
                Save Achievement
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-2">
            <h3 className="font-semibold text-white mb-4">Achievements ({achievements.length})</h3>
            {achievements.length === 0 ? (
              <EmptyState icon={Award} title="No achievements recorded" description="Add medals, records, and competition history." />
            ) : (
              <div className="space-y-3">
                {achievements.map((ach) => (
                  <div key={ach.id} className="bg-white/[0.05] border border-white/10 rounded-2xl p-4 flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-semibold text-white">{ach.title}</h4>
                        {ach.achievement_level && <Badge tone="amber">{ach.achievement_level}</Badge>}
                      </div>
                      <p className="text-xs text-[#E86A2C] mt-0.5">{ach.competition_name} · {formatDate(ach.achieved_on)}</p>
                      {ach.description && <p className="text-sm text-[#A5B8C8] mt-1.5">{ach.description}</p>}
                      {ach.supporting_url && (
                        <a href={ach.supporting_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-[#E86A2C] hover:underline mt-2">
                          Reference link <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <Button variant="ghost" size="sm" icon={Trash2} onClick={() => handleDeleteAchievement(ach.id)} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === 'media' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="h-fit">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#E86A2C]" /> Upload Media
            </h3>
            <form onSubmit={handleUploadMedia} className="space-y-4">
              <Select label="Media Type" value={mediaForm.mediaType} onChange={(e) => setMediaForm({ ...mediaForm, mediaType: e.target.value, file: null })}>
                <option value="image">Photograph (JPG, PNG, WebP · max 5 MB)</option>
                <option value="video">Performance Video (MP4, WebM, MOV · max 50 MB)</option>
              </Select>
              <input
                id="athlete-media-file"
                type="file"
                accept={mediaForm.mediaType === 'image' ? 'image/jpeg,image/png,image/webp' : 'video/mp4,video/webm,video/quicktime'}
                onChange={(e) => setMediaForm({ ...mediaForm, file: e.target.files?.[0] || null })}
                className="w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-[#E86A2C] file:text-white file:font-semibold file:text-xs file:cursor-pointer"
              />
              <Input label="Caption" value={mediaForm.caption} onChange={(e) => setMediaForm({ ...mediaForm, caption: e.target.value })} />
              <label className="flex items-center gap-2 text-xs text-[#A5B8C8] cursor-pointer">
                <input type="checkbox" checked={mediaForm.isPublic} onChange={(e) => setMediaForm({ ...mediaForm, isPublic: e.target.checked })} className="accent-[#E86A2C]" />
                Allow display on my verified public profile
              </label>
              <Button type="submit" loading={saving} className="w-full" icon={Upload}>
                Upload to Storage
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-2">
            <h3 className="font-semibold text-white mb-4">Uploaded Media ({media.length})</h3>
            {media.length === 0 ? (
              <EmptyState icon={Film} title="No media uploaded yet" description="Upload photos or highlight clips to showcase your abilities." />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {media.map((item) => (
                  <div key={item.id} className="bg-white/[0.05] border border-white/10 rounded-2xl p-3 space-y-2.5">
                    <MediaPreview item={item} className="w-full h-44" />
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-white truncate">{item.caption || `${item.media_type} file`}</p>
                        <p className="text-[11px] text-[#7D96AA] mt-0.5">{formatFileSize(item.file_size_bytes)} · {item.is_public ? 'Public' : 'Private'}</p>
                      </div>
                      <StatusBadge status={item.moderation_status} />
                    </div>
                    <Button variant="danger" size="sm" className="w-full" icon={Trash2} onClick={() => handleDeleteMedia(item)}>
                      Delete
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === 'invitations' && (
        <Card>
          <h3 className="font-semibold text-white mb-4">Received Invitations ({invitations.length})</h3>
          {invitations.length === 0 ? (
            <EmptyState icon={Mail} title="No invitations received yet" description="Once your profile is verified and public, coaches and scouts can invite you." />
          ) : (
            <div className="space-y-4">
              {invitations.map((inv) => (
                <div key={inv.id} className="bg-white/[0.05] border border-white/10 rounded-2xl p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-semibold text-white">{inv.title}</h4>
                        <Badge tone="orange" className="capitalize">{inv.invitation_type}</Badge>
                        <StatusBadge status={inv.status} />
                      </div>
                      <p className="text-xs text-[#A5B8C8] mt-1">
                        From <strong className="text-white">{inv.sender_name}</strong> ({inv.sender_role}
                        {inv.sender_organization ? ` · ${inv.sender_organization}` : ''})
                      </p>
                    </div>
                    <span className="text-xs text-[#7D96AA]">{formatDate(inv.created_at)}</span>
                  </div>
                  <p className="text-sm text-white/85 leading-relaxed">{inv.message}</p>
                  {inv.status === 'pending' && (
                    <div className="flex gap-2 pt-2">
                      <Button variant="success" size="sm" icon={CheckCircle2} onClick={() => handleRespondInvite(inv.id, 'accepted')}>
                        Accept
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => handleRespondInvite(inv.id, 'declined')}>
                        Decline
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </DashboardShell>
  );
}
