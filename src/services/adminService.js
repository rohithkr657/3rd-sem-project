import { supabase } from '../lib/supabase';

export async function adminListAthletes() {
  const { data, error } = await supabase.rpc('admin_list_athletes');
  if (error) throw error;
  return data || [];
}

export async function adminReviewAthlete({ athleteId, decision, rejectionReason }) {
  const { error } = await supabase.rpc('admin_review_athlete', {
    p_athlete_id: athleteId,
    p_decision: decision,
    p_rejection_reason: rejectionReason || null,
  });
  if (error) throw error;
}

export async function adminListUsers() {
  const { data, error } = await supabase.rpc('admin_list_users');
  if (error) throw error;
  return data || [];
}

export async function adminListMedia() {
  const { data, error } = await supabase.rpc('admin_list_media');
  if (error) throw error;
  return data || [];
}

export async function adminModerateMedia({ mediaId, status, adminUserId }) {
  const { data, error } = await supabase
    .from('media')
    .update({
      moderation_status: status,
      moderated_by: adminUserId,
      moderated_at: new Date().toISOString(),
    })
    .eq('id', mediaId)
    .select()
    .single();
  if (error) throw error;

  await supabase.from('admin_audit_logs').insert({
    actor_user_id: adminUserId,
    action: `media_${status}`,
    target_table: 'media',
    target_id: mediaId,
    details: { moderation_status: status },
  });
  return data;
}

export async function adminListInquiries() {
  const { data, error } = await supabase
    .from('website_inquiries')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function adminUpdateInquiry({ id, status, adminNotes, adminUserId }) {
  const { data, error } = await supabase
    .from('website_inquiries')
    .update({ status, admin_notes: adminNotes?.trim() || null })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;

  await supabase.from('admin_audit_logs').insert({
    actor_user_id: adminUserId,
    action: 'inquiry_updated',
    target_table: 'website_inquiries',
    target_id: id,
    details: { status },
  });
  return data;
}

export async function adminListStaffInvitations() {
  const { data, error } = await supabase
    .from('staff_invitations')
    .select('id, email, full_name, role, organization_name, status, expires_at, accepted_at, created_at, email_status, email_sent_at, email_error')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function adminListAuditLogs() {
  const { data, error } = await supabase
    .from('admin_audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw error;
  return data || [];
}

export async function adminListSafetyReports() {
  const { data, error } = await supabase
    .from('safety_reports')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function adminResolveSafetyReport({ id, status, adminUserId }) {
  const { data, error } = await supabase
    .from('safety_reports')
    .update({ status, reviewed_by: adminUserId, reviewed_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;

  await supabase.from('admin_audit_logs').insert({
    actor_user_id: adminUserId,
    action: `safety_report_${status}`,
    target_table: 'safety_reports',
    target_id: id,
    details: { status },
  });
  return data;
}

export async function adminCreateStaffInvitation({
  email,
  fullName,
  role,
  organizationName,
  expiresDays = 7,
}) {
  const { data, error } = await supabase.functions.invoke('invite-staff', {
    body: {
      action: 'create',
      email,
      full_name: fullName,
      role,
      organization_name: organizationName,
      expires_days: expiresDays,
      site_url: window.location.origin,
    },
  });

  if (error) {
    throw new Error(error.message || 'Could not reach invite-staff Edge Function.');
  }
  if (data?.error) {
    throw new Error(data.error);
  }
  if (!data?.invitation) {
    throw new Error('Unexpected response from invitation service.');
  }

  return {
    invitation: data.invitation,
    inviteLink: data.invite_url || `${window.location.origin}${data.invite_path}`,
    emailSent: Boolean(data.email_sent),
    emailProvider: data.email_provider || 'unknown',
    emailError: data.email_error || null,
    viaEdgeFunction: true,
  };
}

export async function adminResendStaffInvitation(invitationId) {
  const { data, error } = await supabase.functions.invoke('invite-staff', {
    body: {
      action: 'resend',
      invitation_id: invitationId,
      site_url: window.location.origin,
    },
  });
  if (error) {
    throw new Error(error.message || 'Could not reach invite-staff Edge Function.');
  }
  if (data?.error) {
    throw new Error(data.error);
  }
  return {
    invitation: data.invitation,
    inviteLink: data.invite_url || `${window.location.origin}${data.invite_path}`,
    emailSent: Boolean(data.email_sent),
    emailProvider: data.email_provider || 'unknown',
    emailError: data.email_error || null,
  };
}

export async function adminRevokeStaffInvitation(id, adminUserId) {
  const { data, error } = await supabase.functions.invoke('invite-staff', {
    body: {
      action: 'revoke',
      invitation_id: id,
    },
  });
  if (error || data?.error) {
    // Preserve direct admin RLS revoke if Edge Function call hits transient error
    const { error: dbErr } = await supabase
      .from('staff_invitations')
      .update({ status: 'revoked' })
      .eq('id', id)
      .eq('status', 'pending');
    if (dbErr) throw dbErr;

    await supabase.from('admin_audit_logs').insert({
      actor_user_id: adminUserId,
      action: 'staff_invitation_revoked',
      target_table: 'staff_invitations',
      target_id: id,
      details: {},
    });
  }
}
