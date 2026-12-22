import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function generateSecureToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function buildInviteHtml(params: {
  fullName: string | null;
  role: string;
  organizationName: string | null;
  inviteUrl: string;
  expiresAt: string;
}): string {
  const greeting = params.fullName ? `Hi ${params.fullName},` : "Hello,";
  const orgText = params.organizationName ? ` representing <strong>${params.organizationName}</strong>` : "";
  const expiryText = new Date(params.expiresAt).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return `
    <div style="font-family:Inter,Arial,sans-serif;background:#08111E;color:#F5F7F9;padding:32px;border-radius:16px;max-width:560px;margin:0 auto;">
      <div style="margin-bottom:24px;">
        <span style="display:inline-block;width:10px;height:10px;border-radius:999px;background:#2563EB;margin-right:8px;"></span>
        <strong style="letter-spacing:0.14em;font-size:16px;">FIELDLOG</strong>
      </div>
      <h1 style="font-size:22px;margin:0 0 12px;color:#FFFFFF;">You're invited to join as a ${params.role.toUpperCase()}</h1>
      <p style="font-size:14px;line-height:1.6;color:#CBD5E1;margin:0 0 20px;">
        ${greeting}<br /><br />
        An administrator has invited you to join <strong>FIELDLOG</strong> as a verified <strong>${params.role}</strong>${orgText}.
        Click the button below to activate your account and access talent discovery.
      </p>
      <a href="${params.inviteUrl}" style="display:inline-block;background:#2563EB;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:12px 24px;border-radius:999px;">
        Accept Invitation
      </a>
      <p style="font-size:12px;color:#94A3B8;margin:24px 0 6px;">Or copy this one-time link into your browser:</p>
      <p style="font-size:12px;color:#93C5FD;word-break:break-all;margin:0 0 18px;">${params.inviteUrl}</p>
      <p style="font-size:11px;color:#64748B;margin:0;border-top:1px solid rgba(255,255,255,0.1);padding-top:14px;">
        This invitation expires on ${expiryText}. If you did not expect this email, you can safely ignore it.
      </p>
    </div>
  `;
}

