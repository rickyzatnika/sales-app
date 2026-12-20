import { Suspense } from "react";

import {
  CreateSalesForm,
  EditSalesForm,
} from "@/app/dashboard/admin/sales/forms";
import { requireLeader } from "@/lib/auth";
import { getSales } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

async function SalesAdmin() {
  await requireLeader();
  const supabase = await createClient();
  const sales = await getSales(supabase);

  return (
    <div className="grid gap-8">
      <div>
        <p className="text-sm text-slate-500">Ketua tim</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Kelola sales
        </h1>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-xl font-bold">Tambah sales</h2>
        <p className="mt-1 text-sm text-slate-600">
          Akun dibuat dengan email dan password. Sales bisa langsung login.
        </p>
        <div className="mt-5">
          <CreateSalesForm />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">Daftar sales ({sales.length})</h2>
        <div className="grid gap-4">
          {sales.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <p className="font-semibold">{item.full_name}</p>
                  <p className="mt-1 text-sm text-slate-600">/s/{item.slug}</p>
                </div>
                <span
                  className={`ml-auto rounded-full px-3 py-1 text-xs font-semibold ${
                    item.active
                      ? "bg-green-100 text-green-800"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {item.active ? "Aktif" : "Nonaktif"}
                </span>
              </div>
              <EditSalesForm sales={item} />
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function SalesAdminPage() {
  return (
    <Suspense fallback={<p className="text-slate-500">Memuat sales...</p>}>
      <SalesAdmin />
    </Suspense>
  );
}
