import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import type { PlannerFormValues } from '../../types';
import { enumerateDates, formatIsoDate, isIsoDate } from '../../lib/date';
import {
  getAccommodationPreferenceLabelKey,
  getBudgetTierLabelKey,
  getInterestLabelKey,
  getTransportPreferenceLabelKey,
  isBudgetTier,
  MAX_TRAVELERS,
} from '../../lib/planner/options';
import {
  getRouteCities,
  LAND_DOTS,
  MAP_HEIGHT,
  MAP_WIDTH,
  NILE,
  orderRoute,
  project,
  ROUTE_CITIES,
  type RouteCity,
} from '../../lib/planner/routeMap';
import './printTicket.css';

function hashCode(seed: string): string {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36).toUpperCase().padStart(7, '0').slice(0, 7);
}

function barWidths(seed: string): number[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const out: number[] = [];
  for (let i = 0; i < 64; i++) {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    out.push(1 + ((h >>> 0) % 3));
  }
  return out;
}

const ICONS = {
  users:
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  wallet: 'M20 7H5a2 2 0 0 1 0-4h13v4zM3 5v14a2 2 0 0 0 2 2h15V7M16 14h.01',
  bed: 'M2 20V8M2 14h20v6M22 14v-2a4 4 0 0 0-4-4h-8v6M6 11h.01',
  car: 'M5 17h14M3 17v-4l2-5h14l2 5v4M7 17v2M17 17v2M7 13h.01M17 13h.01',
  compass: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM16 8l-2 6-6 2 2-6z',
  calendar:
    'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
} as const;

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

const NILE_PATH = NILE.map(([lat, lon], i) => {
  const { x, y } = project(lat, lon);
  return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
}).join(' ');