async function deliverInvitationEmail(params: {
  adminClient: ReturnType<typeof createClient>;
  email: string;
  fullName: string | null;
  role: string;
  organizationName: string | null;
  inviteUrl: string;
  expiresAt: string;
}): Promise<{ sent: boolean; provider: string; error: string | null }> {
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const fromEmail = Deno.env.get("RESEND_FROM_EMAIL") || "FIELDLOG <onboarding@resend.dev>";

  // 1. Primary: Resend API (when RESEND_API_KEY secret is configured)
  if (resendKey) {
    try {
      const resp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [params.email],
          subject: `You're invited to join FIELDLOG as a ${params.role === "coach" ? "Coach" : "Scout"}`,
          html: buildInviteHtml({
            fullName: params.fullName,
            role: params.role,
            organizationName: params.organizationName,
            inviteUrl: params.inviteUrl,
            expiresAt: params.expiresAt,
          }),
        }),
      });
      if (resp.ok) {
        return { sent: true, provider: "resend", error: null };
      }
      const errBody = await resp.text();
      return { sent: false, provider: "resend", error: `Resend HTTP ${resp.status}: ${errBody}` };
    } catch (err) {
      return {
        sent: false,
        provider: "resend",
        error: err instanceof Error ? err.message : "Resend delivery failed",
      };
    }
  }

  // 2. Fallback: Built-in Supabase Auth email invitation dispatcher
  try {
    const { error } = await params.adminClient.auth.admin.inviteUserByEmail(params.email, {
      redirectTo: params.inviteUrl,
      data: {
        full_name: params.fullName,
        invited_role: params.role,
        organization_name: params.organizationName,
      },
    });
    if (!error) {
      return { sent: true, provider: "supabase_auth", error: null };
    }
    return { sent: false, provider: "supabase_auth", error: error.message };
  } catch (err) {
    return {
      sent: false,
      provider: "supabase_auth",
      error: err instanceof Error ? err.message : "Supabase Auth invite email failed",
    };
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ error: "Server configuration missing" }, 500);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const payload = await req.json();
    const action = String(payload?.action || "create");

    // ------------------------------------------------------------------
    // 1. Validate an invite token (public, before account creation)
    // ------------------------------------------------------------------
    if (action === "validate") {
      const token = String(payload?.token || "").trim();
      if (token.length < 32) {
        return jsonResponse({ error: "Invalid invitation token" }, 400);
      }
      const tokenHash = await sha256Hex(token);
      const { data: invite, error } = await adminClient
        .from("staff_invitations")
        .select("id, email, full_name, role, organization_name, status, expires_at")
        .eq("token_hash", tokenHash)
        .maybeSingle();

      if (error || !invite) {
        return jsonResponse({ error: "Invitation not found" }, 404);
      }
      if (invite.status !== "pending") {
        return jsonResponse({ error: `Invitation is ${invite.status}` }, 409);
      }
      if (new Date(invite.expires_at).getTime() < Date.now()) {
        await adminClient
          .from("staff_invitations")
          .update({ status: "expired" })
          .eq("id", invite.id);
        return jsonResponse({ error: "Invitation has expired" }, 410);
      }
      return jsonResponse({ invitation: invite });
    }

    // ------------------------------------------------------------------
    // 2. Accept an invite token and activate Coach/Scout account securely
    // ------------------------------------------------------------------
    if (action === "accept") {
      const token = String(payload?.token || "").trim();
      const email = String(payload?.email || "").trim().toLowerCase();
      const password = String(payload?.password || "");
      const fullName = String(payload?.full_name || "").trim();
      const city = payload?.city ? String(payload.city).trim() : null;
      const state = payload?.state ? String(payload.state).trim() : null;

      if (token.length < 32 || !email || password.length < 8 || fullName.length < 2) {
        return jsonResponse(
          { error: "Please provide valid name, email, password (8+ chars), and invitation token." },
          400
        );
      }

      const tokenHash = await sha256Hex(token);
      const { data: invite, error: invErr } = await adminClient
        .from("staff_invitations")
        .select("*")
        .eq("token_hash", tokenHash)
        .maybeSingle();

      if (invErr || !invite) {
        return jsonResponse({ error: "Invitation not found" }, 404);
      }
      if (invite.status !== "pending") {
        return jsonResponse({ error: `Invitation is already ${invite.status}` }, 409);
      }
      if (new Date(invite.expires_at).getTime() < Date.now()) {
        await adminClient.from("staff_invitations").update({ status: "expired" }).eq("id", invite.id);
        return jsonResponse({ error: "Invitation has expired" }, 410);
      }
      if (invite.email.toLowerCase() !== email) {
        return jsonResponse({ error: "This invitation is issued to a different email address." }, 403);
      }

      // Create auth user OR update pre-created invited auth user from inviteUserByEmail
      let userId: string | null = null;
      const { data: created, error: createErr } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName, city, state },
        app_metadata: { role: invite.role },
      });

      if (created?.user) {
        userId = created.user.id;
      } else if (createErr && /already/i.test(createErr.message)) {
        const { data: listData } = await adminClient.auth.admin.listUsers({ page: 1, perPage: 1000 });
        const existing = listData?.users?.find((u) => u.email?.toLowerCase() === email);
        if (!existing) {
          return jsonResponse({ error: createErr.message }, 400);
        }
        const { data: updated, error: updErr } = await adminClient.auth.admin.updateUserById(
          existing.id,
          {
            password,
            email_confirm: true,
            user_metadata: { full_name: fullName, city, state },
            app_metadata: { role: invite.role },
          }
        );
        if (updErr || !updated?.user) {
          return jsonResponse({ error: updErr?.message || "Could not activate invited account" }, 400);
        }
        userId = updated.user.id;
      } else {
        return jsonResponse({ error: createErr?.message || "Could not create staff account" }, 400);
      }

      // Promote profile role to invited role and remove any auto-created athlete_profiles row
      await adminClient
        .from("profiles")
        .update({
          full_name: fullName,
          role: invite.role,
          organization_name: invite.organization_name || null,
          city,
          state,
        })
        .eq("id", userId);

      await adminClient.from("athlete_profiles").delete().eq("user_id", userId);

      await adminClient
        .from("staff_invitations")
        .update({ status: "accepted", accepted_at: new Date().toISOString(), accepted_by: userId })
        .eq("id", invite.id);

      await adminClient.from("admin_audit_logs").insert({
        actor_user_id: userId,
        action: "staff_invitation_accepted",
        target_table: "staff_invitations",
        target_id: invite.id,
        details: { email, role: invite.role },
      });

      return jsonResponse({ success: true, role: invite.role, email });
    }

    // ------------------------------------------------------------------
    // 3. Privileged Admin Actions: create, resend, revoke
    // ------------------------------------------------------------------
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return jsonResponse({ error: "Authentication required" }, 401);
    }
    const jwt = authHeader.replace("Bearer ", "");
    const { data: authData, error: authErr } = await adminClient.auth.getUser(jwt);
    if (authErr || !authData?.user) {
      return jsonResponse({ error: "Invalid or expired session" }, 401);
    }

    const { data: callerProfile } = await adminClient
      .from("profiles")
      .select("role")
      .eq("id", authData.user.id)
      .maybeSingle();

    if (callerProfile?.role !== "admin") {
      return jsonResponse({ error: "Only administrators can manage staff invitations" }, 403);
    }

    const rawSiteUrl = String(payload?.site_url || Deno.env.get("SITE_URL") || "").trim().replace(/\/$/, "");
    const baseSiteUrl = /^https?:\/\//i.test(rawSiteUrl) ? rawSiteUrl : "http://localhost:5174";

    if (action === "revoke") {
      const invitationId = String(payload?.invitation_id || "");
      if (!invitationId) {
        return jsonResponse({ error: "invitation_id is required" }, 400);
      }
      const { error } = await adminClient
        .from("staff_invitations")
        .update({ status: "revoked" })
        .eq("id", invitationId)
        .eq("status", "pending");
      if (error) {
        return jsonResponse({ error: error.message }, 400);
      }
      await adminClient.from("admin_audit_logs").insert({
        actor_user_id: authData.user.id,
        action: "staff_invitation_revoked",
        target_table: "staff_invitations",
        target_id: invitationId,
        details: {},
      });
      return jsonResponse({ success: true });
    }

    if (action === "resend") {
      const invitationId = String(payload?.invitation_id || "");
      if (!invitationId) {
        return jsonResponse({ error: "invitation_id is required" }, 400);
      }
      const { data: existingInvite, error: findErr } = await adminClient
        .from("staff_invitations")
        .select("*")
        .eq("id", invitationId)
        .maybeSingle();

      if (findErr || !existingInvite) {
        return jsonResponse({ error: "Invitation not found" }, 404);
      }
      if (existingInvite.status !== "pending") {
        return jsonResponse({ error: `Cannot resend an invitation that is ${existingInvite.status}` }, 409);
      }

      const rawToken = generateSecureToken();
      const tokenHash = await sha256Hex(rawToken);
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      const invitePath = `/accept-invite?token=${rawToken}`;
      const inviteUrl = `${baseSiteUrl}${invitePath}`;

      const delivery = await deliverInvitationEmail({
        adminClient,
        email: existingInvite.email,
        fullName: existingInvite.full_name,
        role: existingInvite.role,
        organizationName: existingInvite.organization_name,
        inviteUrl,
        expiresAt,
      });

      const { data: updatedRow, error: updErr } = await adminClient
        .from("staff_invitations")
        .update({
          token_hash: tokenHash,
          expires_at: expiresAt,
          email_status: delivery.sent ? "sent" : "failed",
          email_sent_at: delivery.sent ? new Date().toISOString() : null,
          email_error: delivery.error,
        })
        .eq("id", invitationId)
        .select("id, email, full_name, role, organization_name, status, expires_at, accepted_at, created_at, email_status, email_sent_at, email_error")
        .single();

      if (updErr) {
        return jsonResponse({ error: updErr.message }, 400);
      }

      await adminClient.from("admin_audit_logs").insert({
        actor_user_id: authData.user.id,
        action: "staff_invitation_resent",
        target_table: "staff_invitations",
        target_id: invitationId,
        details: {
          email: existingInvite.email,
          email_status: delivery.sent ? "sent" : "failed",
          email_provider: delivery.provider,
          email_error: delivery.error,
        },
      });

      return jsonResponse({
        success: true,
        invitation: updatedRow,
        token: rawToken,
        invite_path: invitePath,
        invite_url: inviteUrl,
        email_sent: delivery.sent,
        email_provider: delivery.provider,
        email_error: delivery.error,
      });
    }

    // Default: create staff invitation & send real email
    const email = String(payload?.email || "").trim().toLowerCase();
    const role = String(payload?.role || "");
    const fullName = payload?.full_name ? String(payload.full_name).trim() : null;
    const organizationName = payload?.organization_name ? String(payload.organization_name).trim() : null;
    const expiresDays = Math.min(Math.max(Number(payload?.expires_days || 7), 1), 30);

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return jsonResponse({ error: "Please enter a valid email address" }, 400);
    }
    if (role !== "coach" && role !== "scout") {
      return jsonResponse({ error: "Role must be coach or scout" }, 400);
    }

    const rawToken = generateSecureToken();
    const tokenHash = await sha256Hex(rawToken);
    const expiresAt = new Date(Date.now() + expiresDays * 24 * 60 * 60 * 1000).toISOString();
    const invitePath = `/accept-invite?token=${rawToken}`;
    const inviteUrl = `${baseSiteUrl}${invitePath}`;

    const delivery = await deliverInvitationEmail({
      adminClient,
      email,
      fullName,
      role,
      organizationName,
      inviteUrl,
      expiresAt,
    });

    const { data: inviteRow, error: insertErr } = await adminClient
      .from("staff_invitations")
      .insert({
        email,
        full_name: fullName,
        role,
        organization_name: organizationName,
        token_hash: tokenHash,
        invited_by: authData.user.id,
        status: "pending",
        expires_at: expiresAt,
        email_status: delivery.sent ? "sent" : "failed",
        email_sent_at: delivery.sent ? new Date().toISOString() : null,
        email_error: delivery.error,
      })
      .select("id, email, full_name, role, organization_name, status, expires_at, accepted_at, created_at, email_status, email_sent_at, email_error")
      .single();

    if (insertErr) {
      return jsonResponse({ error: insertErr.message }, 400);
    }

    await adminClient.from("admin_audit_logs").insert({
      actor_user_id: authData.user.id,
      action: "staff_invitation_created",
      target_table: "staff_invitations",
      target_id: inviteRow.id,
      details: {
        email,
        role,
        organization_name: organizationName,
        expires_at: expiresAt,
        email_status: delivery.sent ? "sent" : "failed",
        email_provider: delivery.provider,
        email_error: delivery.error,
      },
    });

    return jsonResponse(
      {
        success: true,
        invitation: inviteRow,
        token: rawToken,
        invite_path: invitePath,
        invite_url: inviteUrl,
        email_sent: delivery.sent,
        email_provider: delivery.provider,
        email_error: delivery.error,
      },
      201
    );
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : "Unexpected error" }, 500);
  }
});
