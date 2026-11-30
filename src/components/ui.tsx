import type { ReactNode } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={`border-line rounded-2xl border bg-white p-5 sm:p-6 ${className}`}>
      {children}
    </section>
  );
}

type Variant = 'primary' | 'secondary' | 'danger';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  secondary: 'border-brand text-brand border-2 bg-white hover:bg-brand-tint',
  danger: 'bg-danger text-white hover:opacity-90',
};

/** Shared button styles, for <button>, <a> and <Link>. */
export function buttonClass(variant: Variant = 'primary') {
  return `inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-center text-base leading-snug font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]}`;
}

type Tone = 'info' | 'ok' | 'warn' | 'danger';

const TONES: Record<Tone, { box: string; title: string; icon: string }> = {
  info: { box: 'bg-brand-tint', title: 'text-brand-dark', icon: 'ℹ' },
  ok: { box: 'bg-ok-tint', title: 'text-ok', icon: '✓' },
  warn: { box: 'bg-warn-tint', title: 'text-warn', icon: '!' },
  danger: { box: 'bg-danger-tint', title: 'text-danger', icon: '!' },
};

export function Callout({
  tone = 'info',
  title,
  children,
}: {
  tone?: Tone;
  title?: string;
  children: ReactNode;
}) {
  const t = TONES[tone];
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={`flex gap-3 rounded-xl p-4 ${t.box}`}
    >
      <span
        aria-hidden
        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-current text-xs font-bold ${t.title}`}
      >
        {t.icon}
      </span>
      <div className="space-y-1.5 text-[15px] leading-6">
        {title && <p className={`font-bold ${t.title}`}>{title}</p>}
        {children}
      </div>
    </div>
  );
}
