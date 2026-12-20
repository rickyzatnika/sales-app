import { Suspense } from "react";
import Link from "next/link";

import { requireLeader } from "@/lib/auth";
import { getLeads, getSales } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

async function AdminOverview() {
  await requireLeader();
  const supabase = await createClient();
  const [sales, leads] = await Promise.all([
    getSales(supabase),
    getLeads(supabase),
  ]);

  const leaderboard = sales
    .map((item) => ({
      ...item,
      total: leads.filter((lead) => lead.sales_id === item.id).length,
      berhasil: leads.filter(
        (lead) => lead.sales_id === item.id && lead.status === "berhasil",
      ).length,
    }))
    .sort((a, b) => b.total - a.total);

  return (
    <div className="grid gap-8">
      <div>
        <p className="text-sm text-slate-500">Ketua tim</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Ringkasan tim
        </h1>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total sales</p>
          <p className="mt-1 text-2xl font-bold sm:text-3xl">{sales.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total prospek</p>
          <p className="mt-1 text-2xl font-bold sm:text-3xl">{leads.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Prospek berhasil</p>
          <p className="mt-1 text-2xl font-bold sm:text-3xl">
            {leads.filter((lead) => lead.status === "berhasil").length}
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Kinerja sales</h2>
          <Link href="/dashboard/admin/sales" className="text-sm text-blue-700 underline">
            Kelola sales
          </Link>
        </div>
        <div className="mt-4 grid gap-3">
          {leaderboard.map((item, index) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center gap-3 rounded-lg bg-slate-50 px-4 py-3"
            >
              <span className="grid size-8 place-items-center rounded-full bg-blue-100 text-sm font-bold text-blue-800">
                {index + 1}
              </span>
              <span className="font-semibold">{item.full_name}</span>
              <span className="ml-auto text-sm text-slate-600">
                {item.total} prospek · {item.berhasil} berhasil
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="text-slate-500">Memuat ringkasan...</p>}>
      <AdminOverview />
    </Suspense>
  );
}
