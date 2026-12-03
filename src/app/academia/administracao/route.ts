import { NextResponse } from "next/server";

export function GET() {
  const port = Number(process.env.GYM_TRACKER_PORT || 8501);
  if (!Number.isInteger(port) || port < 1024 || port > 65535)
    return new Response("Porta inválida.", { status: 503 });
  return NextResponse.redirect(`http://127.0.0.1:${port}`, {
    headers: { "Cache-Control": "no-store" },
  });
}
