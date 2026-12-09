import type { Metadata } from 'next';
import ArchivedAccountPage from '@/views/account/ArchivedAccountPage';

export const metadata: Metadata = { title: 'Compte archivé', robots: { index: false } };

export default function Page() {
  return <ArchivedAccountPage />;
}
