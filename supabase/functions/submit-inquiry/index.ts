import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const VALID_TYPES = new Set([
  "general",
  "contact",
  "athlete_support",
  "coach_scout",
  "verification",
  "partnership",
]);

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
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

    const body = await req.json();
    const fullName = String(body?.full_name || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const phone = body?.phone ? String(body.phone).trim().slice(0, 25) : null;
    const subject = String(body?.subject || "").trim();
    const inquiryType = String(body?.inquiry_type || "general").trim();
    const message = String(body?.message || "").trim();

    if (fullName.length < 2 || fullName.length > 120) {
      return jsonResponse({ error: "Full name must be between 2 and 120 characters." }, 400);
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return jsonResponse({ error: "Please provide a valid email address." }, 400);
    }
    if (subject.length < 3 || subject.length > 180) {
      return jsonResponse({ error: "Subject must be between 3 and 180 characters." }, 400);
    }
    if (!VALID_TYPES.has(inquiryType)) {
      return jsonResponse({ error: "Invalid inquiry category." }, 400);
    }
    if (message.length < 10 || message.length > 3000) {
      return jsonResponse({ error: "Message must be between 10 and 3000 characters." }, 400);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Basic duplicate prevention: same email + subject within last 60 seconds
    const oneMinuteAgo = new Date(Date.now() - 60_000).toISOString();
    const { data: recent } = await adminClient
      .from("website_inquiries")
      .select("id")
      .eq("email", email)
      .eq("subject", subject)
      .gte("created_at", oneMinuteAgo)
      .limit(1);

    if (recent && recent.length > 0) {
      return jsonResponse({ error: "This inquiry was already submitted a moment ago. Please wait before trying again." }, 429);
    }

    const { data, error } = await adminClient
      .from("website_inquiries")
      .insert({
        full_name: fullName,
        email,
        phone,
        subject,
        inquiry_type: inquiryType,
        message,
        status: "new",
      })
      .select("id, created_at, status")
      .single();

    if (error) {
      return jsonResponse({ error: error.message }, 400);
    }

    return jsonResponse({ success: true, inquiry: data }, 201);
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : "Unexpected error" }, 500);
  }
});
