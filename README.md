# Northgate Student Support Portal

A support request portal for students and the student-support team. Students
raise requests and follow the conversation; staff triage a searchable queue,
change statuses and leave internal notes.

Built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS 4** and
**Supabase** (Auth, Postgres, Row-Level Security).

## Preview mode

The app runs without any configuration. When Supabase environment variables are
missing it uses an in-memory sample dataset and shows a “Preview data” banner.
Changes stay in the server process for the session, so you can move between
accounts and see updates appear — nothing is persisted to disk.

| Account | Email | Role |
| --- | --- | --- |
| Maya Chen | `maya.chen@northgate.edu` | Student |
| Jordan Reyes | `jordan.reyes@northgate.edu` | Student |
| Priya Nair | `priya.nair@northgate.edu` | Admin |

Password for all three: `Demo1234!`

These accounts also exist in the connected Supabase project (seeded with sample
requests), so the same credentials work with real auth. The one-click account
shortcuts only appear while the app is in preview mode.

```bash
npm.cmd install
npm.cmd run dev
```

> On Windows PowerShell, use `npm.cmd` rather than `npm`, and run commands
> separately rather than joining them with `&&`.

## Screens

- `/sign-in`, `/sign-up` — email/password auth, with preview account shortcuts.
- `/dashboard` — student overview: open requests, items waiting on the student,
  resolved history, latest activity.
- `/requests/new` — category picker, subject, description and response-time
  guidance; `?category=financial_aid` pre-selects a category.
- `/requests/[id]` — student request status: stepper, full description,
  conversation timeline, reply composer. Replying while the request is
  “Waiting on student” moves it back to “In review”.
- `/admin` — support queue with counts, search (subject, reference, student,
  email), status tabs, category filter and sort; mobile-friendly list.
- `/admin/requests/[id]` — admin detail: student context, timeline including
  internal notes, status control and an update composer that can post a public
  reply, an internal note and/or change status in one step.

## Architecture

```
app/
  (auth)/sign-in, sign-up      auth screens
  (portal)/dashboard           student overview
  (portal)/requests            new + detail
  (portal)/admin               queue + detail (admin-only layout)
  actions/                     server actions (auth, requests)
  auth/callback                Supabase email/OAuth code exchange
components/                    UI primitives and feature components
lib/
  data.ts                      data access, branches preview vs Supabase
  demo.ts                      in-memory sample store
  auth.ts                      requireViewer / requireStudent / requireAdmin
  supabase/                    env detection + server client
proxy.ts                       session refresh + optimistic route protection
supabase/
  migrations/                  schema, triggers, grants, RLS
  seed.sql                     demo users + sample threads
  config.toml                  local CLI configuration
```

Auth and authorization are checked twice: `proxy.ts` refreshes the Supabase
session and redirects obvious unauthenticated/unauthorised navigation, while
every page and server action re-checks the viewer. The database is the real
boundary — RLS applies even if someone calls the API directly.

## Connecting Supabase

This repository is already wired to a hosted project (`qrarceqouvzsmxkkkdaa`,
`eu-central-1`). `.env.local` holds its URL and anon key. The steps below are the
ones to repeat for a fresh project.

1. Create a project (or use an existing one).
2. Copy `.env.example` to `.env.local` and set:

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon public key>
   ```

3. Apply the schema:

   ```bash
   npx.cmd supabase link --project-ref <project-ref>
   npm.cmd run db:push
   ```

   Or run `supabase/migrations/20261210090000_support_portal.sql` in the SQL
   editor.

4. Seed the demo accounts and threads by running `supabase/seed.sql` in the SQL
   editor (the CLI does not run seeds on `db push`).
5. **Authentication → Providers → Email**: disable “Confirm email” so the demo
   accounts can sign in immediately. Set the Site URL to your app origin and add
   `<origin>/auth/callback` to the redirect URLs.
6. Promote staff accounts by updating `profiles.role` to `admin`. New sign-ups
   always become students; the role is never read from client-supplied metadata.

Once the variables are present the preview banner disappears and the app reads
and writes real data.

## Database model

| Table | Purpose |
| --- | --- |
| `profiles` | One row per auth user: `full_name`, `email`, immutable-by-students `role`. |
| `support_requests` | Reference (`SR-1046`…), owner, category, subject, description, status, timestamps. |
| `request_updates` | Thread messages and status-change events, with `is_internal` for staff-only notes. |

Triggers keep the audit trail honest:

- new auth users get a student profile automatically;
- every new request gets a “Request submitted” event;
- status changes are logged by the database, and `resolved_at` is maintained;
- a student reply to a “Waiting on student” request returns it to “In review”;
- profiles cannot be re-owned, emails cannot be changed by students, and only
  admins can change roles.

### Row-Level Security

- **Students** read only their own profile, their own requests, and non-internal
  updates on those requests. They can insert requests (always as themselves,
  always `submitted`) and reply to their own open requests. They cannot change
  status, see internal notes, or read anyone else’s data.
- **Admins** (`profiles.role = 'admin'`, checked through `is_admin()`) read every
  profile, request and update, can update request status and post public updates
  or internal notes.
- Column-level grants back this up: students have no grant to write
  `support_requests.status` or set `request_updates.kind`.

## Checks

```bash
npm.cmd run typecheck
npm.cmd run build
```
