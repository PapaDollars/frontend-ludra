import type { Metadata } from 'next';
import LegalPage from '@/views/static/legal/LegalPage';

export const metadata: Metadata = { title: 'Mentions légales' };

export default function Page() {
  return <LegalPage doc="notice" />;
}
