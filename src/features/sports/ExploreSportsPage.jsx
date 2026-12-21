import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, ArrowUpRight } from 'lucide-react';
import { listSports } from '../../services/sportsService';
import { Spinner } from '../../components/ui/Spinner';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';

export function ExploreSportsPage() {
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listSports()
      .then(setSports)
      .catch(() => setSports([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#E86A2C] mb-2">
          Sports Catalog
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F8FAFC]">Explore Sports</h1>
        <p className="text-sm sm:text-base text-[#A5B8C8] mt-2">
          Select any sport category to discover verified local athletes across cities and districts.
        </p>
      </div>

      {loading ? (
        <Spinner label="Loading sports catalog..." />
      ) : sports.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No active sports found"
          description="Administrators can add sports categories from the Admin Dashboard."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {sports.map((sport) => (
            <Link key={sport.id} to={`/discover?sport=${sport.id}`}>
              <Card hover className="h-full flex flex-col justify-between">
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#E86A2C]/15 border border-[#E86A2C]/30 flex items-center justify-center mb-4">
                    <Trophy className="w-5 h-5 text-[#E86A2C]" />
                  </div>
                  <h2 className="text-lg font-semibold text-[#F8FAFC]">{sport.name}</h2>
                  <p className="text-sm text-[#A5B8C8] mt-1.5 leading-relaxed">
                    {sport.description || 'Discover verified local athletes in this discipline.'}
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-white/10 flex items-center text-xs font-medium text-[#E86A2C]">
                  Browse athletes <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
