import { Suspense } from "react";
import { notFound } from "next/navigation";

import LeadActions from "@/app/dashboard/leads/[id]/lead-actions";
import StatusBadge from "@/components/status-badge";
import { requireProfile } from "@/lib/auth";
import {
  formatDate,
  formatRupiah,
  productPriceSuffix,
  STATUS_LABEL,
  whatsappLink,
} from "@/lib/constants";
import { getLead, getLeadEvents } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import type { LeadStatus } from "@/lib/types";

async function LeadDetail({ id }: { id: string }) {
  const { profile } = await requireProfile();
  const supabase = await createClient();
  const lead = await getLead(supabase, id);

  if (!lead) notFound();
  if (profile.role === "sales" && lead.sales_id !== profile.id) notFound();

  const events = await getLeadEvents(supabase, id);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">Detail prospek</p>
            <h1 className="mt-1 text-2xl font-bold break-words tracking-tight sm:text-3xl">
              {lead.name}
            </h1>
          </div>
          <StatusBadge status={lead.status} />
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-500">No NIK</dt>
            <dd className="mt-1 font-medium">{lead.nik}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Tgl lahir</dt>
            <dd className="mt-1 font-medium">{lead.birth_date}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Email</dt>
            <dd className="mt-1 font-medium break-words">{lead.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">No HP 1</dt>
            <dd className="mt-1 font-medium">{lead.phone}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">No HP 2</dt>
            <dd className="mt-1 font-medium">{lead.phone_secondary || "-"}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Diterima</dt>
            <dd className="mt-1 font-medium">{formatDate(lead.created_at)}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-slate-500">Alamat lengkap pemasangan</dt>
            <dd className="mt-1 font-medium">{lead.address}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Paket diminati</dt>
            <dd className="mt-1 font-medium">
              {lead.package
                ? `${lead.package.name} (${lead.package.speed_mbps} Mbps)`
                : "Paket tidak tersedia"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Harga</dt>
            <dd className="mt-1 font-medium">
              {lead.package
                ? `${formatRupiah(lead.package.price)}${productPriceSuffix(lead.package)}`
                : "-"}
            </dd>
          </div>
          {profile.role === "leader" ? (
            <div>
              <dt className="text-xs text-slate-500">Sales pemilik</dt>
              <dd className="mt-1 font-medium">{lead.sales?.full_name ?? "-"}</dd>
            </div>
          ) : null}
        </dl>

        {lead.sales?.whatsapp ? (
          <a
            href={whatsappLink(
              lead.sales.whatsapp,
              `Halo kak ${lead.name}, saya mau konfirmasi untuk pemesanan paket ${lead.package?.name ?? "XL HOME"}. Apakah mau diproses hari ini kak?`,
            )}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex w-full justify-center rounded-lg bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700 sm:w-auto"
          >
            Hubungi via WhatsApp
          </a>
        ) : null}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-xl font-bold">Tindak lanjut</h2>
        <div className="mt-5">
          <LeadActions leadId={lead.id} status={lead.status} />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
        <h2 className="text-xl font-bold">Riwayat status</h2>
        <div className="mt-4 grid gap-3">
          {events.length === 0 ? (
            <p className="text-slate-500">Belum ada riwayat.</p>
          ) : null}
          {events.map((event) => (
            <div
              key={event.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-slate-50 px-4 py-3 text-sm"
            >
              <span className="font-semibold">{event.actor?.full_name ?? "Sistem"}</span>
              <span className="text-slate-500">
                {event.from_status
                  ? `${STATUS_LABEL[event.from_status as LeadStatus]} → `
                  : ""}
                {STATUS_LABEL[event.to_status as LeadStatus] ?? event.to_status}
              </span>
              {event.note ? (
                <span className="w-full text-slate-600">{event.note}</span>
              ) : null}
              <span className="ml-auto text-xs text-slate-400">
                {formatDate(event.created_at)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function LeadDetailPage(
  props: PageProps<"/dashboard/leads/[id]">,
) {
  return (
    <Suspense fallback={<p className="text-slate-500">Memuat prospek...</p>}>
      {props.params.then(({ id }) => <LeadDetail id={id} />)}
    </Suspense>
  );
}
