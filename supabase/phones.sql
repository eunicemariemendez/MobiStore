/*  Name: Eunice Marie Mendez
  Date: November 28, 2026
  Program: MobiStore – database setup (phones and admins tables)

  Description: This is the SQL I ran in Supabase to set up our database. It
  makes the phones table for every phone the store sells, and the admins table
  for the people who are admins. Then it lets the app use the tables, locks
  them with row level security, and adds the rules: anyone can see the phones,
  and only admins can add, edit or delete them.

  Input: This file, pasted into the Supabase SQL Editor and run once.

  Output: Two empty tables in Supabase, protected by those rules.
*/

-- Creates the admins table and the phones table with all their columns.

-- The list of admins. Each row is one admin's Supabase login id.
create table admins (
  user_id uuid primary key references auth.users
);

-- Every phone the store sells, one row each.
create table phones (
  id bigint generated always as identity primary key,
  name text not null,
  brand text not null,
  price numeric not null default 0,
  stock integer not null default 0,
  size text not null default '',
  specs text not null default '',
  release_date text not null default '',
  image_url text not null default '',
  user_id uuid references auth.users default auth.uid()
);

-- Every new table needs this, or the app gets "permission denied".
grant select on admins to authenticated;
grant select, insert, update, delete on phones to anon, authenticated;

-- After this, nobody can do anything until a rule below allows it.
alter table admins enable row level security;
alter table phones enable row level security;

-- Anyone can see phones. Only admins can add, edit or delete them.

-- People can only check if they themselves are an admin.
-- There's no insert rule on purpose, so nobody can make themselves an admin from the app.
create policy "Users can check if they are an admin" on admins
  for select to authenticated using (auth.uid() = user_id);

create policy "Anyone can read phones" on phones
  for select using (true);

create policy "Admins can add phones" on phones
  for insert to authenticated
  with check (exists (select 1 from admins where admins.user_id = auth.uid()));

create policy "Admins can change phones" on phones
  for update to authenticated
  using (exists (select 1 from admins where admins.user_id = auth.uid()));

create policy "Admins can remove phones" on phones
  for delete to authenticated
  using (exists (select 1 from admins where admins.user_id = auth.uid()));