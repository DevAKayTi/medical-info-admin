// ============================================================
// REAL API SERVICES — all calls go to the Express backend
// ============================================================
import api from './api';
import type {
  Product, ProductFormData, ProductCategory,
  Article, ArticleFormData,
  Brand, BrandFormData,
  Certification,
  Job, JobFormData, Applicant,
  GalleryImage,
  AdminUser, UserFormData,
  Inquiry,
  ChartDataPoint, ActivityItem, KPIStat,
  PaginatedResponse, TableFilters,
} from '@/types';

// ── Shared helpers ────────────────────────────────────────────
const buildParams = (filters?: TableFilters) => {
  const p: Record<string, unknown> = {};
  if (filters?.search)   p['search']   = filters.search;
  if (filters?.status && filters.status !== 'all') p['status'] = filters.status;
  if (filters?.category && filters.category !== 'all') p['category'] = filters.category;
  if (filters?.page)     p['page']     = filters.page;
  if (filters?.perPage)  p['limit']    = filters.perPage;
  if (filters?.sortBy)   p['sortBy']   = filters.sortBy;
  if (filters?.sortDir)  p['sortDir']  = filters.sortDir;
  return p;
};

// ── Type mapper: backend → frontend shape ─────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapPaginated = <T>(raw: any, mapper: (item: any) => T): PaginatedResponse<T> => ({
  data: (raw.data ?? []).map(mapper),
  total: raw.meta?.total ?? 0,
  page: raw.meta?.page ?? 1,
  perPage: raw.meta?.limit ?? 10,
  totalPages: raw.meta?.pages ?? 1,
});

// ── Product mappers ───────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapProduct = (d: any): Product => ({
  id: d._id,
  name: d.name,
  sku: d.sku,
  category: d.category?.name ?? d.category ?? '',
  brand: d.brand?.name ?? d.brand ?? '',
  description: d.description,
  inStock: d.inStock ?? true,
  featured: d.featured ?? false,
  status: d.status ?? 'active',
  image: d.images?.[0]?.url ?? d.image ?? '',
  createdAt: d.createdAt,
  updatedAt: d.updatedAt,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapCategory = (d: any): ProductCategory => ({
  id: d._id,
  name: d.name,
  slug: d.slug,
  count: d.productCount ?? 0,
});

// ── Article mapper ────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapArticle = (d: any): Article => ({
  id: d._id,
  title: d.title,
  slug: d.slug,
  excerpt: d.excerpt,
  content: d.content,
  category: d.category,
  author: d.author?.name ?? 'Admin',
  authorImage: d.author?.avatar?.url ?? '',
  image: d.coverImage?.url ?? '',
  tags: d.tags ?? [],
  status: d.status,
  featured: d.featured ?? false,
  publishedAt: d.publishedAt ?? d.createdAt,
  scheduledAt: d.scheduledAt,
  readingTime: d.readingTime ?? 3,
  views: d.views ?? 0,
  createdAt: d.createdAt,
});

// ── Brand mapper ──────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapBrand = (d: any): Brand => ({
  id: d._id,
  name: d.name,
  category: d.category ?? '',
  country: d.country ?? '',
  description: d.description ?? '',
  logo: d.logo?.url,
  website: d.website,
  featured: d.featured ?? false,
  since: d.since,
  status: d.status,
  createdAt: d.createdAt,
});

// ── Inquiry mapper ────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapInquiry = (d: any): Inquiry => ({
  id: d._id,
  firstName: d.firstName,
  lastName: d.lastName,
  email: d.email,
  phone: d.phone,
  company: d.company,
  department: d.department ?? 'General Enquiry',
  subject: d.subject,
  message: d.message,
  status: d.status,
  assignedTo: d.assignedTo?.name,
  createdAt: d.createdAt,
  updatedAt: d.updatedAt,
});

// ── Job mapper ────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapJob = (d: any): Job => ({
  id: d._id,
  title: d.title,
  department: d.department,
  location: d.location,
  type: d.type,
  experience: d.experienceLevel ?? d.experience ?? '',
  salary: d.salaryRange ? `${d.salaryRange.min}-${d.salaryRange.max} ${d.salaryRange.currency}` : undefined,
  description: d.description,
  responsibilities: d.responsibilities ?? [],
  requirements: d.requirements ?? [],
  benefits: d.benefits ?? [],
  status: d.status,
  featured: d.featured ?? false,
  applicants: d.applicationCount ?? 0,
  postedAt: d.createdAt,
  deadline: d.applicationDeadline,
});

