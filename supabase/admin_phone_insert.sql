/*
Name: Rupinder Kaur
Date: December 4, 2026
File: supabase/admin_phone_insert.sql

This migration restricts phone inserts to MobiStore administrators.
It uses the signed-in user's ID and the new phone row as inputs.
It replaces the original insert policy and checks the admins table.
After the migration, only admins can insert phones under their own user ID.
*/

begin;

drop policy if exists "Logged-in users can add phones" on public.phones;
drop policy if exists "Admins can add phones" on public.phones;

create policy "Admins can add phones"
on public.phones
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.admins
    where admins.user_id = (select auth.uid())
  )
);

commit;