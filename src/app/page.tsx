import Link from 'next/link';

import { buttonClass, Callout, Card } from '@/components/ui';

const STEPS = [
  'Take or upload a photo of the pack, or type the NAFDAC number yourself.',
  'Confirm the number the site found.',
  'Look it up in the official NAFDAC Greenbook and record what you saw.',
];

export default function HomePage() {
  return (
    <>
      <div className="space-y-3 py-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Is this medicine registered?
        </h1>
        <p className="text-muted text-lg leading-7">
          Check a medicine against NAFDAC’s official register, using the registration number printed
          on its pack.
        </p>
      </div>

      <Card className="space-y-3">
        <Link href="/check/" className={buttonClass('primary')}>
          Scan the pack
        </Link>
        <Link href="/check/?mode=type" className={buttonClass('secondary')}>
          Type the number
        </Link>
      </Card>

      <Card>
        <h2 className="mb-4 text-lg font-bold">How it works</h2>
        <ol className="space-y-4">
          {STEPS.map((step, i) => (
            <li key={step} className="flex gap-3">
              <span
                aria-hidden
                className="bg-brand-tint text-brand-dark flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold"
              >
                {i + 1}
              </span>
              <span className="leading-7">{step}</span>
            </li>
          ))}
        </ol>
      </Card>

      <Callout tone="warn" title="What this can and can’t tell you">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            A listed number means NAFDAC registered a product with that number. It doesn’t prove the
            pack in your hand is genuine, because fake packs can copy real numbers.
          </li>
          <li>RxVerify is not medical advice. Ask a pharmacist or doctor if you’re unsure.</li>
        </ul>
      </Callout>
    </>
  );
}
