import type { Metadata } from 'next';
import { Suspense } from 'react';

import { ResultView } from '@/components/ResultView';

export const metadata: Metadata = { title: 'Look it up' };

export default function ResultPage() {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">Look it up</h1>
      <Suspense>
        <ResultView />
      </Suspense>
    </>
  );
}
