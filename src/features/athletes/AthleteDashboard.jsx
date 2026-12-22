import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutGrid,
  User,
  Trophy,
  Award,
  Film,
  Mail,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Upload,
  Trash2,
  Plus,
  ExternalLink,
  Send,
  Zap,
  ArrowUpRight,
  MessageSquare,
  Briefcase,
  Pencil,
  Settings,
  ShieldCheck,
  X,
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
  setPrimaryAthleteSport,
  updateAthleteSport,
  addAchievement,
  updateAchievement,
  toggleAchievementVisibility,
  deleteAchievement,
} from '../../services/athleteService';
import { listSports } from '../../services/sportsService';
import {
  uploadProfileAvatar,
  uploadAthleteMedia,
  updateMediaCaption,
  toggleMediaVisibility,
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
import { formatDate, formatFileSize, formatLocation, getFriendlyError, getInitials } from '../../utils/formatters';
import { DashboardShell } from '../../components/dashboard/DashboardShell';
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
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Textarea, Select } from '../../components/ui/Input';
import { StatusBadge, Badge } from '../../components/ui/Badge';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { MediaPreview } from '../../components/shared/MediaPreview';
import { AppearanceSettings } from '../../components/shared/AppearanceSettings';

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
  const [editingSportId, setEditingSportId] = useState(null);
  const [editingAchId, setEditingAchId] = useState(null);
  const [editingMediaId, setEditingMediaId] = useState(null);
  const [mediaCaptionDraft, setMediaCaptionDraft] = useState('');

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

  const handleResetProfileForm = () => {
    if (!bundle) return;
    setPersonalForm({
      full_name: bundle.profile.full_name || '',
      city: bundle.profile.city || '',
      district: bundle.profile.district || '',
      state: bundle.profile.state || '',
    });
    setAthleteForm({
      bio: bundle.athleteProfile.bio || '',
      date_of_birth: bundle.athleteProfile.date_of_birth || '',
      age_group: bundle.athleteProfile.age_group || '',
      height_cm: bundle.athleteProfile.height_cm || '',
      experience_years: bundle.athleteProfile.experience_years ?? '',
      guardian_consent: Boolean(bundle.athleteProfile.guardian_consent),
    });
    setFeedback(null);
  };

  const handleToggleGuardianConsent = async () => {
    const next = !bundle.athleteProfile.guardian_consent;
    setSaving(true);
    setFeedback(null);
    try {
      await updateAthleteProfile(bundle.athleteProfile.id, { guardian_consent: next });
      await loadAll();
      notify('success', next ? 'Parent/guardian consent confirmed.' : 'Guardian consent cleared.');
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
    if (!editingSportId && !sportForm.sportId) return notify('error', 'Please select a sport.');
    setSaving(true);
    setFeedback(null);
    try {
      if (editingSportId) {
        await updateAthleteSport(
          editingSportId,
          {
            position: sportForm.position,
            skillLevel: sportForm.skillLevel,
            isPrimary: sportForm.isPrimary,
          },
          bundle.athleteProfile.id
        );
        setEditingSportId(null);
        notify('success', 'Sport updated.');
      } else {
        await addAthleteSport({
          athleteId: bundle.athleteProfile.id,
          sportId: sportForm.sportId,
          position: sportForm.position,
          skillLevel: sportForm.skillLevel,
          isPrimary: sportForm.isPrimary,
        });
        notify('success', 'Sport added to your profile.');
      }
      setSportForm({ sportId: '', position: '', skillLevel: 'intermediate', isPrimary: false });
      await loadAll();
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleStartEditSport = (item) => {
    setEditingSportId(item.id);
    setSportForm({
      sportId: item.sport_id,
      position: item.position || '',
      skillLevel: item.skill_level || 'intermediate',
      isPrimary: Boolean(item.is_primary),
    });
  };

  const handleCancelEditSport = () => {
    setEditingSportId(null);
    setSportForm({ sportId: '', position: '', skillLevel: 'intermediate', isPrimary: false });
  };

  const handleRemoveSport = async (id) => {
    setSaving(true);
    setFeedback(null);
    try {
      await removeAthleteSport(id);
      await loadAll();
      notify('success', 'Sport removed.');
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSetPrimarySport = async (rowId) => {
    setSaving(true);
    setFeedback(null);
    try {
      await setPrimaryAthleteSport(bundle.athleteProfile.id, rowId);
      await loadAll();
      notify('success', 'Primary sport updated and synced to your profile.');
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSaving(false);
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
      const payload = {
        sport_id: achForm.sport_id || null,
        title: achForm.title.trim(),
        competition_name: achForm.competition_name.trim(),
        achievement_level: achForm.achievement_level || null,
        achieved_on: achForm.achieved_on || null,
        description: achForm.description.trim() || null,
        supporting_url: achForm.supporting_url.trim() || null,
        is_public: achForm.is_public,
      };
      if (editingAchId) {
        await updateAchievement(editingAchId, payload);
        setEditingAchId(null);
        notify('success', 'Achievement updated!');
      } else {
        await addAchievement({ athlete_id: bundle.athleteProfile.id, ...payload });
        notify('success', 'Achievement saved!');
      }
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
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleStartEditAch = (ach) => {
    setEditingAchId(ach.id);
    setAchForm({
      title: ach.title || '',
      competition_name: ach.competition_name || '',
      sport_id: ach.sport_id || '',
      achievement_level: ach.achievement_level || 'District',
      achieved_on: ach.achieved_on || '',
      description: ach.description || '',
      supporting_url: ach.supporting_url || '',
      is_public: Boolean(ach.is_public),
    });
  };

  const handleCancelEditAch = () => {
    setEditingAchId(null);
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
  };

  const handleToggleAchievementPublic = async (ach) => {
    setSaving(true);
    setFeedback(null);
    try {
      await toggleAchievementVisibility(ach.id, !ach.is_public);
      await loadAll();
      notify('success', !ach.is_public ? 'Achievement is now visible on your public profile.' : 'Achievement hidden from public profile.');
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAchievement = async (id) => {
    setSaving(true);
    setFeedback(null);
    try {
      await deleteAchievement(id);
      await loadAll();
      notify('success', 'Achievement deleted.');
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSaving(false);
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

  const handleSaveMediaCaption = async (mediaId) => {
    setSaving(true);
    setFeedback(null);
    try {
      await updateMediaCaption(mediaId, mediaCaptionDraft);
      setEditingMediaId(null);
      setMediaCaptionDraft('');
      await loadAll();
      notify('success', 'Media caption updated.');
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleMediaPublic = async (item) => {
    setSaving(true);
    setFeedback(null);
    try {
      await toggleMediaVisibility(item.id, !item.is_public);
      await loadAll();
      notify('success', !item.is_public ? 'Media is now visible on your public profile.' : 'Media set to private.');
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMedia = async (item) => {
    setSaving(true);
    setFeedback(null);
    try {
      await deleteAthleteMedia(item);
      await loadAll();
      notify('success', 'Media deleted.');
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSaving(false);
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

  if (loading) return <Spinner fullPage label="Loading your athlete hub..." />;

  if (!bundle) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#08111E]">
        <Card className="max-w-md w-full text-center space-y-4">
          <Alert type="error" title="Could not load Athlete Dashboard">
            {feedback?.text || 'Unable to fetch your athlete profile from Supabase.'}
          </Alert>
          <Button onClick={loadAll}>Retry Loading</Button>
        </Card>
      </div>
    );
  }

  const { profile, athleteProfile, sports, achievements, media } = bundle;
  const completion = calculateProfileCompletion(profile, athleteProfile, sports, achievements, media);
  const avatarUrl = getPublicAvatarUrl(profile.avatar_path);
  const pendingInvites = invitations.filter((i) => i.status === 'pending').length;

  // Real monthly analytics computed from Supabase timestamps
  const mediaSeries = buildMonthlySeries(media, 'created_at', 6);
  const achSeries = buildMonthlySeries(achievements, 'created_at', 6);

  const isPubliclyDiscoverable =
    athleteProfile.verification_status === 'verified' && athleteProfile.visibility === 'public';

  // Live profile checklist matching calculateProfileCompletion() 1:1
  const profileChecklist = [
    { label: 'Full name added', done: Boolean(profile?.full_name), targetTab: 'profile' },
    { label: 'City & state set', done: Boolean(profile?.city && profile?.state), targetTab: 'profile' },
    { label: 'Bio (20+ characters)', done: Boolean(athleteProfile?.bio && athleteProfile.bio.trim().length >= 20), targetTab: 'profile' },
    { label: 'Age group selected', done: Boolean(athleteProfile?.age_group), targetTab: 'profile' },
    { label: 'Experience years added', done: athleteProfile?.experience_years !== null && athleteProfile?.experience_years !== undefined, targetTab: 'profile' },
    { label: 'Profile photo uploaded', done: Boolean(profile?.avatar_path), targetTab: 'profile' },
    { label: 'At least 1 sport added', done: sports.length > 0, targetTab: 'sports' },
    { label: 'At least 1 achievement', done: achievements.length > 0, targetTab: 'achievements' },
    { label: 'At least 1 media file', done: media.length > 0, targetTab: 'media' },
  ];

  const tabs = [
    { id: 'overview', label: 'Analytics', icon: LayoutGrid },
    { id: 'profile', label: 'Edit Profile', icon: User },
    { id: 'sports', label: 'My Sports', icon: Trophy, count: sports.length },
    { id: 'achievements', label: 'Achievements', icon: Award, count: achievements.length },
    { id: 'media', label: 'Media Gallery', icon: Film, count: media.length },
    { id: 'invitations', label: 'Invitations', icon: Mail, count: pendingInvites },
    { id: 'settings', label: 'Settings', icon: Settings },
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
      onSettingsClick={() => setTab('settings')}
    >
      {feedback && (
        <div className="mb-5">
          <Alert type={feedback.type}>{feedback.text}</Alert>
        </div>
      )}

      {tab === 'overview' && (
        <div className="space-y-5">
          {/* Cinematic Athlete Hero Banner matching dark glass reference */}
          <div className="relative rounded-[28px] overflow-hidden border border-white/[0.12] bg-[#060C16] min-h-[260px] sm:min-h-[290px] flex flex-col justify-between p-6 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
            <img
              src={avatarUrl || spotlightAthlete}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-35"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#08111E]/75 via-[#08111E]/55 to-[#060C16]/95"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[520px] h-[240px] rounded-full bg-[#2563EB]/20 blur-[90px]"
            />

            {/* Centered Athlete Greeting */}
            <div className="relative z-10 text-center max-w-2xl mx-auto pt-3 pb-4 space-y-2.5">
              <div className="inline-flex items-center gap-2">
                <StatusBadge status={athleteProfile.verification_status} />
                <span className="px-2.5 py-0.5 rounded-full bg-white/[0.08] border border-white/15 text-[11px] font-medium text-[#93C5FD]">
                  {athleteProfile.visibility === 'public' ? 'Public Profile' : 'Private Profile'}
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-[1.06]">
                Welcome back, {profile.full_name?.split(' ')[0] || 'Athlete'}
              </h2>
              <p className="text-sm text-[#9DB0C7]">
                {sports[0]?.sports?.name
                  ? `${sports[0].sports.name} · Track your verified achievements, highlights, and trial invites.`
                  : 'Complete your profile, add sports, and submit for admin verification.'}
              </p>
            </div>

            {/* Bottom Right Quick Action Pill Bar */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/[0.10]">
              <div className="flex items-center gap-3">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={profile.full_name}
                    className="w-10 h-10 rounded-full object-cover border border-[#60A5FA]/50"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#2563EB] to-[#1E3A8A] flex items-center justify-center text-white text-xs font-extrabold border border-white/20">
                    {getInitials(profile.full_name)}
                  </div>
                )}
                <div>
                  <p className="text-sm font-bold text-white leading-tight">{profile.full_name}</p>
                  <p className="text-[11px] text-[#9DB0C7]">
                    {sports[0]?.sports?.name || 'Add your primary sport'}
                    {sports[0]?.position ? ` · ${sports[0].position}` : ''}
                    {formatLocation(profile.city, profile.district, profile.state)
                      ? ` · ${formatLocation(profile.city, profile.district, profile.state)}`
                      : ''}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to="/opportunities"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-xs font-medium text-white transition-colors"
                >
                  <Briefcase className="w-3.5 h-3.5 text-[#60A5FA]" /> Opportunities
                </Link>
                <Link
                  to="/messages"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-xs font-medium text-white transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#60A5FA]" /> Messages
                </Link>
                {isPubliclyDiscoverable && (
                  <Link
                    to={`/athletes/${athleteProfile.id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.08] hover:bg-[#2563EB]/25 border border-[#60A5FA]/35 text-xs font-medium text-[#93C5FD] hover:text-white transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Public Profile
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleToggleVisibility}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-xs font-medium text-white transition-colors cursor-pointer"
                >
                  {athleteProfile.visibility === 'public' ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5 text-[#93C5FD]" /> Make Private
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 text-[#60A5FA]" /> Make Public
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    ['draft', 'rejected'].includes(athleteProfile.verification_status)
                      ? handleSubmitVerification()
                      : setTab('profile')
                  }
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#2563EB] hover:bg-[#3B82F6] text-white text-xs font-semibold shadow-[0_8px_24px_rgba(37,99,235,0.4)] transition-all cursor-pointer"
                >
                  {heroCta}
                </button>
              </div>
            </div>
          </div>

          {athleteProfile.verification_status === 'rejected' && athleteProfile.rejection_reason && (
            <Alert type="error" title="Verification changes requested">
              {athleteProfile.rejection_reason}
            </Alert>
          )}

          {/* Reference 4-Column Dark Glass Bento Grid + Tall Radial Gauge */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-9 flex flex-col gap-5">
              {/* Top Row: 3 Signature Bento Metric Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <ActivityMatrixCard
                  icon={Trophy}
                  title="Sports Activity"
                  caption="Live counts"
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
                  title="Profile Growth"
                  caption="Last 6 months"
                  value={achievements.length}
                  unit="Recorded Achievements"
                  primarySeries={achSeries.values}
                  secondarySeries={mediaSeries.values}
                  labels={mediaSeries.labels}
                />
                <CapsuleBarCard
                  icon={Mail}
                  title="Invitations"
                  caption="Live status"
                  value={invitations.length}
                  unit={`${pendingInvites} Pending Response`}
                  bars={[
                    { label: 'Pend', value: pendingInvites, accent: true },
                    { label: 'Acc', value: invitations.filter((i) => i.status === 'accepted').length, accent: true },
                    { label: 'Decl', value: invitations.filter((i) => i.status === 'declined').length },
                    { label: 'Sprt', value: sports.length },
                    { label: 'Awrd', value: achievements.length },
                    { label: 'Med', value: media.length },
                  ]}
                />
              </div>

              {/* Bottom Row: 2 Wide Wave & Spectrum Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 flex-1">
                <MultiWaveScoreCard
                  title="Profile Readiness"
                  score={`${completion}%`}
                  statusLabel={athleteProfile.verification_status}
                  statusSub="Based on completed profile fields & proof"
                  leftLabel="Sports"
                  leftValue={sports.length}
                  rightLabel="Media Files"
                  rightValue={media.length}
                />
                <SpectrumActivityCard
                  title="Evidence Activity"
                  score={achievements.length + media.length}
                  statusLabel="Total Proof Uploaded"
                  statusSub="Achievements & highlight media"
                  leftLabel="Achievements"
                  leftValue={achievements.length}
                  rightLabel="Invitations"
                  rightValue={invitations.length}
                />
              </div>
            </div>

            {/* Right Column: Tall Frosted Semi-Circular Gauge Card */}
            <div className="lg:col-span-3">
              <RadialGaugeCard
                percent={completion}
                label="Readiness"
                headline="Profile Completeness"
                subline={
                  athleteProfile.verification_status === 'verified'
                    ? 'Verified & scout discoverable'
                    : 'Complete fields to boost visibility'
                }
                image={avatarUrl || spotlightAthlete}
              />
            </div>
          </div>

          {/* Interactive Profile Setup Checklist */}
          <div className="rounded-[26px] bg-[#0B172A]/78 backdrop-blur-2xl border border-white/[0.12] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-bold text-white">Player Profile Checklist</h3>
                <p className="text-xs text-[#9DB0C7] mt-0.5">
                  {profileChecklist.filter((c) => c.done).length} of {profileChecklist.length} items complete · Click any item to update
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#2563EB]/20 border border-[#60A5FA]/35 text-xs font-bold text-[#93C5FD]">
                {completion}% Complete
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {profileChecklist.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setTab(item.targetTab)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border text-left text-xs transition-all cursor-pointer ${
                    item.done
                      ? 'bg-[#2563EB]/12 border-[#3B82F6]/30 text-white'
                      : 'bg-white/[0.04] hover:bg-white/[0.09] border-white/[0.09] text-[#9DB0C7] hover:text-white'
                  }`}
                >
                  {item.done ? (
                    <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-white/30 shrink-0" />
                  )}
                  <span className="truncate font-medium">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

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
                    dot: '#60A5FA',
                    targetTab: 'achievements',
                  })),
                  ...invitations.slice(0, 3).map((i) => ({
                    id: `inv-${i.id}`,
                    kind: 'Invitation',
                    title: i.title,
                    sub: `From ${i.sender_name} (${i.sender_role})`,
                    metric: i.status,
                    date: formatDate(i.created_at),
                    dot: i.status === 'accepted' ? '#2563EB' : '#7A97B8',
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
                      <div className="w-12 h-12 rounded-2xl bg-[#0B172A]/70 border border-white/10 flex items-center justify-center shrink-0">
                        {row.kind === 'Achievement' ? (
                          <Award className="w-5 h-5 text-[#60A5FA]" />
                        ) : (
                          <Mail className="w-5 h-5 text-[#2563EB]" />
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
              <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-[#2563EB] to-[#1E3A8A] flex items-center justify-center text-white font-extrabold text-3xl mx-auto">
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
            <div className="pt-4 mt-2 border-t border-white/10 space-y-2.5 text-left">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#9DB0C7]">Verification</span>
                <StatusBadge status={athleteProfile.verification_status} />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#9DB0C7]">Visibility</span>
                <span className="font-semibold text-white capitalize">{athleteProfile.visibility}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#9DB0C7]">Primary Sport</span>
                <span className="font-semibold text-white truncate max-w-[140px]">
                  {sports[0]?.sports?.name || 'Not added'}
                </span>
              </div>
              {isPubliclyDiscoverable ? (
                <Link
                  to={`/athletes/${athleteProfile.id}`}
                  className="w-full inline-flex items-center justify-center gap-2 mt-2 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-[#3B82F6] text-white text-xs font-semibold transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> View My Public Profile
                </Link>
              ) : (
                <p className="text-[11px] text-[#9DB0C7] pt-1 leading-relaxed">
                  Verify your profile and set visibility to Public to unlock your live scout profile link.
                </p>
              )}
            </div>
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
                  className="mt-0.5 accent-[#2563EB]"
                />
                If under 18, I confirm parent/guardian consent for this sports profile.
              </label>
              <div className="flex flex-wrap gap-3">
                <Button type="submit" loading={saving}>
                  Save Profile Changes
                </Button>
                <Button type="button" variant="secondary" disabled={saving} onClick={handleResetProfileForm}>
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {tab === 'sports' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="h-fit">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              {editingSportId ? (
                <>
                  <Pencil className="w-4 h-4 text-[#2563EB]" /> Edit Sport
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 text-[#2563EB]" /> Add a Sport
                </>
              )}
            </h3>
            <form onSubmit={handleAddSport} className="space-y-4">
              <Select
                label="Sport"
                required
                disabled={Boolean(editingSportId)}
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
                  className="accent-[#2563EB]"
                />
                Mark as primary sport
              </label>
              <div className="flex gap-2">
                <Button type="submit" loading={saving} className="flex-1" icon={editingSportId ? CheckCircle2 : Plus}>
                  {editingSportId ? 'Update Sport' : 'Add Sport'}
                </Button>
                {editingSportId && (
                  <Button type="button" variant="secondary" disabled={saving} onClick={handleCancelEditSport}>
                    Cancel
                  </Button>
                )}
              </div>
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
                    <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                      <Button variant="secondary" size="sm" icon={Pencil} disabled={saving} onClick={() => handleStartEditSport(item)}>
                        Edit
                      </Button>
                      {!item.is_primary && (
                        <Button variant="secondary" size="sm" disabled={saving} onClick={() => handleSetPrimarySport(item.id)}>
                          Set Primary
                        </Button>
                      )}
                      <Button variant="danger" size="sm" icon={Trash2} disabled={saving} onClick={() => handleRemoveSport(item.id)}>
                        Remove
                      </Button>
                    </div>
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
              {editingAchId ? (
                <>
                  <Pencil className="w-4 h-4 text-[#2563EB]" /> Edit Achievement
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 text-[#2563EB]" /> Add Achievement
                </>
              )}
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
              <label className="flex items-center gap-2 text-xs text-[#A5B8C8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={achForm.is_public}
                  onChange={(e) => setAchForm({ ...achForm, is_public: e.target.checked })}
                  className="accent-[#2563EB]"
                />
                Show on my verified public profile
              </label>
              <div className="flex gap-2">
                <Button type="submit" loading={saving} className="flex-1" icon={editingAchId ? CheckCircle2 : Plus}>
                  {editingAchId ? 'Update Achievement' : 'Save Achievement'}
                </Button>
                {editingAchId && (
                  <Button type="button" variant="secondary" disabled={saving} onClick={handleCancelEditAch}>
                    Cancel
                  </Button>
                )}
              </div>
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
                        <Badge tone={ach.is_public ? 'blue' : 'slate'}>
                          {ach.is_public ? 'Public' : 'Private'}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#2563EB] mt-0.5">{ach.competition_name} · {formatDate(ach.achieved_on)}</p>
                      {ach.description && <p className="text-sm text-[#A5B8C8] mt-1.5">{ach.description}</p>}
                      {ach.supporting_url && (
                        <a href={ach.supporting_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-[#2563EB] hover:underline mt-2">
                          Reference link <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={saving}
                        icon={Pencil}
                        onClick={() => handleStartEditAch(ach)}
                        title="Edit achievement"
                      >
                        Edit
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={saving}
                        icon={ach.is_public ? EyeOff : Eye}
                        onClick={() => handleToggleAchievementPublic(ach)}
                        title={ach.is_public ? 'Hide from public profile' : 'Show on public profile'}
                      >
                        {ach.is_public ? 'Hide' : 'Show'}
                      </Button>
                      <Button variant="ghost" size="sm" disabled={saving} icon={Trash2} onClick={() => handleDeleteAchievement(ach.id)} />
                    </div>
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
              <Upload className="w-4 h-4 text-[#2563EB]" /> Upload Media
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
                className="w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-[#2563EB] file:text-white file:font-semibold file:text-xs file:cursor-pointer"
              />
              <Input label="Caption" value={mediaForm.caption} onChange={(e) => setMediaForm({ ...mediaForm, caption: e.target.value })} />
              <label className="flex items-center gap-2 text-xs text-[#A5B8C8] cursor-pointer">
                <input type="checkbox" checked={mediaForm.isPublic} onChange={(e) => setMediaForm({ ...mediaForm, isPublic: e.target.checked })} className="accent-[#2563EB]" />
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
                    {editingMediaId === item.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={mediaCaptionDraft}
                          onChange={(e) => setMediaCaptionDraft(e.target.value)}
                          placeholder="Enter caption..."
                          className="flex-1 min-w-0 bg-[#08111E] border border-white/20 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#2563EB]"
                        />
                        <Button size="sm" disabled={saving} onClick={() => handleSaveMediaCaption(item.id)}>
                          Save
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={X}
                          onClick={() => {
                            setEditingMediaId(null);
                            setMediaCaptionDraft('');
                          }}
                        />
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-white truncate">{item.caption || `${item.media_type} file`}</p>
                          <p className="text-[11px] text-[#7D96AA] mt-0.5">{formatFileSize(item.file_size_bytes)} · {item.is_public ? 'Public' : 'Private'}</p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <StatusBadge status={item.moderation_status} />
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMediaId(item.id);
                              setMediaCaptionDraft(item.caption || '');
                            }}
                            title="Edit caption"
                            className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] text-white/75 hover:text-white cursor-pointer transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={saving}
                        icon={item.is_public ? EyeOff : Eye}
                        onClick={() => handleToggleMediaPublic(item)}
                      >
                        {item.is_public ? 'Make Private' : 'Make Public'}
                      </Button>
                      <Button variant="danger" size="sm" disabled={saving} icon={Trash2} onClick={() => handleDeleteMedia(item)}>
                        Delete
                      </Button>
                    </div>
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
      {tab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="space-y-5">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#60A5FA]" />
              <div>
                <h3 className="font-semibold text-white">Privacy &amp; Visibility</h3>
                <p className="text-xs text-[#9DB0C7]">Control how coaches and scouts discover your profile.</p>
              </div>
            </div>

            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-white">Profile Visibility</p>
                <p className="text-xs text-[#9DB0C7] mt-0.5">
                  Currently <strong className="text-white capitalize">{athleteProfile.visibility}</strong>. Only verified public profiles appear in discovery.
                </p>
              </div>
              <Button variant="secondary" size="sm" disabled={saving} onClick={handleToggleVisibility}>
                {athleteProfile.visibility === 'public' ? 'Set Private' : 'Set Public'}
              </Button>
            </div>

            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-white">Verification Status</p>
                <p className="text-xs text-[#9DB0C7] mt-0.5">
                  Admin verification builds trust with coaches and scouts.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <StatusBadge status={athleteProfile.verification_status} />
                {['draft', 'rejected'].includes(athleteProfile.verification_status) && (
                  <Button size="sm" disabled={saving} onClick={handleSubmitVerification}>
                    Submit
                  </Button>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-white">Guardian Consent (Under 18)</p>
                <p className="text-xs text-[#9DB0C7] mt-0.5">
                  Status: <strong className="text-white">{athleteProfile.guardian_consent ? 'Confirmed' : 'Not set'}</strong>
                </p>
              </div>
              <Button variant="secondary" size="sm" disabled={saving} onClick={handleToggleGuardianConsent}>
                {athleteProfile.guardian_consent ? 'Clear' : 'Confirm'}
              </Button>
            </div>
          </Card>

          <Card className="space-y-5">
            <div className="flex items-center gap-2.5">
              <Settings className="w-5 h-5 text-[#60A5FA]" />
              <div>
                <h3 className="font-semibold text-white">Account &amp; Quick Links</h3>
                <p className="text-xs text-[#9DB0C7]">Your authenticated account details and platform shortcuts.</p>
              </div>
            </div>

            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#9DB0C7] text-xs">Account Email</span>
                <span className="text-white font-medium text-xs truncate">{profile.email}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#9DB0C7] text-xs">Role</span>
                <Badge tone="blue" className="capitalize">{profile.role}</Badge>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#9DB0C7] text-xs">Profile Completion</span>
                <span className="text-[#93C5FD] font-bold text-xs">{completion}%</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => setTab('profile')} icon={User}>
                Edit Personal Info
              </Button>
              <Link
                to="/messages"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.16] text-white text-sm font-medium border border-white/22 transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-[#60A5FA]" /> Direct Messages
              </Link>
              <Link
                to="/opportunities"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.16] text-white text-sm font-medium border border-white/22 transition-colors"
              >
                <Briefcase className="w-4 h-4 text-[#60A5FA]" /> Opportunities
              </Link>
              {isPubliclyDiscoverable && (
                <Link
                  to={`/athletes/${athleteProfile.id}`}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#3B82F6] text-white text-sm font-semibold transition-colors"
                >
                  <ExternalLink className="w-4 h-4" /> Public Profile
                </Link>
              )}
            </div>
          </Card>

          <Card className="lg:col-span-2 space-y-4">
            <AppearanceSettings />
          </Card>
        </div>
      )}
    </DashboardShell>
  );
}
