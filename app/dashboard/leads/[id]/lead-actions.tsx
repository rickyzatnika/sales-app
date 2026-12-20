"use client";

import { useActionState } from "react";

import {
  updateLeadStatus,
  type StatusState,
} from "@/app/actions/leads";
import { LEAD_STATUSES, STATUS_LABEL } from "@/lib/constants";
import type { LeadStatus } from "@/lib/types";

const initialState: StatusState = { error: "", success: "" };

export default function LeadActions({
  leadId,
  status,
}: {
  leadId: string;
  status: LeadStatus;
}) {
  const [state, action, pending] = useActionState(
    updateLeadStatus,
    initialState,
  );

  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="lead_id" value={leadId} />
      <label className="grid gap-2 text-sm font-medium">
        Status tindak lanjut
        <select
          name="status"
          defaultValue={status}
          className="rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-600"
        >
          {LEAD_STATUSES.map((item) => (
            <option key={item} value={item}>
              {STATUS_LABEL[item]}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Catatan
        <textarea
          name="note"
          rows={3}
          maxLength={300}
          placeholder="Contoh: sudah dihubungi, jadwal survey coverage"
          className="rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-600"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
      >
        {pending ? "Menyimpan..." : "Simpan status"}
      </button>
      {state.error ? (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      ) : null}
      {state.success ? <p className="text-sm text-green-700">{state.success}</p> : null}
    </form>
  );
}
