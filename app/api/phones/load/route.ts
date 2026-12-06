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

import { requireAdmin } from "@/lib/requireAdmin";
import { supabaseFor } from "@/lib/supabase";
import { loadSchema } from "@/schemas/phone";

// ===== What MobileAPI.dev sends back =====
// Matches the /devices/search/ response fields we use.
interface Device {
  name: string;
  device_type?: string | null;
  manufacturer_name?: string | null;
  release_date?: string | null;
  image_url?: string | null;
  storage?: string | null;
  screen_resolution?: string | null;
  hardware?: string | null;
  camera?: string | null;
  battery_capacity?: string | null;
  display?: { size?: string | null } | null;
  platform?: { chipset?: string | null } | null;
}

const normalize = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();

interface SearchResponse {
  devices?: Device[];
  results?: Device[];
  detail?: string;
}

// ===== POST /api/phones/load: load phones by name =====
// Checks admin auth and input first, then fetches from MobileAPI.dev and inserts.
export const POST = async (request: Request) => {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const apiKey = process.env.MOBILEAPI_KEY?.trim();
  if (!apiKey) {
    return Response.json(
      { error: "MOBILEAPI_KEY is not configured on the server." },
      { status: 500 },
    );
  }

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

  // ----- Step 1: search MobileAPI.dev with Bearer authentication -----
  const url =
    "https://api.mobileapi.dev/devices/search/?limit=20&name=" +
    encodeURIComponent(result.data.name);

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  });

  if (!response.ok) {
    const errBody: SearchResponse | null = await response
      .json()
      .catch(() => null);
    const detail =
      errBody?.detail ?? "MobileAPI.dev answered " + response.status + ".";
    return Response.json(
      { error: detail },
      { status: response.status === 429 ? 429 : 502 },
    );
  }

  const data: SearchResponse = await response.json();
  const devices = data.devices ?? data.results ?? [];

  // Keep only phones whose name actually contains the search text (MobileAPI.dev
  // returns loose fuzzy matches too) and skip any already saved in the table.
  const query = normalize(result.data.name);
  const matchingDevices = devices.filter((device) => {
    const isPhone =
      !device.device_type || device.device_type.toLowerCase() === "phone";
    return isPhone && normalize(device.name ?? "").includes(query);
  });

  const db = supabaseFor(request);
  const { data: existing } = await db.from("phones").select("name");
  const existingNames = new Set(
    (existing ?? []).map((row) => normalize(String(row.name ?? ""))),
  );

  // ----- Step 2: turn each matching phone into a row for our table -----
  const seenNames = new Set<string>();
  const rows = matchingDevices
    .filter((device) => {
      const key = normalize(device.name ?? "");
      if (!key || existingNames.has(key) || seenNames.has(key)) return false;
      seenNames.add(key);
      return true;
    })
    .map((device) => ({
      name: device.name ?? "",
      brand: device.manufacturer_name ?? "",
      price: 0,
      stock: 0,
      size: device.screen_resolution ?? device.display?.size ?? "",
      specs: [
        device.hardware ?? device.platform?.chipset,
        device.storage,
        device.camera ? `Camera: ${device.camera}` : null,
        device.battery_capacity ? `Battery: ${device.battery_capacity}` : null,
      ]
        .filter((part): part is string => Boolean(part && part.trim()))
        .join(" · "),
      release_date: device.release_date ?? "",
      image_url: device.image_url ?? "",
    }));

  if (rows.length === 0) {
    return Response.json([], { status: 200 });
  }

  // ----- Step 3: save them all to Supabase -----
  const { data: saved, error } = await db
    .from("phones")
    .insert(rows)
    .select();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(saved, { status: 201 });
};