function curve(a: RouteCity, b: RouteCity): string {
  const p = project(a.lat, a.lon);
  const q = project(b.lat, b.lon);
  const mx = (p.x + q.x) / 2;
  const my = (p.y + q.y) / 2;
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  return `M${p.x.toFixed(1)} ${p.y.toFixed(1)} Q${(mx - dy * 0.16).toFixed(1)} ${(my + dx * 0.16).toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
}

function PrintMap({ lit, names }: { lit: RouteCity[]; names: Record<string, string> }) {
  const litIds = new Set(lit.map((c) => c.id));
  const points = lit.map((c) => project(c.lat, c.lon));
  return (
    <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="pt-map" style={{ direction: 'ltr' }}>
      {LAND_DOTS.map((dot, i) => {
        let nearest = Infinity;
        for (const p of points) nearest = Math.min(nearest, Math.hypot(dot.x - p.x, dot.y - p.y));
        const glow = nearest < 48 ? 1 - nearest / 48 : 0;
        return (
          <circle
            key={i}
            cx={dot.x}
            cy={dot.y}
            r={glow > 0 ? 3.6 + glow * 1.2 : 3.4}
            fill={glow > 0 ? '#b6ce67' : '#355543'}
            opacity={glow > 0 ? 0.3 + glow * 0.5 : 0.9}
          />
        );
      })}
      <path
        d={NILE_PATH}
        fill="none"
        stroke="#6db3ff"
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.85}
      />
      {lit.slice(1).map((c, i) => (
        <path
          key={`${lit[i].id}-${c.id}`}
          d={curve(lit[i], c)}
          fill="none"
          stroke="#b6ce67"
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray="1 13"
        />
      ))}
      {ROUTE_CITIES.map((city) => {
        const { x, y } = project(city.lat, city.lon);
        const on = litIds.has(city.id);
        return (
          <g key={city.id} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
            <circle r={on ? 15 : 6} fill={on ? '#b6ce67' : '#5b7a66'} opacity={on ? 0.25 : 1} />
            <circle r={on ? 8.5 : 0} fill="#b6ce67" stroke="#0e1a13" strokeWidth={3} />
            {on ? (
              <text
                x={city.label.dx}
                y={city.label.dy}
                textAnchor={city.label.anchor}
                className="pt-map-label"
              >
                {names[city.id]}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Print-only document (hidden on screen, shown by @media print). Rendered into <body> so the
 * rest of the app can be hidden cleanly when the user prints or saves as PDF.
 */
export function PrintTicket({ values }: { values: PlannerFormValues }) {
  const { t, i18n } = useTranslation();
  const notSet = '—';
  const start = formatIsoDate(values.startDate);
  const end = formatIsoDate(values.endDate);
  let length: { days: number; nights: number } | null = null;
  if (
    isIsoDate(values.startDate) &&
    isIsoDate(values.endDate) &&
    values.endDate >= values.startDate
  ) {
    try {
      const days = enumerateDates(values.startDate, values.endDate).length;
      length = { days, nights: Math.max(days - 1, 0) };
    } catch {
      length = null;
    }
  }
  const travelers = Number(values.travelers);
  const hasTravelers = Number.isInteger(travelers) && travelers >= 1 && travelers <= MAX_TRAVELERS;
  const seed = JSON.stringify(values);
  const issued = new Intl.DateTimeFormat(i18n.language, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  const lit = orderRoute(getRouteCities(values.interests));
  const cityNames = Object.fromEntries(
    ROUTE_CITIES.map((c) => [c.id, t(`planner.stage.cities.${c.id}`)]),
  ) as Record<string, string>;

  const cards: { icon: keyof typeof ICONS; tone: string; label: string; value: string }[] = [
    {
      icon: 'users',
      tone: 'lime',
      label: t('planner.summary.travelersLabel'),
      value: hasTravelers ? t('planner.travelers.summary', { count: travelers }) : notSet,
    },
    {
      icon: 'wallet',
      tone: 'amber',
      label: t('planner.summary.budgetLabel'),
      value: isBudgetTier(values.budgetTier) ? t(getBudgetTierLabelKey(values.budgetTier)) : notSet,
    },
    {
      icon: 'bed',
      tone: 'sky',
      label: t('planner.summary.stayLabel'),
      value: t(getAccommodationPreferenceLabelKey(values.accommodationType)),
    },
    {
      icon: 'car',
      tone: 'mint',
      label: t('planner.summary.transportLabel'),
      value: t(getTransportPreferenceLabelKey(values.transportType)),
    },
  ];

  return createPortal(
    <div id="print-ticket" aria-hidden="true">
      <div className="pt-sheet">
        <header className="pt-hero">
          <div className="pt-top">
            <p className="pt-brand">{t('planner.pass.brand')}</p>
            <p className="pt-doc">{t('planner.pass.title')}</p>
          </div>
          <div className="pt-route">
            <div className="pt-city">
              <span>{t('planner.pass.routeFrom')}</span>
              <strong>{t('planner.pass.from')}</strong>
            </div>
            <div className="pt-path" aria-hidden="true">
              <span className="pt-dash" />
              <span className="pt-plane">✈</span>
              <span className="pt-dash" />
            </div>
            <div className="pt-city pt-city-end">
              <span>{t('planner.pass.routeTo')}</span>
              <strong className="pt-egypt">{t('planner.pass.to')}</strong>
            </div>
          </div>
        </header>

        <div className="pt-dates">
          <div>
            <span>{t('planner.pass.depart')}</span>
            <strong>
              <bdi dir="ltr">{start ?? notSet}</bdi>
            </strong>
          </div>
          <div>
            <span>{t('planner.pass.return')}</span>
            <strong>
              <bdi dir="ltr">{end ?? notSet}</bdi>
            </strong>
          </div>
          <div className="pt-len">
            <span>{t('planner.dates.durationLabel')}</span>
            <strong>
              {length
                ? t('planner.dates.duration', {
                    days: t('planner.dates.days', { count: length.days }),
                    nights: t('planner.dates.nights', { count: length.nights }),
                  })
                : notSet}
            </strong>
          </div>
        </div>

        <section className="pt-routecard">
          <PrintMap lit={lit} names={cityNames} />
          <div className="pt-stops">
            <h2>{t('planner.stage.title')}</h2>
            <ol>
              {lit.map((c) => (
                <li key={c.id}>{cityNames[c.id]}</li>
              ))}
            </ol>
          </div>
        </section>

        <dl className="pt-grid">
          {cards.map((c) => (
            <div key={c.label} className={`pt-card pt-${c.tone}`}>
              <span className="pt-ico">
                <Icon name={c.icon} />
              </span>
              <div>
                <dt>{c.label}</dt>
                <dd>{c.value}</dd>
              </div>
            </div>
          ))}
        </dl>

        <section className="pt-interests">
          <h2>
            <Icon name="compass" />
            {t('planner.summary.interestsLabel')}
          </h2>
          <ul>
            {values.interests.length > 0 ? (
              values.interests.map((i, idx) => (
                <li key={i} className={`pt-chip-${idx % 4}`}>
                  {t(getInterestLabelKey(i))}
                </li>
              ))
            ) : (
              <li className="pt-chip-none">{notSet}</li>
            )}
          </ul>
        </section>

        <footer className="pt-stub">
          <div className="pt-meta">
            <p>
              <span>{t('planner.pass.ref')}</span>
              <strong>YT-{hashCode(seed)}</strong>
            </p>
            <p>
              <span>{t('planner.pass.issued')}</span>
              <strong>{issued}</strong>
            </p>
            <p className="pt-legal">{t('planner.pass.demoTicket')}</p>
          </div>
          <div className="pt-bars" aria-hidden="true">
            {barWidths(seed).map((w, i) => (
              <span key={i} style={{ width: `${w * 0.45}mm` }} />
            ))}
          </div>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
