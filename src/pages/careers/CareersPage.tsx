import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { type ColumnDef } from '@tanstack/react-table';
import { Plus, Pencil, Trash2, Users, Eye } from 'lucide-react';
import { careerService } from '@/services/mockData';
import type { Job, JobFormData, Applicant, TableFilters } from '@/types';
import { DataTable, SearchBar } from '@/components/data/DataTable';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { FormField, FormSelect, FormTextarea, FormToggle } from '@/components/forms/FormComponents';
import { useToast } from '@/store/ToastContext';
import { formatDate, DEPARTMENTS } from '@/utils';

const schema = z.object({
  title: z.string().min(3),
  department: z.string().min(1),
  location: z.string().min(2),
  type: z.enum(['full-time', 'part-time', 'contract', 'internship']),
  experience: z.string().min(1),
  salary: z.string().optional(),
  description: z.string().min(20),
  responsibilities: z.string().min(5),
  requirements: z.string().min(5),
  benefits: z.string().min(5),
  status: z.enum(['active', 'expired', 'draft', 'paused']),
  featured: z.boolean(),
  deadline: z.string().optional(),
});

const typeOptions = [{ value: 'full-time', label: 'Full Time' }, { value: 'part-time', label: 'Part Time' }, { value: 'contract', label: 'Contract' }, { value: 'internship', label: 'Internship' }];
const statusOptions = [{ value: 'active', label: 'Active' }, { value: 'draft', label: 'Draft' }, { value: 'paused', label: 'Paused' }, { value: 'expired', label: 'Expired' }];

