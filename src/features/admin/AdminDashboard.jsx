import React, { useEffect, useState, useCallback } from 'react';
import {
  LayoutGrid,
  Users,
  UserPlus,
  MessageSquare,
  Film,
  Trophy,
  ClipboardList,
  CheckCircle2,
  XCircle,
  Plus,
  Copy,
  Check,
  Ban,
  Zap,
  ShieldCheck,
  ArrowUpRight,
  Flag,
  Send,
  RefreshCw,
} from 'lucide-react';
import heroStadium from '../../assets/hero-stadium.jpg';
import { useAuth } from '../../hooks/useAuth';
import {
  adminListAthletes,
  adminReviewAthlete,
  adminListUsers,
  adminListMedia,
  adminModerateMedia,
  adminListInquiries,
  adminUpdateInquiry,
  adminListStaffInvitations,
  adminCreateStaffInvitation,
  adminResendStaffInvitation,
  adminRevokeStaffInvitation,
  adminListAuditLogs,
  adminListSafetyReports,
  adminResolveSafetyReport,
} from '../../services/adminService';
import { listSports, createSport, updateSport } from '../../services/sportsService';
import { DashboardShell } from '../../components/dashboard/DashboardShell';
import { DashboardHeroPanel } from '../../components/dashboard/DashboardHeroPanel';
import {
  SmoothLineChart,
  MiniSparkline,
  buildMonthlySeries,
} from '../../components/dashboard/SmoothLineChart';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge, StatusBadge } from '../../components/ui/Badge';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Input, Textarea, Select } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { MediaPreview } from '../../components/shared/MediaPreview';
import { formatDateTime, formatFileSize, formatLocation, getFriendlyError } from '../../utils/formatters';

