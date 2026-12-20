import { Suspense } from "react";

import {
  CreatePackageForm,
  EditPackageForm,
} from "@/app/dashboard/admin/packages/forms";
import { requireLeader } from "@/lib/auth";
import { formatRupiah } from "@/lib/constants";
import { getProducts } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

async function PackagesAdmin() {
  await requireLeader();
  const supabase = await createClient();
  const products = await getProducts(supabase);

  return (
    <div className="grid gap-8">
      <div>
        <p className="text-sm text-slate-500">Ketua tim</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Kelola paket
        </h1>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-xl font-bold">Tambah produk</h2>
        <div className="mt-5">
          <CreatePackageForm />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">Daftar produk ({products.length})</h2>
        <div className="grid gap-4">
          {products.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-wrap items-start gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {item.category}
                    </span>
                    <p className="font-semibold">{item.name}</p>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {item.speed_mbps} Mbps · {formatRupiah(item.price)}
                  </p>
                  {item.promo_label ? (
                    <p className="mt-1 text-xs font-medium text-blue-700">
                      {item.promo_label}
                    </p>
                  ) : null}
                  {item.bonuses?.length ? (
                    <p className="mt-1 text-xs text-slate-500">
                      Bonus: {item.bonuses.join(", ")}
                    </p>
                  ) : null}
                  <p className="mt-1 text-xs text-slate-500">
                    {item.installation_free
                      ? "Instalasi gratis"
                      : item.installation_fee != null
                        ? `Biaya instalasi: ${formatRupiah(item.installation_fee)}`
                        : "Biaya instalasi: -"}
                  </p>
                </div>
                <span
                  className={`ml-auto rounded-full px-3 py-1 text-xs font-semibold ${
                    item.is_active
                      ? "bg-green-100 text-green-800"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {item.is_active ? "Aktif" : "Nonaktif"}
                </span>
              </div>
              <EditPackageForm item={item} />
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function PackagesAdminPage() {
  return (
    <Suspense fallback={<p className="text-slate-500">Memuat produk...</p>}>
      <PackagesAdmin />
    </Suspense>
  );
}
