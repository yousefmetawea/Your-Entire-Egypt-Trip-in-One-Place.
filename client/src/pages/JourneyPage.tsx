import { useTranslation } from 'react-i18next';
import { useParams, useSearchParams } from 'react-router';
import { AppLink } from '../app/AppLink';
import { EmptyState } from '../components/common/EmptyState';
import { JourneyView } from '../components/journeys/JourneyView';
import { TripSkeleton } from '../components/trips/TripSkeleton';
import { Button, ButtonLink } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { Section } from '../components/ui/Section';
import { CompassIcon, InfoIcon } from '../components/ui/icons';
import { usePageMeta } from '../hooks/usePageMeta';
import { useJourney } from '../hooks/useJourney';

export default function JourneyPage() {
  const { t, i18n } = useTranslation();
  const { id = '' } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { journey, places, status, retry } = useJourney(id);
  const isAr = i18n.language === 'ar';
  const title = journey ? (isAr && journey.title.ar ? journey.title.ar : journey.title.en) : null;

  usePageMeta(
    title ?? (status === 'not-found' ? t('journey.notFoundTitle') : status === 'error' ? t('journey.errorTitle') : null),
    journey ? t('journey.metaDescription', { title }) : null,
  );

  if (status === 'loading') return <TripSkeleton />;

  if (status === 'ready' && journey) {
    return <JourneyView key={journey.id} journey={journey} places={places} focusCustomize={searchParams.get('customize') === '1'} />;
  }

  const notFound = status === 'not-found';

  return (
    <Section tone="canvas" spacing="md" className="flex min-h-[60vh] items-center" aria-label={notFound ? t('journey.notFoundTitle') : t('journey.errorTitle')}>
      <Container>
        <EmptyState
          title={notFound ? t('journey.notFoundTitle') : t('journey.errorTitle')}
          description={notFound ? t('journey.notFoundBody') : t('journey.errorBody')}
          role={notFound ? 'status' : 'alert'}
          headingLevel={1}
          icon={notFound ? <CompassIcon /> : <InfoIcon />}
          actions={
            <>
              {!notFound ? (
                <Button variant="secondary" size="md" onClick={retry}>
                  {t('trip.states.retry')}
                </Button>
              ) : null}
              <ButtonLink as={AppLink} href="/plan" variant="primary" size="md">
                {t('journey.fromScratch')}
              </ButtonLink>
              <ButtonLink as={AppLink} href="/discover" variant="secondary" size="md">
                {t('trip.states.backToDiscover')}
              </ButtonLink>
            </>
          }
        />
      </Container>
    </Section>
  );
}
