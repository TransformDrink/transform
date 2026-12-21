'use server';

import { createClient } from '@/lib/supabase/server';

const TO = () => process.env.CONTACT_TO_EMAIL || 'info@drinktransform.com';
const FROM = () => process.env.CONTACT_FROM_EMAIL || 'Transform <onboarding@resend.dev>';

async function mail(payload) {
  if (!process.env.RESEND_API_KEY) return;
  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM(), ...payload }),
    });
  } catch { /* stored in Supabase anyway */ }
}

export async function sendEnquiry(_prev, formData) {
  const g = (k) => formData.get(k)?.toString().trim() || '';
  if (g('website')) return { ok: true, ref: 'OK' }; // honeypot

  const row = {
    company: g('company'),
    contact_name: g('contact_name'),
    email: g('email'),
    phone: g('phone'),
    city: g('city'),
    state: g('state') || null,
    business_type: g('business_type'),
    coverage: g('coverage') || null,
    brands: g('brands') || null,
    volume: g('volume') || null,
    gstin: g('gstin') || null,
    message: g('message') || null,
  };

  if (!row.company || !row.contact_name || !row.email || !row.phone || !row.city || !row.business_type) {
    return { error: 'Business name, contact person, email, phone, city and business type are required.' };
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(row.email)) return { error: 'Enter a valid email address.' };
  if (row.phone.replace(/\D/g, '').length < 10) return { error: 'Enter a valid phone number.' };

  const supabase = await createClient();
  const { data, error } = await supabase.from('distributor_enquiries').insert(row).select('id').single();
  if (error) return { error: 'Could not send right now. Email us at info@drinktransform.com with your details.' };
  const ref = data.id.slice(0, 8).toUpperCase();

  const lines = [
    `Business: ${row.company}`, `Contact: ${row.contact_name}`, `Email: ${row.email}`, `Phone: ${row.phone}`,
    `City / state: ${row.city}${row.state ? `, ${row.state}` : ''}`, `Type: ${row.business_type}`,
    row.coverage && `Coverage: ${row.coverage}`, row.brands && `Current brands: ${row.brands}`,
    row.volume && `Expected volume: ${row.volume}`, row.gstin && `GSTIN: ${row.gstin}`,
    row.message && `\n${row.message}`,
  ].filter(Boolean).join('\n');

  await mail({
    to: [TO()],
    reply_to: row.email,
    subject: `[Distributor enquiry ${ref}] ${row.company}, ${row.city}`,
    text: `${lines}\n\nReview in HQ: /admin/distributors`,
  });
  await mail({
    to: [row.email],
    subject: `Transform: we have your distributor enquiry (${ref})`,
    text: `Hi ${row.contact_name},\n\nThanks for your interest in stocking Transform. We have your enquiry for ${row.company} (${row.city}) on file under reference ${ref}. Our trade team will reply within two working days with a pack sheet and pricing.\n\nTransform Performance Energy\ninfo@drinktransform.com`,
  });

  return { ok: true, ref };
}
