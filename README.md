# Transform Performance Energy — website

Next.js 16 (App Router, JavaScript, React Compiler) + Supabase (auth, database).

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in the keys below
npm run dev
```

## Supabase setup (one time)

1. Create a project at supabase.com → **Project Settings → API**: copy `Project URL`, `anon public` key and `service_role` key into `.env.local`.
2. **SQL Editor** → paste `supabase/schema.sql` → Run. Creates tables (profiles, products, orders, subscriptions, contact_messages), RLS policies and the signup trigger.
3. **Authentication → Providers → Google** → enable. In Google Cloud Console create an OAuth client (Web), add the redirect URI Supabase shows (`https://<project>.supabase.co/auth/v1/callback`), paste client ID/secret into Supabase.
4. **Authentication → URL Configuration**: Site URL = `https://drinktransform.com`; Redirect URLs = `https://drinktransform.com/auth/callback`, `http://localhost:3000/auth/callback`.
5. Sign in once on the site, then in SQL Editor:
   `update public.profiles set role = 'admin' where email = 'info@drinktransform.com';` (use the email you signed in with).

## Routes

| Path | What |
|---|---|
| `/` | Home (single-page site) |
| `/about`, `/faq`, `/contact`, `/privacy`, `/terms`, `/refund` | Public pages |
| `/signin` | Google + email-link sign in |
| `/dashboard` | User: orders, subscription, profile |
| `/admin` | Admin: overview, messages, orders, users, products (role = admin only) |

Contact form submissions are stored in `contact_messages` and shown in `/admin/messages`. Set `RESEND_API_KEY` to also forward them to `info@drinktransform.com` (verify the domain at resend.com first).

## Deploy (Vercel)

Add the same env vars in Vercel → Project → Settings → Environment Variables, set `NEXT_PUBLIC_SITE_URL=https://drinktransform.com`.
