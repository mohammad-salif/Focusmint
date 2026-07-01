-- Sample data for study-timer
-- Run in the Supabase SQL editor after applying the schema in supabase-schema.sql

-- Create 3 users
insert into public.users (id, username, avatar_url)
values
  (gen_random_uuid(), 'alice', null),
  (gen_random_uuid(), 'bob', null),
  (gen_random_uuid(), 'carol', null);

-- Active sessions (no stopped_at and status='active')
insert into public.study_sessions (user_id, subject, started_at, status)
select u.id, v.subject, now() - (v.mins || ' minutes')::interval, 'active'
from public.users u
cross join (values ('Math', 10), ('Coding', 5), ('Reading', 20)) as v(subject, mins)
where u.username in ('alice', 'bob', 'carol')
limit 3;

-- Completed session example
insert into public.study_sessions (user_id, subject, started_at, stopped_at, status, duration_seconds)
select id, 'Review', now() - interval '40 minutes', now() - interval '15 minutes', 'completed', 25*60
from public.users
where username = 'alice'
limit 1;
