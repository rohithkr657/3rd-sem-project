import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, ArrowUpRight } from 'lucide-react';
import { listSports } from '../../services/sportsService';
import { Spinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { SafeImage } from '../../components/shared/SafeImage';

import cricketImg from '../../assets/sports/cricket.jpg';
import footballImg from '../../assets/sports/football.jpg';
import kabaddiImg from '../../assets/sports/kabaddi.jpg';
import athleticsImg from '../../assets/sports/athletics.jpg';
import academyImg from '../../assets/sports/academy.jpg';

const SPORT_IMAGES = {
  cricket: cricketImg,
  football: footballImg,
  kabaddi: kabaddiImg,
  athletics: athleticsImg,
};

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
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E86A2C] mb-2">
          Sports Catalog
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-white">Explore Sports</h1>
        <p className="text-sm sm:text-base text-white/65 mt-2">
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
          {sports.map((sport) => {
            const cover = SPORT_IMAGES[sport.slug] || academyImg;
            return (
              <Link
                key={sport.id}
                to={`/discover?sport=${sport.id}`}
                className="group rounded-[26px] glass-panel glass-card-hover overflow-hidden flex flex-col"
              >
                <div className="relative h-44 w-full overflow-hidden">
                  <SafeImage
                    src={cover}
                    alt={sport.name}
                    fallbackLabel={sport.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D1319] via-[#0D1319]/25 to-transparent" />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-white group-hover:text-[#E86A2C] transition-colors">
                      {sport.name}
                    </h2>
                    <p className="text-sm text-white/60 mt-1.5 leading-relaxed line-clamp-2">
                      {sport.description || 'Discover verified local athletes in this discipline.'}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center text-xs font-semibold text-[#E86A2C]">
                    Browse athletes <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
