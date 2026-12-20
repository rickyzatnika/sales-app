import QRCode from "qrcode";
import { NextResponse, type NextRequest } from "next/server";

import { getCurrentProfile } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  context: RouteContext<"/api/qr/[slug]">,
) {
  const session = await getCurrentProfile();

  if (!session) {
    return NextResponse.json({ error: "Belum login." }, { status: 401 });
  }

  if (session.profile.role !== "leader") {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { slug } = await context.params;

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return NextResponse.json({ error: "Slug tidak valid." }, { status: 400 });
  }

  const base = (
    process.env.NEXT_PUBLIC_SITE_URL ?? request.nextUrl.origin
  ).replace(/\/$/, "");

  const png = await QRCode.toBuffer(`${base}/s/${slug}`, {
    width: 512,
    margin: 2,
    color: { dark: "#0f172a", light: "#ffffff" },
  });

  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": `attachment; filename="qr-${slug}.png"`,
      "Cache-Control": "no-store",
    },
  });
}
