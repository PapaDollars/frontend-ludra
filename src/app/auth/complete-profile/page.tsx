import type { Metadata } from 'next';
import CompleteProfilePage from '@/views/auth/CompleteProfile';

export const metadata: Metadata = { title: 'Compléter mon profil', robots: { index: false } };

export default function CompleteProfileRoute() {
  return <CompleteProfilePage />;
}
