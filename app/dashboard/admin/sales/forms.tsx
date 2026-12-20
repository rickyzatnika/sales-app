"use client";

import { useActionState } from "react";

import {
  createSales,
  updateSales,
  type AdminState,
} from "@/app/actions/admin";
import type { Profile } from "@/lib/types";

const initialState: AdminState = { error: "", success: "" };

const inputClass =
  "rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-600";

function Feedback({ state }: { state: AdminState }) {
  return (
    <>
      {state.error ? (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="text-sm text-green-700">{state.success}</p>
      ) : null}
    </>
  );
}

export function CreateSalesForm() {
  const [state, action, pending] = useActionState(createSales, initialState);

  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <label className="grid gap-1 text-sm font-medium">
        Nama
        <input name="full_name" required minLength={2} className={inputClass} />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Email
        <input name="email" type="email" required className={inputClass} />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        WhatsApp
        <input name="whatsapp" required placeholder="0812xxxxxxxx" className={inputClass} />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Slug QR
        <input name="slug" required placeholder="andi" className={inputClass} />
      </label>
      <label className="grid gap-1 text-sm font-medium sm:col-span-2">
        Password awal
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={inputClass}
        />
      </label>
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
        >
          {pending ? "Membuat..." : "Tambah sales"}
        </button>
      </div>
      <div className="sm:col-span-2">
        <Feedback state={state} />
      </div>
    </form>
  );
}

export function EditSalesForm({ sales }: { sales: Profile }) {
  const [state, action, pending] = useActionState(updateSales, initialState);

  return (
    <form action={action} className="mt-4 grid gap-3 border-t border-slate-200 pt-4 sm:grid-cols-2">
      <input type="hidden" name="id" value={sales.id} />
      <label className="grid gap-1 text-sm font-medium">
        Nama
        <input
          name="full_name"
          required
          defaultValue={sales.full_name}
          className={inputClass}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Slug QR
        <input
          name="slug"
          required
          defaultValue={sales.slug ?? ""}
          className={inputClass}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        WhatsApp
        <input
          name="whatsapp"
          required
          defaultValue={sales.whatsapp ?? ""}
          className={inputClass}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Status
        <select
          name="active"
          defaultValue={sales.active ? "true" : "false"}
          className={inputClass}
        >
          <option value="true">Aktif</option>
          <option value="false">Nonaktif</option>
        </select>
      </label>
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50 disabled:opacity-60"
        >
          {pending ? "Menyimpan..." : "Simpan perubahan"}
        </button>
      </div>
      <div className="sm:col-span-2">
        <Feedback state={state} />
      </div>
    </form>
  );
}
