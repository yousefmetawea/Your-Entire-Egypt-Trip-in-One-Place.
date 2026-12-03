import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Place, TripActivity, TripDay } from '../../types';
import type { ActivityPatch } from '../../lib/builder/editor';
import { getActivityTitle } from '../../lib/builder/display';
import { getAreaLabelKey, getCategoryLabelKey, getDurationLabel } from '../../lib/catalog';
import { formatPriceQuote, formatTime, formatUpdatedDate } from '../../lib/placeDetails';
import { cn } from '../../lib/cn';
import { Badge } from '../ui/Badge';
import { PlaceMedia } from '../places/PlaceMedia';
import { ClockIcon, PencilIcon, TrashIcon } from '../ui/icons';
import { ActivityEditForm } from './ActivityEditForm';

export interface ActivityCardProps {
  activity: TripActivity;
  day: TripDay;
  days: TripDay[];
  index: number;
  place: Place | undefined;
  selected: boolean;
  onSelect: (activityId: string) => void;
  onSave: (activityId: string, patch: ActivityPatch, targetDayId: string) => void;
  onRequestRemove: (activity: TripActivity) => void;
}

const actionButtonClasses =
  'inline-flex size-8 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary';

export function ActivityCard({
  activity,
  day,
  days,
  index,
  place,
  selected,
  onSelect,
  onSave,
  onRequestRemove,
}: ActivityCardProps) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: activity.id, disabled: editing });
  const title =
    getActivityTitle(activity, place) ??
    (activity.source.type === 'place'
      ? t('trip.activity.placeUnavailable')
      : t('trip.builder.activities.untitled'));
  const time = formatTime(activity.startTime) ?? t('trip.activity.timeMissing');
  const duration = getDurationLabel(activity.durationMin);
  const updated = formatUpdatedDate(activity.estimatedCost?.priceUpdatedAt);
  const isCustom = activity.source.type === 'custom';

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      data-stop-id={activity.id}
      className={cn('relative list-none ps-12 sm:ps-14', isDragging && 'z-10 opacity-60')}
    >
      {/* Timeline node: order number, doubles as the drag handle. */}
      <button
        ref={setActivatorNodeRef}
        type="button"
        {...attributes}
        {...listeners}
        aria-label={t('trip.builder.activities.drag', { title })}
        className={cn(
          'absolute start-0 top-5 grid size-9 cursor-grab touch-none place-items-center rounded-full border-2 text-sm font-semibold transition-colors duration-300 active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary sm:size-10',
          selected
            ? 'border-[#1f6b3f] bg-[#b6ce67] text-[#101c15]'
            : 'border-[#1f6b3f]/25 bg-white text-[#1f6b3f]',
          editing && 'pointer-events-none opacity-40',
        )}
      >
        {index + 1}
      </button>

      <article
        className={cn(
          'group/stop overflow-hidden rounded-2xl border bg-white transition-[box-shadow,border-color] duration-300',
          selected
            ? 'border-[#1f6b3f] shadow-[0_0_0_3px_rgba(182,206,103,0.55),0_18px_36px_-24px_rgba(16,28,21,0.5)]'
            : 'border-hairline shadow-[0_14px_28px_-24px_rgba(16,28,21,0.45)]',
          editing && 'border-primary',
        )}
      >
        <div className="flex items-stretch gap-space-md p-space-md">
          {place && place.images.length > 0 ? (
            <button
              type="button"
              onClick={() => onSelect(activity.id)}
              aria-pressed={selected}
              aria-label={t('trip.builder.activities.showOnMap', { title })}
              className="relative hidden w-24 shrink-0 cursor-pointer overflow-hidden rounded-xl bg-surface-container sm:block sm:w-28"
            >
              <PlaceMedia
                place={place}
                sizes="(min-width: 640px) 7rem, 100vw"
                className="absolute inset-0 size-full"
                imgClassName="transition-transform duration-700 group-hover/stop:scale-[1.06] motion-reduce:group-hover/stop:scale-100"
              />
            </button>
          ) : null}

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-space-sm">
              <div className="flex flex-wrap items-center gap-x-space-sm gap-y-0.5">
                <button
                  type="button"
                  onClick={() => onSelect(activity.id)}
                  aria-pressed={selected}
                  aria-label={t('trip.builder.activities.showOnMap', { title })}
                  className="type-label-sm inline-flex cursor-pointer items-center gap-space-xs rounded-full text-secondary transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                >
                  <ClockIcon className="size-4" />
                  <bdi>{time}</bdi>
                </button>
              </div>

              <div className="flex shrink-0 items-center gap-space-xs">
                <button
                  type="button"
                  onClick={() => setEditing((current) => !current)}
                  aria-expanded={editing}
                  aria-label={t('trip.builder.activities.edit', { title })}
                  className={actionButtonClasses}
                >
                  <PencilIcon className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onRequestRemove(activity)}
                  aria-label={t('trip.builder.activities.remove', { title })}
                  className={cn(actionButtonClasses, 'hover:bg-error-container hover:text-error')}
                >
                  <TrashIcon className="size-4" />
                </button>
              </div>
            </div>

            <h3 className="type-title-md mt-space-xs break-words text-primary">{title}</h3>

            <div className="mt-space-xs flex flex-wrap items-center gap-space-xs">
              {place ? (
                <>
                  <Badge tone="neutral" size="sm">
                    {t(getCategoryLabelKey(place.category))}
                  </Badge>
                  <Badge tone="outline" size="sm">
                    {t(getAreaLabelKey(place.area))}
                  </Badge>
                </>
              ) : (
                <Badge tone={isCustom ? 'bronze' : 'danger'} size="sm">
                  {isCustom
                    ? t('trip.activity.customActivity')
                    : t('trip.activity.placeUnavailableBadge')}
                </Badge>
              )}
            </div>

            <p className="type-small mt-space-sm text-on-surface-variant">
              {duration ? t(duration.key, duration.values) : t('trip.activity.durationMissing')}
              <span aria-hidden="true"> · </span>
              <span className="type-label-sm text-primary">
                {t('trip.activity.priceLabel')}:
              </span>{' '}
              {activity.estimatedCost ? (
                <>
                  {formatPriceQuote(activity.estimatedCost)}
                  {updated ? ` · ${t('trip.activity.lastUpdated', { date: updated })}` : null}
                </>
              ) : (
                t('trip.builder.fields.priceMissing')
              )}
            </p>
          </div>
        </div>

        {editing ? (
          <div className="border-t border-hairline px-space-md pb-space-md">
            <ActivityEditForm
              activity={activity}
              day={day}
              days={days}
              onSave={(patch, targetDayId) => {
                onSave(activity.id, patch, targetDayId);
                setEditing(false);
              }}
              onCancel={() => setEditing(false)}
            />
          </div>
        ) : null}
      </article>
    </li>
  );
}
