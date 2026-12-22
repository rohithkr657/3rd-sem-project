import React, { useEffect, useState, useCallback } from 'react';
import { Calendar, MapPin, Plus, Flag, Trophy, Building2 } from 'lucide-react';
import { listOpenOpportunities, createOpportunity, updateOpportunityStatus } from '../../services/opportunityService';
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

  const [opportunities, setOpportunities] = useState([]);
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ sportId: '', type: '', state: '' });

  const [postOpen, setPostOpen] = useState(false);
  const [posting, setPosting] = useState(false);
  const [reportTarget, setReportTarget] = useState(null);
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
    description: '',
  });

  const loadData = useCallback(async (activeFilters) => {
    setLoading(true);
    try {
      const [opps, sp] = await Promise.all([
        listOpenOpportunities(activeFilters),
        listSports(),
      ]);
      setOpportunities(opps);
      setSports(sp);
    } catch (err) {
      pushToast('error', 'Failed to load opportunities', getFriendlyError(err));
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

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

  const handleClose = async (id) => {
    try {
      await updateOpportunityStatus(id, 'closed');
      pushToast('info', 'Opportunity closed');
      await loadData(filters);
    } catch (err) {
      pushToast('error', 'Update failed', getFriendlyError(err));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E86A2C] mb-1.5">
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
      ) : opportunities.filter((o) => {
          const q = query.trim().toLowerCase();
          if (!q) return true;
          return [o.title, o.organization, o.city, o.state, o.sport_name, o.description]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .includes(q);
        }).length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No open opportunities yet"
          description={canPost ? 'Post the first trial, camp, or scholarship listing.' : 'Check back soon as verified coaches and scouts publish new opportunities.'}
          action={canPost ? <Button icon={Plus} onClick={() => setPostOpen(true)}>Post Opportunity</Button> : null}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {opportunities
            .filter((o) => {
              const q = query.trim().toLowerCase();
              if (!q) return true;
              return [o.title, o.organization, o.city, o.state, o.sport_name, o.description]
                .filter(Boolean)
                .join(' ')
                .toLowerCase()
                .includes(q);
            })
            .map((opp) => (
            <Card key={opp.id} hover className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone="orange">{opp.opportunity_type}</Badge>
                      {opp.sport_name && <Badge tone="slate">{opp.sport_name}</Badge>}
                      {opp.age_group && <Badge tone="blue">{opp.age_group}</Badge>}
                    </div>
                    <h2 className="text-lg font-bold text-white">{opp.title}</h2>
                  </div>
                  {user && (
                    <button
                      type="button"
                      onClick={() => setReportTarget(opp)}
                      title="Report opportunity"
                      className="p-1.5 rounded-full text-white/40 hover:text-[#E86A2C] hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <p className="text-xs text-white/65 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#E86A2C]" />
                  {opp.organization} · Posted by {opp.posted_by_name}
                </p>

                <p className="text-sm text-white/75 leading-relaxed">{opp.description}</p>

                <div className="flex flex-wrap gap-4 text-xs text-white/60 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#E86A2C]" />
                    {formatLocation(opp.city, null, opp.state)}
                  </span>
                  {opp.event_date && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#E86A2C]" />
                      Event: {formatDate(opp.event_date)}
                    </span>
                  )}
                </div>
              </div>

              {(user?.id === opp.posted_by || profile?.role === 'admin') && opp.status === 'open' && (
                <div className="pt-3 border-t border-white/10 flex justify-end">
                  <Button variant="secondary" size="sm" onClick={() => handleClose(opp.id)}>
                    Close Listing
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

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
