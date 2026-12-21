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
    .select('id, email, full_name, role, organization_name, status, expires_at, accepted_at, created_at')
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

async function sha256Hex(input) {
  const buf = new TextEncoder().encode(input);
  const hash = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function adminCreateStaffInvitation({
  email,
  fullName,
  role,
  organizationName,
  expiresDays = 7,
  adminUserId,
}) {
  // Try Edge Function first (when deployed); fallback to direct admin RLS insert of token hash
  try {
    const { data, error } = await supabase.functions.invoke('invite-staff', {
      body: {
        action: 'create',
        email,
        full_name: fullName,
        role,
        organization_name: organizationName,
        expires_days: expiresDays,
      },
    });
    if (!error && data?.invitation) {
      return {
        invitation: data.invitation,
        inviteLink: `${window.location.origin}${data.invite_path}`,
        viaEdgeFunction: true,
      };
    }
  } catch {
    // Fall back to direct RLS insert below
  }

  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const rawToken = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const tokenHash = await sha256Hex(rawToken);
  const expiresAt = new Date(Date.now() + expiresDays * 24 * 60 * 60 * 1000).toISOString();

  const { data: invitation, error } = await supabase
    .from('staff_invitations')
    .insert({
      email: email.trim().toLowerCase(),
      full_name: fullName?.trim() || null,
      role,
      organization_name: organizationName?.trim() || null,
      token_hash: tokenHash,
      invited_by: adminUserId,
      status: 'pending',
      expires_at: expiresAt,
    })
    .select('id, email, full_name, role, organization_name, status, expires_at, created_at')
    .single();
  if (error) throw error;

  await supabase.from('admin_audit_logs').insert({
    actor_user_id: adminUserId,
    action: 'staff_invitation_created',
    target_table: 'staff_invitations',
    target_id: invitation.id,
    details: { email: invitation.email, role, organization_name: organizationName },
  });

  return {
    invitation,
    inviteLink: `${window.location.origin}/accept-invite?token=${rawToken}`,
    viaEdgeFunction: false,
  };
}

export async function adminRevokeStaffInvitation(id, adminUserId) {
  const { error } = await supabase
    .from('staff_invitations')
    .update({ status: 'revoked' })
    .eq('id', id)
    .eq('status', 'pending');
  if (error) throw error;

  await supabase.from('admin_audit_logs').insert({
    actor_user_id: adminUserId,
    action: 'staff_invitation_revoked',
    target_table: 'staff_invitations',
    target_id: id,
    details: {},
  });
}
