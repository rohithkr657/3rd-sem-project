import { supabase } from '../lib/supabase';

export async function submitInquiry({ fullName, email, phone, subject, inquiryType, message }) {
  const { data, error } = await supabase
    .from('website_inquiries')
    .insert({
      full_name: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone?.trim() || null,
      subject: subject.trim(),
      inquiry_type: inquiryType || 'general',
      message: message.trim(),
      status: 'new',
    })
    .select('id, status, created_at')
    .single();
  if (error) throw error;
  return data;
}

export async function subscribeNewsletter(email) {
  const { data, error } = await supabase
    .from('newsletter_subscriptions')
    .insert({
      email: email.trim().toLowerCase(),
      consent_given: true,
      status: 'subscribed',
    })
    .select('id, email, created_at')
    .single();
  if (error) throw error;
  return data;
}
