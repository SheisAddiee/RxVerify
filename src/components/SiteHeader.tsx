'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/check/', label: 'Check' },
  { href: '/history/', label: 'History' },
];

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname.startsWith(href.replace(/\/$/, ''));
}

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="border-line border-b bg-white">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <span
            aria-hidden
            className="bg-brand flex size-8 items-center justify-center rounded-lg text-lg text-white"
          >
            +
          </span>
          RxVerify
        </Link>
        <nav aria-label="Main">
          <ul className="flex gap-1 text-[15px]">
            {LINKS.map(({ href, label }) => {
              const active = isActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={`rounded-lg px-3 py-2 font-medium ${
                      active ? 'bg-brand-tint text-brand-dark' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
