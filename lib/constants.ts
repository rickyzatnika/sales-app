import type { LeadStatus, Product } from "@/lib/types";

export const LEAD_STATUSES: LeadStatus[] = [
  "baru",
  "dihubungi",
  "tertarik",
  "proses",
  "berhasil",
  "tidak_jadi",
];

export const STATUS_LABEL: Record<LeadStatus, string> = {
  baru: "Baru",
  dihubungi: "Dihubungi",
  tertarik: "Tertarik",
  proses: "Proses Pendaftaran",
  berhasil: "Berhasil",
  tidak_jadi: "Tidak Jadi",
};

export function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

export function whatsappLink(phone: string, message: string) {
  const digits = phone.replace(/\D/g, "");
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function productLabel(product: Pick<Product, "name" | "speed_mbps">) {
  return `${product.name} (${product.speed_mbps} Mbps)`;
}

export function productPriceSuffix(product: Pick<Product, "billing_type">) {
  if (product.billing_type === "pay_3_get_4") return "/3 bulan (Pay 3 Get 4)";
  if (product.billing_type === "pay_3_get_3") return "/3 bulan (Pay 3 Get 3)";
  return "/bulan";
}

export function formatPromoUntil(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(`${value}T00:00:00+07:00`));
}
