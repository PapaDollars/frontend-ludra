import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { PAYMENTS_ENABLED } from '@/lib/features';
import URL from '@/utilis/url/url_front';
import ReceiptPage from '@/views/account/ReceiptPage';

export const metadata: Metadata = { title: 'Reçu de paiement' };

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function Page({ params }: PageProps) {
  if (!PAYMENTS_ENABLED) redirect(URL.v2.account); // paiements en attente (lib/features.ts)
  const { id } = await params;
  return <ReceiptPage id={id} />;
}
