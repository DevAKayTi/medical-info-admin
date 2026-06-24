import { statusConfig } from '@/utils';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const cfg = statusConfig[status] ?? { label: status, class: 'badge-gray' };
  return <span className={`badge ${cfg.class} ${className}`}>{cfg.label}</span>;
}

interface RoleBadgeProps { role: string }
export function RoleBadge({ role }: RoleBadgeProps) {
  const cfg: Record<string, string> = { admin: 'badge-purple', editor: 'badge-blue', manager: 'badge-green' };
  return <span className={`badge ${cfg[role] ?? 'badge-gray'}`}>{role.charAt(0).toUpperCase() + role.slice(1)}</span>;
}
