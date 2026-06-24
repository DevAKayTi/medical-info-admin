import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Download, Calendar, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { certificationService } from '@/services/mockData';
import type { Certification, TableFilters } from '@/types';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/Modal';
import { SearchBar } from '@/components/data/DataTable';
import { useToast } from '@/store/ToastContext';
import { formatDate } from '@/utils';

export default function CertificationsPage() {
  const toast = useToast();
  const [certs, setCerts] = useState<Certification[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<TableFilters>({ search: '', status: 'all' });
  const [deleteItem, setDeleteItem] = useState<Certification | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await certificationService.getAll(filters);
    setCerts(res.data);
    setTotal(res.total);
    setLoading(false);
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async () => {
    if (!deleteItem) return;
    setDeleting(true);
    try { await certificationService.delete(deleteItem.id); toast.success('Certificate removed'); setDeleteItem(null); load(); }
    catch { toast.error('Delete failed'); }
    setDeleting(false);
  };

  const typeIcon = { certification: '🏆', award: '🥇', recognition: '🌟' };
  const statusColors = { valid: 'border-green-200 bg-green-50', expired: 'border-red-200 bg-red-50', pending: 'border-amber-200 bg-amber-50' };

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div><h1 className="page-title">Certifications</h1><p className="text-gray-500 text-sm mt-0.5">Manage compliance certificates and awards</p></div>
        <Button icon={<Plus size={16} />}>Upload Certificate</Button>
      </div>

      <div className="admin-card p-4 flex flex-wrap gap-3 items-center">
        <SearchBar value={filters.search ?? ''} onChange={(v) => setFilters(f => ({ ...f, search: v }))} placeholder="Search certificates…" className="w-64" />
        <select className="form-input w-40" value={filters.status ?? 'all'} onChange={(e) => setFilters(f => ({ ...f, status: e.target.value }))}>
          <option value="all">All Status</option>
          <option value="valid">Valid</option>
          <option value="expired">Expired</option>
          <option value="pending">Pending</option>
        </select>
        <div className="ml-auto">
          <span className="badge badge-green">{certs.filter(c => c.status === 'valid').length} valid</span>{' '}
          <span className="badge badge-red ml-1">{certs.filter(c => c.status === 'expired').length} expired</span>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-48 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {certs.map((cert, i) => (
            <motion.div
              key={cert.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`admin-card p-5 border-2 ${statusColors[cert.status]} transition-all hover:shadow-md`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">{typeIcon[cert.type]}</div>
                  <div>
                    <h3 className="font-heading font-semibold text-gray-900 text-sm">{cert.name}</h3>
                    <p className="text-xs text-gray-500">{cert.issuer}</p>
                  </div>
                </div>
                <StatusBadge status={cert.status} />
              </div>

              <p className="text-xs text-gray-500 line-clamp-2 mb-4">{cert.description}</p>

              <div className="space-y-1.5 text-xs text-gray-500">
                <div className="flex items-center gap-2">
                  <Calendar size={12} className="flex-shrink-0" />
                  <span>Issued: {formatDate(cert.issueDate)}</span>
                </div>
                {cert.expiryDate && (
                  <div className="flex items-center gap-2">
                    <Shield size={12} className={cert.status === 'expired' ? 'text-red-500' : 'text-green-500'} />
                    <span>Expires: {formatDate(cert.expiryDate)}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
                {cert.documentUrl && (
                  <a href={cert.documentUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm flex-1 justify-center">
                    <Download size={13} /> Download
                  </a>
                )}
                <button onClick={() => setDeleteItem(cert)} className="btn btn-ghost btn-sm p-2 text-red-500 hover:bg-red-50">
                  <Trash2 size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <ConfirmDialog open={!!deleteItem} onClose={() => setDeleteItem(null)} onConfirm={handleDelete} loading={deleting}
        title="Remove Certificate" message={`Remove "${deleteItem?.name}"? This cannot be undone.`} />
    </div>
  );
}
