import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { PAYMENTS_ENABLED } from '@/lib/features';
import URL from '@/utilis/url/url_front';
import AdminPaymentsPage from '@/views/admin/AdminPaymentsPage';

export const metadata: Metadata = { title: 'Paiements (admin)' };

export default function Page() {
  if (!PAYMENTS_ENABLED) redirect(URL.admin.dashboard); // paiements en attente (lib/features.ts)
  return <AdminPaymentsPage />;
}
