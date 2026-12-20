import { Suspense } from "react";
import { notFound } from "next/navigation";

import SalesFlow from "@/app/s/[slug]/sales-flow";
import { getProducts, getPublicSales } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import type { PublicSales } from "@/lib/types";

async function SalesPageContent({ slug }: { slug: string }) {
  const supabase = await createClient();
  const { data: salesData } = await getPublicSales(supabase, slug);
  const sales = salesData as unknown as PublicSales | null;

  if (!sales) notFound();

  const products = await getProducts(supabase, true);

  return (
    <SalesFlow
      slug={slug}
      salesName={sales.full_name}
      salesWhatsapp={sales.whatsapp}
      products={products}
    />
  );
}

export default function SalesPage(props: PageProps<"/s/[slug]">) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-5 sm:py-10">
      <Suspense fallback={<p className="text-slate-500">Memuat halaman produk...</p>}>
        {props.params.then(({ slug }) => (
          <SalesPageContent slug={slug} />
        ))}
      </Suspense>
    </main>
  );
}
