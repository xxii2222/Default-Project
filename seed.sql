-- ============================================================================
-- Preview seed data
--
-- Three demo accounts (password for all: Demo1234!)
--   maya.chen@northgate.edu     student
--   jordan.reyes@northgate.edu  student
--   priya.nair@northgate.edu    admin
--
-- The requests below are intentionally illustrative. Run this file once after
-- the schema migration (the CLI does not run seeds on `supabase db push`).
-- It is safe to run again: every insert is keyed by a fixed UUID.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Auth users + identities
-- Profiles are created by the on_auth_user_created trigger.
-- ---------------------------------------------------------------------------
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, confirmation_token, recovery_token,
  email_change_token_new, email_change,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
values
  (
    '00000000-0000-0000-0000-000000000000',
    '11111111-1111-4111-8111-111111111111',
    'authenticated', 'authenticated',
    'maya.chen@northgate.edu',
    crypt('Demo1234!', gen_salt('bf')),
    now(), '', '', '', '',
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Maya Chen"}',
    now() - interval '240 days', now()
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '22222222-2222-4222-8222-222222222222',
    'authenticated', 'authenticated',
    'jordan.reyes@northgate.edu',
    crypt('Demo1234!', gen_salt('bf')),
    now(), '', '', '', '',
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Jordan Reyes"}',
    now() - interval '200 days', now()
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '99999999-9999-4999-8999-999999999999',
    'authenticated', 'authenticated',
    'priya.nair@northgate.edu',
    crypt('Demo1234!', gen_salt('bf')),
    now(), '', '', '', '',
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Priya Nair"}',
    now() - interval '400 days', now()
  )
on conflict (id) do nothing;

insert into auth.identities (
  id, user_id, provider_id, identity_data, provider,
  last_sign_in_at, created_at, updated_at
)
select
  gen_random_uuid(),
  u.id,
  u.id::text,
  jsonb_build_object(
    'sub', u.id::text,
    'email', u.email,
    'email_verified', true
  ),
  'email',
  now(), now(), now()
from auth.users u
where u.id in (
  '11111111-1111-4111-8111-111111111111',
  '22222222-2222-4222-8222-222222222222',
  '99999999-9999-4999-8999-999999999999'
)
on conflict do nothing;

-- Make sure profiles exist even if the trigger was added after the users.
insert into public.profiles (id, email, full_name, role)
values
  ('11111111-1111-4111-8111-111111111111', 'maya.chen@northgate.edu', 'Maya Chen', 'student'),
  ('22222222-2222-4222-8222-222222222222', 'jordan.reyes@northgate.edu', 'Jordan Reyes', 'student'),
  ('99999999-9999-4999-8999-999999999999', 'priya.nair@northgate.edu', 'Priya Nair', 'admin')
on conflict (id) do update
  set email = excluded.email,
      full_name = excluded.full_name,
      role = excluded.role;

-- ---------------------------------------------------------------------------
-- Requests
-- Triggers are disabled for the insert so the seeded timeline below is the
-- exact history shown in the interface.
-- ---------------------------------------------------------------------------
alter table public.support_requests disable trigger user;

