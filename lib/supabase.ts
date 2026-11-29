/*
Author: Eunice Marie Mendez
Date: November 25, 2026
Program: MobiStore – connecting to Supabase

 
Description: This file connects our app to the Supabase database. It makes
  one connection when the app starts, and every other file uses that same one.
  I also made supabaseFor, which passes the logged-in person's token along to
  Supabase so the database knows who is adding, editing or deleting.

Input: Our project URL and publishable key from .env.local, and for
  supabaseFor, the request coming in.

Output: The supabase connection, and supabaseFor, which gives back a
  connection that knows who's logged in.
*/

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

//the connection to the app shares
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

//the page sents it login otken with the fetch, and passes it to supabase
export const supabaseFor = (request: Request) => {
  const token = request.headers.get("Authorization");
  if (!token) {
    //nobody logged in, so just the normal connection
    return supabase;
  } else {
    //someone logged in, so make the connection
    return createClient(SUPABASE_URL, SUPABASE_KEY, {
      global: { headers: { Authorization: token } },
    });
  }
};
