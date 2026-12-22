import { supabase } from '../lib/supabase';

export async function getMyAthleteBundle(userId) {
  const { data: profile, error: pErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (pErr) throw pErr;

  let { data: athleteProfile, error: apErr } = await supabase
    .from('athlete_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (apErr) throw apErr;

  if (!athleteProfile) {
    const { data: created, error: createErr } = await supabase
      .from('athlete_profiles')
      .insert({ user_id: userId, verification_status: 'draft', visibility: 'private' })
      .select()
      .single();
    if (createErr) throw createErr;
    athleteProfile = created;
  }

  const [{ data: sports, error: sErr }, { data: achievements, error: aErr }, { data: media, error: mErr }] =
    await Promise.all([
      supabase
        .from('athlete_sports')
        .select('*, sports(id, name, slug, icon_name)')
        .eq('athlete_id', athleteProfile.id)
        .order('is_primary', { ascending: false }),
      supabase
        .from('achievements')
        .select('*, sports(id, name)')
        .eq('athlete_id', athleteProfile.id)
        .order('achieved_on', { ascending: false, nullsFirst: false }),
      supabase
        .from('media')
        .select('*')
        .eq('athlete_id', athleteProfile.id)
        .order('created_at', { ascending: false }),
    ]);

  if (sErr) throw sErr;
  if (aErr) throw aErr;
  if (mErr) throw mErr;

  return {
    profile,
    athleteProfile,
    sports: sports || [],
    achievements: achievements || [],
    media: media || [],
  };
}

export async function updatePersonalProfile(userId, patch) {
  const allowed = {
    full_name: patch.full_name?.trim(),
    city: patch.city?.trim() || null,
    district: patch.district?.trim() || null,
    state: patch.state?.trim() || null,
    organization_name: patch.organization_name?.trim() || null,
    avatar_path: patch.avatar_path,
  };
  Object.keys(allowed).forEach((k) => allowed[k] === undefined && delete allowed[k]);
  const { data, error } = await supabase.from('profiles').update(allowed).eq('id', userId).select().single();
  if (error) throw error;
  return data;
}

export async function updateAthleteProfile(athleteId, patch) {
  const { data, error } = await supabase
    .from('athlete_profiles')
    .update(patch)
    .eq('id', athleteId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function submitProfileForVerification(athleteId) {
  const { data, error } = await supabase
    .from('athlete_profiles')
    .update({ verification_status: 'pending' })
    .eq('id', athleteId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function addAthleteSport({ athleteId, sportId, position, skillLevel, isPrimary }) {
  const { data, error } = await supabase
    .from('athlete_sports')
    .insert({
      athlete_id: athleteId,
      sport_id: sportId,
      position: position?.trim() || null,
      skill_level: skillLevel || 'beginner',
      is_primary: Boolean(isPrimary),
    })
    .select('*, sports(id, name, slug, icon_name)')
    .single();
  if (error) throw error;
  return data;
}

export async function removeAthleteSport(id) {
  const { error } = await supabase.from('athlete_sports').delete().eq('id', id);
  if (error) throw error;
}

export async function setPrimaryAthleteSport(athleteId, rowId) {
  const { error: clearErr } = await supabase
    .from('athlete_sports')
    .update({ is_primary: false })
    .eq('athlete_id', athleteId);
  if (clearErr) throw clearErr;
  const { data, error } = await supabase
    .from('athlete_sports')
    .update({ is_primary: true })
    .eq('id', rowId)
    .select('*, sports(id, name, slug, icon_name)')
    .single();
  if (error) throw error;
  return data;
}

export async function updateAthleteSport(id, { position, skillLevel, isPrimary }, athleteId) {
  if (isPrimary && athleteId) {
    await supabase.from('athlete_sports').update({ is_primary: false }).eq('athlete_id', athleteId);
  }
  const { data, error } = await supabase
    .from('athlete_sports')
    .update({
      position: position?.trim() || null,
      skill_level: skillLevel || 'beginner',
      is_primary: Boolean(isPrimary),
    })
    .eq('id', id)
    .select('*, sports(id, name, slug, icon_name)')
    .single();
  if (error) throw error;
  return data;
}

export async function addAchievement(payload) {
  const { data, error } = await supabase
    .from('achievements')
    .insert(payload)
    .select('*, sports(id, name)')
    .single();
  if (error) throw error;
  return data;
}

export async function updateAchievement(id, payload) {
  const { data, error } = await supabase
    .from('achievements')
    .update(payload)
    .eq('id', id)
    .select('*, sports(id, name)')
    .single();
  if (error) throw error;
  return data;
}

export async function toggleAchievementVisibility(id, isPublic) {
  const { data, error } = await supabase
    .from('achievements')
    .update({ is_public: Boolean(isPublic) })
    .eq('id', id)
    .select('*, sports(id, name)')
    .single();
  if (error) throw error;
  return data;
}

export async function deleteAchievement(id) {
  const { error } = await supabase.from('achievements').delete().eq('id', id);
  if (error) throw error;
}
