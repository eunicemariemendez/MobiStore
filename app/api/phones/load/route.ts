/* 
  Author: Eunice Marie Mendez
  Date: November 28, 2026
  Program: MobiStore – loading phones from MobileAPI.dev
 
  Description: This route brings phones from MobileAPI.dev into our phones
  table. First I check the name with Zod, then I fetch MobileAPI.dev's search
  and make sure it worked. I use .map to turn each phone it sends back into a
  row for our table, keeping only the fields we need, then save them all at
  once. Price and stock start at 0, and an admin sets them later with the
  phone form.
 
  Input: A POST request with a name in the body, like { "name": "Galaxy S25"
  }, the admin's login token, and our MobileAPI key from .env.local.
 
  Output: The saved phones as JSON (201), or an error with 400, 502 or 500.
*/

import { supabaseFor } from "@/lib/supabase";
import { loadSchema } from "@/schemas/phone";

// ===== What MobileAPI.dev sends back =====
// I only listed the fields we actually use.
interface Device {
  name: string;
  manufacturer_name: string;
  release_date: string;
  image_url: string;
  storage: string;
  display?: { size: string };
  platform?: { chipset: string };
}

interface SearchResponse {
  results: Device[];
}

const API =
  "https://api.mobileapi.dev/devices/search/?limit=30&key=" +
  process.env.MOBILEAPI_KEY +
  "&name=";

// ===== POST /api/phones/load: load phones by name =====
// Checks the name first, then does the three steps below.
export const POST = async (request: Request) => {
  const body = await request.json().catch(() => null);
  if (body === null) {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const result = loadSchema.safeParse(body);

  if (!result.success) {
    return Response.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  // ----- Step 1: search MobileAPI.dev -----
  const response = await fetch(API + encodeURIComponent(result.data.name));

  if (!response.ok) {
    return Response.json(
      { error: "MobileAPI.dev answered " + response.status + "." },
      { status: 502 },
    );
  }

  const data: SearchResponse = await response.json();

  // ----- Step 2: turn each phone into a row for our table -----
  const rows = (data.results ?? []).map((device) => ({
    name: device.name,
    brand: device.manufacturer_name,
    price: 0,
    stock: 0,
    size: device.display?.size ?? "",
    specs: (device.platform?.chipset ?? "") + ", " + device.storage,
    release_date: device.release_date,
    image_url: device.image_url,
  }));

  if (rows.length === 0) {
    return Response.json([], { status: 200 });
  }

  // ----- Step 3: save them all to Supabase -----
  const { data: saved, error } = await supabaseFor(request)
    .from("phones")
    .insert(rows)
    .select();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(saved, { status: 201 });
};
