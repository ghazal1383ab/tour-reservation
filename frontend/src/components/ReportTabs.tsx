import { NavLink } from 'react-router-dom';
import { cn } from './ui';

const tabs = [
  { to: '/reports', label: 'Sales', end: true },
  { to: '/reports/best-selling', label: 'Best-selling' },
  { to: '/reports/reservations-per-tour', label: 'Per tour' },
  { to: '/reports/revenue', label: 'Revenue' },
];

export default function ReportTabs() {
  return (
    <nav aria-label="Report sections" className="-mx-1 overflow-x-auto no-scrollbar">
      <ul className="flex min-w-max gap-1 rounded-xl bg-white p-1 ring-1 ring-inset ring-ink/10">
        {tabs.map((tab) => (
          <li key={tab.to}>
            <NavLink
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                cn(
                  'block rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                  isActive ? 'bg-brand-800 text-white' : 'text-ink/60 hover:bg-paper-dark hover:text-ink',
                )
              }
            >
              {tab.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}