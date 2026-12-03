import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, useLocation } from 'react-router';
import { motion, useReducedMotion } from 'framer-motion';
import { PageGlow } from '../components/motion/PageGlow';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { LanguageSwitcher } from '../components/layout/LanguageSwitcher';
import { APP_NAME } from '../lib/app';
import { AppLink } from './AppLink';
import { RouteLoading } from './RouteLoading';
import { useAuth } from '../context/useAuth';

function isActive(pathname: string, href: string): boolean {
  if (href === '/discover') {
    return pathname === '/discover' || pathname.startsWith('/places/');
  }

  if (href === '/plan') {
    return pathname === '/plan' || pathname.startsWith('/trip/');
  }

  return pathname === href;
}

export function SiteLayout() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const reduceMotion = useReducedMotion();
  const isHome = pathname === '/';
  const isDiscover = pathname === '/discover' || pathname === '/my-trip';
  const { user, logout } = useAuth();

  const links = [
    {
      label: t('nav.discover'),
      href: '/discover',
      active: isActive(pathname, '/discover'),
    },
    {
      label: t('nav.plan'),
      href: '/plan',
      active: isActive(pathname, '/plan'),
    },
    {
      label: t('nav.aiPlanner'),
      href: '/ai-planner',
      active: isActive(pathname, '/ai-planner'),
    },
    {
      label: t('nav.stayTransport'),
      href: '/stay-transport',
      active: isActive(pathname, '/stay-transport'),
    },
    {
      label: t('nav.myTrip'),
      href: '/my-trip',
      active: isActive(pathname, '/my-trip'),
    },
    {
      label: t('nav.team'),
      href: '/team',
      active: isActive(pathname, '/team'),
    },
  ];

  const footerColumns = [
    {
      heading: t('footer.exploreHeading'),
      links: [
        { label: t('footer.discover'), href: '/discover' },
        { label: t('footer.stayTransport'), href: '/stay-transport' },
        { label: t('footer.team'), href: '/team' },
      ],
    },
    {
      heading: t('footer.planHeading'),
      links: [
        { label: t('footer.plan'), href: '/plan' },
        { label: t('footer.myTrip'), href: '/my-trip' },
      ],
    },
    {
      heading: t('footer.accountHeading'),
      links: user
        ? [
            { label: user.name, href: '/my-trip' },
            { label: t('nav.myTrip'), href: '/my-trip' },
          ]
        : [
            { label: t('footer.signIn'), href: '/login' },
            { label: t('footer.createAccount'), href: '/register' },
          ],
    },
  ] as const;

  const authActions = user ? (
    <div className="flex items-center gap-3">
      <span className="text-xs text-neutral-600 hidden sm:inline">{user.name}</span>
      <button
        type="button"
        onClick={() => void logout()}
        className="text-xs text-neutral-600 hover:text-neutral-900 transition-colors uppercase tracking-wider font-medium"
      >
        {t('nav.signOut')}
      </button>
    </div>
  ) : (
    <AppLink
      href="/login"
      className="inline-flex min-h-8 items-center text-xs text-neutral-700 hover:text-neutral-900 transition-colors uppercase tracking-wider font-semibold"
    >
      {t('nav.signIn')}
    </AppLink>
  );

  const navbarActions = (
    <div className="flex items-center gap-2 sm:gap-3">
      <LanguageSwitcher />
      {authActions}
    </div>
  );

  return (
    <>
      <Navbar
        brandLabel={APP_NAME}
        brandHref="/"
        links={links}
        cta={{ label: t('nav.planCta'), href: '/plan' }}
        actions={navbarActions}
        ariaLabel={t('nav.mainLabel')}
        menuLabel={t('nav.openMenu')}
        closeMenuLabel={t('nav.closeMenu')}
        linkComponent={AppLink}
        ctaLinkComponent={AppLink}
      />

      <main id="main" className={isHome || isDiscover ? 'relative' : 'relative pt-24 md:pt-28'}>
        {isHome || isDiscover ? null : <PageGlow />}
        <motion.div
          key={pathname}
          className="relative z-10"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <Suspense fallback={<RouteLoading fullScreen={false} />}>
            <Outlet />
          </Suspense>
        </motion.div>
      </main>

      <Footer
        brandLabel={APP_NAME}
        brandHref="/"
        description={t('footer.description')}
        note={t('footer.note')}
        columns={footerColumns}
        legal={t('footer.legal')}
        headline={t('footer.headline')}
        cta={{ label: t('footer.cta'), href: '/plan' }}
        ghost={t('footer.ghost')}
        linkComponent={AppLink}
      />
    </>
  );
}
