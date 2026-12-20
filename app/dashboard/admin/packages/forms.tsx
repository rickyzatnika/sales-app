"use client";

import { useActionState } from "react";

import {
  createProduct,
  updateProduct,
  type AdminState,
} from "@/app/actions/admin";
import type { Product } from "@/lib/types";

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

function ProductFields({ item }: { item?: Product }) {
  const addonText = (item?.addons ?? []).map((a) => a.description).join("\n");
  return (
    <>
      <label className="grid gap-1 text-sm font-medium">
        Nama produk
        <input
          name="name"
          required
          minLength={2}
          maxLength={150}
          defaultValue={item?.name}
          className={inputClass}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Kategori
        <select
          name="category"
          defaultValue={item?.category ?? "FTTH"}
          className={inputClass}
        >
          <option value="FTTH">FTTH</option>
          <option value="FWA">FWA</option>
          <option value="COMBO">COMBO</option>
        </select>
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Kecepatan (Mbps)
        <input
          name="speed_mbps"
          type="number"
          required
          min={1}
          defaultValue={item?.speed_mbps}
          className={inputClass}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Harga
        <input
          name="price"
          type="number"
          required
          min={0}
          step="0.01"
          defaultValue={item?.price}
          className={inputClass}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Harga normal (coret)
        <input
          name="original_price"
          type="number"
          min={0}
          step="0.01"
          placeholder="Opsional"
          defaultValue={item?.original_price ?? ""}
          className={inputClass}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Hemat per bulan
        <input
          name="monthly_saving"
          type="number"
          min={0}
          step="0.01"
          placeholder="Opsional"
          defaultValue={item?.monthly_saving ?? ""}
          className={inputClass}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Tipe billing
        <input
          name="billing_type"
          placeholder="monthly / pay_3_get_4"
          defaultValue={item?.billing_type ?? ""}
          className={inputClass}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Label promo
        <input
          name="promo_label"
          placeholder="XL HOME COMBO"
          defaultValue={item?.promo_label ?? ""}
          className={inputClass}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Biaya instalasi
        <input
          name="installation_fee"
          type="number"
          min={0}
          step="0.01"
          placeholder="Kosongkan jika tidak ada"
          defaultValue={item?.installation_fee ?? ""}
          className={inputClass}
        />
      </label>
      <label className="flex items-center gap-2 self-end pb-3 text-sm font-medium">
        <input
          name="installation_free"
          type="checkbox"
          value="true"
          defaultChecked={item?.installation_free ?? false}
          className="size-4 accent-blue-700"
        />
        Instalasi gratis
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Termasuk pajak
        <select
          name="tax_included"
          defaultValue={
            item?.tax_included == null ? "" : item.tax_included ? "true" : "false"
          }
          className={inputClass}
        >
          <option value="">-</option>
          <option value="true">Ya</option>
          <option value="false">Tidak (belum termasuk PPN)</option>
        </select>
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Promo berlaku sampai
        <input
          name="promo_valid_until"
          type="date"
          defaultValue={item?.promo_valid_until ?? ""}
          className={inputClass}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium sm:col-span-2">
        Bonus (pisahkan dengan baris baru/koma)
        <textarea
          name="bonuses"
          rows={2}
          defaultValue={(item?.bonuses ?? []).join("\n")}
          className={inputClass}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium sm:col-span-2">
        Add-on (1 baris = 1 add-on)
        <textarea
          name="addons"
          rows={2}
          defaultValue={addonText}
          placeholder="Tambah Rp40.000 untuk mendapatkan 2 nomor XL Prioritas"
          className={inputClass}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium sm:col-span-2">
        Deskripsi
        <input
          name="description"
          maxLength={1000}
          defaultValue={item?.description ?? ""}
          className={inputClass}
        />
      </label>
    </>
  );
}

export function CreatePackageForm() {
  const [state, action, pending] = useActionState(createProduct, initialState);

  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <ProductFields />
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
        >
          {pending ? "Menambah..." : "Tambah produk"}
        </button>
      </div>
      <div className="sm:col-span-2">
        <Feedback state={state} />
      </div>
    </form>
  );
}

export function EditPackageForm({ item }: { item: Product }) {
  const [state, action, pending] = useActionState(updateProduct, initialState);

  return (
    <form
      action={action}
      className="mt-4 grid gap-3 border-t border-slate-200 pt-4 sm:grid-cols-2"
    >
      <input type="hidden" name="id" value={item.id} />
      <ProductFields item={item} />
      <label className="grid gap-1 text-sm font-medium">
        Status
        <select
          name="is_active"
          defaultValue={item.is_active ? "true" : "false"}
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
