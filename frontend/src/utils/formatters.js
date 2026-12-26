const GRADIENTS = [
  'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
  'linear-gradient(135deg, #0EA5E9 0%, #4F46E5 100%)',
  'linear-gradient(135deg, #10B981 0%, #0D9488 100%)',
  'linear-gradient(135deg, #F59E0B 0%, #EA580C 100%)',
  'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)',
  'linear-gradient(135deg, #6366F1 0%, #3B82F6 100%)',
];

export function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getAvatarGradient(seed = '') {
  const str = String(seed);
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length];
}

export function getHandle(username = '') {
  const clean = String(username).trim().toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');
  return clean || 'member';
}

export function formatRelativeTime(dateInput) {
  if (!dateInput) return 'Just now';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return String(dateInput);

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 45) return 'Just now';
  if (diffSeconds < 3600) {
    const mins = Math.floor(diffSeconds / 60);
    return `${mins} ${mins === 1 ? 'min' : 'mins'} ago`;
  }
  if (diffSeconds < 86400) {
    const hrs = Math.floor(diffSeconds / 3600);
    return `${hrs} ${hrs === 1 ? 'hour' : 'hours'} ago`;
  }
  if (diffSeconds < 172800) return 'Yesterday';
  if (diffSeconds < 604800) {
    const days = Math.floor(diffSeconds / 86400);
    return `${days} days ago`;
  }
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatJoinDate(dateInput) {
  if (!dateInput) return 'Member';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return 'Member';
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function normalizeUserForAvatar(user) {
  if (!user) return null;
  const displayName = user.username || user.name || 'Member';
  return {
    ...user,
    id: user.id || user._id,
    name: displayName,
    username: displayName,
    avatarUrl: user.avatar || user.avatarUrl || '',
    initials: getInitials(displayName),
    gradient: getAvatarGradient(user.id || user._id || displayName),
  };
}
