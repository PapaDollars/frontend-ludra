import type { Metadata } from 'next';
import LegalPage from '@/views/static/legal/LegalPage';

export const metadata: Metadata = { title: 'Conditions d\'utilisation' };

export default function Page() {
  return <LegalPage doc="terms" />;
}
