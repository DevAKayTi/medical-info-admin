import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { type ColumnDef } from '@tanstack/react-table';
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import { newsService } from '@/services/mockData';
import type { Article, ArticleFormData, TableFilters } from '@/types';
import { DataTable, SearchBar } from '@/components/data/DataTable';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { FormField, FormSelect, FormTextarea, FormToggle } from '@/components/forms/FormComponents';
import { useToast } from '@/store/ToastContext';
import { formatDate } from '@/utils';

const schema = z.object({
  title: z.string().min(5, 'Title is required'),
  excerpt: z.string().min(10, 'Excerpt is required'),
  content: z.string().min(20, 'Content is required'),
  category: z.string().min(1, 'Category is required'),
  tags: z.string(),
  status: z.enum(['published', 'draft', 'scheduled', 'archived']),
  featured: z.boolean(),
  scheduledAt: z.string().optional(),
});

const categoryOptions = ['Company News', 'Compliance', 'Business', 'Events', 'Technology'].map(c => ({ value: c, label: c }));
const statusOptions = [
  { value: 'published', label: 'Published' },
  { value: 'draft',     label: 'Draft' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'archived',  label: 'Archived' },
];

export default function NewsPage() {
  const toast = useToast();
  const [articles, setArticles] = useState<Article[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<TableFilters>({ page: 1, perPage: 10, search: '' });
  const [modal, setModal] = useState<{ type: 'create' | 'edit' | 'delete'; item?: Article } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toggling, setToggling] = useState<string | null>(null);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<ArticleFormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'draft', featured: false, tags: '' },
  });
  const featured = watch('featured');

  const load = useCallback(async () => {
    setLoading(true);
    const res = await newsService.getAll(filters);
    setArticles(res.data);
    setTotal(res.total);
    setLoading(false);
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { reset({ title: '', excerpt: '', content: '', category: '', tags: '', status: 'draft', featured: false }); setModal({ type: 'create' }); };
  const openEdit = (item: Article) => {
    reset({ title: item.title, excerpt: item.excerpt, content: item.content, category: item.category, tags: item.tags.join(', '), status: item.status, featured: item.featured });
    setModal({ type: 'edit', item });
  };

  const togglePublish = async (id: string) => {
    setToggling(id);
    try {
      await newsService.togglePublish(id);
      toast.success('Article status toggled');
      load();
    } catch { toast.error('Failed'); }
    setToggling(null);
  };

  const onSubmit = async (data: ArticleFormData) => {
    try {
      if (modal?.type === 'create') { await newsService.create(data); toast.success('Article created'); }
      else if (modal?.item) { await newsService.update(modal.item.id, data); toast.success('Article updated'); }
      setModal(null); load();
    } catch { toast.error('Failed to save article'); }
  };

  const handleDelete = async () => {
    if (!modal?.item) return;
    setDeleting(true);
    try { await newsService.delete(modal.item.id); toast.success('Article deleted'); setModal(null); load(); }
    catch { toast.error('Delete failed'); }
    setDeleting(false);
  };

  const columns: ColumnDef<Article, unknown>[] = [
    { header: 'Article', accessorKey: 'title', cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <img src={row.original.image} alt="" className="w-12 h-9 rounded-lg object-cover flex-shrink-0" />
        <div>
          <p className="font-semibold text-gray-900 text-sm max-w-xs truncate">{row.original.title}</p>
          <p className="text-xs text-gray-400">{row.original.author} · {row.original.readingTime}min read</p>
        </div>
      </div>
    )},
    { header: 'Category', accessorKey: 'category' },
    { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
    { header: 'Views', accessorKey: 'views', cell: ({ getValue }) => (Number(getValue())).toLocaleString() },
    { header: 'Published', accessorKey: 'publishedAt', cell: ({ getValue }) => formatDate(String(getValue())) },
    { header: 'Actions', id: 'actions', enableSorting: false, cell: ({ row }) => (
      <div className="flex items-center gap-1.5">
        <button onClick={() => togglePublish(row.original.id)} disabled={toggling === row.original.id}
          className="btn btn-ghost btn-sm p-1.5" title={row.original.status === 'published' ? 'Unpublish' : 'Publish'}>
          {row.original.status === 'published' ? <EyeOff size={14} className="text-amber-500" /> : <Eye size={14} className="text-green-500" />}
        </button>
        <button onClick={() => openEdit(row.original)} className="btn btn-ghost btn-sm p-1.5"><Pencil size={14} /></button>
        <button onClick={() => setModal({ type: 'delete', item: row.original })} className="btn btn-ghost btn-sm p-1.5 text-red-500 hover:bg-red-50"><Trash2 size={14} /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div><h1 className="page-title">News & Blog</h1><p className="text-gray-500 text-sm mt-0.5">Manage articles and announcements</p></div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>New Article</Button>
      </div>

      <div className="admin-card p-4 flex flex-wrap gap-3">
        <SearchBar value={filters.search ?? ''} onChange={(v) => setFilters(f => ({ ...f, search: v, page: 1 }))} placeholder="Search articles…" className="w-64" />
        <select className="form-input w-40" value={filters.status ?? 'all'} onChange={(e) => setFilters(f => ({ ...f, status: e.target.value, page: 1 }))}>
          <option value="all">All Status</option>
          {statusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <div className="ml-auto text-xs text-gray-400">{total} articles</div>
      </div>

      <DataTable data={articles} columns={columns} isLoading={loading} emptyTitle="No articles found"
        total={total} page={filters.page} perPage={filters.perPage} onPageChange={(p) => setFilters(f => ({ ...f, page: p }))} />

      <Modal open={modal?.type === 'create' || modal?.type === 'edit'} onClose={() => setModal(null)}
        title={modal?.type === 'create' ? 'New Article' : 'Edit Article'} size="xl"
        footer={<><Button variant="secondary" onClick={() => setModal(null)}>Cancel</Button><Button form="news-form" type="submit" loading={isSubmitting}>{modal?.type === 'create' ? 'Create Article' : 'Save'}</Button></>}>
        <form id="news-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField {...register('title')} label="Title" placeholder="Article title…" error={errors.title?.message} required />
          <div className="grid grid-cols-2 gap-4">
            <FormSelect {...register('category')} label="Category" required options={categoryOptions} placeholder="Select category" error={errors.category?.message} />
            <FormSelect {...register('status')} label="Status" required options={statusOptions} error={errors.status?.message} />
          </div>
          <FormTextarea {...register('excerpt')} label="Excerpt" rows={2} placeholder="Brief summary…" error={errors.excerpt?.message} required />
          <FormTextarea {...register('content')} label="Content" rows={8} placeholder="Full article content (markdown or HTML)…" error={errors.content?.message} required hint="Rich text editor will be integrated in production." />
          <FormField {...register('tags')} label="Tags" placeholder="distribution, healthcare, logistics" hint="Comma-separated tags" />
          <FormToggle label="Featured Article" hint="Show on homepage featured section" checked={featured} onChange={(v) => setValue('featured', v)} />
        </form>
      </Modal>

      <ConfirmDialog open={modal?.type === 'delete'} onClose={() => setModal(null)} onConfirm={handleDelete} loading={deleting}
        title="Delete Article" message={`Delete "${modal?.item?.title}"? This cannot be undone.`} />
    </div>
  );
}
