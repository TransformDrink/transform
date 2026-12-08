'use server';

import { createClient } from '@/lib/supabase/server';

export async function sendMessage(_prev, formData) {
  const name = formData.get('name')?.toString().trim();
  const email = formData.get('email')?.toString().trim();
  const phone = formData.get('phone')?.toString().trim() || null;
  const subject = formData.get('subject')?.toString().trim() || null;
  const message = formData.get('message')?.toString().trim();
  if (formData.get('website')) return { ok: true }; // honeypot
  if (!name || !email || !message) return { error: 'Name, email and message are required.' };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: 'Enter a valid email address.' };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await supabase.from('contact_messages').insert({ name, email, phone, subject, message, user_id: user?.id || null });
  if (error) return { error: 'Could not send right now. Email us at info@drinktransform.com.' };

  // Optional: forward to the inbox via Resend
  if (process.env.RESEND_API_KEY) {
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM_EMAIL || 'Transform <onboarding@resend.dev>',
          to: [process.env.CONTACT_TO_EMAIL || 'info@drinktransform.com'],
          reply_to: email,
          subject: `[Website] ${subject || 'New message'} — ${name}`,
          text: `From: ${name} <${email}>${phone ? `\nPhone: ${phone}` : ''}\n\n${message}`,
        }),
      });
    } catch { /* stored in Supabase anyway */ }
  }
  return { ok: true };
}
