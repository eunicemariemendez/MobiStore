/*
Author: Eunice Marie Mendez
Date: November 28, 2026
Program: MobiStore – phones API for one phone (get, update, delete)

Description: This route works on one phone, picked by the id at the end of
  the address, like /api/phones/3. GET gets the phone, PUT replaces all of its
  fields, PATCH only changes the price or stock, and DELETE removes it. PUT
  and PATCH check the body with my Zod rules first. Only admins can change or
  delete, so if anyone else tries, the database changes 0 rows and I send back
  404.

Input: The id from the address, and for PUT and PATCH, a JSON body with the
  new info and the person's login token.

Output: JSON: the phone, a "Deleted." message, or an error with 400, 404 or
  500.
*/

import { supabase, supabaseFor } from "../../../../lib/supabase";
import { phoneSchema, stockSchema } from "@/schemas/phone";

interface RouteProps {
  params: Promise<{ id: string }>;
}

const NOT_FOUND = "No phone with that id, or you are not allowed to change it.";

//get one phone
export const GET = async (request: Request, { params }: RouteProps) => {
  const { id } = await params;
  const { data, error } = await supabase
    .from("phones")
    .select("*")
    .eq("id", Number(id));

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  if (data.length == 0) {
    return Response.json({ error: "No phone with that id" }, { status: 404 });
  }

  return Response.json(data[0]);
};

//update the whole phone
export const PUT = async (request: Request, { params }: RouteProps) => {
  const { id } = await params;
  const body = await request.json();
  const result = phoneSchema.safeParse(body);

  if (!result.success) {
    return Response.json(
      {
        error: result.error.issues[0].message,
      },
      { status: 400 },
    );
  }

  const { data, error } = await supabaseFor(request)
    .from("phones")
    .update(result.data)
    .eq("id", Number(id))
    .select();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  if (data.length === 0) {
    return Response.json({ error: NOT_FOUND }, { status: 404 });
  }

  return Response.json(data[0]);
};

//update just the price or stock
export const PATCH = async (request: Request, { params }: RouteProps) => {
  const { id } = await params;
  const body = await request.json();
  const result = stockSchema.safeParse(body);

  if (!result.success) {
    return Response.json(
      {
        error: result.error.issues[0].message,
      },
      { status: 400 },
    );
  }

  const { data, error } = await supabaseFor(request)
    .from("phones")
    .update(result.data)
    .eq("id", Number(id))
    .select();
  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  if (data.length === 0) {
    return Response.json({ error: NOT_FOUND }, { status: 404 });
  }

  return Response.json(data[0]);
};

//remove the phone
export const DELETE = async (request: Request, { params }: RouteProps) => {
  const { id } = await params;

  const { data, error } = await supabaseFor(request)
    .from("phones")
    .delete()
    .eq("id", Number(id))
    .select();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  if (data.length === 0) {
    return Response.json({ error: NOT_FOUND }, { status: 404 });
  }

  return Response.json({ message: "Deleted." });
};
