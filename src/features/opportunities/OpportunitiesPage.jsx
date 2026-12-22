import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Calendar,
  MapPin,
  Plus,
  Flag,
  Trophy,
  Building2,
  CheckCircle2,
  Users,
} from 'lucide-react';
import {
  listOpenOpportunities,
  createOpportunity,
  updateOpportunityStatus,
  adminSetOpportunityVerified,
  getMyAppliedOpportunityIds,
  applyToOpportunity,
} from '../../services/opportunityService';
import { listSports } from '../../services/sportsService';
import { INDIAN_STATES } from '../../utils/constants';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../components/ui/ToastContainer';
import { formatDate, formatLocation, getFriendlyError } from '../../utils/formatters';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { ReportModal } from '../../components/shared/ReportModal';

const OPPORTUNITY_TYPES = [
  'Sports Trial',
  'Selection Camp',
  'Academy Admission',
  'Team Recruitment',
  'Scholarship',
  'Training Program',
];

export function OpportunitiesPage() {
  const { user, profile } = useAuth();
  const { pushToast } = useToast();
  const canPost = profile && ['coach', 'scout', 'admin'].includes(profile.role);
  const isAdmin = profile?.role === 'admin';

  const [opportunities, setOpportunities] = useState([]);
  const [sports, setSports] = useState([]);
  const [appliedIds, setAppliedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ sportId: '', type: '', state: '' });

  const [postOpen, setPostOpen] = useState(false);
  const [posting, setPosting] = useState(false);
  const [reportTarget, setReportTarget] = useState(null);
  const [activeOpp, setActiveOpp] = useState(null);
  const [applyNote, setApplyNote] = useState('');
  const [applying, setApplying] = useState(false);

  const [form, setForm] = useState({
    title: '',
    opportunityType: 'Sports Trial',
    organization: '',
    sportId: '',
    ageGroup: 'All',
    city: '',
    state: '',
    venue: '',
    eventDate: '',
    deadline: '',
    feeOrBenefit: '',
    maxSlots: '',
    description: '',
  });

  const loadData = useCallback(
    async (activeFilters) => {
      setLoading(true);
      try {
        const [opps, sp, myApps] = await Promise.all([
          listOpenOpportunities(activeFilters),
          listSports(),
          user?.id ? getMyAppliedOpportunityIds(user.id) : Promise.resolve([]),
        ]);
        setOpportunities(opps);
        setSports(sp);
        setAppliedIds(myApps);
      } catch (err) {
        pushToast('error', 'Failed to load opportunities', getFriendlyError(err));
      } finally {
        setLoading(false);
      }
    },
    [pushToast, user?.id]
  );

  useEffect(() => {
    loadData(filters);
  }, [loadData, filters]);

  const handlePost = async (e) => {
    e.preventDefault();
    setPosting(true);
    try {
      await createOpportunity({ ...form, postedBy: user.id });
      setPostOpen(false);
      setForm({
        title: '',
        opportunityType: 'Sports Trial',
        organization: '',
        sportId: '',
        ageGroup: 'All',
        city: '',
        state: '',
        venue: '',
        eventDate: '',
        deadline: '',
        feeOrBenefit: '',
        maxSlots: '',
        description: '',
      });
      pushToast('success', 'Opportunity published', 'Visible immediately on the public board.');
      await loadData(filters);
    } catch (err) {
      pushToast('error', 'Could not publish opportunity', getFriendlyError(err));
    } finally {
      setPosting(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user || !activeOpp) return;
    setApplying(true);
    try {
      await applyToOpportunity({
        opportunityId: activeOpp.id,
        userId: user.id,
        note: applyNote,
      });
      pushToast('success', 'Application submitted', `Applied to ${activeOpp.title}.`);
      setApplyNote('');
      setActiveOpp(null);
      await loadData(filters);
    } catch (err) {
      pushToast('error', 'Could not apply', getFriendlyError(err));
    } finally {
      setApplying(false);
    }
  };

  const handleClose = async (id) => {
    try {
      await updateOpportunityStatus(id, 'closed');
      pushToast('info', 'Opportunity closed');
      setActiveOpp(null);
      await loadData(filters);
    } catch (err) {
      pushToast('error', 'Update failed', getFriendlyError(err));
    }
  };

  const handleToggleVerify = async (opp) => {
    try {
      await adminSetOpportunityVerified(opp.id, !opp.is_verified);
      pushToast('success', !opp.is_verified ? 'Marked as Verified' : 'Verification removed');
      setActiveOpp(null);
      await loadData(filters);
    } catch (err) {
      pushToast('error', 'Verification update failed', getFriendlyError(err));
    }
  };

  const filtered = opportunities.filter((o) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [o.title, o.organization, o.city, o.state, o.sport_name, o.description, o.fee_or_benefit]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  const isApplied = activeOpp ? appliedIds.includes(activeOpp.id) : false;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2563EB] mb-1.5">
            Trials · Camps · Scholarships
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-white">Opportunities</h1>
          <p className="text-sm text-white/65 mt-1.5 max-w-xl">
            Verified coaches, scouts, and administrators publish open trials, selection camps, and scholarship opportunities.
          </p>
        </div>
        {canPost && (
          <Button icon={Plus} onClick={() => setPostOpen(true)}>
            Post Opportunity
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-3xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Input
          label="Search"
          placeholder="Title, club, city..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Select label="Sport" value={filters.sportId} onChange={(e) => setFilters({ ...filters, sportId: e.target.value })}>
          <option value="">All sports</option>
          {sports.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </Select>
        <Select label="Type" value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
          <option value="">All types</option>
          {OPPORTUNITY_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </Select>
        <Select label="State" value={filters.state} onChange={(e) => setFilters({ ...filters, state: e.target.value })}>
          <option value="">All states</option>
          {INDIAN_STATES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </Select>
      </div>

      {loading ? (
        <Spinner label="Loading opportunities..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No matching opportunities found"
          description={canPost ? 'Try clearing filters or post a new trial, camp, or scholarship.' : 'Try clearing filters or check back soon for new listings.'}
          action={canPost ? <Button icon={Plus} onClick={() => setPostOpen(true)}>Post Opportunity</Button> : null}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((opp) => {
            const alreadyApplied = appliedIds.includes(opp.id);
            return (
              <Card key={opp.id} hover className="flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  {/* Top metadata row matching reference screenshot */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-[#9DB0C7] font-medium">
                        <span>{opp.opportunity_type}</span>
                        {opp.sport_name && (
                          <>
                            <span className="opacity-50">·</span>
                            <span>{opp.sport_name}</span>
                          </>
                        )}
                        {opp.age_group && (
                          <>
                            <span className="opacity-50">·</span>
                            <span>{opp.age_group}</span>
                          </>
                        )}
                        {opp.is_verified && (
                          <Badge tone="blue" className="ml-1">
                            <BadgeCheck className="w-3 h-3" /> Verified
                          </Badge>
                        )}
                        {isAdmin && opp.is_demo && (
                          <Badge tone="amber">Demo</Badge>
                        )}
                      </div>
                      <h2 className="text-lg sm:text-xl font-bold text-white leading-snug">
                        {opp.title}
                      </h2>
                      <p className="text-xs font-medium text-[#9DB0C7] flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
                        <span className="truncate">{opp.organization}</span>
                      </p>
                    </div>

                    {user && (
                      <button
                        type="button"
                        onClick={() => setReportTarget(opp)}
                        title="Report opportunity"
                        className="p-2 rounded-full text-white/45 hover:text-[#60A5FA] hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                      >
                        <Flag className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <p className="text-sm text-white/75 leading-relaxed line-clamp-2">
                    {opp.description}
                  </p>

                  {/* Location + Event Date */}
                  <div className="flex flex-wrap gap-4 text-xs text-[#9DB0C7] pt-1">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#60A5FA]" />
                      {formatLocation(opp.city, null, opp.state) || 'India'}
                    </span>
                    {opp.event_date && (
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#60A5FA]" />
                        Event: {formatDate(opp.event_date)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Bottom Divider + Fee/Slots + View & Apply button */}
                <div className="pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-[#9DB0C7] font-medium">
                    <span>{opp.fee_or_benefit || 'Open entry'}</span>
                    <span className="mx-1.5 opacity-50">·</span>
                    <span className="inline-flex items-center gap-1 text-white/85">
                      <Users className="w-3 h-3 text-[#60A5FA]" />
                      {opp.application_count}
                      {opp.max_slots ? `/${opp.max_slots}` : ''} applied
                    </span>
                  </p>

                  <Button
                    variant={alreadyApplied ? 'secondary' : 'accent'}
                    size="sm"
                    onClick={() => {
                      setActiveOpp(opp);
                      setApplyNote('');
                    }}
                  >
                    {alreadyApplied ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#60A5FA]" /> Applied
                      </>
                    ) : (
                      'View & Apply'
                    )}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Opportunity Detail & Apply Modal */}
      <Modal
        open={Boolean(activeOpp)}
        onClose={() => setActiveOpp(null)}
        title={activeOpp?.title || 'Opportunity Details'}
        subtitle={activeOpp ? `${activeOpp.opportunity_type} · ${activeOpp.organization}` : ''}
        maxWidth="max-w-xl"
      >
        {activeOpp && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {activeOpp.sport_name && <Badge tone="slate">{activeOpp.sport_name}</Badge>}
              {activeOpp.age_group && <Badge tone="blue">{activeOpp.age_group}</Badge>}
              {activeOpp.is_verified && (
                <Badge tone="blue">
                  <BadgeCheck className="w-3 h-3" /> Verified
                </Badge>
              )}
              {isAdmin && activeOpp.is_demo && <Badge tone="amber">Demo Record</Badge>}
            </div>

            <p className="text-sm text-white/85 leading-relaxed">{activeOpp.description}</p>

            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#9DB0C7]">
              <p>
                Location: <strong className="text-white">{formatLocation(activeOpp.city, null, activeOpp.state) || '—'}</strong>
              </p>
              <p>
                Venue: <strong className="text-white">{activeOpp.venue || '—'}</strong>
              </p>
              <p>
                Event Date: <strong className="text-white">{activeOpp.event_date ? formatDate(activeOpp.event_date) : '—'}</strong>
              </p>
              <p>
                Deadline: <strong className="text-white">{activeOpp.deadline ? formatDate(activeOpp.deadline) : '—'}</strong>
              </p>
              <p>
                Entry / Benefit: <strong className="text-white">{activeOpp.fee_or_benefit || 'Open entry'}</strong>
              </p>
              <p>
                Applicants:{' '}
                <strong className="text-white">
                  {activeOpp.application_count}
                  {activeOpp.max_slots ? ` / ${activeOpp.max_slots} slots` : ''}
                </strong>
              </p>
            </div>

            {isApplied ? (
              <div className="rounded-2xl bg-[#2563EB]/15 border border-[#60A5FA]/35 p-3.5 flex items-center gap-2 text-xs text-white font-medium">
                <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0" />
                You have already applied to this opportunity.
              </div>
            ) : user ? (
              <form onSubmit={handleApply} className="space-y-3 pt-1">
                <Textarea
                  label="Application Note (Optional)"
                  rows={3}
                  placeholder="Share your position, recent stats, or achievements..."
                  value={applyNote}
                  onChange={(e) => setApplyNote(e.target.value)}
                />
                <div className="flex flex-wrap justify-end gap-2">
                  <Button variant="secondary" type="button" onClick={() => setActiveOpp(null)}>
                    Cancel
                  </Button>
                  <Button variant="accent" type="submit" loading={applying}>
                    Submit Application
                  </Button>
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                <p className="text-xs text-[#9DB0C7]">Sign in with your FIELDLOG account to apply.</p>
                <Link to="/login">
                  <Button variant="accent" size="sm">Sign In to Apply</Button>
                </Link>
              </div>
            )}

            {/* Admin / Owner controls */}
            {(isAdmin || user?.id === activeOpp.posted_by) && (
              <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-white/10">
                {isAdmin && (
                  <Button variant="secondary" size="sm" onClick={() => handleToggleVerify(activeOpp)}>
                    {activeOpp.is_verified ? 'Remove Verification' : 'Mark Verified'}
                  </Button>
                )}
                {activeOpp.status === 'open' && (
                  <Button variant="danger" size="sm" onClick={() => handleClose(activeOpp.id)}>
                    Close Listing
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Post Opportunity Modal */}
      <Modal
        open={postOpen}
        onClose={() => setPostOpen(false)}
        title="Post New Opportunity"
        subtitle="Publish a real trial, selection camp, or scholarship to FIELDLOG."
        maxWidth="max-w-xl"
      >
        <form onSubmit={handlePost} className="space-y-4">
          <Input label="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select label="Type" value={form.opportunityType} onChange={(e) => setForm({ ...form, opportunityType: e.target.value })}>
              {OPPORTUNITY_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
            <Select label="Sport" value={form.sportId} onChange={(e) => setForm({ ...form, sportId: e.target.value })}>
              <option value="">Any sport</option>
              {sports.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Organization / Club" required value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} />
            <Select label="Age Group" value={form.ageGroup} onChange={(e) => setForm({ ...form, ageGroup: e.target.value })}>
              {['All', 'U-14', 'U-17', 'U-19', 'U-21', 'U-23', 'Senior'].map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <Select label="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })}>
              <option value="">Select state</option>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Entry Fee / Benefit" placeholder="e.g., Free entry, Hostel grant" value={form.feeOrBenefit} onChange={(e) => setForm({ ...form, feeOrBenefit: e.target.value })} />
            <Input label="Max Slots" type="number" min={1} placeholder="e.g., 60" value={form.maxSlots} onChange={(e) => setForm({ ...form, maxSlots: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Event Date" type="date" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} />
            <Input label="Deadline" type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          </div>
          <Textarea label="Description" required rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" type="button" onClick={() => setPostOpen(false)}>Cancel</Button>
            <Button type="submit" loading={posting} icon={Plus}>Publish</Button>
          </div>
        </form>
      </Modal>

      <ReportModal
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        targetType="opportunity"
        targetId={reportTarget?.id}
        targetName={reportTarget?.title}
      />
    </div>
  );
}
