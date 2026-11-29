/*
  Name: Eunice Marie Mendez
  Date: November 28, 2026
  Program: MobiStore – database setup (phones table and admins table)

  This is the SQL I ran in Supabase to set up our database. The input is just
  this file, which I paste into the SQL Editor and run once. It makes two
  tables: phones, which holds every phone the store sells, and admins, which
  is the list of people who are admins (Supabase already keeps the user
  accounts for us). Then it gives the app permission to use the tables, turns
  on row level security, and adds the rules for who can do what. Anyone can
  see the phones, logged-in users can add one, and only admins can edit or
  delete. The output is two empty tables that are locked down by those rules.
*/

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

--letting the app use the tables 
grant select on admins to authenticated;
grant select, insert, update, delete on phones to anon, authenticated;

-- locking the tables (row level security)
alter table admins enable row level security;
alter table phones enable row level security;

--  the rules for who can do what 

-- People can only check if they themselves are an admin.
-- There's no insert rule on purpose, so nobody can make themselves an admin from the app.
create policy "Users can check if they are an admin" on admins
  for select to authenticated using (auth.uid() = user_id);

create policy "Anyone can read phones" on phones
  for select using (true);

create policy "Logged-in users can add phones" on phones
  for insert to authenticated with check (auth.uid() = user_id);

create policy "Admins can change phones" on phones
  for update to authenticated
  using (exists (select 1 from admins where admins.user_id = auth.uid()));

create policy "Admins can remove phones" on phones
  for delete to authenticated
  using (exists (select 1 from admins where admins.user_id = auth.uid()));