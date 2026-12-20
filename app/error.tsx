"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-5 py-12">
      <h1 className="text-2xl font-bold">Halaman belum siap</h1>
      <p className="mt-3 text-slate-600">
        Pastikan file <code className="rounded bg-slate-200 px-1">.env.local</code>{" "}
        sudah diisi dan <code className="rounded bg-slate-200 px-1">supabase/schema.sql</code>{" "}
        sudah dijalankan di Supabase.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 w-fit rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
      >
        Coba lagi
      </button>
    </main>
  );
}
