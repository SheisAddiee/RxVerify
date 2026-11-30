import Link from 'next/link';

import { buttonClass } from '@/components/ui';

export default function NotFound() {
  return (
    <div className="space-y-4 py-8 text-center">
      <h1 className="text-2xl font-bold">This page doesn’t exist</h1>
      <Link href="/" className={buttonClass('primary')}>
        Go to the home page
      </Link>
    </div>
  );
}
