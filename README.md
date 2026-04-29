# Scholarfy

Scholarfy is a modern educational platform with a public website and an admin panel. The public side presents tutoring, research, scholarship, therapy, and contact information. The admin side manages dynamic content such as team members, therapists, newsletter banners, notifications, and contact messages.

Important note: the original teacher brief mentions Firebase, but this repository is already built around Supabase. This README documents the real stack that exists in the codebase today so the project can be set up and demonstrated without rewriting the backend.

Current local testing note: demo mode is enabled by default, so `/admin` opens directly and the project works without Supabase. The `/auth` page is still available when you want to test account approval flows with local browser-stored demo users.

## Current stack

- Frontend: React 18, TypeScript, Vite
- Styling: Tailwind CSS, shadcn/ui, Framer Motion
- Backend: Supabase Auth, Postgres, Storage, Realtime
- Local fallback: browser-based demo data and demo auth for no-backend testing
- Deployment target: any static host for the frontend plus a Supabase project for backend services

## What is already built

### Public website

- Home page with hero, about preview, services preview, newsletter banner, and CTA
- About page with dynamic team member cards
- Services page with six service sections
- Research Journal page with a "Coming Soon" state
- Therapists portal with dynamic therapist biographies
- Contact page with database-backed message submission
- Floating WhatsApp button
- Site-wide notification bar

### Admin panel

- Optional email/password authentication for protected actions
- Team management
- Therapist management
- Newsletter banner management
- Notification management
- Contact message inbox
- Admin access management

### Dynamic behavior

- Team, therapists, newsletter, notifications, and messages now refresh live through Supabase Realtime
- Newsletter banner falls back to "Coming Soon" when no image is set
- Admin updates are reflected on the public site once Supabase Realtime is enabled

## Project structure

```text
.
├── public/
├── src/
│   ├── components/
│   ├── hooks/
│   ├── integrations/
│   ├── lib/
│   └── pages/
├── supabase/
│   └── migrations/
└── README.md
```

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Optional environment file

