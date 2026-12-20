import { Suspense } from "react";
import { redirect } from "next/navigation";

import LoginForm from "@/app/login/login-form";
import { getCurrentProfile } from "@/lib/auth";

async function LoginGate() {
  const session = await getCurrentProfile();
  if (session) redirect("/dashboard");
  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-10">
      <p className="text-sm font-bold tracking-widest text-blue-700 uppercase">
        XL HOME Sales
      </p>
      <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
        Masuk ke dashboard
      </h1>
      <p className="mt-2 text-slate-600">
        Gunakan akun sales atau akun ketua tim yang sudah dibuat.
      </p>
      <Suspense fallback={<p className="mt-8 text-slate-500">Memuat...</p>}>
        <LoginGate />
      </Suspense>
    </main>
  );
}
