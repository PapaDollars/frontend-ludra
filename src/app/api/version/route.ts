// Version déployée (identifiant du build) : l'appli ouverte la compare à la sienne pour proposer « Actualiser ».
export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json(
    { version: process.env.NEXT_PUBLIC_BUILD_ID || 'dev' },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } },
  );
}
