/*
Author: Eunice Marie Mendez
Date: November 27, 2026
Program: MobiStore – Zod rules for a phone
Description: This file has the rules for what a proper phone looks like,
  made with Zod. phoneSchema checks every field and is used when adding or
  fully updating a phone. stockSchema only checks price and stock for PATCH,
  and loadSchema checks the name we search for on MobileAPI.dev. I use the
  same rules in the form and in the API so they always match.

Input: What the admin types in the phone form, or the JSON body sent to our
  API.

Output: Either the checked data, ready to save, or an error message saying
  what's wrong.
*/

import { z } from "zod";

//rules for the whole phone
//the name are the same in the table column
export const phoneSchema = z.object({
  name: z.string().trim().min(2, { error: "Name is required." }),
  brand: z.string().trim().min(2, { error: "Brand is required." }),
  price: z
    .number({ error: "Enter a price." })
    .min(0, { error: "Price can't be negative." }),
  stock: z
    .number({ error: "Enter a stock number." })
    .int({ error: "Whole numbers only" })
    .min(0, { error: "Stock can't be negative." }),
  size: z.string().trim().min(1, { error: "Size is required" }),
  specs: z.string().trim(),
  release_date: z
    .string()
    .trim()
    .min(1, { error: "Release date is required." }),
  image_url: z.url({ error: "Use a full link." }).or(z.literal("")),
});

//rules for just price and stock
export const stockSchema = phoneSchema
  .pick({ price: true, stock: true })
  .partial()
  .refine((data) => data.price !== undefined || data.stock !== undefined, {
    error: "Send a price, a stock number or both.",
  });

//rule for the name we search for on MobileAPI.dev
export const loadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: "Type at least 2 letters of a phone name." }),
});

export type PhoneInputs = z.infer<typeof phoneSchema>;
