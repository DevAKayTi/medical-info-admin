import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Pencil, Trash2, Globe, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { brandService } from '@/services/mockData';
import type { Brand, BrandFormData, TableFilters } from '@/types';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { FormField, FormSelect, FormTextarea, FormToggle } from '@/components/forms/FormComponents';
import { SearchBar } from '@/components/data/DataTable';
import { useToast } from '@/store/ToastContext';
import { COUNTRIES } from '@/utils';

const schema = z.object({
  name: z.string().min(2),
  category: z.string().min(1),
  country: z.string().min(1),
  description: z.string().min(5),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  featured: z.boolean(),
  since: z.string().optional(),
  status: z.enum(['active', 'inactive']),
});

const categoryOptions = ['Pharmaceuticals', 'Medical Devices', 'Diagnostics', 'Surgical', 'PPE'].map(c => ({ value: c, label: c }));
const statusOptions = [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }];

export default function BrandsPage() {
  const toast = useToast();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<{ type: 'create' | 'edit' | 'delete'; item?: Brand } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<BrandFormData>({
    resolver: zodResolver(schema),
    defaultValues: { featured: false, status: 'active' },
  });
  const featured = watch('featured');

  const load = useCallback(async () => {
    setLoading(true);
    const res = await brandService.getAll({ search, perPage: 24 });
    setBrands(res.data);
    setTotal(res.total);
    setLoading(false);
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { reset({ name: '', category: '', country: '', description: '', website: '', featured: false, status: 'active' }); setModal({ type: 'create' }); };
  const openEdit = (b: Brand) => { reset({ name: b.name, category: b.category, country: b.country, description: b.description, website: b.website ?? '', featured: b.featured, since: b.since, status: b.status }); setModal({ type: 'edit', item: b }); };

  const onSubmit = async (data: BrandFormData) => {
    try {
      if (modal?.type === 'create') { await brandService.create(data); toast.success('Brand added'); }
      else if (modal?.item) { await brandService.update(modal.item.id, data); toast.success('Brand updated'); }
      setModal(null); load();
    } catch { toast.error('Failed to save brand'); }
  };

  const handleDelete = async () => {
    if (!modal?.item) return;
    setDeleting(true);
    try { await brandService.delete(modal.item.id); toast.success('Brand removed'); setModal(null); load(); }
    catch { toast.error('Delete failed'); }
    setDeleting(false);
  };

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div><h1 className="page-title">Brands & Partners</h1><p className="text-gray-500 text-sm mt-0.5">Manage pharmaceutical and device brand partners</p></div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>Add Brand</Button>
      </div>

      <div className="admin-card p-4 flex flex-wrap gap-3 items-center">
        <SearchBar value={search} onChange={setSearch} placeholder="Search brands…" className="w-64" />
        <div className="ml-auto text-xs text-gray-400">{total} brands</div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-36 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {brands.map((brand, i) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="admin-card p-5 flex flex-col gap-3 group hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl flex items-center justify-center text-blue-700 font-heading font-bold text-lg">
                  {brand.name[0]}
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(brand)} className="btn btn-ghost btn-sm p-1.5"><Pencil size={13} /></button>
                  <button onClick={() => setModal({ type: 'delete', item: brand })} className="btn btn-ghost btn-sm p-1.5 text-red-500 hover:bg-red-50"><Trash2 size={13} /></button>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 mb-0.5">
                  <p className="font-heading font-semibold text-gray-900 text-sm">{brand.name}</p>
                  {brand.featured && <Star size={11} className="text-amber-500 fill-amber-500" />}
                </div>
                <p className="text-xs text-gray-400">{brand.category} · {brand.country}</p>
              </div>
              <div className="flex items-center justify-between mt-auto">
                <StatusBadge status={brand.status} />
                {brand.website && (
                  <a href={brand.website} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-blue-600 transition-colors">
                    <Globe size={14} />
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={modal?.type === 'create' || modal?.type === 'edit'} onClose={() => setModal(null)}
        title={modal?.type === 'create' ? 'Add Brand Partner' : 'Edit Brand'} size="md"
        footer={<><Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button><Button form="brand-form" type="submit" loading={isSubmitting}>{modal?.type === 'create' ? 'Add Brand' : 'Save'}</Button></>}>
        <form id="brand-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField {...register('name')} label="Brand Name" placeholder="Pfizer" error={errors.name?.message} required />
            <FormField {...register('since')} label="Partner Since" placeholder="2015" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormSelect {...register('category')} label="Category" required options={categoryOptions} placeholder="Select category" error={errors.category?.message} />
            <FormSelect {...register('country')} label="Country" required options={COUNTRIES.map(c => ({ value: c, label: c }))} placeholder="Select country" error={errors.country?.message} />
          </div>
          <FormField {...register('website')} label="Website URL" placeholder="https://www.brand.com" error={errors.website?.message} />
          <FormTextarea {...register('description')} label="Description" rows={3} placeholder="Brief description of the brand…" error={errors.description?.message} required />
          <FormSelect {...register('status')} label="Status" required options={statusOptions} error={errors.status?.message} />
          <FormToggle label="Featured Partner" hint="Show prominently on the brands page" checked={featured} onChange={(v) => setValue('featured', v)} />
        </form>
      </Modal>

      <ConfirmDialog open={modal?.type === 'delete'} onClose={() => setModal(null)} onConfirm={handleDelete} loading={deleting}
        title="Remove Brand" message={`Remove "${modal?.item?.name}" from your brand partners? This cannot be undone.`} />
    </div>
  );
}
