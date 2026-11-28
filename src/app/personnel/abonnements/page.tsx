import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { PAYMENTS_ENABLED } from '@/lib/features';
import URL from '@/utilis/url/url_front';
import CandidatePlansPage from '@/views/personnel/CandidatePlansPage';

export const metadata: Metadata = { title: 'Abonnements candidats' };

export default function Page() {
  if (!PAYMENTS_ENABLED) redirect(URL.v2.personnel); // paiements en attente (lib/features.ts)
  return <CandidatePlansPage />;
}
