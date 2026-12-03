import { useTranslation } from 'react-i18next';
import { AppLink } from '../../app/AppLink';
import { SectionHeader } from '../common/SectionHeader';
import { Reveal } from '../motion/Reveal';
import { Card } from '../ui/Card';
import { Container } from '../ui/Container';
import { Section } from '../ui/Section';
import { ArrowRightIcon, CompassIcon, MapPinIcon, RouteIcon, SearchIcon } from '../ui/icons';

const steps = [
  {
    key: 'explore',
    Icon: CompassIcon,
    href: '/discover',
    image: '/images/places/pyramids-of-giza.jpg',
    alt: 'Pyramids of Giza exploration',
  },
  {
    key: 'refine',
    Icon: SearchIcon,
    href: '/discover',
    image: '/images/places/khan-el-khalili.jpg',
    alt: 'Khan el-Khalili bazaar curation',
  },
  {
    key: 'shape',
    Icon: RouteIcon,
    href: '/plan',
    image: '/images/places/nile-felucca-sailing.jpg',
    alt: 'Nile felucca sailing and itinerary route',
  },
  {
    key: 'keep',
    Icon: MapPinIcon,
    href: '/my-trip',
    image: '/images/places/shali-fortress.jpg',
    alt: 'Siwa oasis Shali fortress retreat',
  },
] as const;

export function HowItWorks() {
  const { t } = useTranslation();

  return (
    <Section tone="canvas" spacing="md" aria-labelledby="how-heading">
      <Container>
        <SectionHeader
          eyebrow={t('home.how.eyebrow')}
          title={t('home.how.title')}
          description={t('home.how.description')}
          id="how-heading"
          align="center"
        />

        <Reveal className="mt-space-xl">
          <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ key, Icon, href, image, alt }, index) => (
              <Card
                key={key}
                as="article"
                variant="surface"
                padding="md"
                interactive
                className="relative flex h-full flex-col overflow-hidden border border-hairline transition-all duration-500 hover:border-secondary hover:shadow-floating"
              >
                {/* Visual Photography Container — strictly NO text over image */}
                <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-hairline/60 bg-surface-container-low mb-space-md">
                  <img
                    src={image}
                    alt={alt}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-105"
                    loading="lazy"
                  />
                </div>

                <div className="flex items-start justify-between gap-space-md">
                  <span
                    className="font-serif text-3xl font-medium text-secondary/40 leading-none"
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span
                    className="inline-flex size-9 items-center justify-center rounded-full bg-surface-container-low text-secondary [&_svg]:size-4"
                    aria-hidden="true"
                  >
                    <Icon />
                  </span>
                </div>

                <h3 className="type-title mt-space-sm text-primary font-serif font-medium">
                  <AppLink
                    href={href}
                    className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                  >
                    {t(`home.how.steps.${key}.title`)}
                  </AppLink>
                </h3>
                <p className="type-small mt-space-xs text-on-surface-variant leading-relaxed">
                  {t(`home.how.steps.${key}.body`)}
                </p>
                <div className="mt-auto flex items-center gap-1 pt-space-md text-sm font-semibold text-secondary">
                  <span>{t(`home.how.steps.${key}.cta`)}</span>
                  <ArrowRightIcon className="size-4 rtl:rotate-180" aria-hidden="true" />
                </div>
              </Card>
            ))}
          </div>
        </Reveal>

      </Container>
    </Section>
  );
}
