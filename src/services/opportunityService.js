import { supabase } from '../lib/supabase';

export async function listOpenOpportunities(filters = {}) {
  const { data, error } = await supabase.rpc('list_open_opportunities', {
    p_sport_id: filters.sportId || null,
    p_type: filters.type || null,
    p_state: filters.state || null,
  });
  if (error) throw error;
  return data || [];
}

export async function createOpportunity(payload) {
  const { data, error } = await supabase
    .from('opportunities')
    .insert({
      posted_by: payload.postedBy,
      sport_id: payload.sportId || null,
      title: payload.title.trim(),
      opportunity_type: payload.opportunityType,
      organization: payload.organization.trim(),
      age_group: payload.ageGroup || 'All',
      city: payload.city?.trim() || null,
      state: payload.state || null,
      venue: payload.venue?.trim() || null,
      event_date: payload.eventDate || null,
      deadline: payload.deadline || null,
      description: payload.description.trim(),
      status: 'open',
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateOpportunityStatus(id, status) {
  const { data, error } = await supabase
    .from('opportunities')
    .update({ status })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}
