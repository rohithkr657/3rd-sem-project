import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw, Users } from 'lucide-react';
import { discoverAthletes } from '../../services/discoveryService';
import { listSports } from '../../services/sportsService';
import { AGE_GROUPS, INDIAN_STATES, SKILL_LEVELS } from '../../utils/constants';
import { AthleteCard } from '../../components/shared/AthleteCard';
import { Input, Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { Alert } from '../../components/ui/Alert';
import { getFriendlyError } from '../../utils/formatters';

export function DiscoverAthletesPage({ renderCardActions }) {
  const [searchParams] = useSearchParams();
  const [sports, setSports] = useState([]);
  const [athletes, setAthletes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(true);
  const [sortBy, setSortBy] = useState('recent');
  const [minExp, setMinExp] = useState('');

  const [filters, setFilters] = useState({
    search: '',
    sportId: searchParams.get('sport') || '',
    city: '',
    district: '',
    state: '',
    position: '',
    skillLevel: '',
    ageGroup: '',
  });

  useEffect(() => {
    listSports().then(setSports).catch(() => {});
  }, []);

  const runSearch = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const results = await discoverAthletes(activeFilters);
      setAthletes(results);
    } catch (err) {
      setError(getFriendlyError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runSearch(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runSearch]);

  const handleReset = () => {
    const empty = {
      search: '',
      sportId: '',
      city: '',
      district: '',
      state: '',
      position: '',
      skillLevel: '',
      ageGroup: '',
    };
    setFilters(empty);
    setMinExp('');
    setSortBy('recent');
    runSearch(empty);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(filters);
  };

  return (
    <div className={renderCardActions ? 'space-y-6' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6'}>
      {!renderCardActions && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E86A2C] mb-1">
            Verified Talent Directory
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#F8FAFC]">Discover Athletes</h1>
          <p className="text-sm text-[#A5B8C8] mt-1.5">
            Showing only administrator-verified athletes who enabled public profile visibility.
            Private emails, phone numbers, and dates of birth are never exposed.
          </p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Input
              placeholder="Search by athlete name or bio keywords..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" icon={Search} loading={loading}>
              Search
            </Button>
            <Button
              type="button"
              variant="secondary"
              icon={SlidersHorizontal}
              onClick={() => setShowFilters((v) => !v)}
            >
              Filters
            </Button>
            <Button type="button" variant="ghost" icon={RotateCcw} onClick={handleReset} title="Reset filters" />
          </div>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-white/10">
            <Select
              label="Sport"
              value={filters.sportId}
              onChange={(e) => setFilters({ ...filters, sportId: e.target.value })}
            >
              <option value="">All sports</option>
              {sports.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
            <Select
              label="State"
              value={filters.state}
              onChange={(e) => setFilters({ ...filters, state: e.target.value })}
            >
              <option value="">All states</option>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
            <Input
              label="City"
              placeholder="e.g., Mumbai"
              value={filters.city}
              onChange={(e) => setFilters({ ...filters, city: e.target.value })}
            />
            <Input
              label="District"
              placeholder="Optional"
              value={filters.district}
              onChange={(e) => setFilters({ ...filters, district: e.target.value })}
            />
            <Input
              label="Position / Discipline"
              placeholder="e.g., Striker, Sprinter"
              value={filters.position}
              onChange={(e) => setFilters({ ...filters, position: e.target.value })}
            />
            <Select
              label="Skill Level"
              value={filters.skillLevel}
              onChange={(e) => setFilters({ ...filters, skillLevel: e.target.value })}
            >
              <option value="">Any level</option>
              {SKILL_LEVELS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </Select>
            <Select
              label="Age Group"
              value={filters.ageGroup}
              onChange={(e) => setFilters({ ...filters, ageGroup: e.target.value })}
            >
              <option value="">Any age group</option>
              {AGE_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </Select>
            <Input
              label="Min Experience (yrs)"
              type="number"
              min={0}
              max={50}
              placeholder="e.g., 2"
              value={minExp}
              onChange={(e) => setMinExp(e.target.value)}
            />
            <Select
              label="Sort By"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="recent">Newest Verified</option>
              <option value="experience">Most Experienced</option>
              <option value="achievements">Most Achievements</option>
              <option value="name">Name (A–Z)</option>
            </Select>
          </div>
        )}
      </form>

      {error && <Alert type="error">{error}</Alert>}

      {loading ? (
        <Spinner label="Searching verified athletes..." />
      ) : athletes.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No verified public athletes matched your filters"
          description="Try broadening your search filters. Remember that unverified or private athlete profiles are excluded at the database level."
          action={
            <Button variant="secondary" onClick={handleReset}>
              Clear filters
            </Button>
          }
        />
      ) : (
        (() => {
          const minExpNum = minExp !== '' ? Number(minExp) : null;
          const visible = athletes
            .filter((a) => minExpNum === null || Number(a.experience_years || 0) >= minExpNum)
            .sort((a, b) => {
              if (sortBy === 'experience') return Number(b.experience_years || 0) - Number(a.experience_years || 0);
              if (sortBy === 'achievements') return Number(b.achievement_count || 0) - Number(a.achievement_count || 0);
              if (sortBy === 'name') return String(a.full_name || '').localeCompare(String(b.full_name || ''));
              return 0;
            });
          return visible.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No athletes match minimum experience"
              description="Lower the minimum experience filter to see more verified profiles."
              action={<Button variant="secondary" onClick={handleReset}>Clear filters</Button>}
            />
          ) : (
            <>
              <p className="text-xs text-[#A5B8C8]">
                Showing <strong className="text-white">{visible.length}</strong> verified athlete
                {visible.length === 1 ? '' : 's'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {visible.map((athlete) => (
                  <AthleteCard
                    key={athlete.athlete_id}
                    athlete={athlete}
                    actions={renderCardActions ? renderCardActions(athlete) : null}
                  />
                ))}
              </div>
            </>
          );
        })()
      )}
    </div>
  );
}
