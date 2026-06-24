import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { type ColumnDef } from '@tanstack/react-table';
import { Plus, Pencil, Trash2, Clock } from 'lucide-react';
import { userService } from '@/services/mockData';
import type { AdminUser, UserFormData, TableFilters } from '@/types';
import { DataTable, SearchBar } from '@/components/data/DataTable';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { StatusBadge, RoleBadge } from '@/components/ui/Badge';
import { FormField, FormSelect } from '@/components/forms/FormComponents';
import { useToast } from '@/store/ToastContext';
import { timeAgo, formatDate } from '@/utils';
import { useAuth } from '@/store/AuthContext';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email required'),
  role: z.enum(['admin', 'editor', 'manager']),
  status: z.enum(['active', 'inactive']),
  password: z.string().optional(),
});

const roleOptions = [{ value: 'admin', label: 'Admin' }, { value: 'editor', label: 'Editor' }, { value: 'manager', label: 'Manager' }];
const statusOptions = [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }];

export default function UsersPage() {
  const toast = useToast();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<TableFilters>({ page: 1, perPage: 10, search: '' });
  const [modal, setModal] = useState<{ type: 'create' | 'edit' | 'delete'; item?: AdminUser } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<UserFormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'editor', status: 'active' },
  });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await userService.getAll(filters);
    setUsers(res.data);
    setTotal(res.total);
    setLoading(false);
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { reset({ name: '', email: '', role: 'editor', status: 'active', password: '' }); setModal({ type: 'create' }); };
  const openEdit = (u: AdminUser) => {
    const safeStatus: 'active' | 'inactive' = u.status === 'active' ? 'active' : 'inactive';
    reset({ name: u.name, email: u.email, role: u.role, status: safeStatus });
    setModal({ type: 'edit', item: u });
  };

  const onSubmit = async (data: UserFormData) => {
    try {
      if (modal?.type === 'create') { await userService.create(data); toast.success('User created successfully'); }
      else if (modal?.item) { await userService.update(modal.item.id, data); toast.success('User updated'); }
      setModal(null); load();
    } catch { toast.error('Failed to save user'); }
  };

  const handleDelete = async () => {
    if (!modal?.item) return;
    if (modal.item.id === currentUser?.id) { toast.error('You cannot delete your own account'); return; }
    setDeleting(true);
    try { await userService.delete(modal.item.id); toast.success('User deleted'); setModal(null); load(); }
    catch { toast.error('Delete failed'); }
    setDeleting(false);
  };

  const columns: ColumnDef<AdminUser, unknown>[] = [
    { header: 'User', accessorKey: 'name', cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <img src={row.original.avatar ?? `https://i.pravatar.cc/150?u=${row.original.email}`} alt="" className="w-9 h-9 rounded-full object-cover flex-shrink-0 ring-2 ring-gray-100" />
        <div>
          <div className="flex items-center gap-1.5">
            <p className="font-semibold text-gray-900 text-sm">{row.original.name}</p>
            {row.original.id === currentUser?.id && <span className="badge badge-blue text-xs">You</span>}
          </div>
          <p className="text-xs text-gray-400">{row.original.email}</p>
        </div>
      </div>
    )},
    { header: 'Role', accessorKey: 'role', cell: ({ getValue }) => <RoleBadge role={String(getValue())} /> },
    { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
    { header: 'Last Login', accessorKey: 'lastLogin', cell: ({ getValue }) => (
      <div className="flex items-center gap-1.5 text-xs text-gray-400">
        <Clock size={12} />
        {getValue() ? timeAgo(String(getValue())) : 'Never'}
      </div>
    )},
    { header: 'Joined', accessorKey: 'createdAt', cell: ({ getValue }) => formatDate(String(getValue())) },
    { header: 'Actions', id: 'actions', enableSorting: false, cell: ({ row }) => (
      <div className="flex gap-1">
        <button onClick={() => openEdit(row.original)} className="btn btn-ghost btn-sm p-1.5"><Pencil size={14} /></button>
        <button
          onClick={() => setModal({ type: 'delete', item: row.original })}
          disabled={row.original.id === currentUser?.id}
          className="btn btn-ghost btn-sm p-1.5 text-red-500 hover:bg-red-50 disabled:opacity-30 disabled:cursor-not-allowed"
        ><Trash2 size={14} /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div><h1 className="page-title">User Management</h1><p className="text-gray-500 text-sm mt-0.5">Manage admin users and role permissions</p></div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>Add User</Button>
      </div>

      {/* Role summary */}
      <div className="grid grid-cols-3 gap-4">
        {['admin', 'editor', 'manager'].map(role => {
          const count = users.filter(u => u.role === role).length;
          const colors = { admin: 'bg-purple-50 text-purple-700 border-purple-100', editor: 'bg-blue-50 text-blue-700 border-blue-100', manager: 'bg-green-50 text-green-700 border-green-100' };
          return (
            <div key={role} className={`admin-card p-4 border ${colors[role as keyof typeof colors]} text-center`}>
              <p className="text-2xl font-bold font-heading">{count}</p>
              <p className="text-xs font-semibold uppercase tracking-wider mt-0.5 capitalize">{role}s</p>
            </div>
          );
        })}
      </div>

      <div className="admin-card p-4 flex flex-wrap gap-3">
        <SearchBar value={filters.search ?? ''} onChange={(v) => setFilters(f => ({ ...f, search: v, page: 1 }))} placeholder="Search users…" className="w-64" />
        <select className="form-input w-36" value={filters.status ?? 'all'} onChange={(e) => setFilters(f => ({ ...f, status: e.target.value, page: 1 }))}>
          <option value="all">All Status</option>
          {statusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <div className="ml-auto text-xs text-gray-400">{total} users</div>
      </div>

      <DataTable data={users} columns={columns} isLoading={loading} emptyTitle="No users found"
        total={total} page={filters.page} perPage={filters.perPage} onPageChange={(p) => setFilters(f => ({ ...f, page: p }))} />

      <Modal open={modal?.type === 'create' || modal?.type === 'edit'} onClose={() => setModal(null)}
        title={modal?.type === 'create' ? 'Add Admin User' : 'Edit User'} size="md"
        footer={<><Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button><Button form="user-form" type="submit" loading={isSubmitting}>{modal?.type === 'create' ? 'Create User' : 'Save'}</Button></>}>
        <form id="user-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField {...register('name')} label="Full Name" placeholder="Ahmed Al-Rashidi" error={errors.name?.message} required />
          <FormField {...register('email')} label="Email Address" type="email" placeholder="user@medisource.com" error={errors.email?.message} required />
          {modal?.type === 'create' && <FormField {...register('password')} label="Password" type="password" placeholder="Minimum 8 characters" hint="User will be prompted to change on first login" />}
          <div className="grid grid-cols-2 gap-4">
            <FormSelect {...register('role')} label="Role" required options={roleOptions} error={errors.role?.message} />
            <FormSelect {...register('status')} label="Status" required options={statusOptions} error={errors.status?.message} />
          </div>
          <div className="p-3 bg-blue-50 rounded-xl text-xs text-blue-700 space-y-1">
            <p><strong>Admin</strong>: Full access to all modules</p>
            <p><strong>Editor</strong>: Can create and edit content, cannot manage users</p>
            <p><strong>Manager</strong>: Read-only + can update inquiry statuses</p>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={modal?.type === 'delete'} onClose={() => setModal(null)} onConfirm={handleDelete} loading={deleting}
        title="Delete User" message={`Delete "${modal?.item?.name}"? They will lose all access immediately.`} />
    </div>
  );
}
