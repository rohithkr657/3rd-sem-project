import { supabase } from '../lib/supabase';

export async function getMyMessages() {
  const { data, error } = await supabase.rpc('get_my_messages_enriched');
  if (error) throw error;
  return data || [];
}

export async function sendMessage({ senderId, recipientId, body }) {
  const { data, error } = await supabase
    .from('messages')
    .insert({
      sender_id: senderId,
      recipient_id: recipientId,
      body: body.trim(),
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function markThreadRead(otherUserId, myUserId) {
  const { error } = await supabase
    .from('messages')
    .update({ is_read: true })
    .eq('sender_id', otherUserId)
    .eq('recipient_id', myUserId)
    .eq('is_read', false);
  if (error) throw error;
}
