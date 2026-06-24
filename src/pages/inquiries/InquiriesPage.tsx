import { useState, useEffect, useCallback } from 'react';
import { type ColumnDef } from '@tanstack/react-table';
import { Eye, Trash2, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Building2, Phone, Mail, Clock } from 'lucide-react';
import { inquiryService } from '@/services/mockData';
import type { Inquiry, TableFilters } from '@/types';
import { DataTable, SearchBar } from '@/components/data/DataTable';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Modal';
import { useToast } from '@/store/ToastContext';
import { formatDateTime, timeAgo } from '@/utils';

const statusOptions = [
  { value: 'new',         label: 'New' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved',    label: 'Resolved' },
  { value: 'archived',    label: 'Archived' },
];

export default function InquiriesPage() {
  const toast = useToast();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<TableFilters>({ page: 1, perPage: 10, search: '', status: 'all' });
  const [selected, setSelected] = useState<Inquiry | null>(null);
  const [deleteItem, setDeleteItem] = useState<Inquiry | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await inquiryService.getAll(filters);
    setInquiries(res.data);
    setTotal(res.total);
    setLoading(false);
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id: string, status: Inquiry['status']) => {
    try {
      await inquiryService.updateStatus(id, status);
      toast.success('Status updated');
      load();
      if (selected?.id === id) setSelected(prev => prev ? { ...prev, status } : null);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    setDeleting(true);
    try {
      await inquiryService.delete(deleteItem.id);
      toast.success('Inquiry deleted');
      setDeleteItem(null);
      if (selected?.id === deleteItem.id) setSelected(null);
      load();
    } catch { toast.error('Delete failed'); }
    setDeleting(false);
  };

  const columns: ColumnDef<Inquiry, unknown>[] = [
    { header: 'Contact', accessorKey: 'firstName', cell: ({ row }) => (
      <div>
        <p className="font-semibold text-gray-900 text-sm">{row.original.firstName} {row.original.lastName}</p>
        <p className="text-xs text-gray-400">{row.original.email}</p>
      </div>
    )},
    { header: 'Company', accessorKey: 'company', cell: ({ getValue }) => <span className="text-sm">{String(getValue() ?? '—')}</span> },
    { header: 'Subject', accessorKey: 'subject', cell: ({ getValue }) => <span className="text-sm text-gray-600 max-w-xs block truncate">{String(getValue())}</span> },
    { header: 'Department', accessorKey: 'department' },
    { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
    { header: 'Received', accessorKey: 'createdAt', cell: ({ getValue }) => <span className="text-xs text-gray-400">{timeAgo(String(getValue()))}</span> },
    { header: '', id: 'actions', enableSorting: false, cell: ({ row }) => (
      <div className="flex items-center gap-1">
        <button onClick={() => setSelected(row.original)} className="btn btn-ghost btn-sm p-1.5"><Eye size={14} /></button>
        <button onClick={() => setDeleteItem(row.original)} className="btn btn-ghost btn-sm p-1.5 text-red-500 hover:bg-red-50"><Trash2 size={14} /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div>
          <h1 className="page-title">Inquiries</h1>
          <p className="text-gray-500 text-sm mt-0.5">Manage contact and product inquiries</p>
        </div>
        <span className="badge badge-red text-sm">{inquiries.filter(i => i.status === 'new').length} new</span>
      </div>

      <div className="admin-card p-4 flex flex-wrap gap-3">
        <SearchBar value={filters.search ?? ''} onChange={(v) => setFilters(f => ({ ...f, search: v, page: 1 }))} placeholder="Search by name, company, email…" className="w-64" />
        <select className="form-input w-44" value={filters.status ?? 'all'} onChange={(e) => setFilters(f => ({ ...f, status: e.target.value, page: 1 }))}>
          <option value="all">All Status</option>
          {statusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <div className="ml-auto text-xs text-gray-400">{total} total inquiries</div>
      </div>

      <div className="flex gap-5">
        <div className="flex-1 min-w-0">
          <DataTable data={inquiries} columns={columns} isLoading={loading}
            emptyTitle="No inquiries" emptyMessage="No inquiries match your filters."
            total={total} page={filters.page} perPage={filters.perPage}
            onPageChange={(p) => setFilters(f => ({ ...f, page: p }))} />
        </div>

        {/* Detail Drawer */}
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 360, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex-shrink-0 overflow-hidden"
            >
              <div className="admin-card h-full overflow-y-auto" style={{ width: 360 }}>
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                  <h3 className="font-heading font-semibold text-gray-900">Inquiry Detail</h3>
                  <button onClick={() => setSelected(null)} className="btn btn-ghost p-1.5"><X size={16} /></button>
                </div>
                <div className="p-5 space-y-5">
                  {/* Contact info */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <div className="w-10 h-10 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold text-sm">
                        {selected.firstName[0]}{selected.lastName[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{selected.firstName} {selected.lastName}</p>
                        <p className="text-xs text-gray-500">{selected.company ?? 'Individual'}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {[
                        { icon: Mail, label: selected.email },
                        { icon: Phone, label: selected.phone ?? '—' },
                        { icon: Building2, label: selected.department },
                        { icon: Clock, label: formatDateTime(selected.createdAt) },
                      ].map(({ icon: Icon, label }) => (
                        <div key={label} className="flex items-center gap-2.5 text-sm text-gray-600">
                          <Icon size={14} className="text-gray-400 flex-shrink-0" />
                          <span className="truncate">{label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Subject & message */}
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Subject</p>
                    <p className="text-sm font-semibold text-gray-900">{selected.subject}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Message</p>
                    <p className="text-sm text-gray-600 leading-relaxed">{selected.message}</p>
                  </div>

                  {/* Status update */}
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Update Status</p>
                    <div className="flex flex-wrap gap-2">
                      {statusOptions.map(({ value, label }) => (
                        <button
                          key={value}
                          onClick={() => updateStatus(selected.id, value as Inquiry['status'])}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                            selected.status === value
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                          }`}
                        >{label}</button>
                      ))}
                    </div>
                  </div>

                  <Button variant="danger" size="sm" className="w-full justify-center" icon={<Trash2 size={14} />}
                    onClick={() => { setDeleteItem(selected); setSelected(null); }}>
                    Delete Inquiry
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ConfirmDialog
        open={!!deleteItem}
        onClose={() => setDeleteItem(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Inquiry"
        message={`Delete the inquiry from ${deleteItem?.firstName} ${deleteItem?.lastName}? This cannot be undone.`}
      />
    </div>
  );
}
