import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { buttonClass } from '../components/ui';

export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-brand-100 text-brand-700">
        <Compass className="size-7" aria-hidden="true" />
      </span>
      <h1 className="mt-5 font-display text-3xl text-ink">We could not find that page</h1>
      <p className="mt-2 max-w-sm text-sm text-ink/60">
        The link may be out of date. Try the dashboard or browse the current departures.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link to="/dashboard" className={buttonClass('primary', 'md')}>
          Go to dashboard
        </Link>
        <Link to="/tours" className={buttonClass('secondary', 'md')}>
          Browse tours
        </Link>
      </div>
    </div>
  );
}
