import React from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, MapPin, Award, ArrowUpRight } from 'lucide-react';
import { getPublicAvatarUrl } from '../../services/mediaService';
import { formatLocation, getInitials } from '../../utils/formatters';
import { Badge } from '../ui/Badge';

export function AthleteCard({ athlete, actions }) {
  const avatarUrl = getPublicAvatarUrl(athlete.avatar_path);
  const sports = Array.isArray(athlete.sports) ? athlete.sports : [];
  const primarySport = sports[0];

  return (
    <div className="group glass-panel glass-card-hover rounded-3xl p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-start gap-3.5">
          {avatarUrl ? (
            <img src={avatarUrl} alt={athlete.full_name} className="w-14 h-14 rounded-2xl object-cover border border-white/15 shrink-0" />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#E86A2C] to-[#A84316] flex items-center justify-center text-white font-extrabold text-lg shrink-0 shadow-[0_6px_20px_rgba(232,106,44,0.28)]">
              {getInitials(athlete.full_name)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="text-base font-bold text-white truncate">{athlete.full_name}</h3>
              {athlete.verification_status === 'verified' && (
                <BadgeCheck className="w-4 h-4 text-[#E86A2C] shrink-0" title="Verified Athlete" />
              )}
            </div>
            <p className="text-xs text-white/55 flex items-center gap-1 mt-1 truncate">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-[#E86A2C]/80" />
              {formatLocation(athlete.city, athlete.district, athlete.state)}
            </p>
            {primarySport && (
              <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                <Badge tone="orange">{primarySport.sport_name}</Badge>
                {primarySport.position && <Badge tone="slate">{primarySport.position}</Badge>}
              </div>
            )}
          </div>
        </div>

        <p className="text-sm text-white/60 mt-4 line-clamp-2 min-h-[2.5rem] leading-relaxed">
          {athlete.bio || 'Verified local athlete showcasing skills and competition history on FIELDLOG.'}
        </p>
      </div>

      <div className="mt-5 pt-3.5 border-t border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-xs text-white/55">
          {athlete.age_group && <span>{athlete.age_group}</span>}
          {athlete.achievement_count > 0 && (
            <span className="inline-flex items-center gap-1 text-[#FDBA94]">
              <Award className="w-3.5 h-3.5" /> {athlete.achievement_count}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          <Link to={`/athletes/${athlete.athlete_id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-[#E86A2C] hover:text-white transition-colors">
            Profile <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
