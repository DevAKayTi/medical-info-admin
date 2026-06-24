// Formatting utilities
export const formatDate = (iso: string, opts?: Intl.DateTimeFormatOptions) =>
  new Date(iso).toLocaleDateString('en-US', opts ?? { year: 'numeric', month: 'short', day: 'numeric' });

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

export const timeAgo = (iso: string): string => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1)    return 'just now';
  if (mins < 60)   return `${mins}m ago`;
  if (hours < 24)  return `${hours}h ago`;
  if (days < 7)    return `${days}d ago`;
  return formatDate(iso);
};

export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024)       return `${bytes} B`;
  if (bytes < 1048576)    return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
};

export const truncate = (str: string, max = 60) =>
  str.length > max ? str.slice(0, max) + '…' : str;

export const slugify = (str: string) =>
  str.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// Class names merger
export const cn = (...classes: (string | undefined | null | false)[]) =>
  classes.filter(Boolean).join(' ');

// Debounce
export const debounce = <T extends (...args: unknown[]) => unknown>(fn: T, delay = 300) => {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

// Role labels + colors
export const roleConfig = {
  admin:   { label: 'Admin',   class: 'badge-purple' },
  editor:  { label: 'Editor',  class: 'badge-blue' },
  manager: { label: 'Manager', class: 'badge-teal' },
} as const;

// Status configs
export const statusConfig: Record<string, { label: string; class: string }> = {
  // Generic
  active:      { label: 'Active',      class: 'badge-green' },
  inactive:    { label: 'Inactive',    class: 'badge-gray' },
  draft:       { label: 'Draft',       class: 'badge-yellow' },
  // Inquiry
  new:         { label: 'New',         class: 'badge-blue' },
  in_progress: { label: 'In Progress', class: 'badge-yellow' },
  resolved:    { label: 'Resolved',    class: 'badge-green' },
  archived:    { label: 'Archived',    class: 'badge-gray' },
  // Article
  published:   { label: 'Published',   class: 'badge-green' },
  scheduled:   { label: 'Scheduled',   class: 'badge-purple' },
  // Job
  expired:     { label: 'Expired',     class: 'badge-red' },
  paused:      { label: 'Paused',      class: 'badge-orange' },
  // Cert
  valid:       { label: 'Valid',       class: 'badge-green' },
  pending:     { label: 'Pending',     class: 'badge-yellow' },
  // Applicant
  reviewing:   { label: 'Reviewing',   class: 'badge-yellow' },
  shortlisted: { label: 'Shortlisted', class: 'badge-purple' },
  rejected:    { label: 'Rejected',    class: 'badge-red' },
  hired:       { label: 'Hired',       class: 'badge-green' },
  // User
  suspended:   { label: 'Suspended',   class: 'badge-red' },
};

export const DEPARTMENTS = ['Commercial','Operations','Technology','Quality Assurance','Finance','Marketing','Human Resources','Legal'];
export const CATEGORIES = ['Pharmaceuticals','Medical Devices','Surgical Supplies','Diagnostics','PPE'];
export const COUNTRIES = ['UAE','Saudi Arabia','Egypt','Qatar','Kuwait','Jordan','Lebanon','Bahrain','Oman','USA','UK','Germany','Switzerland','France','Japan'];
