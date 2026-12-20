import Link from "next/link";

import StatusBadge from "@/components/status-badge";
import { formatDate, formatRupiah, whatsappLink } from "@/lib/constants";
import type { LeadWithRelations } from "@/lib/types";

type Props = {
  leads: LeadWithRelations[];
  showSales?: boolean;
};

export default function LeadList({ leads, showSales = false }: Props) {
  if (leads.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
        Belum ada prospek.
      </p>
    );
  }

  return (
    <div className="grid gap-3">
      {leads.map((lead) => (
        <article
          key={lead.id}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Link
                href={`/dashboard/leads/${lead.id}`}
                className="text-lg font-semibold hover:text-blue-700 hover:underline"
              >
                {lead.name}
              </Link>
              <p className="mt-1 text-sm text-slate-600">{lead.phone}</p>
              {showSales ? (
                <p className="mt-1 text-xs text-slate-500">
                  Sales: {lead.sales?.full_name ?? "-"}
                </p>
              ) : null}
            </div>
            <StatusBadge status={lead.status} />
          </div>
          <p className="mt-3 line-clamp-2 text-sm text-slate-600">
            {lead.address}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span>
              {lead.package
                ? `${lead.package.name} (${lead.package.speed_mbps} Mbps)`
                : "Paket tidak tersedia"}
            </span>
            {lead.package ? (
              <span>{formatRupiah(lead.package.price)}</span>
            ) : null}
            <span>{formatDate(lead.created_at)}</span>
          </div>
          {lead.sales?.whatsapp ? (
            <a
              href={whatsappLink(
                lead.sales.whatsapp,
                `Halo kak ${lead.name}, saya mau konfirmasi untuk pemesanan paket ${lead.package?.name ?? "XL HOME"}. Apakah mau diproses hari ini kak?`,
              )}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex w-full justify-center rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 sm:w-auto"
            >
              Hubungi via WhatsApp
            </a>
          ) : null}
        </article>
      ))}
    </div>
  );
}
