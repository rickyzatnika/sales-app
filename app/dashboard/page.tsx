import { Suspense } from "react";
import Link from "next/link";

import LeadList from "@/components/lead-list";
import { requireProfile } from "@/lib/auth";
import { LEAD_STATUSES, STATUS_LABEL } from "@/lib/constants";
import { getLeads, getSales } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import type { LeadWithRelations } from "@/lib/types";

function Stats({ leads }: { leads: LeadWithRelations[] }) {
  const items = [
    { label: "Total prospek", value: leads.length },
    ...LEAD_STATUSES.map((status) => ({
      label: STATUS_LABEL[status],
      value: leads.filter((lead) => lead.status === status).length,
    })),
  ];

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-7">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4"
        >
          <p className="text-xs leading-tight text-slate-500">{item.label}</p>
          <p className="mt-1 text-xl font-bold sm:text-2xl">{item.value}</p>
        </div>
      ))}
    </div>
  );
}

async function DashboardContent() {
  const { profile } = await requireProfile();
  const supabase = await createClient();
  const isLeader = profile.role === "leader";

  const leads = await getLeads(supabase, isLeader ? undefined : profile.id);

  return (
    <div className="grid gap-8">
      <div>
        <p className="text-sm text-slate-500">
          {isLeader ? "Ringkasan seluruh tim" : "Prospek milik Anda"}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          {isLeader ? "Dashboard ketua tim" : `Halo, ${profile.full_name}`}
        </h1>
      </div>

      <Stats leads={leads} />

      {isLeader ? (
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Tim sales</h2>
            <Link href="/dashboard/admin/qr" className="text-sm text-blue-700 underline">
              Lihat QR
            </Link>
          </div>
          <TeamList />
        </section>
      ) : null}

      <section>
        <h2 className="mb-3 text-xl font-bold">
          {isLeader ? "Seluruh prospek" : "Daftar prospek"}
        </h2>
        <LeadList leads={leads} showSales={isLeader} />
      </section>
    </div>
  );
}

async function TeamList() {
  const supabase = await createClient();
  const sales = await getSales(supabase);

  return (
    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {sales.map((item) => (
        <Link
          key={item.id}
          href={`/dashboard/admin/qr?sales=${item.id}`}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-blue-400"
        >
          <p className="font-semibold">{item.full_name}</p>
          <p className="mt-1 text-sm text-slate-600">/s/{item.slug}</p>
        </Link>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="text-slate-500">Memuat prospek...</p>}>
      <DashboardContent />
    </Suspense>
  );
}