// ── Applicant mapper ──────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapApplicant = (d: any): Applicant => ({
  id: d._id,
  jobId: typeof d.job === 'string' ? d.job : d.job?._id ?? '',
  name: d.name,
  email: d.email,
  phone: d.phone,
  experience: String(d.yearsOfExperience ?? ''),
  coverLetter: d.coverLetter ?? '',
  resumeUrl: d.resume?.url,
  status: d.status,
  appliedAt: d.createdAt,
});

// ── Gallery mapper ────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapGallery = (d: any): GalleryImage => ({
  id: d._id,
  title: d.title,
  description: d.description,
  src: d.image?.url ?? '',
  thumbnail: d.image?.thumbnail ?? d.image?.url ?? '',
  category: d.category ?? 'facility',
  size: d.image?.size ?? 0,
  uploadedAt: d.createdAt,
});

// ── User mapper ───────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapUser = (d: any): AdminUser => ({
  id: d._id,
  name: d.name,
  email: d.email,
  role: d.role?.name ?? d.role ?? 'editor',
  avatar: d.avatar?.url,
  status: d.status,
  lastLogin: d.lastLogin,
  createdAt: d.createdAt,
});

// ── Certification mapper ───────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapCertification = (d: any): Certification => ({
  id: d._id,
  name: d.name,
  issuer: d.issuer,
  type: d.type === 'ISO' || d.type === 'GMP' || d.type === 'FDA' || d.type === 'WHO' || d.type === 'CE' ? 'certification' : 'certification',
  description: d.description ?? '',
  issueDate: d.issueDate,
  expiryDate: d.expiryDate,
  image: d.image?.url ?? '',
  documentUrl: d.document?.url,
  status: d.status === 'valid' ? 'valid' : d.status === 'expired' ? 'expired' : 'pending',
  createdAt: d.createdAt,
});

// ============================================================
// PRODUCT SERVICE
// ============================================================
export const productService = {
  getAll: async (filters?: TableFilters): Promise<PaginatedResponse<Product>> => {
    const { data } = await api.get('/products', { params: buildParams(filters) });
    return mapPaginated(data, mapProduct);
  },
  getById: async (id: string): Promise<Product | undefined> => {
    const { data } = await api.get(`/products/${id}`);
    return mapProduct(data.data);
  },
  create: async (form: ProductFormData): Promise<Product> => {
    const { data } = await api.post('/products', form);
    return mapProduct(data.data);
  },
  update: async (id: string, form: ProductFormData): Promise<Product> => {
    const { data } = await api.put(`/products/${id}`, form);
    return mapProduct(data.data);
  },
  delete: async (id: string): Promise<void> => { await api.delete(`/products/${id}`); },
  getCategories: async (): Promise<ProductCategory[]> => {
    const { data } = await api.get('/categories/public');
    return (data.data ?? []).map(mapCategory);
  },
};

// ============================================================
// INQUIRY SERVICE
// ============================================================
export const inquiryService = {
  getAll: async (filters?: TableFilters): Promise<PaginatedResponse<Inquiry>> => {
    const { data } = await api.get('/inquiries', { params: buildParams(filters) });
    return mapPaginated(data, mapInquiry);
  },
  getById: async (id: string): Promise<Inquiry | undefined> => {
    const { data } = await api.get(`/inquiries/${id}`);
    return mapInquiry(data.data);
  },
  updateStatus: async (id: string, status: Inquiry['status']): Promise<Inquiry> => {
    const { data } = await api.patch(`/inquiries/${id}/status`, { status });
    return mapInquiry(data.data);
  },
  respond: async (id: string, responseText: string): Promise<Inquiry> => {
    const { data } = await api.post(`/inquiries/${id}/respond`, { response: responseText });
    return mapInquiry(data.data);
  },
  delete: async (id: string): Promise<void> => { await api.delete(`/inquiries/${id}`); },
};

