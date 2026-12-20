import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "XL HOME Sales",
  description: "Sistem prospek dan QR sales XL HOME",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
