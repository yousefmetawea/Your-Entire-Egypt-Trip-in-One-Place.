import { useTranslation } from 'react-i18next';
import type { TeamMember } from '../../data/team';
import { useLocalized } from './useLocalized';

export interface TeamPortraitProps {
  member: TeamMember;
  /** Colour reveal. Portraits rest in monochrome. */
  revealed?: boolean;
  sizes: string;
  eager?: boolean;
  className?: string;
}

function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2);
}

/** The member's photo or avatar. Members without one get an initials tile with the same crop. */
export function TeamPortrait({
  member,
  revealed = false,
  sizes,
  eager = false,
  className,
}: TeamPortraitProps) {
  const { t } = useTranslation();
  const pick = useLocalized();
  const name = pick(member.name);
  const classes = ['tp', revealed ? 'tp--color' : '', className ?? ''].filter(Boolean).join(' ');

  if (member.photo) {
    return (
      <div className={classes}>
        <img
          className="tp__img"
          src={member.photo.src}
          srcSet={member.photo.srcSet}
          sizes={sizes}
          alt={t(member.photo.kind === 'avatar' ? 'team.avatarAlt' : 'team.photoAlt', { name })}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          style={{ objectPosition: member.photo.focus ?? '50% 22%' }}
        />
      </div>
    );
  }

  return (
    <div
      className={`${classes} tp--placeholder`}
      role="img"
      aria-label={t('team.photoAlt', { name })}
    >
      <span className="tp__initials" aria-hidden="true">
        <bdi>{initials(member.name.en)}</bdi>
      </span>
    </div>
  );
}