export function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [sortFilter, setSortFilter] = useState('all');

  const [athletes, setAthletes] = useState([]);
  const [users, setUsers] = useState([]);
  const [media, setMedia] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [staffInvites, setStaffInvites] = useState([]);
  const [sports, setSports] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [safetyReports, setSafetyReports] = useState([]);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [inviteForm, setInviteForm] = useState({ email: '', fullName: '', role: 'coach', organizationName: '' });
  const [createdInviteLink, setCreatedInviteLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [sportForm, setSportForm] = useState({ name: '', slug: '', description: '' });
  const [inquiryNotes, setInquiryNotes] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [a, u, m, inq, si, sp, logs, reps] = await Promise.all([
        adminListAthletes(),
        adminListUsers(),
        adminListMedia(),
        adminListInquiries(),
        adminListStaffInvitations(),
        listSports({ includeInactive: true }),
        adminListAuditLogs(),
        adminListSafetyReports(),
      ]);
      setAthletes(a);
      setUsers(u);
      setMedia(m);
      setInquiries(inq);
      setStaffInvites(si);
      setSports(sp);
      setAuditLogs(logs);
      setSafetyReports(reps);
    } catch (err) {
      setFeedback({ type: 'error', text: getFriendlyError(err) });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const notify = (type, text) => setFeedback({ type, text });

  const handleVerifyAthlete = async (athleteId) => {
    setFeedback(null);
    try {
      await adminReviewAthlete({ athleteId, decision: 'verified' });
      await loadAll();
      notify('success', 'Athlete profile verified and logged in audit history.');
    } catch (err) {
      notify('error', getFriendlyError(err));
    }
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      await adminReviewAthlete({
        athleteId: rejectTarget.athlete_id,
        decision: 'rejected',
        rejectionReason: rejectReason,
      });
      setRejectTarget(null);
      setRejectReason('');
      await loadAll();
      notify('success', 'Athlete profile rejected with feedback.');
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateStaffInvite = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    setCreatedInviteLink('');
    try {
      const res = await adminCreateStaffInvitation({ ...inviteForm, adminUserId: user.id });
      setCreatedInviteLink(res.inviteLink);
      setInviteForm({ email: '', fullName: '', role: 'coach', organizationName: '' });
      await loadAll();
      if (res.emailSent) {
        notify('success', `Invitation email sent to ${res.invitation.email} via ${res.emailProvider}.`);
      } else {
        notify(
          'error',
          `Invitation saved, but email delivery failed: ${res.emailError || 'Unknown provider error'}. You can copy the one-time link below or click Resend.`
        );
      }
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendInvite = async (id) => {
    setSubmitting(true);
    setFeedback(null);
    setCreatedInviteLink('');
    try {
      const res = await adminResendStaffInvitation(id);
      setCreatedInviteLink(res.inviteLink);
      await loadAll();
      if (res.emailSent) {
        notify('success', `Invitation resent to ${res.invitation.email} via ${res.emailProvider}.`);
      } else {
        notify(
          'error',
          `Resend token updated, but email delivery failed: ${res.emailError || 'Unknown provider error'}.`
        );
      }
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevokeInvite = async (id) => {
    try {
      await adminRevokeStaffInvitation(id, user.id);
      await loadAll();
      notify('success', 'Invitation revoked.');
    } catch (err) {
      notify('error', getFriendlyError(err));
    }
  };

  const handleUpdateInquiry = async (inq, nextStatus) => {
    try {
      await adminUpdateInquiry({
        id: inq.id,
        status: nextStatus,
        adminNotes: inquiryNotes[inq.id] ?? inq.admin_notes ?? '',
        adminUserId: user.id,
      });
      await loadAll();
      notify('success', 'Inquiry updated.');
    } catch (err) {
      notify('error', getFriendlyError(err));
    }
  };

  const handleModerateMedia = async (mediaId, status) => {
    try {
      await adminModerateMedia({ mediaId, status, adminUserId: user.id });
      await loadAll();
      notify('success', `Media status updated to ${status}.`);
    } catch (err) {
      notify('error', getFriendlyError(err));
    }
  };

  const handleCreateSport = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const slug =
        sportForm.slug.trim() ||
        sportForm.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      await createSport({ name: sportForm.name, slug, description: sportForm.description });
      setSportForm({ name: '', slug: '', description: '' });
      await loadAll();
      notify('success', 'Sport added to catalog.');
    } catch (err) {
      notify('error', getFriendlyError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleSport = async (sport) => {
    try {
      await updateSport(sport.id, { is_active: !sport.is_active });
      await loadAll();
      notify('success', `${sport.name} is now ${sport.is_active ? 'inactive' : 'active'}.`);
    } catch (err) {
      notify('error', getFriendlyError(err));
    }
  };

  const handleResolveReport = async (id, status) => {
    try {
      await adminResolveSafetyReport({ id, status, adminUserId: user.id });
      await loadAll();
      notify('success', `Safety report marked as ${status}.`);
    } catch (err) {
      notify('error', getFriendlyError(err));
    }
  };

  const pendingAthletes = athletes.filter((a) => a.verification_status === 'pending');
  const verifiedAthletes = athletes.filter((a) => a.verification_status === 'verified');
  const staffCount = users.filter((u) => ['coach', 'scout'].includes(u.role)).length;
  const newInquiries = inquiries.filter((i) => i.status === 'new');
  const openReports = safetyReports.filter((r) => r.status === 'open');

  // Real monthly analytics computed from Supabase timestamps
  const userSeries = buildMonthlySeries(users, 'created_at', 6);
  const inquirySeries = buildMonthlySeries(inquiries, 'created_at', 6);
  const auditSeries = buildMonthlySeries(auditLogs, 'created_at', 6);

  const visibleQueue =
    sortFilter === 'pending'
      ? athletes.filter((a) => a.verification_status === 'pending')
      : sortFilter === 'verified'
      ? verifiedAthletes
      : athletes;

  const tabs = [
    { id: 'overview', label: 'Analytics', icon: LayoutGrid },
    { id: 'verification', label: 'Verification Queue', icon: CheckCircle2, count: pendingAthletes.length },
    { id: 'users', label: 'Users', icon: Users, count: users.length },
    { id: 'invites', label: 'Staff Invites', icon: UserPlus, count: staffInvites.length },
    { id: 'inquiries', label: 'Inquiries', icon: MessageSquare, count: newInquiries.length },
    { id: 'media', label: 'Media Moderation', icon: Film, count: media.length },
    { id: 'sports', label: 'Sports', icon: Trophy, count: sports.length },
    { id: 'reports', label: 'Safety Reports', icon: Flag, count: openReports.length },
    { id: 'audit', label: 'Audit Logs', icon: ClipboardList },
  ];

  return (
    <DashboardShell
      title="Platform Analytics"
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
      notificationCount={pendingAthletes.length + newInquiries.length}
      onNotificationClick={() => setTab(pendingAthletes.length > 0 ? 'verification' : 'inquiries')}
      onSettingsClick={() => setTab('audit')}
    >
      {feedback && (
        <div className="mb-5">
          <Alert type={feedback.type}>{feedback.text}</Alert>
        </div>
      )}

      {loading ? (
        <Spinner label="Loading live Supabase admin analytics..." />
      ) : (
        <>
          {tab === 'overview' && (
            <div className="space-y-5">
              {/* Top Bento Grid matching reference image */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7">
                  <DashboardHeroPanel
                    eyebrow="FIELDLOG Admin Command"
                    title={
                      <>
                        Optimize
                        <br />
                        Your Platform
                      </>
                    }
                    ctaLabel={pendingAthletes.length > 0 ? `Review Pending (${pendingAthletes.length})` : 'Open Queue'}
                    onCtaClick={() => setTab('verification')}
                    image={heroStadium}
                    onStatsArrowClick={() => setTab('users')}
                    stats={[
                      { label: 'Users', value: users.length, dotColor: '#7A97B8', progress: Math.min(100, Math.max(15, users.length * 10)) },
                      { label: 'Verified', value: verifiedAthletes.length, dotColor: '#2563EB', progress: Math.min(100, Math.max(12, verifiedAthletes.length * 20)) },
                      { label: 'Staff', value: staffCount, dotColor: '#F5F7F9', progress: Math.min(100, Math.max(12, staffCount * 20)) },
                      { label: 'Inquiries', value: newInquiries.length, dotColor: '#60A5FA', progress: Math.min(100, Math.max(12, inquiries.length * 15)) },
                    ]}
                  />
                </div>

                <div className="lg:col-span-5 flex flex-col gap-5">
                  {/* Top-Right Dual Smooth Line Chart */}
                  <div className="rounded-[26px] bg-white/[0.06] backdrop-blur-xl border border-white/[0.11] p-5 flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-white">Platform Growth</span>
                        <Zap className="w-3.5 h-3.5 text-[#2563EB]" />
                      </div>
                      <Badge tone="orange">Live DB</Badge>
                    </div>
                    <SmoothLineChart
                      labels={userSeries.labels}
                      primarySeries={userSeries.values}
                      secondarySeries={inquirySeries.values}
                      primaryColor="#2563EB"
                      secondaryColor="#F4F8FB"
                    />
                    <div className="flex items-center gap-4 text-[11px] text-[#A5B8C8] mt-1">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#2563EB]" /> Registrations
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-white/80" /> Inquiries
                      </span>
                    </div>
                  </div>

                  {/* Bottom-Right Split KPI Card */}
                  <div className="rounded-[26px] bg-white/[0.06] backdrop-blur-xl border border-white/[0.11] p-5 grid grid-cols-5 gap-4 items-center">
                    <div className="col-span-3 space-y-2">
                      <p className="text-xs font-medium text-white/80">Audit &amp; Moderation</p>
                      <div className="flex items-center gap-2">
                        <MiniSparkline values={auditSeries.values} color="#2563EB" />
                        <span className="text-[11px] text-[#2563EB] font-semibold">Verified</span>
                      </div>
                      <p className="text-3xl font-extrabold text-[#FFFFFF] font-display leading-none">
                        {media.length} <span className="text-sm font-medium text-white/60">media</span>
                      </p>
                      <p className="text-[11px] text-[#8B909B]">
                        {auditLogs.length} audit events logged
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTab('media')}
                      className="col-span-2 rounded-[20px] bg-black/30 hover:bg-black/45 border border-white/10 p-3 flex flex-col items-center justify-center text-center h-full min-h-[112px] transition-colors cursor-pointer"
                    >
                      <div className="w-11 h-11 rounded-2xl bg-[#2563EB]/15 border border-[#2563EB]/35 flex items-center justify-center mb-2">
                        <ShieldCheck className="w-5 h-5 text-[#2563EB]" />
                      </div>
                      <span className="text-[11px] font-medium text-white/90">
                        {sports.filter((s) => s.is_active).length} active sports
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Sports Catalog Status Breakdown */}
              <div className="rounded-[26px] bg-white/[0.05] backdrop-blur-xl border border-white/[0.11] p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <h3 className="text-base font-bold text-white">Active Platform Snapshot</h3>
                  <button
                    type="button"
                    onClick={() => setTab('sports')}
                    className="px-4 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs text-white/85 cursor-pointer"
                  >
                    Manage Sports
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: 'Active Sports', value: sports.filter((s) => s.is_active).length, total: Math.max(sports.length, 1) },
                    { label: 'Verified Athletes', value: verifiedAthletes.length, total: Math.max(athletes.length, 1) },
                    { label: 'Open Inquiries', value: newInquiries.length, total: Math.max(inquiries.length, 1) },
                    { label: 'Open Reports', value: openReports.length, total: Math.max(safetyReports.length, 1) },
                  ].map((item) => (
                    <div key={item.label} className="rounded-2xl bg-white/[0.04] border border-white/[0.08] p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs text-white/60">
                        <span>{item.label}</span>
                        <span className="font-bold text-white">{item.value}</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#2563EB] rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.round((item.value / item.total) * 100))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Full-Width Activity Table Panel */}
              <div className="rounded-[26px] bg-white/[0.05] backdrop-blur-xl border border-white/[0.11] p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <h3 className="text-base font-bold text-white">Athlete verification queue in this period</h3>
                  <select
                    value={sortFilter}
                    onChange={(e) => setSortFilter(e.target.value)}
                    aria-label="Filter athletes"
                    className="px-4 py-1.5 rounded-full bg-white/[0.08] border border-white/15 text-xs text-white focus:outline-none focus:border-[#2563EB]/60 cursor-pointer"
                  >
                    <option value="all" className="bg-[#0B172A]">All athletes</option>
                    <option value="pending" className="bg-[#0B172A]">Pending review</option>
                    <option value="verified" className="bg-[#0B172A]">Verified only</option>
                  </select>
                </div>

                {visibleQueue.length === 0 ? (
                  <EmptyState
                    icon={CheckCircle2}
                    title="No athlete profiles yet"
                    description="As athletes register and submit profiles for verification, they will appear here for review."
                  />
                ) : (
                  <div className="space-y-3">
                    {visibleQueue.slice(0, 6).map((a) => (
                      <div
                        key={a.athlete_id}
                        className="rounded-[20px] bg-white/[0.06] hover:bg-white/[0.10] border border-white/[0.08] p-3.5 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 transition-all"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-11 h-11 rounded-2xl bg-[#0B172A]/70 border border-white/10 flex items-center justify-center font-bold text-xs text-[#2563EB] shrink-0">
                            {a.full_name?.slice(0, 2).toUpperCase() || 'AT'}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-white text-sm truncate">{a.full_name}</p>
                            <p className="text-xs text-[#A5B8C8] truncate">
                              {formatLocation(a.city, a.district, a.state)} · {a.sports_count} sports · {a.media_count} media
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0 flex-wrap">
                          <StatusBadge status={a.verification_status} />
                          <MiniSparkline
                            values={[a.sports_count || 0, a.achievements_count || 0, a.media_count || 0, 1]}
                            color={a.verification_status === 'verified' ? '#2563EB' : '#60A5FA'}
                          />
                          <div className="flex items-center gap-1.5">
                            {a.verification_status !== 'verified' && (
                              <Button variant="success" size="sm" onClick={() => handleVerifyAthlete(a.athlete_id)}>
                                Verify
                              </Button>
                            )}
                            <button
                              type="button"
                              onClick={() => setTab('verification')}
                              className="p-1.5 rounded-full hover:bg-white/10 text-white/60 hover:text-[#2563EB] cursor-pointer"
                              aria-label="Open verification details"
                            >
                              <ArrowUpRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'verification' && (
            <Card>
              <h3 className="font-semibold text-white mb-4">Athlete Verification Queue ({athletes.length})</h3>
              {athletes.length === 0 ? (
                <EmptyState icon={CheckCircle2} title="No athlete profiles found" />
              ) : (
                <div className="space-y-3">
                  {athletes.map((a) => (
                    <div
                      key={a.athlete_id}
                      className="bg-white/[0.05] border border-white/10 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-white">{a.full_name}</span>
                          <StatusBadge status={a.verification_status} />
                          <StatusBadge status={a.visibility} />
                        </div>
                        <p className="text-xs text-[#A5B8C8]">
                          {a.email} · {formatLocation(a.city, a.district, a.state)}
                          {a.age_group ? ` · ${a.age_group}` : ''}
                        </p>
                        <p className="text-[11px] text-[#7D96AA]">
                          Sports: {a.sports_count} · Achievements: {a.achievements_count} · Media: {a.media_count}
                        </p>
                        {a.rejection_reason && (
                          <p className="text-xs text-red-300 mt-1">Rejection reason: {a.rejection_reason}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {a.verification_status !== 'verified' && (
                          <Button variant="success" size="sm" icon={CheckCircle2} onClick={() => handleVerifyAthlete(a.athlete_id)}>
                            Verify
                          </Button>
                        )}
                        {a.verification_status !== 'rejected' && (
                          <Button
                            variant="danger"
                            size="sm"
                            icon={XCircle}
                            onClick={() => {
                              setRejectTarget(a);
                              setRejectReason(a.rejection_reason || '');
                            }}
                          >
                            Reject
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {tab === 'users' && (
            <Card className="overflow-x-auto">
              <h3 className="font-semibold text-white mb-4">Registered Users ({users.length})</h3>
              <table className="w-full text-sm text-left min-w-[640px]">
                <thead className="text-xs uppercase text-[#8B909B] border-b border-white/10">
                  <tr>
                    <th className="py-2.5 pr-4">Name</th>
                    <th className="py-2.5 pr-4">Email</th>
                    <th className="py-2.5 pr-4">Role</th>
                    <th className="py-2.5 pr-4">Location</th>
                    <th className="py-2.5">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-4 font-medium text-white">{u.full_name}</td>
                      <td className="py-3 pr-4 text-[#A5B8C8]">{u.email}</td>
                      <td className="py-3 pr-4"><StatusBadge status={u.role} /></td>
                      <td className="py-3 pr-4 text-[#A5B8C8]">{formatLocation(u.city, null, u.state)}</td>
                      <td className="py-3 text-[#7D96AA] text-xs">{formatDateTime(u.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}

          {tab === 'invites' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="h-fit space-y-4">
                <h3 className="font-semibold text-white flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-[#2563EB]" /> Invite Coach or Scout
                </h3>
                <form onSubmit={handleCreateStaffInvite} className="space-y-3.5">
                  <Input label="Full Name" value={inviteForm.fullName} onChange={(e) => setInviteForm({ ...inviteForm, fullName: e.target.value })} />
                  <Input label="Email Address" type="email" required value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} />
                  <Select label="Role" value={inviteForm.role} onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}>
                    <option value="coach">Coach</option>
                    <option value="scout">Scout</option>
                  </Select>
                  <Input label="Club / Organization" value={inviteForm.organizationName} onChange={(e) => setInviteForm({ ...inviteForm, organizationName: e.target.value })} />
                  <Button type="submit" loading={submitting} className="w-full" icon={Send}>
                    Send Invitation
                  </Button>
                </form>
                {createdInviteLink && (
                  <div className="bg-black/30 border border-[#2563EB]/40 rounded-2xl p-3 space-y-2">
                    <p className="text-[11px] uppercase tracking-wider text-[#2563EB]">One-time invite link</p>
                    <p className="text-xs text-slate-300 break-all">{createdInviteLink}</p>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="w-full"
                      icon={copied ? Check : Copy}
                      onClick={() => {
                        navigator.clipboard.writeText(createdInviteLink);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                      }}
                    >
                      {copied ? 'Copied!' : 'Copy Link'}
                    </Button>
                  </div>
                )}
              </Card>

              <Card className="lg:col-span-2">
                <h3 className="font-semibold text-white mb-4">Issued Invitations ({staffInvites.length})</h3>
                {staffInvites.length === 0 ? (
                  <EmptyState icon={UserPlus} title="No staff invitations issued yet" />
                ) : (
                  <div className="space-y-3">
                    {staffInvites.map((inv) => (
                      <div key={inv.id} className="bg-white/[0.05] border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-white">{inv.email}</span>
                            <StatusBadge status={inv.role} />
                            <StatusBadge status={inv.status} />
                            <Badge
                              tone={
                                inv.email_status === 'sent'
                                  ? 'green'
                                  : inv.email_status === 'failed'
                                    ? 'amber'
                                    : 'slate'
                              }
                            >
                              {inv.email_status === 'sent'
                                ? 'Email Sent'
                                : inv.email_status === 'failed'
                                  ? 'Email Failed'
                                  : 'Email Not Sent'}
                            </Badge>
                          </div>
                          <p className="text-xs text-[#7D96AA] mt-1">
                            {inv.organization_name || 'No organization'} · Expires {formatDateTime(inv.expires_at)}
                            {inv.email_sent_at ? ` · Sent ${formatDateTime(inv.email_sent_at)}` : ''}
                          </p>
                          {inv.email_error && (
                            <p className="text-[11px] text-amber-300 mt-1 break-words">
                              Last delivery error: {inv.email_error}
                            </p>
                          )}
                        </div>
                        {inv.status === 'pending' && (
                          <div className="flex items-center gap-2 shrink-0">
                            <Button
                              variant="secondary"
                              size="sm"
                              icon={RefreshCw}
                              disabled={submitting}
                              onClick={() => handleResendInvite(inv.id)}
                            >
                              Resend
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              icon={Ban}
                              disabled={submitting}
                              onClick={() => handleRevokeInvite(inv.id)}
                            >
                              Revoke
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          )}

          {tab === 'inquiries' && (
            <Card>
              <h3 className="font-semibold text-white mb-4">Website Inquiries ({inquiries.length})</h3>
              {inquiries.length === 0 ? (
                <EmptyState icon={MessageSquare} title="No website inquiries submitted yet" />
              ) : (
                <div className="space-y-4">
                  {inquiries.map((inq) => (
                    <div key={inq.id} className="bg-white/[0.05] border border-white/10 rounded-2xl p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-white">{inq.subject}</span>
                          <Badge tone="orange" className="capitalize">{inq.inquiry_type.replace('_', ' ')}</Badge>
                          <StatusBadge status={inq.status} />
                        </div>
                        <span className="text-xs text-[#7D96AA]">{formatDateTime(inq.created_at)}</span>
                      </div>
                      <p className="text-xs text-[#A5B8C8]">
                        From <strong className="text-white">{inq.full_name}</strong> ({inq.email}
                        {inq.phone ? ` · ${inq.phone}` : ''})
                      </p>
                      <p className="text-sm text-white/85 whitespace-pre-line">{inq.message}</p>
                      <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-white/10">
                        <input
                          type="text"
                          placeholder="Internal admin notes..."
                          value={inquiryNotes[inq.id] ?? inq.admin_notes ?? ''}
                          onChange={(e) => setInquiryNotes({ ...inquiryNotes, [inq.id]: e.target.value })}
                          className="flex-1 bg-black/25 border border-white/15 rounded-full px-4 py-1.5 text-xs text-white"
                        />
                        <div className="flex gap-1.5 flex-wrap">
                          {['in_review', 'resolved', 'closed'].map((st) => (
                            <Button key={st} size="sm" variant={st === 'resolved' ? 'success' : 'secondary'} onClick={() => handleUpdateInquiry(inq, st)}>
                              {st.replace('_', ' ')}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {tab === 'media' && (
            <Card>
              <h3 className="font-semibold text-white mb-4">Media Moderation ({media.length})</h3>
              {media.length === 0 ? (
                <EmptyState icon={Film} title="No media files uploaded yet" />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {media.map((item) => (
                    <div key={item.id} className="bg-white/[0.05] border border-white/10 rounded-2xl p-3 space-y-2.5">
                      <MediaPreview item={item} className="w-full h-44" />
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-white truncate">{item.athlete_name}</p>
                          <p className="text-[11px] text-[#A5B8C8] truncate">{item.caption || item.media_type}</p>
                          <p className="text-[11px] text-[#7D96AA]">{formatFileSize(item.file_size_bytes)}</p>
                        </div>
                        <StatusBadge status={item.moderation_status} />
                      </div>
                      <div className="flex gap-1.5">
                        <Button size="sm" variant="success" className="flex-1" onClick={() => handleModerateMedia(item.id, 'approved')}>
                          Approve
                        </Button>
                        <Button size="sm" variant="secondary" className="flex-1" onClick={() => handleModerateMedia(item.id, 'flagged')}>
                          Flag
                        </Button>
                        <Button size="sm" variant="danger" className="flex-1" onClick={() => handleModerateMedia(item.id, 'removed')}>
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {tab === 'sports' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="h-fit">
                <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#2563EB]" /> Add Sport Category
                </h3>
                <form onSubmit={handleCreateSport} className="space-y-3.5">
                  <Input label="Sport Name" required value={sportForm.name} onChange={(e) => setSportForm({ ...sportForm, name: e.target.value })} />
                  <Input label="URL Slug (Optional)" value={sportForm.slug} onChange={(e) => setSportForm({ ...sportForm, slug: e.target.value })} />
                  <Textarea label="Description" rows={3} value={sportForm.description} onChange={(e) => setSportForm({ ...sportForm, description: e.target.value })} />
                  <Button type="submit" loading={submitting} className="w-full" icon={Plus}>
                    Add Sport
                  </Button>
                </form>
              </Card>

              <Card className="lg:col-span-2">
                <h3 className="font-semibold text-white mb-4">Sports Catalog ({sports.length})</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {sports.map((s) => (
                    <div key={s.id} className="bg-white/[0.05] border border-white/10 rounded-2xl p-3.5 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-medium text-white">{s.name}</p>
                        <p className="text-[11px] text-[#7D96AA]">/{s.slug}</p>
                      </div>
                      <Button size="sm" variant={s.is_active ? 'success' : 'secondary'} onClick={() => handleToggleSport(s)}>
                        {s.is_active ? 'Active' : 'Inactive'}
                      </Button>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {tab === 'reports' && (
            <Card>
              <h3 className="font-semibold text-white mb-4">Safety Reports ({safetyReports.length})</h3>
              {safetyReports.length === 0 ? (
                <EmptyState icon={Flag} title="No safety reports submitted" description="Reports filed by users against opportunities or profiles appear here for moderation." />
              ) : (
                <div className="space-y-3">
                  {safetyReports.map((r) => (
                    <div key={r.id} className="bg-white/[0.05] border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-white">{r.target_name || r.target_id}</span>
                          <Badge tone="orange" className="capitalize">{r.target_type}</Badge>
                          <StatusBadge status={r.status} />
                        </div>
                        <p className="text-xs text-white/75 mt-1">{r.reason}</p>
                        {r.details && <p className="text-xs text-white/55 mt-1">{r.details}</p>}
                        <p className="text-[11px] text-white/40 mt-1">{formatDateTime(r.created_at)}</p>
                      </div>
                      {r.status === 'open' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <Button size="sm" variant="success" onClick={() => handleResolveReport(r.id, 'resolved')}>
                            Resolve
                          </Button>
                          <Button size="sm" variant="secondary" onClick={() => handleResolveReport(r.id, 'dismissed')}>
                            Dismiss
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {tab === 'audit' && (
            <Card>
              <h3 className="font-semibold text-white mb-4">Administrative Audit Logs ({auditLogs.length})</h3>
              {auditLogs.length === 0 ? (
                <EmptyState icon={ClipboardList} title="No audit events recorded yet" />
              ) : (
                <div className="space-y-2.5">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="bg-white/[0.05] border border-white/10 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <Badge tone="orange">{log.action}</Badge>
                        <span className="text-xs text-[#A5B8C8] ml-2">{log.target_table}</span>
                        {log.details && Object.keys(log.details).length > 0 && (
                          <p className="text-[11px] text-[#7D96AA] mt-1 font-mono">{JSON.stringify(log.details)}</p>
                        )}
                      </div>
                      <span className="text-xs text-[#7D96AA] shrink-0">{formatDateTime(log.created_at)}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}
        </>
      )}

      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Reject ${rejectTarget?.full_name || 'Athlete'}`}
        subtitle="Provide clear feedback so the athlete can update and re-submit."
      >
        <form onSubmit={handleConfirmReject} className="space-y-4">
          <Textarea label="Rejection Reason" required value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" type="button" onClick={() => setRejectTarget(null)}>Cancel</Button>
            <Button type="submit" variant="danger" loading={submitting}>Confirm Rejection</Button>
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
