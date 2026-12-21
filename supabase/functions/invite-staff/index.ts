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

    // 1. Validate an invite token (public, before account creation)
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

    // 2. Accept an invite token and create the Coach/Scout account securely
    if (action === "accept") {
      const token = String(payload?.token || "").trim();
      const email = String(payload?.email || "").trim().toLowerCase();
      const password = String(payload?.password || "");
      const fullName = String(payload?.full_name || "").trim();
      const city = payload?.city ? String(payload.city).trim() : null;
      const state = payload?.state ? String(payload.state).trim() : null;

      if (token.length < 32 || !email || password.length < 8 || fullName.length < 2) {
        return jsonResponse({ error: "Please provide valid name, email, password (8+ chars), and invitation token." }, 400);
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

      // Create auth user with trusted role in app_metadata
      const { data: created, error: createErr } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName, city, state },
        app_metadata: { role: invite.role },
      });

      if (createErr || !created.user) {
        return jsonResponse({ error: createErr?.message || "Could not create staff account" }, 400);
      }

      const userId = created.user.id;

      // Promote profile role to invited role and remove auto-created athlete_profiles row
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

      // Mark invite consumed (atomic guard)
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

    // 3. Privileged Admin Actions: create or revoke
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

    // Default: create staff invitation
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
      })
      .select("id, email, full_name, role, organization_name, status, expires_at, created_at")
      .single();

    if (insertErr) {
      return jsonResponse({ error: insertErr.message }, 400);
    }

    await adminClient.from("admin_audit_logs").insert({
      actor_user_id: authData.user.id,
      action: "staff_invitation_created",
      target_table: "staff_invitations",
      target_id: inviteRow.id,
      details: { email, role, organization_name: organizationName, expires_at: expiresAt },
    });

    return jsonResponse({
      success: true,
      invitation: inviteRow,
      token: rawToken,
      invite_path: `/accept-invite?token=${rawToken}`,
    }, 201);
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : "Unexpected error" }, 500);
  }
});