If you want to connect a real Supabase backend, create a `.env` file in the project root with:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_ANON_KEY
VITE_DEMO_MODE=false
```

If you do not create `.env`, the app still runs in local demo mode.

### 3. Start the project

```bash
npm run dev
```

### 4. Production build

```bash
npm run build
```

## No-Supabase demo mode

This project now includes a full browser-only demo mode for testing the UI without any backend setup.

### What works in demo mode

- Public pages load dynamic content from seeded local data
- `/admin` opens a real dashboard instead of a blank or broken screen
- Team, therapists, newsletter, notifications, and messages can all be edited locally
- `/auth` supports local sign in and sign up
- `/admin/access` supports local admin approval and revoke flows
- A reset button on the admin dashboard restores the original seeded data

### Demo credentials

- Email: `admin@scholarfy.demo`
- Password: `demo123`

### Important demo note

All demo changes are stored only in the current browser. If browser storage is cleared, the local demo content resets too.

## Supabase setup guide

If nothing is connected yet, follow these steps in order.

### Step A. Create a Supabase project

1. Go to Supabase.
2. Create a new project.
3. Wait until the database is ready.
4. Copy the project URL and anon key into `.env`.

### Step B. Run the SQL migrations

Open the Supabase SQL Editor and run the migration files in this exact order:

1. `supabase/migrations/20260424160436_a2bcec52-66ad-4fbd-a963-11d5765e0b95.sql`
2. `supabase/migrations/20260424160508_5f9037b9-67f7-4f91-9077-7bec29d2e391.sql`
3. `supabase/migrations/20260424160530_8da5df4e-6ef1-4c20-b2cb-eef5124f2c45.sql`
4. `supabase/migrations/20260429113000_enable_realtime_for_dynamic_tables.sql`
5. `supabase/migrations/20260429124500_bootstrap_first_admin.sql`
6. `supabase/migrations/20260429143000_admin_access_management.sql`

Those SQL files create:

- `user_roles`
- `profiles`
- `team`
- `therapists`
- `messages`
- `notifications`
- `newsletter`
- `public-assets` storage bucket
- policies and seed data

### Step C. Enable the first admin user

You have two ways to create the first admin.

#### Option 1: Use the built-in first-admin button

1. Start the app locally.
2. Open `/auth`.
3. Create an account.
4. If signup logs you in immediately, you will land on `/admin/access`.
5. On the non-admin state of the Admin Access page, click `Claim first admin access`.

This only works when the project has no admin yet. After the first admin exists, the button stops working.

#### Option 2: Sign up through the app and assign the role manually

1. Start the app locally.
2. Open `/auth`.
3. Create an account with email and password.
4. Copy the displayed user ID from `/admin/access`.
5. Run this SQL in Supabase:

```sql
insert into public.user_roles (user_id, role)
values ('PASTE_USER_ID_HERE', 'admin')
on conflict (user_id, role) do nothing;
```

#### Option 3: Create the user in Supabase Auth first

1. Create a user in Supabase Authentication.
2. Copy that user's UUID.
3. Run the same SQL:

```sql
insert into public.user_roles (user_id, role)
values ('PASTE_USER_ID_HERE', 'admin')
on conflict (user_id, role) do nothing;
```

### Step D. Confirm storage exists

The migrations create a public storage bucket named `public-assets`. If the bucket is missing for any reason, create it manually with:

- Bucket name: `public-assets`
- Public bucket: enabled

### Step E. Realtime requirement

The last migration adds the dynamic tables to Supabase Realtime. If you ever need to do it manually, these are the SQL commands:

```sql
alter publication supabase_realtime add table public.team;
alter publication supabase_realtime add table public.therapists;
alter publication supabase_realtime add table public.newsletter;
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.messages;
```

If any command says the table already exists in the publication, that is fine.

## Content and placeholder values to update

The file `src/lib/siteConfig.ts` contains the easiest values to swap before demo or delivery:

- email address
- phone number
- WhatsApp number
- office location
- Google Form URL

Current placeholders still present by design:

- WhatsApp number is a demo number
- Phone number is a demo number
- Google Form URL is not configured yet

## Main database tables

### `team`

- Stores About page team cards
- Used by public About page and admin Team page

### `therapists`

- Stores therapist profile content
- Used by public Therapists page and admin Therapists page

### `newsletter`

- Stores one banner image path
- Used by Home page and admin Newsletter page

### `notifications`

- Stores site-wide announcements
- Used by the public notification bar and admin Notifications page

### `messages`

- Stores contact form submissions
- Used by Contact page and admin Messages page

### `user_roles`

- Stores admin permissions
- Used by protected admin actions and the Admin Access page

### Admin approval workflow

1. Anyone can sign up at `/auth`.
2. Existing admins sign in at `/auth`.
3. Existing admins open `/admin/access`.
4. They grant or revoke admin access there, without touching SQL.
5. When approving a user, they can either keep it private or publish a public site notification from the same approval dialog.

## Recommended demo flow for a teacher

1. Open the home page and scroll through the public sections.
2. Open the About page and show that team members are database-driven.
3. Open the Therapists page and show dynamic long-form profiles.
4. Open the Contact page and submit a message.
5. Open `/admin` directly to show the dashboard and quick-action cards.
6. In demo mode, use the reset button if you want to restart from a clean seeded state.
7. Sign in at `/auth` with `admin@scholarfy.demo / demo123` if you want to test approvals.
8. Open `/admin/access` and show how an admin account can approve another user.

## Commands

```bash
npm run dev
npm run build
npm run test
npm run lint
```

## Known limitations

- The backend is Supabase-based, not Firebase-based.
- Demo mode uses browser storage, so it is not a secure production backend.
- Google Form integration still needs the real form URL.
- Demo phone and WhatsApp values still need to be replaced with real contact details.
- Research Journal is intentionally still a "Coming Soon" page.

## Extra tracking

See `PROJECT_TRACKER.md` for the work log, bugs fixed, and what changed in this pass.