// ============================================================
// NEWS SERVICE
// ============================================================
export const newsService = {
  getAll: async (filters?: TableFilters): Promise<PaginatedResponse<Article>> => {
    const { data } = await api.get('/news', { params: buildParams(filters) });
    return mapPaginated(data, mapArticle);
  },
  getById: async (id: string): Promise<Article | undefined> => {
    const { data } = await api.get(`/news/${id}`);
    return mapArticle(data.data);
  },
  create: async (form: ArticleFormData): Promise<Article> => {
    const payload = { ...form, tags: typeof form.tags === 'string' ? (form.tags as string).split(',').map((t) => t.trim()).filter(Boolean) : form.tags };
    const { data } = await api.post('/news', payload);
    return mapArticle(data.data);
  },
  update: async (id: string, form: ArticleFormData): Promise<Article> => {
    const payload = { ...form, tags: typeof form.tags === 'string' ? (form.tags as string).split(',').map((t) => t.trim()).filter(Boolean) : form.tags };
    const { data } = await api.put(`/news/${id}`, payload);
    return mapArticle(data.data);
  },
  togglePublish: async (id: string): Promise<Article> => {
    const { data } = await api.patch(`/news/${id}/toggle-publish`);
    return mapArticle(data.data);
  },
  delete: async (id: string): Promise<void> => { await api.delete(`/news/${id}`); },
};

// ============================================================
// BRAND SERVICE
// ============================================================
export const brandService = {
  getAll: async (filters?: TableFilters): Promise<PaginatedResponse<Brand>> => {
    const { data } = await api.get('/brands', { params: buildParams(filters) });
    return mapPaginated(data, mapBrand);
  },
  create: async (form: BrandFormData): Promise<Brand> => {
    const { data } = await api.post('/brands', form);
    return mapBrand(data.data);
  },
  update: async (id: string, form: BrandFormData): Promise<Brand> => {
    const { data } = await api.put(`/brands/${id}`, form);
    return mapBrand(data.data);
  },
  delete: async (id: string): Promise<void> => { await api.delete(`/brands/${id}`); },
};

// ============================================================
// CERTIFICATION SERVICE
// ============================================================
export const certificationService = {
  getAll: async (filters?: TableFilters): Promise<PaginatedResponse<Certification>> => {
    const { data } = await api.get('/certifications', { params: buildParams(filters) });
    return mapPaginated(data, mapCertification);
  },
  delete: async (id: string): Promise<void> => { await api.delete(`/certifications/${id}`); },
};

// ============================================================
// CAREER SERVICE
// ============================================================
export const careerService = {
  getAll: async (filters?: TableFilters): Promise<PaginatedResponse<Job>> => {
    const { data } = await api.get('/careers', { params: buildParams(filters) });
    return mapPaginated(data, mapJob);
  },
  getById: async (id: string): Promise<Job | undefined> => {
    const { data } = await api.get(`/careers/${id}`);
    return mapJob(data.data);
  },
  create: async (form: JobFormData): Promise<Job> => {
    const payload = {
      ...form,
      responsibilities: typeof form.responsibilities === 'string' ? (form.responsibilities as string).split('\n').filter(Boolean) : form.responsibilities,
      requirements: typeof form.requirements === 'string' ? (form.requirements as string).split('\n').filter(Boolean) : form.requirements,
      benefits: typeof form.benefits === 'string' ? (form.benefits as string).split('\n').filter(Boolean) : form.benefits,
    };
    const { data } = await api.post('/careers', payload);
    return mapJob(data.data);
  },
  update: async (id: string, form: JobFormData): Promise<Job> => {
    const payload = {
      ...form,
      responsibilities: typeof form.responsibilities === 'string' ? (form.responsibilities as string).split('\n').filter(Boolean) : form.responsibilities,
      requirements: typeof form.requirements === 'string' ? (form.requirements as string).split('\n').filter(Boolean) : form.requirements,
      benefits: typeof form.benefits === 'string' ? (form.benefits as string).split('\n').filter(Boolean) : form.benefits,
    };
    const { data } = await api.put(`/careers/${id}`, payload);
    return mapJob(data.data);
  },
  delete: async (id: string): Promise<void> => { await api.delete(`/careers/${id}`); },
  getApplicants: async (jobId: string): Promise<Applicant[]> => {
    const { data } = await api.get(`/careers/${jobId}/applicants`);
    return (data.data ?? []).map(mapApplicant);
  },
  updateApplicantStatus: async (jobId: string, applicantId: string, status: Applicant['status']): Promise<Applicant> => {
    const { data } = await api.patch(`/careers/${jobId}/applicants/${applicantId}/status`, { status });
    return mapApplicant(data.data);
  },
};

