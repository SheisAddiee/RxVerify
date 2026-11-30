import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CheckForm } from '@/components/CheckForm';

export const metadata: Metadata = { title: 'Check a medicine' };

export default function CheckPage() {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Check a medicine</h1>
      <Suspense>
        <CheckForm />
      </Suspense>
    </>
  );
}
