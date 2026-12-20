import { STATUS_LABEL } from "@/lib/constants";
import type { LeadStatus } from "@/lib/types";

const STYLE: Record<LeadStatus, string> = {
  baru: "bg-blue-100 text-blue-800",
  dihubungi: "bg-amber-100 text-amber-800",
  tertarik: "bg-indigo-100 text-indigo-800",
  proses: "bg-purple-100 text-purple-800",
  berhasil: "bg-green-100 text-green-800",
  tidak_jadi: "bg-slate-200 text-slate-700",
};

export default function StatusBadge({ status }: { status: LeadStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${STYLE[status]}`}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
