'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { buttonClass, Callout, Card } from '@/components/ui';
import { GREENBOOK_URL, NAFDAC_COMPLAINTS_DISPLAY, NAFDAC_COMPLAINTS_TEL } from '@/lib/nafdac';
import { normalizeNrn } from '@/lib/nrn';
import { saveCheck, type Outcome } from '@/lib/storage';

export function ResultView() {
  const raw = useSearchParams().get('nrn');
  const nrn = raw ? normalizeNrn(raw) : null;

  const [copied, setCopied] = useState<boolean | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);

  if (!nrn) {
    return (
      <>
        <Callout tone="danger" title="No valid number">
          This page needs a NAFDAC number such as 04-0758.
        </Callout>
        <Link href="/check/" className={buttonClass('primary')}>
          Check a medicine
        </Link>
      </>
    );
  }

  // The link opens the Greenbook itself; this only copies the number first.
  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(nrn);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const record = (value: Outcome) => {
    try {
      saveCheck(nrn, value);
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
    setOutcome(value);
  };

  return (
    <>
      <Card className="text-center">
        <p className="text-muted text-sm font-semibold tracking-wider uppercase">NAFDAC number</p>
        <p className="mt-1 text-4xl font-bold tracking-widest tabular-nums">{nrn}</p>
      </Card>

      <Card className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold">Look it up in the NAFDAC Greenbook</h2>
          <p className="leading-7">
            The Greenbook is NAFDAC’s official list of registered medicines. Search it for this
            number, then compare the result with your pack.
          </p>
        </div>
        <a
          href={GREENBOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={copyNumber}
          className={buttonClass('primary')}
        >
          Copy number and open Greenbook ↗
        </a>
        {copied !== null && (
          <p className="text-muted text-sm" aria-live="polite">
            {copied
              ? `${nrn} is copied. Paste it into the Greenbook search box.`
              : `Type ${nrn} into the Greenbook search box.`}
          </p>
        )}
      </Card>

      {outcome === null ? (
        <Card className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold">What did the Greenbook show?</h2>
            <p className="text-muted">
              Count it as listed only if the product name, strength and manufacturer all match your
              pack.
            </p>
          </div>
          <button type="button" className={buttonClass('primary')} onClick={() => record('listed')}>
            Listed, and the details match
          </button>
          <button
            type="button"
            className={buttonClass('secondary')}
            onClick={() => record('not_listed')}
          >
            Not listed, or details don’t match
          </button>
        </Card>
      ) : outcome === 'listed' ? (
        <Callout tone="ok" title="Registered with NAFDAC">
          <p>
            NAFDAC has registered a product with this number. That’s a good sign, but fake packs
            sometimes copy real numbers, so also:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Check the expiry date and that the seal is unbroken.</li>
            <li>Look for poor printing, spelling mistakes or a different pack design.</li>
            <li>Buy from a licensed pharmacy, and ask the pharmacist if anything seems off.</li>
          </ul>
        </Callout>
      ) : (
        <Callout tone="danger" title="Don’t take it yet">
          <p>
            If the number isn’t in the Greenbook, or the details don’t match, the product may be
            unregistered or falsified.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Show the pack to a pharmacist before using it.</li>
            <li>
              Report it to NAFDAC on{' '}
              <span className="whitespace-nowrap">{NAFDAC_COMPLAINTS_DISPLAY}</span>.
            </li>
          </ul>
          <a href={NAFDAC_COMPLAINTS_TEL} className={`${buttonClass('danger')} mt-3`}>
            Call NAFDAC
          </a>
        </Callout>
      )}

      {saveFailed && (
        <Callout tone="warn">
          This check couldn’t be saved to your history. Your browser may be blocking storage.
        </Callout>
      )}

      {outcome !== null && (
        <div className="space-y-3">
          <Link href="/check/" className={buttonClass('primary')}>
            Check another medicine
          </Link>
          <Link href="/history/" className={buttonClass('secondary')}>
            View history
          </Link>
        </div>
      )}
    </>
  );
}
