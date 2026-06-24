import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Trash2, X, Check, Image as ImageIcon } from 'lucide-react';
import { galleryService } from '@/services/mockData';
import type { GalleryImage, TableFilters } from '@/types';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Modal';
import { useToast } from '@/store/ToastContext';
import { formatFileSize, formatDate } from '@/utils';

const categories = ['all', 'facility', 'warehouse', 'event', 'team', 'product'] as const;

export default function GalleryPage() {
  const toast = useToast();
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [preview, setPreview] = useState<GalleryImage | null>(null);
  const [deleteItem, setDeleteItem] = useState<GalleryImage | null>(null);
  const [bulkDelete, setBulkDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await galleryService.getAll({ category: category === 'all' ? undefined : category, perPage: 50 });
    setImages(res.data);
    setLoading(false);
  }, [category]);

  useEffect(() => { load(); }, [load]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploading(true);
    try {
      await Promise.all(files.map(f => galleryService.upload(f)));
      toast.success(`${files.length} image(s) uploaded`);
      load();
    } catch { toast.error('Upload failed'); }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      if (bulkDelete) {
        await Promise.all([...selected].map(id => galleryService.delete(id)));
        toast.success(`${selected.size} image(s) deleted`);
        setSelected(new Set());
        setBulkDelete(false);
      } else if (deleteItem) {
        await galleryService.delete(deleteItem.id);
        toast.success('Image deleted');
        setDeleteItem(null);
        if (preview?.id === deleteItem.id) setPreview(null);
      }
      load();
    } catch { toast.error('Delete failed'); }
    setDeleting(false);
  };

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div>
          <h1 className="page-title">Media Gallery</h1>
          <p className="text-gray-500 text-sm mt-0.5">{images.length} images · {selected.size > 0 ? `${selected.size} selected` : 'Click to select'}</p>
        </div>
        <div className="flex items-center gap-2">
          {selected.size > 0 && (
            <Button variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => setBulkDelete(true)}>
              Delete ({selected.size})
            </Button>
          )}
          <Button icon={<Upload size={16} />} loading={uploading} onClick={() => fileRef.current?.click()}>
            Upload Images
          </Button>
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} />
        </div>
      </div>

      {/* Category filters */}
      <div className="flex gap-2 flex-wrap">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => { setCategory(cat); setSelected(new Set()); }}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${
              category === cat ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300'
            }`}
          >{cat}</button>
        ))}
      </div>

      {/* Upload drop zone */}
      <div
        className="border-2 border-dashed border-gray-200 rounded-2xl py-8 flex flex-col items-center gap-2 text-center cursor-pointer hover:border-blue-300 hover:bg-blue-50/50 transition-all"
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
          if (files.length) { const dt = new DataTransfer(); files.forEach(f => dt.items.add(f)); if (fileRef.current) { Object.defineProperty(fileRef.current, 'files', { value: dt.files }); fileRef.current.dispatchEvent(new Event('change', { bubbles: true })); } }
        }}
      >
        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
          <ImageIcon size={22} className="text-gray-400" />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-700">Drag & drop images here or <span className="text-blue-600">browse</span></p>
          <p className="text-xs text-gray-400 mt-0.5">PNG, JPG, WEBP up to 10MB each · Multiple files supported</p>
        </div>
      </div>

      {/* Gallery grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {Array.from({ length: 12 }).map((_, i) => <div key={i} className="skeleton aspect-square rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          <AnimatePresence>
            {images.map((img, i) => {
              const isSelected = selected.has(img.id);
              return (
                <motion.div
                  key={img.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: i * 0.02 }}
                  className={`relative group rounded-xl overflow-hidden cursor-pointer aspect-square ${isSelected ? 'ring-2 ring-blue-500 ring-offset-2' : ''}`}
                  onClick={() => toggleSelect(img.id)}
                  onDoubleClick={() => setPreview(img)}
                >
                  <img src={img.thumbnail} alt={img.title} className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105" />
                  {/* Overlay */}
                  <div className={`absolute inset-0 transition-all duration-200 flex items-start justify-between p-2 ${isSelected ? 'bg-blue-900/30' : 'bg-black/0 group-hover:bg-black/30'}`}>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0 ${isSelected ? 'bg-blue-600 border-blue-600' : 'border-white/70 opacity-0 group-hover:opacity-100'}`}>
                      {isSelected && <Check size={11} className="text-white" />}
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); setDeleteItem(img); }}
                      className="p-1 rounded-lg bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Preview Modal */}
      <AnimatePresence>
        {preview && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPreview(null)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl overflow-hidden shadow-2xl max-w-2xl w-full mx-4"
              onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{preview.title}</p>
                  <p className="text-xs text-gray-400">{formatFileSize(preview.size)} · {formatDate(preview.uploadedAt)} · {preview.category}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => { setDeleteItem(preview); setPreview(null); }} className="btn btn-danger btn-sm"><Trash2 size={14} /></button>
                  <button onClick={() => setPreview(null)} className="btn btn-ghost btn-sm p-1.5"><X size={16} /></button>
                </div>
              </div>
              <img src={preview.src} alt={preview.title} className="w-full max-h-[60vh] object-contain bg-gray-50" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={!!deleteItem || bulkDelete}
        onClose={() => { setDeleteItem(null); setBulkDelete(false); }}
        onConfirm={handleDelete}
        loading={deleting}
        title={bulkDelete ? `Delete ${selected.size} Images` : 'Delete Image'}
        message={bulkDelete ? `Permanently delete ${selected.size} selected images? This cannot be undone.` : `Delete "${deleteItem?.title}"? This cannot be undone.`}
      />
    </div>
  );
}