insert into public.support_requests (
  id, reference, owner_id, category, subject, description, status,
  created_at, updated_at, resolved_at, last_status_change_at
)
values
  (
    'a0000000-0000-4000-8000-000000001045',
    'SR-1045',
    '11111111-1111-4111-8111-111111111111',
    'accessibility',
    'Exam accommodations for December finals',
    'I''m registered with the accessibility office for extended time (1.5x) and a quiet room. Two of my final exams are scheduled in the same day and I''d like to confirm the room booking before the study period starts. Could you check that the accommodation letters reached my instructors?',
    'submitted',
    now() - interval '35 minutes',
    now() - interval '35 minutes',
    null,
    now() - interval '35 minutes'
  ),
  (
    'a0000000-0000-4000-8000-000000001042',
    'SR-1042',
    '11111111-1111-4111-8111-111111111111',
    'academic',
    'Incomplete grade in CS 210 is still showing',
    'My CS 210 grade still shows as an incomplete on the student portal even though I submitted the missing problem set on 2 December. My instructor said they would update it last week. This is blocking my registration for CS 310 next term, so I''d appreciate help confirming what the department still needs.',
    'waiting_on_student',
    now() - interval '2 days',
    now() - interval '1 hour',
    null,
    now() - interval '2 hours'
  ),
  (
    'a0000000-0000-4000-8000-000000001038',
    'SR-1038',
    '11111111-1111-4111-8111-111111111111',
    'financial_aid',
    'Tuition payment not reflecting on my account',
    'I paid $2,450 towards my winter term tuition on 3 December by bank transfer. My bank shows the payment completed but the student account still shows the full balance and I''ve received a reminder email. Can you check whether the payment is being matched to my student ID?',
    'in_review',
    now() - interval '1 day',
    now() - interval '7 hours',
    null,
    now() - interval '7 hours'
  ),
  (
    'a0000000-0000-4000-8000-000000001029',
    'SR-1029',
    '11111111-1111-4111-8111-111111111111',
    'it',
    'Cannot connect to residence hall Wi-Fi',
    'My laptop won''t stay connected to the North Hall network. It connects for a few minutes and then drops, and other devices on the same floor seem fine. I''ve already forgotten and re-added the network, and restarted the laptop twice.',
    'resolved',
    now() - interval '6 days',
    now() - interval '4 days',
    now() - interval '4 days',
    now() - interval '4 days'
  ),
  (
    'a0000000-0000-4000-8000-000000001017',
    'SR-1017',
    '11111111-1111-4111-8111-111111111111',
    'enrollment',
    'Course registration hold on my account',
    'There is an advising hold on my account that stops me from registering for winter classes. I completed my advising appointment in October, so I think the hold was not cleared afterwards. My registration window opens on Monday.',
    'resolved',
    now() - interval '15 days',
    now() - interval '13 days 23 hours',
    now() - interval '13 days 23 hours',
    now() - interval '13 days 23 hours'
  ),
  (
    'a0000000-0000-4000-8000-000000001044',
    'SR-1044',
    '22222222-2222-4222-8222-222222222222',
    'housing',
    'Requesting a room change for winter term',
    'My roommate and I have not been able to resolve a recurring noise issue in our suite. We''ve spoken with the resident adviser twice. I''d like to request a room change for the start of winter term if a space is available in another building.',
    'in_review',
    now() - interval '6 hours',
    now() - interval '3 hours',
    null,
    now() - interval '3 hours'
  ),
  (
    'a0000000-0000-4000-8000-000000001041',
    'SR-1041',
    '22222222-2222-4222-8222-222222222222',
    'financial_aid',
    'Missing scholarship disbursement',
    'The sustainability scholarship I was awarded for this year hasn''t appeared in my account. The award letter says funds are released at the start of the term. I''ve attached the letter to my financial aid file, but I can send it again if needed.',
    'waiting_on_student',
    now() - interval '3 days',
    now() - interval '23 hours',
    null,
    now() - interval '23 hours'
  ),
  (
    'a0000000-0000-4000-8000-000000001033',
    'SR-1033',
    '22222222-2222-4222-8222-222222222222',
    'enrollment',
    'Change of major paperwork',
    'I''d like to move from Environmental Science to the Environmental Studies programme starting next term. I''ve completed the change-of-major form with my adviser but I''m not sure whether it was submitted to the registrar''s office or whether I need to do anything else.',
    'resolved',
    now() - interval '11 days',
    now() - interval '8 days 23 hours',
    now() - interval '8 days 23 hours',
    now() - interval '8 days 23 hours'
  )
on conflict (id) do nothing;

alter table public.support_requests enable trigger user;

