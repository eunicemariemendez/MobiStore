/*
Author: Eunice Marie Mendez
Date: November 27, 2026
Program: MobiStore – phones API (get all phones, add a phone)

Description: This is the main API route for our phones. For GET, I ask
  Supabase for every phone and sort them by name. For POST, I check the new
  phone with my Zod rules first, and if it's good I save it to the phones
  table. Everything uses await, so the server can keep handling other people
  while it waits.

Input: A GET request to see all the phones, or a POST request with a new
  phone in the body and the person's login token.

Output: JSON: the list of phones, the new phone with its id (201), or an
  error message with 400 or 500.
*/

import { requireAdmin } from "@/lib/requireAdmin";
import { supabase, supabaseFor } from "../../../lib/supabase";
import { phoneSchema } from "../../../schemas/phone";

//get every phone from api
export const GET = async () => {
  const { data, error } = await supabase
    .from("phones")
    .select("*")
    .order("name");

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(data);
};

//add a new phone
export const POST = async (request: Request) => {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const body = await request.json().catch(() => null);
  if (body === null) {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const result = phoneSchema.safeParse(body);

  if (!result.success) {
    return Response.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  const { data, error } = await supabaseFor(request)
    .from("phones")
    .insert(result.data)
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(data, { status: 201 });
};
