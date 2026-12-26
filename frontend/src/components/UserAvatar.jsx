import React from 'react';
import { getInitials, getAvatarGradient } from '../utils/formatters';

export default function UserAvatar({
  user,
  size = 'md',
  showRing = false,
  showStatus = false,
  className = '',
}) {
  if (!user) return null;

  const displayName = user.username || user.name || 'Member';
  const avatarSrc = user.avatarUrl || user.avatar || '';
  const initials = user.initials || getInitials(displayName);
  const gradient = user.gradient || getAvatarGradient(user.id || user._id || displayName);

  const avatarEl = (
    <span
      className={`avatar avatar--${size} ${className}`}
      style={{ background: gradient }}
      title={displayName}
      aria-label={displayName}
    >
      {avatarSrc ? (
        <img src={avatarSrc} alt={displayName} />
      ) : (
        <span>{initials}</span>
      )}
      {showStatus && <span className="avatar-status" aria-hidden="true" />}
    </span>
  );

  if (showRing) {
    return <span className="avatar-ring">{avatarEl}</span>;
  }

  return avatarEl;
}
