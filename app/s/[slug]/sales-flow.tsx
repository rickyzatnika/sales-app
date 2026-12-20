"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";

import {
  formatPromoUntil,
  formatRupiah,
  productPriceSuffix,
  whatsappLink,
} from "@/lib/constants";
import type { Product } from "@/lib/types";

type SubmitState = {
  status: "idle" | "loading" | "success" | "error";
  error: string;
  whatsappLink: string;
};

const initialState: SubmitState = {
  status: "idle",
  error: "",
  whatsappLink: "",
};

type Props = {
  slug: string;
  salesName: string;
  salesWhatsapp: string;
  products: Product[];
};

export default function SalesFlow({
  slug,
  salesName,
  salesWhatsapp,
  products,
}: Props) {
  const [selectedId, setSelectedId] = useState<string>("");
  const [modalOpen, setModalOpen] = useState(false);
  const [state, setState] = useState<SubmitState>(initialState);

  const selected = products.find((p) => p.id === selectedId) ?? null;

  useEffect(() => {
    if (!modalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [modalOpen]);

  useEffect(() => {
    if (!modalOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && state.status !== "loading") setModalOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, state.status]);

  function pickProduct(id: string) {
    setSelectedId(id);
    setState(initialState);
    setModalOpen(true);
  }

  function closeModal() {
    if (state.status === "loading") return;
    setModalOpen(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedId) return;
    const form = event.currentTarget;
    setState({ ...initialState, status: "loading" });

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        body: new FormData(form),
      });
      const result = (await response.json()) as {
        error?: string;
        whatsappLink?: string;
      };

      if (!response.ok || !result.whatsappLink) {
        setState({
          ...initialState,
          status: "error",
          error: result.error ?? "Gagal mengirim data. Silakan coba lagi.",
        });
        return;
      }

      form.reset();
      setState({
        ...initialState,
        status: "success",
        whatsappLink: result.whatsappLink,
      });
    } catch {
      setState({
        ...initialState,
        status: "error",
        error: "Koneksi gagal. Periksa jaringan lalu coba lagi.",
      });
    }
  }

  return (
    <div className="grid gap-8">
      <div>
        <Image
          src="/logo-xl-home.png"
          alt="XL HOME"
          width={160}
          height={48}
          className="h-10 w-auto sm:h-12"
          priority
        />
      </div>
      <section>
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:gap-4 sm:p-5">
          <div className="grid size-12 shrink-0 place-items-center rounded-full bg-blue-700 font-bold text-white">
            {salesName
              .split(" ")
              .slice(0, 2)
              .map((part) => part[0])
              .join("")
              .toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-slate-500">Dibagikan oleh</p>
            <p className="truncate font-semibold">{salesName}</p>
          </div>
          <a
            href={whatsappLink(
              salesWhatsapp,
              `Halo Kak ${salesName}, saya ingin bertanya tentang XL HOME.`,
            )}
            target="_blank"
            rel="noreferrer"
            className="w-full shrink-0 rounded-lg bg-green-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-green-700 sm:w-auto"
          >
            Chat sales
          </a>
        </div>

        <div className="mt-6">
          <p className="text-sm font-bold tracking-widest text-blue-700 uppercase">
            Paket XL HOME
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            WiFi Rumah Paling Andal di Indonesia!
          </h2>
          <p className="mt-3 text-slate-600">
            Pilih paket, lalu isi data kontak. Sales akan menghubungi Anda untuk
            pengecekan coverage dan proses pendaftaran.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((item) => (
            <article
              key={item.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-blue-700">
                  {item.speed_mbps} Mbps
                </p>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                  {item.category}
                </span>
              </div>
              <h3 className="mt-1 text-lg font-bold">{item.name}</h3>
              {item.promo_label ? (
                <p className="mt-1 text-xs font-semibold text-blue-700">
                  {item.promo_label}
                </p>
              ) : null}
              {item.original_price ? (
                <p className="mt-1 text-sm text-slate-400 line-through">
                  {formatRupiah(item.original_price)}
                </p>
              ) : null}
              <p className="mt-1 text-xl font-bold">
                {formatRupiah(item.price)}
                <span className="text-sm font-normal text-slate-500">
                  {productPriceSuffix(item)}
                </span>
              </p>
              {item.monthly_saving ? (
                <p className="mt-1 inline-flex w-fit rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-800">
                  Hemat {formatRupiah(item.monthly_saving)}/bulan
                </p>
              ) : null}
              {item.tax_included === false ? (
                <p className="mt-1 text-xs text-slate-500">Belum termasuk PPN</p>
              ) : null}
              <p className="mt-2 text-xs text-slate-500">
                {item.installation_free
                  ? "Instalasi gratis"
                  : item.installation_fee != null
                    ? `Biaya instalasi ${formatRupiah(item.installation_fee)}`
                    : "Biaya instalasi: hubungi sales"}
              </p>
              {item.bonuses?.length ? (
                <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-slate-600">
                  {item.bonuses.map((bonus) => (
                    <li key={bonus}>{bonus}</li>
                  ))}
                </ul>
              ) : null}
              {item.addons?.length ? (
                <ul className="mt-2 space-y-1 text-sm text-blue-800">
                  {item.addons.map((addon, i) => (
                    <li key={i} className="rounded-lg bg-blue-50 px-3 py-2">
                      {addon.description}
                    </li>
                  ))}
                </ul>
              ) : null}
              {item.description ? (
                <p className="mt-3 text-sm text-slate-600">{item.description}</p>
              ) : null}
              {item.promo_valid_until ? (
                <p className="mt-2 text-xs text-slate-500">
                  Berlaku sampai {formatPromoUntil(item.promo_valid_until)}
                </p>
              ) : null}
              <button
                type="button"
                onClick={() => pickProduct(item.id)}
                className="mt-4 w-full rounded-xl border border-blue-700 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
              >
                Pilih paket
              </button>
            </article>
          ))}
          {products.length === 0 ? (
            <p className="text-slate-600">Belum ada paket yang tersedia.</p>
          ) : null}
        </div>
      </section>

      {modalOpen && selected ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Form minat berlangganan"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:max-w-xl sm:rounded-2xl sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">
                  {state.status === "success"
                    ? "Data berhasil dikirim"
                    : "Minat berlangganan"}
                </h2>
                {state.status !== "success" ? (
                  <p className="mt-1 text-sm text-slate-600">
                    Data Anda hanya dikirim ke {salesName}.
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup"
                className="shrink-0 rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-blue-700">Paket dipilih</p>
                <p className="truncate text-sm font-semibold text-slate-900">
                  {selected.name} · {selected.speed_mbps} Mbps ·{" "}
                  {formatRupiah(selected.price)}
                  {productPriceSuffix(selected)}
                </p>
              </div>
            </div>

            {state.status === "success" ? (
              <div className="mt-5">
                <p className="text-sm text-slate-700">
                  Terima kasih. {salesName} akan menghubungi Anda untuk
                  melanjutkan pendaftaran.
                </p>
                <a
                  href={state.whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
                >
                  Lanjutkan via WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setState(initialState);
                    setSelectedId("");
                    setModalOpen(false);
                  }}
                  className="mt-3 w-full text-sm text-slate-600 underline"
                >
                  Tutup
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
                <input type="hidden" name="slug" value={slug} />
                <input type="hidden" name="package_id" value={selected.id} />
                <div aria-hidden="true" className="absolute left-[-9999px]">
                  <label>
                    Website
                    <input name="website" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>

                <label className="grid gap-2 text-sm font-medium">
                  Nama
                  <input
                    name="name"
                    required
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                    className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-600"
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  No NIK
                  <input
                    name="nik"
                    required
                    inputMode="numeric"
                    pattern="[0-9]{16}"
                    minLength={16}
                    maxLength={16}
                    placeholder="16 digit NIK"
                    className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-600"
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  Tgl lahir
                  <input
                    name="birth_date"
                    type="date"
                    required
                    className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-600"
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  Email
                  <input
                    name="email"
                    type="email"
                    required
                    maxLength={150}
                    autoComplete="email"
                    placeholder="nama@email.com"
                    className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-600"
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  No HP 1
                  <input
                    name="phone"
                    type="tel"
                    required
                    minLength={9}
                    maxLength={20}
                    placeholder="0812xxxxxxxx"
                    autoComplete="tel"
                    className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-600"
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  No HP 2
                  <input
                    name="phone_secondary"
                    type="tel"
                    minLength={9}
                    maxLength={20}
                    placeholder="Opsional"
                    className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-600"
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  Alamat lengkap pemasangan
                  <textarea
                    name="address"
                    required
                    minLength={10}
                    maxLength={300}
                    rows={3}
                    placeholder="Jalan, nomor rumah, kelurahan, kota"
                    autoComplete="street-address"
                    className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-600"
                  />
                </label>
                <label className="flex items-start gap-3 text-sm text-slate-700">
                  <input
                    name="consent"
                    type="checkbox"
                    value="true"
                    required
                    className="mt-1 size-4 accent-blue-700"
                  />
                  <span>
                    Saya setuju dihubungi oleh {salesName} via WhatsApp untuk
                    keperluan pendaftaran XL HOME.
                  </span>
                </label>

                {state.status === "error" ? (
                  <p
                    role="alert"
                    className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
                  >
                    {state.error}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={state.status === "loading"}
                  className="rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
                >
                  {state.status === "loading"
                    ? "Mengirim..."
                    : "Kirim minat berlangganan"}
                </button>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
