import { supabase } from '../lib/supabase';

export async function listSports({ includeInactive = false } = {}) {
  let query = supabase.from('sports').select('*').order('name', { ascending: true });
  if (!includeInactive) {
    query = query.eq('is_active', true);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function createSport({ name, slug, description, icon_name }) {
  const { data, error } = await supabase
    .from('sports')
    .insert({ name: name.trim(), slug: slug.trim().toLowerCase(), description: description?.trim() || null, icon_name: icon_name || 'Trophy', is_active: true })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateSport(id, patch) {
  const { data, error } = await supabase
    .from('sports')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}
