import { useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import './vi-avatar.css';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type AvatarVariant = 'filled' | 'outline';
export type AvatarStatus = 'none' | 'online' | 'away' | 'busy' | 'offline';
export type AvatarBadgeAction = 'none' | 'edit' | 'delete';

export interface ViAvatarProps {
  src?: string;
  alt?: string;
  name?: string;
  initials?: string;
  icon?: ReactNode;
  variant?: AvatarVariant;
  size?: AvatarSize;
  status?: AvatarStatus;
  badge?: AvatarBadgeAction;
  badgeIcon?: ReactNode;
  badgeLabel?: string;
  onBadgeClick?: () => void;
  ring?: boolean;
  className?: string;
}

export interface ViAvatarGroupItem {
  id: string;
  src?: string;
  name?: string;
  initials?: string;
  status?: AvatarStatus;
  badge?: AvatarBadgeAction;
}

export interface ViAvatarGroupProps {
  items: ViAvatarGroupItem[];
  max?: number;
  size?: AvatarSize;
  variant?: AvatarVariant;
  ring?: boolean;
  onItemClick?: (item: ViAvatarGroupItem) => void;
  className?: string;
}

function deriveInitials(name?: string, explicit?: string): string {
  if (explicit && explicit.trim()) return explicit.trim().slice(0, 2).toUpperCase();
  if (!name || !name.trim()) return '';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function DefaultUserGlyph() {
  return (
    <svg
      className="vi-avatar-glyph"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8.5" r="3.75" />
      <path d="M5 19.5c.8-3.4 3.6-5.25 7-5.25s6.2 1.85 7 5.25" />
    </svg>
  );
}

function EditBadgeGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function DeleteBadgeGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export function ViAvatar({
  src,
  alt,
  name,
  initials,
  icon,
  variant = 'filled',
  size = 'md',
  status = 'none',
  badge = 'none',
  badgeIcon,
  badgeLabel,
  onBadgeClick,
  ring = false,
  className = ''
}: ViAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const showImage = Boolean(src && !imgFailed);
  const label = alt ?? name ?? 'Avatar';
  const resolvedInitials = deriveInitials(name, initials);
  const hasBadge = badge !== 'none' || Boolean(badgeIcon);

  const badgeGlyph = badgeIcon ?? (badge === 'delete' ? <DeleteBadgeGlyph /> : <EditBadgeGlyph />);
  const resolvedBadgeLabel = badgeLabel ?? (badge === 'delete' ? 'Delete avatar' : 'Change avatar');

  const handleBadgeClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onBadgeClick?.();
  };

  return (
    <span
      className={`vi-avatar vi-avatar--${variant} vi-avatar--${size}${showImage ? ' vi-avatar--image' : ''}${ring ? ' vi-avatar--ring' : ''} ${className}`.trim()}
      role={showImage ? undefined : 'img'}
      aria-label={showImage ? undefined : label}
    >
      <span className="vi-avatar-ring-halo" aria-hidden="true" />
      <span className="vi-avatar-media">
        {showImage ? (
          <img
            className="vi-avatar-img"
            src={src}
            alt={label}
            onError={() => setImgFailed(true)}
            draggable={false}
          />
        ) : icon ? (
          <span className="vi-avatar-icon" aria-hidden="true">
            {icon}
          </span>
        ) : resolvedInitials ? (
          <span className="vi-avatar-initials" aria-hidden="true">
            {resolvedInitials}
          </span>
        ) : (
          <DefaultUserGlyph />
        )}
      </span>

      {hasBadge ? (
        onBadgeClick ? (
          <button
            type="button"
            className={`vi-avatar-badge vi-avatar-badge--${badge === 'none' ? 'edit' : badge}`}
            aria-label={resolvedBadgeLabel}
            onClick={handleBadgeClick}
          >
            {badgeGlyph}
          </button>
        ) : (
          <span
            className={`vi-avatar-badge vi-avatar-badge--${badge === 'none' ? 'edit' : badge}`}
            aria-label={resolvedBadgeLabel}
          >
            {badgeGlyph}
          </span>
        )
      ) : (
        status !== 'none' && (
          <span
            className={`vi-avatar-status vi-avatar-status--${status}`}
            aria-label={status}
          />
        )
      )}
    </span>
  );
}

export function ViAvatarGroup({
  items,
  max,
  size = 'md',
  variant = 'filled',
  ring = false,
  onItemClick,
  className = ''
}: ViAvatarGroupProps) {
  const limit = typeof max === 'number' && max >= 0 ? max : items.length;
  const visible = items.slice(0, limit);
  const overflow = Math.max(0, items.length - visible.length);

  return (
    <div
      className={`vi-avatar-group vi-avatar-group--${size} ${className}`.trim()}
      role="group"
      aria-label={`${items.length} members`}
    >
      {visible.map((item) => {
        const inner = (
          <ViAvatar
            src={item.src}
            name={item.name}
            initials={item.initials}
            status={item.status}
            badge={item.badge}
            size={size}
            variant={variant}
            ring={ring}
          />
        );
        if (onItemClick) {
          return (
            <button
              key={item.id}
              type="button"
              className="vi-avatar-group-item vi-avatar-group-btn"
              onClick={() => onItemClick(item)}
              aria-label={item.name ?? item.initials ?? 'Member'}
            >
              {inner}
            </button>
          );
        }
        return (
          <span key={item.id} className="vi-avatar-group-item">
            {inner}
          </span>
        );
      })}

      {overflow > 0 && (
        <span
          className={`vi-avatar-group-item vi-avatar-overflow vi-avatar--${variant} vi-avatar--${size}`}
          aria-label={`${overflow} more`}
        >
          <span className="vi-avatar-initials">+{overflow}</span>
        </span>
      )}
    </div>
  );
}
