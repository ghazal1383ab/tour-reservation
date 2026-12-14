import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Compass, ShieldCheck } from 'lucide-react';

/** Shared split-screen shell for the login / register screens. */
export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-brand-900 lg:block">
        <img
          src="/images/dolomites.jpg"
          alt="Mountain lake in the Dolomites, Italy"
          className="absolute inset-0 size-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/60 to-brand-900/20" />
        <div className="relative flex h-full flex-col justify-between p-10 text-white">
          <Link to="/tours" className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-sand-300 text-brand-950">
              <Compass className="size-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg">Travello</span>
          </Link>
          <div className="max-w-md">
            <h2 className="font-display text-4xl leading-tight">
              Small groups. Real places. Seats you can actually book.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-brand-100/85">
              Browse the current departures, check live seat availability and reserve your place in a couple of
              steps. Your reservations and receipts stay together in one account.
            </p>
            <p className="mt-8 flex items-center gap-2 text-xs text-brand-100/70">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Demo environment · payments are simulated, no card is charged
            </p>
          </div>
        </div>
      </section>

      <section className="flex flex-col justify-center bg-paper px-4 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-md">
          <Link to="/tours" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="grid size-9 place-items-center rounded-xl bg-brand-800 text-sand-300">
              <Compass className="size-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg text-ink">Travello</span>
          </Link>

          <h1 className="font-display text-3xl leading-tight text-ink">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink/60">{subtitle}</p>

          <div className="mt-8">{children}</div>

          {footer && <div className="mt-8 text-sm text-ink/60">{footer}</div>}

          <p className="mt-10 text-xs text-ink/40">
            <Link to="/tours" className="underline decoration-ink/20 underline-offset-2 hover:text-brand-700">
              Continue browsing tours without an account
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
