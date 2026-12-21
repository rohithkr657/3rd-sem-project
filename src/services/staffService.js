import { supabase } from '../lib/supabase';

export async function getShortlistDetails() {
  const { data, error } = await supabase.rpc('get_staff_shortlist_details');
  if (error) throw error;
  return data || [];
}

export async function addToShortlist({ staffUserId, athleteId, notes }) {
  const { data, error } = await supabase
    .from('shortlists')
    .insert({ staff_user_id: staffUserId, athlete_id: athleteId, notes: notes?.trim() || null })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function removeFromShortlist(shortlistId) {
  const { error } = await supabase.from('shortlists').delete().eq('id', shortlistId);
  if (error) throw error;
}

export async function sendInvitation({
  senderUserId,
  athleteId,
  invitationType,
  title,
  message,
  proposedDate,
  location,
}) {
  const { data, error } = await supabase
    .from('invitations')
    .insert({
      sender_user_id: senderUserId,
      athlete_id: athleteId,
      invitation_type: invitationType,
      title: title.trim(),
      message: message.trim(),
      proposed_date: proposedDate ? new Date(proposedDate).toISOString() : null,
      location: location?.trim() || null,
      status: 'pending',
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getMyInvitations() {
  const { data, error } = await supabase.rpc('get_my_invitations_enriched');
  if (error) throw error;
  return data || [];
}

export async function respondToInvitation({ invitationId, status, note }) {
  const { data, error } = await supabase
    .from('invitations')
    .update({
      status,
      athlete_response_note: note?.trim() || null,
    })
    .eq('id', invitationId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function cancelInvitation(invitationId) {
  const { data, error } = await supabase
    .from('invitations')
    .update({ status: 'cancelled' })
    .eq('id', invitationId)
    .select()
    .single();
  if (error) throw error;
  return data;
}
