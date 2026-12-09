# BreadManager

An app to manage the coffee shop's bread: inventory counts, orders to providers, and reports.
Built with Next.js (an installable web app, or PWA) and Supabase.

The codebase, database and docs are in English. The app's screens are in Spanish for the staff.

## Batches

| Batch | Scope | Status |
| --- | --- | --- |
| 1. Base | Database, login and roles, bread and provider catalog with prices | Done |
| 2. Counts | 12:00 and 19:30 count form and status dashboard | Pending |
| 3. Reminders | Push reminder at count time and escalating alerts | Pending |
| 4. Orders | Daily suggested order, manager approval, send by WhatsApp | Pending |
| 5. Receiving and payments | Pay on delivery and weekly reconciliation | Pending |
| 6. Reports | Sales and waste | Pending |

## Setup

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com), sign in and create a new project (the free plan is enough).
Write down the **database password** you choose; you only need it for option B below.

### 2. Create the tables and load the initial data

There are two ways. **Option A is the simplest.**

**Option A: in the browser (SQL Editor)**

1. Open [supabase.com/dashboard](https://supabase.com/dashboard) and select your project.
2. In the left menu, click **SQL Editor**.
3. Click **New query** (or the **+** button) to open an empty query.
4. On your computer, open `supabase/migrations/20261209000000_batch1_base.sql` in any editor
   (VS Code, TextEdit), select everything and copy it.
5. Paste it into the Supabase editor and click **Run** (or Cmd + Enter).
   It should say **Success. No rows returned**. This creates the tables, roles and permissions.
6. Open another empty query with **New query**.
7. Copy everything in `supabase/seed.sql`, paste it and click **Run**.
   This creates the branch and the 7 providers.
8. To check it worked, open **Table Editor** in the left menu: the `providers` table should have
   7 rows and `branches` should have 1 row.

Run each file **once**, in that order. Running the migration a second time fails with errors saying
the types or tables already exist; that's harmless, they were already created.

**Option B: from the terminal (Supabase CLI)**

You need your project's *Project ref*: it's the code in the dashboard URL
(`supabase.com/dashboard/project/<project-ref>`), also shown in **Project Settings > General**.
You also need the database password from step 1.

```bash
npx supabase login                               # opens the browser to sign in
npx supabase init                                # creates supabase/config.toml (answer "N" to the questions)
npx supabase link --project-ref <project-ref>    # asks for the database password
npx supabase db push --remote --include-seed     # applies the migration, then seed.sql
```

Then check the tables in **Table Editor** as in step 8 of option A.

### 3. Configure environment variables

Copy `.env.example` to `.env.local` and fill in two values:

| Variable | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<project-ref>.supabase.co`, where `<project-ref>` is the code in your dashboard URL. Also shown as **Project URL** in **Project Settings > Data API**, or under the **Connect** button. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | **Project Settings > API Keys**, the key that starts with `sb_publishable_`. |

### 4. Install and run

```bash
npm install
npm run dev
```

### 5. Create the owner account

Open http://localhost:3000 and create your account. **The first account becomes the owner.**
Later accounts start as staff, and the owner assigns their role in **Equipo** (Team).

If email confirmation is enabled in Supabase (**Authentication > Providers > Email**), each person
must confirm their email before signing in.

## Roles

| Role | In the app | Can |
| --- | --- | --- |
| `staff` | Personal | View the catalog (and, from batch 2, submit counts) |
| `manager` | Gerente | Edit breads, providers and prices |
| `owner` | Dueño | Everything above, plus assign roles |

Permissions are enforced in the database with row level security (RLS), not only in the UI.

## Provider rules

- **`scheduled`**: delivers on fixed days; the order must arrive a set number of hours before
  the delivery (Nuup 48 h, P23 24 h).
- **`anytime`**: order at any time; delivery takes a set number of hours
  (Tía, Mariana and Ana Paty 24 h; Ana Torre 48 h; Share the Joy 2 to 3 days, planned as 72 h).

Prices are stored with a start date (`valid_from`), so changing a price keeps the history.

## Project structure

| Path | What it holds |
| --- | --- |
| `supabase/migrations/` | Database schema, one file per batch |
| `supabase/seed.sql` | Initial branch and providers |
| `src/app/login/` | Sign in and sign up |
| `src/app/(app)/` | Signed-in screens: home, `breads`, `providers`, `team` |
| `src/lib/` | Supabase clients, auth helpers, shared types and Spanish labels |
| `src/proxy.ts` | Refreshes the session and redirects signed-out users to `/login` |

## Hosting

Vercel (the Pro plan for commercial use) or Cloudflare. Set the same two environment variables there.
