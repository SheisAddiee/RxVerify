import type { Metadata } from 'next';

import { HistoryList } from '@/components/HistoryList';

export const metadata: Metadata = { title: 'History' };

export default function HistoryPage() {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight">History</h1>
      <HistoryList />
    </>
  );
}
