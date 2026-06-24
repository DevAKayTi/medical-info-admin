import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { type ColumnDef } from '@tanstack/react-table';
import { Plus, Pencil, Trash2, Package } from 'lucide-react';
import { productService } from '@/services/mockData';
import type { Product, ProductFormData, TableFilters } from '@/types';
import { DataTable, SearchBar } from '@/components/data/DataTable';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { FormField, FormSelect, FormToggle } from '@/components/forms/FormComponents';
import { useToast } from '@/store/ToastContext';
import { CATEGORIES, formatDate } from '@/utils';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  sku: z.string().min(2, 'SKU is required'),
  category: z.string().min(1, 'Category is required'),
  brand: z.string().min(1, 'Brand is required'),
  description: z.string().min(10, 'Description required'),
  status: z.enum(['active', 'inactive', 'draft']),
  inStock: z.boolean(),
  featured: z.boolean(),
});

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'draft', label: 'Draft' },
];

export default function ProductsPage() {
  const toast = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<TableFilters>({ page: 1, perPage: 10, search: '', status: 'all' });
  const [modal, setModal] = useState<{ type: 'create' | 'edit' | 'delete'; item?: Product } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<ProductFormData>({
    resolver: zodResolver(schema),
    defaultValues: { inStock: true, featured: false, status: 'active' },
  });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await productService.getAll(filters);
    setProducts(res.data);
    setTotal(res.total);
    setLoading(false);
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    reset({ name: '', sku: '', category: '', brand: '', description: '', status: 'active', inStock: true, featured: false });
    setModal({ type: 'create' });
  };
  const openEdit = (item: Product) => {
    reset({ name: item.name, sku: item.sku, category: item.category, brand: item.brand, description: item.description, status: item.status, inStock: item.inStock, featured: item.featured });
    setModal({ type: 'edit', item });
  };

  const onSubmit = async (data: ProductFormData) => {
    try {
      if (modal?.type === 'create') {
        await productService.create(data);
        toast.success('Product created successfully');
      } else if (modal?.item) {
        await productService.update(modal.item.id, data);
        toast.success('Product updated successfully');
      }
      setModal(null);
      load();
    } catch {
      toast.error('Failed to save product');
    }
  };

  const handleDelete = async () => {
    if (!modal?.item) return;
    setDeleting(true);
    try {
      await productService.delete(modal.item.id);
      toast.success('Product deleted');
      setModal(null);
      load();
    } catch {
      toast.error('Failed to delete product');
    }
    setDeleting(false);
  };

  const columns: ColumnDef<Product, unknown>[] = [
    { header: 'Product', accessorKey: 'name', cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <img src={row.original.image} alt="" className="w-9 h-9 rounded-lg object-cover flex-shrink-0" />
        <div>
          <p className="font-semibold text-gray-900 text-sm">{row.original.name}</p>
          <p className="text-xs text-gray-400">{row.original.sku}</p>
        </div>
      </div>
    )},
    { header: 'Category', accessorKey: 'category' },
    { header: 'Brand', accessorKey: 'brand' },
    { header: 'Stock', accessorKey: 'inStock', cell: ({ getValue }) =>
      <span className={`badge ${getValue() ? 'badge-green' : 'badge-red'}`}>{getValue() ? 'In Stock' : 'Out'}</span>
    },
    { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
    { header: 'Created', accessorKey: 'createdAt', cell: ({ getValue }) => formatDate(String(getValue())) },
    { header: 'Actions', id: 'actions', enableSorting: false, cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <button onClick={() => openEdit(row.original)} className="btn btn-ghost btn-sm p-1.5"><Pencil size={14} /></button>
        <button onClick={() => setModal({ type: 'delete', item: row.original })} className="btn btn-ghost btn-sm p-1.5 text-red-500 hover:bg-red-50"><Trash2 size={14} /></button>
      </div>
    )},
  ];

  const inStock = watch('inStock');
  const featured = watch('featured');

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="text-gray-500 text-sm mt-0.5">Manage your product catalog</p>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>Add Product</Button>
      </div>

      {/* Filters bar */}
      <div className="admin-card p-4 flex flex-wrap gap-3 items-center">
        <SearchBar value={filters.search ?? ''} onChange={(v) => setFilters(f => ({ ...f, search: v, page: 1 }))} placeholder="Search by name, SKU, brand…" className="w-64" />
        <select className="form-input w-40" value={filters.status ?? 'all'} onChange={(e) => setFilters(f => ({ ...f, status: e.target.value, page: 1 }))}>
          <option value="all">All Status</option>
          {statusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select className="form-input w-44" value={filters.category ?? 'all'} onChange={(e) => setFilters(f => ({ ...f, category: e.target.value, page: 1 }))}>
          <option value="all">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="ml-auto text-xs text-gray-400">{total} total products</div>
      </div>

      <DataTable
        data={products}
        columns={columns}
        isLoading={loading}
        emptyTitle="No products found"
        emptyMessage="Try adjusting your search or filters."
        total={total}
        page={filters.page}
        perPage={filters.perPage}
        onPageChange={(p) => setFilters(f => ({ ...f, page: p }))}
      />

      {/* Create / Edit Modal */}
      <Modal
        open={modal?.type === 'create' || modal?.type === 'edit'}
        onClose={() => setModal(null)}
        title={modal?.type === 'create' ? 'Add New Product' : 'Edit Product'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
            <Button form="product-form" type="submit" loading={isSubmitting}>{modal?.type === 'create' ? 'Create Product' : 'Save Changes'}</Button>
          </>
        }
      >
        <form id="product-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField {...register('name')} label="Product Name" placeholder="Amoxicillin 500mg" error={errors.name?.message} required />
            <FormField {...register('sku')} label="SKU Code" placeholder="MS-01234" error={errors.sku?.message} required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormSelect {...register('category')} label="Category" required options={CATEGORIES.map(c => ({ value: c, label: c }))} placeholder="Select category" error={errors.category?.message} />
            <FormField {...register('brand')} label="Brand / Manufacturer" placeholder="Pfizer" error={errors.brand?.message} required />
          </div>
          <FormField {...register('description')} label="Description" placeholder="Product description…" error={errors.description?.message} required />
          <FormSelect {...register('status')} label="Status" required options={statusOptions} error={errors.status?.message} />
          <div className="flex gap-6 flex-wrap pt-1">
            <FormToggle label="In Stock" hint="Product is available for orders" checked={inStock} onChange={(v) => setValue('inStock', v)} />
            <FormToggle label="Featured" hint="Show on home page" checked={featured} onChange={(v) => setValue('featured', v)} />
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={modal?.type === 'delete'}
        onClose={() => setModal(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Product"
        message={`Are you sure you want to delete "${modal?.item?.name}"? This action cannot be undone.`}
      />
    </div>
  );
}
