import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { PAYMENTS_ENABLED } from '@/lib/features';
import URL from '@/utilis/url/url_front';
import RecruiterPlansPage from '@/views/personnel/RecruiterPlansPage';

export const metadata: Metadata = { title: 'Forfaits recruteurs' };

export default function Page() {
  if (!PAYMENTS_ENABLED) redirect(URL.v2.personnel); // paiements en attente (lib/features.ts)
  return <RecruiterPlansPage />;
}
