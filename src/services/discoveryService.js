import { supabase } from '../lib/supabase';

export async function discoverAthletes(filters = {}) {
  const { data, error } = await supabase.rpc('list_discoverable_athletes', {
    p_sport_id: filters.sportId || null,
    p_city: filters.city?.trim() || null,
    p_district: filters.district?.trim() || null,
    p_state: filters.state?.trim() || null,
    p_position: filters.position?.trim() || null,
    p_skill_level: filters.skillLevel || null,
    p_age_group: filters.ageGroup || null,
    p_search: filters.search?.trim() || null,
    p_limit: filters.limit || 48,
    p_offset: filters.offset || 0,
  });
  if (error) throw error;
  return data || [];
}

export async function getPublicAthleteProfile(athleteId) {
  const { data, error } = await supabase.rpc('get_public_athlete_profile', {
    p_athlete_id: athleteId,
  });
  if (error) throw error;
  return data;
}

export async function getPlatformStats() {
  const { data, error } = await supabase.rpc('get_platform_stats');
  if (error) throw error;
  return (
    data || {
      verified_athletes: 0,
      active_sports: 0,
      coaches_and_scouts: 0,
      achievements_recorded: 0,
    }
  );
}
