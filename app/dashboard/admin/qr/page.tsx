import { Suspense } from "react";
import Image from "next/image";

import { requireLeader } from "@/lib/auth";
import { getSales } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

async function QrAdmin() {
  await requireLeader();
  const supabase = await createClient();
  const sales = await getSales(supabase);
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");

  return (
    <div className="grid gap-8">
      <div>
        <p className="text-sm text-slate-500">Ketua tim</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          QR Code sales
        </h1>
        <p className="mt-2 text-slate-600">
          Setiap QR mengarah ke halaman produk yang sama dengan identitas sales
          yang berbeda. Unduh PNG lalu bagikan ke sales masing-masing.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sales.map((item) => {
          const url = `${base}/s/${item.slug}`;
          return (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-center rounded-xl bg-slate-50 p-4">
                <Image
                  src={`/api/qr/${item.slug}`}
                  alt={`QR Code ${item.full_name}`}
                  width={160}
                  height={160}
                  unoptimized
                  className="size-40"
                />
              </div>
              <h2 className="mt-4 font-bold">{item.full_name}</h2>
              <p className="mt-1 break-all text-xs text-slate-600">{url}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={`/api/qr/${item.slug}`}
                  download={`qr-${item.slug}.png`}
                  className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  Unduh PNG
                </a>
                <a
                  href={`/s/${item.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50"
                >
                  Buka halaman
                </a>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}

export default function QrAdminPage() {
  return (
    <Suspense fallback={<p className="text-slate-500">Memuat QR...</p>}>
      <QrAdmin />
    </Suspense>
  );
}
