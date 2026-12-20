import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-12 sm:px-5 sm:py-16">
      <p className="text-sm font-bold tracking-widest text-blue-700 uppercase">
        XL HOME Sales
      </p>
      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
        Satu sistem untuk 15 sales, satu QR per sales.
      </h1>
      <p className="mt-5 max-w-xl text-lg text-slate-600">
        Bagikan QR unik, tangkap prospek, dan pantau tindak lanjut dari satu
        dashboard. Prospek hanya bisa dilihat oleh sales pemiliknya dan ketua
        tim.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/login"
          className="w-full rounded-lg bg-blue-700 px-5 py-3 text-center font-semibold text-white hover:bg-blue-800 sm:w-auto"
        >
          Masuk dashboard
        </Link>
        <Link
          href="/s/sales-01"
          className="w-full rounded-lg border border-slate-300 bg-white px-5 py-3 text-center font-semibold hover:border-slate-400 sm:w-auto"
        >
          Lihat contoh halaman produk
        </Link>
      </div>
    </main>
  );
}
