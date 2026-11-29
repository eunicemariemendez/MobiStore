/*
Author: Eunice Marie Mendez
Date: November 25, 2026
Program: MobiStore – Phone type
Description: This file describes what one phone looks like in our app. Every
  field is named exactly like the columns in the phones table so nothing gets
  mixed up. TypeScript uses it to check our code and underline anything that's
  spelled wrong or the wrong type.

Input: Nothing while the app runs. It's only used while we write the code.

Output: The Phone interface, which the API routes, the form and the pages
  import.
*/

export interface Phone {
  id: number;
  name: string;
  brand: string;
  price: number;
  stock: number;
  size: string;
  specs: string;
  release_date: string;
  image_url: string;
  user_id: string | null;
}
