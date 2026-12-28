export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ status: "ok", check: "ready", time: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } });
}
