/*
Author: Eunice Marie Mendez
Date: November 27, 2026
Program: MobiStore – admin form to add or edit a phone

Description: This is the form an admin uses to add a new phone or edit one
  that's already in the store. I used React Hook Form with my Zod rules, so
  every box shows its own error before anything gets sent. When it's
  submitted, it gets the person's login token and sends POST to add, PATCH if
  only the price or stock changed, or PUT for any other edit.

Input: What the admin types in, a phone prop if we're editing (then the form
  starts filled in), an onSaved prop, and an optional onCancel prop.

Output: The saved phone, passed up through onSaved so the admin list can
  update. If the server says no, the form shows the error.
*/

"use client";

import { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createSupabaseBrowserClient } from "@/lib/supabaseBrowser";
import { phoneSchema, PhoneInputs } from "../schemas/phone";
import type { Phone } from "../types/phone";

interface PhoneFormProps {
  phone?: Phone;
  onSaved: (saved: Phone) => void;
  onCancel?: () => void;
}

//one input with its label and error message
interface FieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
}

const Field = ({ label, error, children }: FieldProps) => (
  <label className="flex flex-col gap-1.5 text-sm font-medium text-[#4E3A2C]">
    {label} {children}
    {error && <span className="text-xs font-normal text-red-700">{error}</span>}
  </label>
);

const boxClass =
  "rounded-lg border border-[#D9CBBE] bg-white px-3 py-2 text-sm font-normal text-[#2E1F15] focus:border-[#7B4B2A] focus:outline-none";

const PhoneForm = ({ phone, onSaved, onCancel }: PhoneFormProps) => {
  const [serverError, setServerError] = useState("");
  const isEdit = phone !== undefined;

  //setting up the form w the zod rules
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PhoneInputs>({
    resolver: zodResolver(phoneSchema),
    defaultValues: phone
      ? {
          name: phone.name,
          brand: phone.brand,
          price: Number(phone.price),
          stock: Number(phone.stock),
          size: phone.size,
          specs: phone.specs,
          release_date: phone.release_date,
          image_url: phone.image_url,
        }
      : {
          name: "",
          brand: "",
          size: "",
          specs: "",
          release_date: "",
          image_url: "",
        },
  });

  //sending the phone to the api
  const onSubmit: SubmitHandler<PhoneInputs> = async (data) => {
    setServerError("");

    //get the login token
    const supabase = createSupabaseBrowserClient();
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) {
      setServerError("Log in first.");
      return;
    }

    //adding using post, editing for patch if only price or stocked change otherwise put.
    let address = "/api/phones";
    let method = "POST";
    let body: object = data;

    if (isEdit) {
      address = "/api/phones/" + phone.id;
      const onlyPriceOrStock =
        data.name === phone.name &&
        data.brand === phone.brand &&
        data.size === phone.size &&
        data.specs === phone.specs &&
        data.release_date === phone.release_date &&
        data.image_url === phone.image_url;

      if (onlyPriceOrStock) {
        method = "PATCH";
        body = { price: data.price, stock: data.stock };
      } else {
        method = "PUT";
      }
    }

    try {
      const response = await fetch(address, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify(body),
      });

      const answer = await response.json().catch(() => null);

      if (response.ok && answer) {
        const saved: Phone = answer;
        if (!isEdit) reset();
        onSaved(saved);
      } else {
        setServerError(
          (answer?.error ?? "Could not save phone.") +
            " (" +
            response.status +
            ")",
        );
      }
    } catch {
      setServerError("Could not reach the server. Please try again.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex w-full max-w-md flex-col gap-4 rounded-xl border border-[#E8DED4] bg-white p-6"
    >
      <h2 className="text-xl font-bold text-[#2E1F15]">
        {" "}
        {isEdit ? "Edit phone" : "Add phone"}
      </h2>

      {serverError && (
        <p className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-700">
          {serverError}
        </p>
      )}

      <Field label="Name" error={errors.name?.message}>
        <input
          className={boxClass}
          placeholder="iPhone 16"
          {...register("name")}
        />
      </Field>
      <Field label="Brand" error={errors.brand?.message}>
        <input
          className={boxClass}
          placeholder="Apple"
          {...register("brand")}
        />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Price (CAD)" error={errors.price?.message}>
          <input
            type="number"
            step="0.01"
            className={boxClass}
            {...register("price", { valueAsNumber: true })}
          />
        </Field>

        <Field label="Stock" error={errors.stock?.message}>
          <input
            type="number"
            className={boxClass}
            {...register("stock", { valueAsNumber: true })}
          />
        </Field>
      </div>

      <Field label="Size" error={errors.size?.message}>
        <input
          className={boxClass}
          placeholder="6.1 inches"
          {...register("size")}
        />
      </Field>

      <Field label="Release date" error={errors.release_date?.message}>
        <input
          className={boxClass}
          placeholder="2024, September 20"
          {...register("release_date")}
        />
      </Field>

      <Field label="Image URL" error={errors.image_url?.message}>
        <input
          className={boxClass}
          placeholder="https://…"
          {...register("image_url")}
        />
      </Field>

      <Field label="Specs" error={errors.specs?.message}>
        <textarea
          rows={3}
          className={boxClass}
          placeholder="128GB, A18 chip, 48 MP camera"
          {...register("specs")}
        />
      </Field>

      <div className="flex justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[#D9CBBE] px-4 py-2 text-sm font-semibold text-[#2E1F15]"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-[#7B4B2A] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {isSubmitting ? "Saving…" : isEdit ? "Save changes" : "Add phone"}
        </button>
      </div>
    </form>
  );
};

export default PhoneForm;