// ============================================================
// GALLERY SERVICE
// ============================================================
export const galleryService = {
  getAll: async (filters?: TableFilters): Promise<PaginatedResponse<GalleryImage>> => {
    const { data } = await api.get('/gallery', { params: buildParams(filters) });
    return mapPaginated(data, mapGallery);
  },
  delete: async (id: string): Promise<void> => { await api.delete(`/gallery/${id}`); },
  upload: async (file: File, title?: string, category?: string): Promise<GalleryImage> => {
    const form = new FormData();
    form.append('image', file);
    if (title) form.append('title', title);
    if (category) form.append('category', category);
    const { data } = await api.post('/gallery', form, { headers: { 'Content-Type': 'multipart/form-data' } });
    return mapGallery(data.data);
  },
  bulkDelete: async (ids: string[]): Promise<void> => {
    await api.post('/gallery/bulk-delete', { ids });
  },
};

// ============================================================
// USER SERVICE
// ============================================================
export const userService = {
  getAll: async (filters?: TableFilters): Promise<PaginatedResponse<AdminUser>> => {
    const { data } = await api.get('/admin/users', { params: buildParams(filters) });
    return mapPaginated(data, mapUser);
  },
  create: async (form: UserFormData): Promise<AdminUser> => {
    const { data } = await api.post('/admin/users', form);
    return mapUser(data.data);
  },
  update: async (id: string, form: UserFormData): Promise<AdminUser> => {
    const { data } = await api.put(`/admin/users/${id}`, form);
    return mapUser(data.data);
  },
  delete: async (id: string): Promise<void> => { await api.delete(`/admin/users/${id}`); },
};

// ============================================================
// DASHBOARD SERVICE
// ============================================================
export const dashboardService = {
  getKPIs: async (): Promise<KPIStat[]> => {
    const { data } = await api.get('/admin/dashboard/stats');
    const s = data.data ?? {};
    return [
      { label: 'Total Products',  value: s.products        ?? 0, change: 0, changeType: 'neutral', icon: 'Package',       color: 'blue' },
      { label: 'Open Inquiries',  value: s.newInquiries     ?? 0, change: 0, changeType: 'neutral', icon: 'MessageSquare', color: 'amber' },
      { label: 'Published News',  value: s.publishedNews    ?? 0, change: 0, changeType: 'neutral', icon: 'Newspaper',     color: 'teal' },
      { label: 'Active Jobs',     value: s.activeJobs       ?? 0, change: 0, changeType: 'neutral', icon: 'Briefcase',     color: 'purple' },
      { label: 'Admin Users',     value: s.totalUsers       ?? 0, change: 0, changeType: 'neutral', icon: 'Users',         color: 'indigo' },
      { label: 'Gallery Items',   value: s.totalGallery     ?? 0, change: 0, changeType: 'neutral', icon: 'Image',         color: 'rose' },
    ];
  },

  getChartData: async (): Promise<ChartDataPoint[]> => {
    const { data } = await api.get('/admin/dashboard/inquiry-trend');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (data.data ?? []).map((d: any) => ({
      date: d._id ?? d.date,
      inquiries: d.total ?? d.inquiries ?? 0,
      resolved: d.resolved ?? 0,
    }));
  },

  getCategoryData: async () => {
    const { data } = await api.get('/admin/dashboard/products-by-category');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (data.data ?? []).map((d: any) => ({ name: d.name ?? 'Other', value: d.count ?? 0 }));
  },

  getRecentActivity: async (): Promise<ActivityItem[]> => {
    const { data } = await api.get('/admin/dashboard/recent-activity');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (data.data ?? []).map((d: any, i: number) => ({
      id: d._id ?? String(i),
      type: d.module ?? 'inquiry',
      action: d.action ?? 'Activity',
      subject: d.description ?? d.subject ?? '',
      user: d.user?.name ?? 'System',
      timestamp: d.timestamp ?? d.createdAt,
    }));
  },
};
