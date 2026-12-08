export const GENDER_OPTIONS = ['Male', 'Female', 'Other'];

export const STATUS_OPTIONS = ['Active', 'Inactive', 'Graduated', 'Suspended'];

export const DEPARTMENT_SUGGESTIONS = [
  'Computer Science',
  'Information Technology',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electrical Engineering',
  'Business Administration',
  'Mathematics',
];

export const STATUS_STYLES = {
  Active: {
    badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
    dot: 'bg-emerald-500',
    bar: 'bg-emerald-500',
  },
  Inactive: {
    badge: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-500/20',
    dot: 'bg-slate-400',
    bar: 'bg-slate-400',
  },
  Graduated: {
    badge: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20',
    dot: 'bg-indigo-500',
    bar: 'bg-indigo-500',
  },
  Suspended: {
    badge: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
    dot: 'bg-rose-500',
    bar: 'bg-rose-500',
  },
};

export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
};

export const toInputDate = (dateValue) => {
  if (!dateValue) return '';
  const str = String(dateValue);
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.slice(0, 10);
  }
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().slice(0, 10);
};

export const getInitials = (fullName = '') => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};
