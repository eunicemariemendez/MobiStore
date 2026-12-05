/*
Author: Eunice Marie Mendez
Date: November 28, 2026
Program: MobiStore – phones API for searching by name

Description: This route finds the phones whose name has the search text in
  it. It reads the text from the address the same way as [id], then ask Supabase
  for every phone whose name contains it, ignoring capital letters, sorted by
  name. The search box just adds whatever the person typed to the end of the
  address.

Input: The search text at the end of the address, like /api/phones/search/pix.

Output: A JSON list of the phones that match (empty if nothing matches), or
  an error with 500.
*/

import { supabase } from "../../../../../lib/supabase";

interface RouteProps {
  params: Promise<{ name: string }>;
}

//find phone by name
export const GET = async (request: Request, { params }: RouteProps) => {
  const { name } = await params;

  const { data, error } = await supabase
    .from("phones")
    .select("*")
    .ilike("name", "%" + name + "%")
    .order("name");

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(data);
};