-- ---------------------------------------------------------------------------
-- Timeline
-- ---------------------------------------------------------------------------
insert into public.request_updates (
  id, request_id, author_id, body, kind, old_status, new_status,
  is_internal, created_at
)
values
  -- SR-1045 ---------------------------------------------------------------
  ('c0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000001045',
   '11111111-1111-4111-8111-111111111111', 'Request submitted', 'status_change',
   null, 'submitted', false, now() - interval '35 minutes'),

  -- SR-1042 ---------------------------------------------------------------
  ('c0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000001042',
   '11111111-1111-4111-8111-111111111111', 'Request submitted', 'status_change',
   null, 'submitted', false, now() - interval '2 days'),
  ('c0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000001042',
   '99999999-9999-4999-8999-999999999999',
   $text$Hi Maya — thanks for flagging this. I've asked the CS department to confirm whether the problem set was received. In the meantime, could you reply with the name of your instructor and the email address you used to send the submission?$text$,
   'message', null, null, false, now() - interval '30 hours'),
  ('c0000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000001042',
   '99999999-9999-4999-8999-999999999999', 'Status changed to In review', 'status_change',
   'submitted', 'in_review', false, now() - interval '29 hours 59 minutes'),
  ('c0000000-0000-4000-8000-000000000005', 'a0000000-0000-4000-8000-000000001042',
   '99999999-9999-4999-8999-999999999999', 'Status changed to Waiting on student', 'status_change',
   'in_review', 'waiting_on_student', false, now() - interval '2 hours'),
  ('c0000000-0000-4000-8000-000000000006', 'a0000000-0000-4000-8000-000000001042',
   '99999999-9999-4999-8999-999999999999',
   $text$We've contacted the department and they're checking the grade submission. To move this along, please confirm your instructor's email address and attach the submission receipt if you have one.$text$,
   'message', null, null, false, now() - interval '1 hour 59 minutes'),
  ('c0000000-0000-4000-8000-000000000007', 'a0000000-0000-4000-8000-000000001042',
   '99999999-9999-4999-8999-999999999999',
   $text$Internal: department admin confirmed the form was received on Monday; grade change is pending the instructor's signature.$text$,
   'message', null, null, true, now() - interval '1 hour'),

  -- SR-1038 ---------------------------------------------------------------
  ('c0000000-0000-4000-8000-000000000008', 'a0000000-0000-4000-8000-000000001038',
   '11111111-1111-4111-8111-111111111111', 'Request submitted', 'status_change',
   null, 'submitted', false, now() - interval '1 day'),
  ('c0000000-0000-4000-8000-000000000009', 'a0000000-0000-4000-8000-000000001038',
   '99999999-9999-4999-8999-999999999999',
   $text$Thanks for the details, Maya. I can see the incoming transfer reference on your account and I've asked the finance office to match it to your student ID. No action needed from you while we check.$text$,
   'message', null, null, false, now() - interval '7 hours 30 minutes'),
  ('c0000000-0000-4000-8000-000000000010', 'a0000000-0000-4000-8000-000000001038',
   '99999999-9999-4999-8999-999999999999', 'Status changed to In review', 'status_change',
   'submitted', 'in_review', false, now() - interval '7 hours'),

  -- SR-1029 ---------------------------------------------------------------
  ('c0000000-0000-4000-8000-000000000011', 'a0000000-0000-4000-8000-000000001029',
   '11111111-1111-4111-8111-111111111111', 'Request submitted', 'status_change',
   null, 'submitted', false, now() - interval '6 days'),
  ('c0000000-0000-4000-8000-000000000012', 'a0000000-0000-4000-8000-000000001029',
   '99999999-9999-4999-8999-999999999999',
   $text$Thanks for reporting this. A controller on the second floor was restarting overnight. I've pushed a firmware update to it — please forget the network, reconnect, and let us know if the drops continue.$text$,
   'message', null, null, false, now() - interval '5 days'),
  ('c0000000-0000-4000-8000-000000000013', 'a0000000-0000-4000-8000-000000001029',
   '99999999-9999-4999-8999-999999999999', 'Status changed to Resolved', 'status_change',
   'in_review', 'resolved', false, now() - interval '4 days'),

  -- SR-1017 ---------------------------------------------------------------
  ('c0000000-0000-4000-8000-000000000014', 'a0000000-0000-4000-8000-000000001017',
   '11111111-1111-4111-8111-111111111111', 'Request submitted', 'status_change',
   null, 'submitted', false, now() - interval '15 days'),
  ('c0000000-0000-4000-8000-000000000015', 'a0000000-0000-4000-8000-000000001017',
   '99999999-9999-4999-8999-999999999999',
   $text$I checked with your adviser and the advising hold has now been cleared. You should be able to register when your window opens on Monday.$text$,
   'message', null, null, false, now() - interval '14 days'),
  ('c0000000-0000-4000-8000-000000000016', 'a0000000-0000-4000-8000-000000001017',
   '99999999-9999-4999-8999-999999999999', 'Status changed to Resolved', 'status_change',
   'in_review', 'resolved', false, now() - interval '13 days 23 hours'),

  -- SR-1044 ---------------------------------------------------------------
  ('c0000000-0000-4000-8000-000000000017', 'a0000000-0000-4000-8000-000000001044',
   '22222222-2222-4222-8222-222222222222', 'Request submitted', 'status_change',
   null, 'submitted', false, now() - interval '6 hours'),
  ('c0000000-0000-4000-8000-000000000018', 'a0000000-0000-4000-8000-000000001044',
   '99999999-9999-4999-8999-999999999999',
   $text$Hi Jordan — I'm sorry the situation has been difficult. I've asked the residence life coordinator to check availability in the other halls. We'll come back to you with options before the end of the week.$text$,
   'message', null, null, false, now() - interval '4 hours'),
  ('c0000000-0000-4000-8000-000000000019', 'a0000000-0000-4000-8000-000000001044',
   '99999999-9999-4999-8999-999999999999', 'Status changed to In review', 'status_change',
   'submitted', 'in_review', false, now() - interval '3 hours'),

  -- SR-1041 ---------------------------------------------------------------
  ('c0000000-0000-4000-8000-000000000020', 'a0000000-0000-4000-8000-000000001041',
   '22222222-2222-4222-8222-222222222222', 'Request submitted', 'status_change',
   null, 'submitted', false, now() - interval '3 days'),
  ('c0000000-0000-4000-8000-000000000021', 'a0000000-0000-4000-8000-000000001041',
   '99999999-9999-4999-8999-999999999999',
   $text$I can see the award on your record but the disbursement hasn't been released. Could you confirm your current bank details in the payment portal and reply here once that's done?$text$,
   'message', null, null, false, now() - interval '1 day'),
  ('c0000000-0000-4000-8000-000000000022', 'a0000000-0000-4000-8000-000000001041',
   '99999999-9999-4999-8999-999999999999', 'Status changed to Waiting on student', 'status_change',
   'in_review', 'waiting_on_student', false, now() - interval '23 hours'),

  -- SR-1033 ---------------------------------------------------------------
  ('c0000000-0000-4000-8000-000000000023', 'a0000000-0000-4000-8000-000000001033',
   '22222222-2222-4222-8222-222222222222', 'Request submitted', 'status_change',
   null, 'submitted', false, now() - interval '11 days'),
  ('c0000000-0000-4000-8000-000000000024', 'a0000000-0000-4000-8000-000000001033',
   '99999999-9999-4999-8999-999999999999',
   $text$Your change of major has been processed by the registrar. You'll see the new programme on your record within 24 hours and your adviser has been notified.$text$,
   'message', null, null, false, now() - interval '9 days'),
  ('c0000000-0000-4000-8000-000000000025', 'a0000000-0000-4000-8000-000000001033',
   '99999999-9999-4999-8999-999999999999', 'Status changed to Resolved', 'status_change',
   'in_review', 'resolved', false, now() - interval '8 days 23 hours')
on conflict (id) do nothing;

-- The seeded references end at SR-1045; new requests continue from SR-1046.
select setval('public.support_request_ref_seq', 1045, true);
