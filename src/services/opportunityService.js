import { supabase } from '../lib/supabase';

export async function listOpenOpportunities(filters = {}) {
  let query = supabase
    .from('opportunities')
    .select(`
      id,
      posted_by,
      sport_id,
      title,
      opportunity_type,
      organization,
      age_group,
      city,
      state,
      venue,
      event_date,
      deadline,
      description,
      status,
      fee_or_benefit,
      max_slots,
      is_verified,
      is_demo,
      created_at,
      sports(id, name),
      profiles!posted_by(full_name, role),
      opportunity_applications(count)
    `)
    .order('is_verified', { ascending: false })
    .order('created_at', { ascending: false });

  if (filters.sportId) query = query.eq('sport_id', filters.sportId);
  if (filters.type) query = query.eq('opportunity_type', filters.type);
  if (filters.state) query = query.eq('state', filters.state);

  const { data, error } = await query;
  if (error) throw error;

  return (data || []).map((row) => ({
    ...row,
    sport_name: row.sports?.name || null,
    posted_by_name: row.profiles?.full_name || 'FIELDLOG Staff',
    posted_by_role: row.profiles?.role || 'coach',
    application_count: row.opportunity_applications?.[0]?.count ?? 0,
  }));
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
      fee_or_benefit: payload.feeOrBenefit?.trim() || null,
      max_slots: payload.maxSlots ? Number(payload.maxSlots) : null,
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

export async function adminSetOpportunityVerified(id, isVerified) {
  const { data, error } = await supabase
    .from('opportunities')
    .update({ is_verified: Boolean(isVerified) })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getMyAppliedOpportunityIds(userId) {
  if (!userId) return [];
  const { data, error } = await supabase
    .from('opportunity_applications')
    .select('opportunity_id')
    .eq('applicant_user_id', userId);
  if (error) throw error;
  return (data || []).map((r) => r.opportunity_id);
}

export async function applyToOpportunity({ opportunityId, userId, note }) {
  const { data, error } = await supabase
    .from('opportunity_applications')
    .insert({
      opportunity_id: opportunityId,
      applicant_user_id: userId,
      note: note?.trim() || null,
      status: 'submitted',
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}
