import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutGrid,
  Compass,
  Bookmark,
  Send,
  Trash2,
  XCircle,
  Zap,
  ArrowUpRight,
} from 'lucide-react';
import spotlightCoach from '../../assets/spotlight-coach.jpg';
import { useAuth } from '../../hooks/useAuth';
import {
  getShortlistDetails,
  addToShortlist,
  removeFromShortlist,
  sendInvitation,
  getMyInvitations,
  cancelInvitation,
} from '../../services/staffService';
import { getPlatformStats } from '../../services/discoveryService';
import { DashboardShell } from '../../components/dashboard/DashboardShell';
import { DashboardHeroPanel } from '../../components/dashboard/DashboardHeroPanel';
import {
  SmoothLineChart,
  MiniSparkline,
  buildMonthlySeries,
} from '../../components/dashboard/SmoothLineChart';
import { DiscoverAthletesPage } from '../discovery/DiscoverAthletesPage';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge, StatusBadge } from '../../components/ui/Badge';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { Input, Textarea, Select } from '../../components/ui/Input';
import { formatDate, formatLocation, getFriendlyError } from '../../utils/formatters';

export function StaffDashboard({ roleLabel = 'Coach' }) {
  const { user, profile } = useAuth();
  const [tab, setTab] = useState('overview');
  const [shortlists, setShortlists] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [stats, setStats] = useState({ verified_athletes: 0, active_sports: 0, coaches_and_scouts: 0, achievements_recorded: 0 });
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const [inviteTarget, setInviteTarget] = useState(null);
  const [inviteSending, setInviteSending] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    invitationType: roleLabel === 'Scout' ? 'evaluation' : 'trial',
    title: '',
    message: '',
    proposedDate: '',
    location: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sl, inv, st] = await Promise.all([
        getShortlistDetails(),
        getMyInvitations(),
        getPlatformStats(),
      ]);
      setShortlists(sl);
      setInvitations(inv);
      setStats(st);
    } catch (err) {
      setFeedback({ type: 'error', text: getFriendlyError(err) });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleShortlist = async (athlete) => {
    setFeedback(null);
    try {
      await addToShortlist({ staffUserId: user.id, athleteId: athlete.athlete_id });
      await loadData();
      setFeedback({ type: 'success', text: `${athlete.full_name} added to your shortlist.` });
    } catch (err) {
      const msg = getFriendlyError(err);
      setFeedback({
        type: 'error',
        text: msg.includes('already exists') ? `${athlete.full_name} is already shortlisted.` : msg,
      });
    }
  };

  const handleRemoveShortlist = async (shortlistId) => {
    try {
      await removeFromShortlist(shortlistId);
      await loadData();
      setFeedback({ type: 'success', text: 'Removed from shortlist.' });
    } catch (err) {
      setFeedback({ type: 'error', text: getFriendlyError(err) });
    }
  };

  const handleSendInvite = async (e) => {
    e.preventDefault();
    if (!inviteTarget) return;
    setInviteSending(true);
    setFeedback(null);
    try {
      await sendInvitation({
        senderUserId: user.id,
        athleteId: inviteTarget.athlete_id,
        invitationType: inviteForm.invitationType,
        title: inviteForm.title,
        message: inviteForm.message,
        proposedDate: inviteForm.proposedDate || null,
        location: inviteForm.location || null,
      });
      setInviteTarget(null);
      setInviteForm({
        invitationType: roleLabel === 'Scout' ? 'evaluation' : 'trial',
        title: '',
        message: '',
        proposedDate: '',
        location: '',
      });
      await loadData();
      setFeedback({ type: 'success', text: `Invitation sent to ${inviteTarget.full_name}.` });
    } catch (err) {
      setFeedback({ type: 'error', text: getFriendlyError(err) });
    } finally {
      setInviteSending(false);
    }
  };

  const handleCancelInvite = async (id) => {
    try {
      await cancelInvitation(id);
      await loadData();
      setFeedback({ type: 'success', text: 'Invitation cancelled.' });
    } catch (err) {
      setFeedback({ type: 'error', text: getFriendlyError(err) });
    }
  };

  const shortlistSeries = buildMonthlySeries(shortlists, 'created_at', 6);
  const inviteSeries = buildMonthlySeries(invitations, 'created_at', 6);
  const acceptedCount = invitations.filter((i) => i.status === 'accepted').length;

  const tabs = [
    { id: 'overview', label: 'Analytics', icon: LayoutGrid },
    { id: 'discover', label: 'Discover Athletes', icon: Compass },
    { id: 'shortlists', label: 'Shortlisted', icon: Bookmark, count: shortlists.length },
    { id: 'invitations', label: 'Sent Invitations', icon: Send, count: invitations.length },
  ];

  return (
    <DashboardShell
      title={`${roleLabel} Analytics`}
      tabs={tabs}
      activeTab={tab}
      onTabChange={setTab}
      notificationCount={acceptedCount}
      onNotificationClick={() => setTab('invitations')}
      onSearchClick={() => setTab('discover')}
    >
      {feedback && (
        <div className="mb-5">
          <Alert type={feedback.type}>{feedback.text}</Alert>
        </div>
      )}

      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7">
              <DashboardHeroPanel
                eyebrow={`${roleLabel} Command · ${profile?.organization_name || 'FIELDLOG'}`}
                title={
                  <>
                    Discover Real
                    <br />
                    Local Talent
                  </>
                }
                ctaLabel="Browse Athletes"
                onCtaClick={() => setTab('discover')}
                image={spotlightCoach}
                onStatsArrowClick={() => setTab('shortlists')}
                stats={[
                  { label: 'Verified', value: stats.verified_athletes, dotColor: '#38BDF8', progress: Math.min(100, Math.max(15, stats.verified_athletes * 10)) },
                  { label: 'Sports', value: stats.active_sports, dotColor: '#F472B6', progress: 80 },
                  { label: 'Shortlisted', value: shortlists.length, dotColor: '#E86A2C', progress: Math.min(100, shortlists.length * 20) },
                  { label: 'Invites', value: invitations.length, dotColor: '#F08C58', progress: Math.min(100, invitations.length * 20) },
                ]}
              />
            </div>

            <div className="lg:col-span-5 flex flex-col gap-5">
              <div className="rounded-[26px] bg-white/[0.06] backdrop-blur-xl border border-white/[0.11] p-5 flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white">Scouting Activity</span>
                    <Zap className="w-3.5 h-3.5 text-[#E86A2C]" />
                  </div>
                </div>
                <SmoothLineChart
                  labels={inviteSeries.labels}
                  primarySeries={inviteSeries.values}
                  secondarySeries={shortlistSeries.values}
                  primaryColor="#E86A2C"
                  secondaryColor="#F4F8FB"
                />
                <div className="flex items-center gap-4 text-[11px] text-[#A5B8C8] mt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#E86A2C]" /> Invitations
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-white/80" /> Shortlists
                  </span>
                </div>
              </div>

              <div className="rounded-[26px] bg-white/[0.06] backdrop-blur-xl border border-white/[0.11] p-5 flex items-center justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-white/80">Accepted Invitations</p>
                  <div className="flex items-center gap-2">
                    <MiniSparkline values={inviteSeries.values} color="#E86A2C" />
                    <span className="text-[11px] text-[#E86A2C] font-semibold">Live</span>
                  </div>
                  <p className="text-3xl font-extrabold text-[#FFFFFF] font-display leading-none">
                    {acceptedCount}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link to="/opportunities">
                    <Button variant="secondary" size="sm">Opportunities</Button>
                  </Link>
                  <Link to="/messages">
                    <Button variant="secondary" size="sm">Messages</Button>
                  </Link>
                  <Button size="sm" onClick={() => setTab('discover')}>
                    Discover
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[26px] bg-white/[0.05] backdrop-blur-xl border border-white/[0.11] p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Recent shortlisted athletes</h3>
              <button
                type="button"
                onClick={() => setTab('shortlists')}
                className="px-4 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs text-white/85 cursor-pointer"
              >
                Manage shortlist
              </button>
            </div>
            {shortlists.length === 0 ? (
              <EmptyState icon={Bookmark} title="No shortlisted athletes yet" description="Use the Discover Athletes tab to save promising talent here." />
            ) : (
              <div className="space-y-3">
                {shortlists.slice(0, 5).map((item) => (
                  <div
                    key={item.shortlist_id}
                    className="rounded-[20px] bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.08] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all"
                  >
                    <div>
                      <Link to={`/athletes/${item.athlete_id}`} className="font-semibold text-white hover:text-[#E86A2C]">
                        {item.full_name}
                      </Link>
                      <p className="text-xs text-[#A5B8C8]">
                        {formatLocation(item.city, null, item.state)} {item.age_group ? `· ${item.age_group}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button variant="accent" size="sm" icon={Send} onClick={() => setInviteTarget(item)}>
                        Invite
                      </Button>
                      <Link to={`/athletes/${item.athlete_id}`} className="text-white/60 hover:text-[#E86A2C]">
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'discover' && (
        <DiscoverAthletesPage
          renderCardActions={(athlete) => (
            <div className="flex items-center gap-1.5">
              <Button variant="secondary" size="sm" icon={Bookmark} onClick={() => handleShortlist(athlete)} title="Add to shortlist" />
              <Button variant="accent" size="sm" icon={Send} onClick={() => setInviteTarget(athlete)} title="Send invitation" />
            </div>
          )}
        />
      )}

      {tab === 'shortlists' && (
        <Card>
          <h3 className="font-semibold text-white mb-4">Shortlisted Athletes ({shortlists.length})</h3>
          {loading ? (
            <Spinner />
          ) : shortlists.length === 0 ? (
            <EmptyState icon={Bookmark} title="No athletes shortlisted yet" description="Browse the Discover tab and click bookmark on any verified athlete." />
          ) : (
            <div className="space-y-3">
              {shortlists.map((item) => (
                <div key={item.shortlist_id} className="bg-white/[0.05] border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <Link to={`/athletes/${item.athlete_id}`} className="font-semibold text-white hover:text-[#E86A2C]">
                      {item.full_name}
                    </Link>
                    <p className="text-xs text-[#A5B8C8] mt-0.5">{formatLocation(item.city, null, item.state)} {item.age_group ? `· ${item.age_group}` : ''}</p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {(item.sports || []).map((s, idx) => (
                        <Badge key={idx} tone="orange">{s.sport_name}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="accent" size="sm" icon={Send} onClick={() => setInviteTarget(item)}>Invite</Button>
                    <Button variant="danger" size="sm" icon={Trash2} onClick={() => handleRemoveShortlist(item.shortlist_id)}>Remove</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {tab === 'invitations' && (
        <Card>
          <h3 className="font-semibold text-white mb-4">Sent Invitations ({invitations.length})</h3>
          {loading ? (
            <Spinner />
          ) : invitations.length === 0 ? (
            <EmptyState icon={Send} title="No invitations sent yet" description="Send an invitation from any verified athlete card." />
          ) : (
            <div className="space-y-3">
              {invitations.map((inv) => (
                <div key={inv.id} className="bg-white/[0.05] border border-white/10 rounded-2xl p-4 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-white">{inv.title}</span>
                      <Badge tone="orange" className="capitalize">{inv.invitation_type}</Badge>
                      <StatusBadge status={inv.status} />
                    </div>
                    <span className="text-xs text-[#7D96AA]">{formatDate(inv.created_at)}</span>
                  </div>
                  <p className="text-xs text-[#A5B8C8]">
                    Athlete: <strong className="text-white">{inv.athlete_name}</strong>
                    {inv.proposed_date ? ` · Date: ${formatDate(inv.proposed_date)}` : ''}
                    {inv.location ? ` · Location: ${inv.location}` : ''}
                  </p>
                  <p className="text-sm text-white/85">{inv.message}</p>
                  {inv.status === 'pending' && (
                    <Button variant="danger" size="sm" icon={XCircle} onClick={() => handleCancelInvite(inv.id)}>
                      Cancel Invitation
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      <Modal
        open={Boolean(inviteTarget)}
        onClose={() => setInviteTarget(null)}
        title={`Invite ${inviteTarget?.full_name || 'Athlete'}`}
        subtitle={`Send a ${roleLabel === 'Scout' ? 'evaluation' : 'trial'} invitation saved directly in FIELDLOG.`}
      >
        <form onSubmit={handleSendInvite} className="space-y-4">
          <Select label="Invitation Type" value={inviteForm.invitationType} onChange={(e) => setInviteForm({ ...inviteForm, invitationType: e.target.value })}>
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
            <Button variant="secondary" type="button" onClick={() => setInviteTarget(null)}>Cancel</Button>
            <Button type="submit" loading={inviteSending} icon={Send}>Send Invitation</Button>
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
