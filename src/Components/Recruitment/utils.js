/** Normalize resume URL from backend (removes /public prefix, fixes backslashes) */
export const formatResumeUrl = (url) => {
  if (!url) return '';
  return url.replace('/public', '').replace(/\\/g, '/');
};

/** Get initials from a full name */
export const getInitials = (name) => {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  return parts.length > 1
    ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    : parts[0][0].toUpperCase();
};

/** Get round name from candidate's current round order */
export const getRoundName = (candidate) => {
  const round = candidate.jobOpening?.rounds?.find(r => r.order === candidate.currentRoundOrder);
  return round?.roundName || `Round ${candidate.currentRoundOrder}`;
};

/** Statuses that are terminal (no further actions) */
export const CLOSED_STATUSES = ['Hired', 'Rejected', 'Withdrawn'];
