export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ status: "ok", check: "health", time: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } });
}
