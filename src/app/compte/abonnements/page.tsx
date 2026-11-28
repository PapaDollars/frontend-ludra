import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { PAYMENTS_ENABLED } from '@/lib/features';
import URL from '@/utilis/url/url_front';
import OwnerPlansPage from '@/views/subscriptions/OwnerPlansPage';

export const metadata: Metadata = { title: 'Abonnements' };

// Abonnements Propriétaire / Agent (M08). Candidats (M12) : /personnel/abonnements · Recruteurs (M13) : /personnel/forfaits.
export default function Page() {
  if (!PAYMENTS_ENABLED) redirect(URL.v2.account); // paiements en attente (lib/features.ts)
  return <OwnerPlansPage />;
}
