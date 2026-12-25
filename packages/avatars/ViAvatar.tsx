import { useEffect, useState, type ReactNode } from 'react';
import './vi-avatar.css';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type AvatarVariant = 'filled' | 'outline';
export type AvatarStatus = 'none' | 'online' | 'away' | 'busy' | 'offline';

export interface ViAvatarProps {
  src?: string;
  alt?: string;
  name?: string;
  initials?: string;
  icon?: ReactNode;
  variant?: AvatarVariant;
  size?: AvatarSize;
  status?: AvatarStatus;
  ring?: boolean;
  className?: string;
}

export interface ViAvatarGroupItem {
  id: string;
  src?: string;
  name?: string;
  initials?: string;
  status?: AvatarStatus;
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

export function ViAvatar({
  src,
  alt,
  name,
  initials,
  icon,
  variant = 'filled',
  size = 'md',
  status = 'none',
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

  const core = (
    <span
      className={`vi-avatar vi-avatar--${variant} vi-avatar--${size}${showImage ? ' vi-avatar--image' : ''}${ring ? ' vi-avatar--in-ring' : ''} ${className}`.trim()}
      role={showImage ? undefined : 'img'}
      aria-label={showImage ? undefined : label}
    >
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

      {status !== 'none' && (
        <span
          className={`vi-avatar-status vi-avatar-status--${status}`}
          aria-label={status}
        />
      )}
    </span>
  );

  if (!ring) return core;

  return (
    <span className={`vi-avatar-ring vi-avatar-ring--${size} vi-avatar-ring--${variant}`}>
      {core}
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
