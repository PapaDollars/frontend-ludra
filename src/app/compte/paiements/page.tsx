import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { PAYMENTS_ENABLED } from '@/lib/features';
import URL from '@/utilis/url/url_front';
import PaymentsPage from '@/views/account/PaymentsPage';

export const metadata: Metadata = { title: 'Paiements' };

export default function Page() {
  if (!PAYMENTS_ENABLED) redirect(URL.v2.account); // paiements en attente (lib/features.ts)
  return <PaymentsPage />;
}