export default function CareersPage() {
  const toast = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<TableFilters>({ page: 1, perPage: 10, search: '' });
  const [modal, setModal] = useState<{ type: 'create' | 'edit' | 'delete' | 'applicants'; item?: Job } | null>(null);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [deleting, setDeleting] = useState(false);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<JobFormData>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'full-time', status: 'active', featured: false },
  });
  const featured = watch('featured');

  const load = useCallback(async () => {
    setLoading(true);
    const res = await careerService.getAll(filters);
    setJobs(res.data);
    setTotal(res.total);
    setLoading(false);
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    reset({ title: '', department: '', location: '', type: 'full-time', experience: '', salary: '', description: '', responsibilities: '', requirements: '', benefits: '', status: 'active', featured: false, deadline: '' });
    setModal({ type: 'create' });
  };
  const openEdit = (j: Job) => {
    reset({ ...j, responsibilities: j.responsibilities.join('\n'), requirements: j.requirements.join('\n'), benefits: j.benefits.join('\n'), deadline: j.deadline ?? '' });
    setModal({ type: 'edit', item: j });
  };
  const openApplicants = async (j: Job) => {
    const list = await careerService.getApplicants(j.id);
    setApplicants(list);
    setModal({ type: 'applicants', item: j });
  };

  const onSubmit = async (data: JobFormData) => {
    try {
      if (modal?.type === 'create') { await careerService.create(data); toast.success('Job post created'); }
      else if (modal?.item) { await careerService.update(modal.item.id, data); toast.success('Job updated'); }
      setModal(null); load();
    } catch { toast.error('Failed to save job'); }
  };

  const handleDelete = async () => {
    if (!modal?.item) return;
    setDeleting(true);
    try { await careerService.delete(modal.item.id); toast.success('Job removed'); setModal(null); load(); }
    catch { toast.error('Delete failed'); }
    setDeleting(false);
  };

  const applicantStatusColor: Record<string, string> = {
    new: 'badge-blue', reviewing: 'badge-yellow', shortlisted: 'badge-purple', rejected: 'badge-red', hired: 'badge-green',
  };

  const columns: ColumnDef<Job, unknown>[] = [
    { header: 'Job Title', accessorKey: 'title', cell: ({ row }) => (
      <div>
        <p className="font-semibold text-gray-900 text-sm">{row.original.title}</p>
        <p className="text-xs text-gray-400">{row.original.department} · {row.original.location}</p>
      </div>
    )},
    { header: 'Type', accessorKey: 'type', cell: ({ getValue }) => <span className="text-sm capitalize">{String(getValue()).replace('-', ' ')}</span> },
    { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
    { header: 'Applicants', accessorKey: 'applicants', cell: ({ getValue, row }) => (
      <button onClick={() => openApplicants(row.original)} className="flex items-center gap-1.5 text-blue-600 hover:text-blue-800 font-semibold text-sm">
        <Users size={13} /> {String(getValue())}
      </button>
    )},
    { header: 'Deadline', accessorKey: 'deadline', cell: ({ getValue }) => getValue() ? formatDate(String(getValue())) : '—' },
    { header: 'Actions', id: 'actions', enableSorting: false, cell: ({ row }) => (
      <div className="flex gap-1">
        <button onClick={() => openEdit(row.original)} className="btn btn-ghost btn-sm p-1.5"><Pencil size={14} /></button>
        <button onClick={() => setModal({ type: 'delete', item: row.original })} className="btn btn-ghost btn-sm p-1.5 text-red-500 hover:bg-red-50"><Trash2 size={14} /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div><h1 className="page-title">Careers</h1><p className="text-gray-500 text-sm mt-0.5">Manage job postings and applicants</p></div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>Post a Job</Button>
      </div>

      <div className="admin-card p-4 flex flex-wrap gap-3">
        <SearchBar value={filters.search ?? ''} onChange={(v) => setFilters(f => ({ ...f, search: v, page: 1 }))} placeholder="Search jobs…" className="w-64" />
        <select className="form-input w-40" value={filters.status ?? 'all'} onChange={(e) => setFilters(f => ({ ...f, status: e.target.value, page: 1 }))}>
          <option value="all">All Status</option>
          {statusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <div className="ml-auto text-xs text-gray-400">{total} jobs</div>
      </div>

      <DataTable data={jobs} columns={columns} isLoading={loading} emptyTitle="No job posts"
        total={total} page={filters.page} perPage={filters.perPage} onPageChange={(p) => setFilters(f => ({ ...f, page: p }))} />

      {/* Job Form Modal */}
      <Modal open={modal?.type === 'create' || modal?.type === 'edit'} onClose={() => setModal(null)}
        title={modal?.type === 'create' ? 'Post New Job' : 'Edit Job Post'} size="xl"
        footer={<><Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button><Button form="job-form" type="submit" loading={isSubmitting}>{modal?.type === 'create' ? 'Post Job' : 'Save'}</Button></>}>
        <form id="job-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField {...register('title')} label="Job Title" placeholder="Senior Sales Manager" error={errors.title?.message} required />
          <div className="grid grid-cols-2 gap-4">
            <FormSelect {...register('department')} label="Department" required options={DEPARTMENTS.map(d => ({ value: d, label: d }))} placeholder="Select department" error={errors.department?.message} />
            <FormField {...register('location')} label="Location" placeholder="Dubai, UAE" error={errors.location?.message} required />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <FormSelect {...register('type')} label="Type" required options={typeOptions} error={errors.type?.message} />
            <FormField {...register('experience')} label="Experience" placeholder="3-5 years" error={errors.experience?.message} required />
            <FormField {...register('salary')} label="Salary (optional)" placeholder="AED 15,000 - 20,000" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormSelect {...register('status')} label="Status" required options={statusOptions} error={errors.status?.message} />
            <FormField {...register('deadline')} label="Application Deadline" type="date" />
          </div>
          <FormTextarea {...register('description')} label="Job Description" rows={3} error={errors.description?.message} required />
          <FormTextarea {...register('responsibilities')} label="Responsibilities" rows={4} hint="One per line" error={errors.responsibilities?.message} required />
          <FormTextarea {...register('requirements')} label="Requirements" rows={4} hint="One per line" error={errors.requirements?.message} required />
          <FormTextarea {...register('benefits')} label="Benefits" rows={3} hint="One per line" error={errors.benefits?.message} required />
          <FormToggle label="Featured Job" hint="Highlighted in the careers listing" checked={featured} onChange={(v) => setValue('featured', v)} />
        </form>
      </Modal>

      {/* Applicants Modal */}
      <Modal open={modal?.type === 'applicants'} onClose={() => setModal(null)} title={`Applicants — ${modal?.item?.title}`} size="lg">
        {applicants.length === 0 ? (
          <div className="text-center py-10 text-gray-400 text-sm">No applicants yet</div>
        ) : (
          <div className="space-y-3">
            {applicants.map((a) => (
              <div key={a.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:bg-gray-50">
                <div className="w-9 h-9 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-semibold text-sm flex-shrink-0">
                  {a.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm">{a.name}</p>
                  <p className="text-xs text-gray-400">{a.email} · {a.experience}</p>
                </div>
                <span className={`badge ${applicantStatusColor[a.status] ?? 'badge-gray'}`}>{a.status}</span>
                <span className="text-xs text-gray-400">{formatDate(a.appliedAt)}</span>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmDialog open={modal?.type === 'delete'} onClose={() => setModal(null)} onConfirm={handleDelete} loading={deleting}
        title="Remove Job Post" message={`Remove "${modal?.item?.title}"? This cannot be undone.`} />
    </div>
  );
}
