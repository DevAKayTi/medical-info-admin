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

const delay = (ms = 500) => new Promise((r) => setTimeout(r, ms));

// ============================================================
// Mock data helpers
// ============================================================
const IMG = (id: number) => `https://picsum.photos/seed/${id}/400/300`;
const AVATAR = (n: string) => `https://i.pravatar.cc/150?u=${encodeURIComponent(n)}`;

const PRODUCTS: Product[] = Array.from({ length: 24 }, (_, i) => ({
  id: `prod-${i + 1}`,
  name: ['Amoxicillin 500mg', 'Paracetamol 1g', 'Ibuprofen 400mg', 'Omeprazole 20mg', 'Metformin 500mg', 'Atorvastatin 20mg', 'Lisinopril 10mg', 'Surgical Gloves L'][i % 8] + ` — Ref ${i + 1}`,
  sku: `MS-${String(1000 + i).padStart(5, '0')}`,
  category: ['Pharmaceuticals', 'Medical Devices', 'Surgical Supplies', 'Diagnostics', 'PPE'][i % 5],
  brand: ['Pfizer', 'Abbott', 'J&J', 'Roche', 'Siemens'][i % 5],
  description: 'High-quality medical product distributed with full GDP compliance across 18 countries.',
  inStock: i % 4 !== 0,
  featured: i % 5 === 0,
  status: (['active', 'active', 'active', 'inactive', 'draft'] as Product['status'][])[i % 5],
  image: IMG(i + 10),
  createdAt: new Date(2024, i % 12, (i % 28) + 1).toISOString(),
  updatedAt: new Date(2025, i % 12, (i % 28) + 1).toISOString(),
}));

const CATEGORIES: ProductCategory[] = [
  { id: 'c1', name: 'Pharmaceuticals',   slug: 'pharmaceuticals',   count: 6200 },
  { id: 'c2', name: 'Medical Devices',   slug: 'medical-devices',   count: 3400 },
  { id: 'c3', name: 'Surgical Supplies', slug: 'surgical-supplies', count: 2100 },
  { id: 'c4', name: 'Diagnostics',       slug: 'diagnostics',       count: 1800 },
  { id: 'c5', name: 'PPE',               slug: 'ppe',               count: 1500 },
];

const INQUIRIES: Inquiry[] = Array.from({ length: 20 }, (_, i) => ({
  id: `inq-${i + 1}`,
  firstName: ['Ahmed', 'Sarah', 'Omar', 'Fatima', 'John'][i % 5],
  lastName: ['Hassan', 'Johnson', 'Ali', 'Nasser', 'Smith'][i % 5],
  email: `contact${i + 1}@hospital${i + 1}.com`,
  phone: `+971 50 ${String(1000000 + i * 11117).slice(0, 7)}`,
  company: ['King Fahad Medical City', 'Dubai Hospital', 'SEHA Group', 'NMC Health', 'Aster DM'][i % 5],
  department: ['General Enquiry', 'Sales & Distribution', 'Customer Support', 'Partnership'][i % 4],
  subject: `Enquiry about ${['product pricing', 'cold chain', 'distribution', 'partnership', 'certification'][i % 5]}`,
  message: 'We are interested in establishing a distribution partnership with MediSource for our healthcare network.',
  status: (['new', 'new', 'in_progress', 'resolved', 'archived'] as Inquiry['status'][])[i % 5],
  createdAt: new Date(2025, 5, (i % 28) + 1).toISOString(),
  updatedAt: new Date(2025, 5, (i % 28) + 2).toISOString(),
}));

const ARTICLES: Article[] = Array.from({ length: 12 }, (_, i) => ({
  id: `art-${i + 1}`,
  title: ['MediSource Expands Cold Chain Network', 'New WHO GDP Certification Achieved', 'Q2 2025 Distribution Report', 'Entering Southeast Asian Markets', 'Annual Healthcare Awards'][i % 5] + ` — Issue ${i + 1}`,
  slug: `article-${i + 1}`,
  excerpt: 'A comprehensive update on MediSource operations and strategic developments in the healthcare distribution sector.',
  content: 'Full article content goes here. This is a rich text editor preview...',
  category: ['Company News', 'Compliance', 'Business', 'Events', 'Technology'][i % 5],
  author: ['Dr. Sarah Ahmed', 'Omar Al-Rashidi', 'John Williams'][i % 3],
  authorImage: AVATAR(`author${i}`),
  image: IMG(i + 50),
  tags: ['distribution', 'healthcare', 'logistics'],
  status: (['published', 'published', 'draft', 'scheduled', 'archived'] as Article['status'][])[i % 5],
  featured: i === 0,
  publishedAt: new Date(2025, i % 6, (i % 28) + 1).toISOString(),
  readingTime: 3 + (i % 7),
  views: Math.floor(Math.random() * 5000) + 100,
  createdAt: new Date(2025, i % 6, (i % 28) + 1).toISOString(),
}));

const BRANDS: Brand[] = Array.from({ length: 12 }, (_, i) => ({
  id: `brand-${i + 1}`,
  name: ['Pfizer', 'Abbott', 'J&J', 'Roche', 'Siemens', 'Medtronic', 'Baxter', 'Novartis', 'AstraZeneca', 'Sanofi', 'BD', 'Stryker'][i],
  category: ['Pharmaceuticals', 'Medical Devices', 'Diagnostics'][i % 3],
  country: ['USA', 'Switzerland', 'Germany', 'France', 'Japan'][i % 5],
  description: 'A world-leading healthcare manufacturer with decades of innovation.',
  website: `https://www.brand${i + 1}.com`,
  featured: i < 3,
  since: String(2000 + (i * 2)),
  status: i < 10 ? 'active' : 'inactive',
  createdAt: new Date(2020, i, 1).toISOString(),
}));

const CERTS: Certification[] = Array.from({ length: 8 }, (_, i) => ({
  id: `cert-${i + 1}`,
  name: ['WHO GDP', 'ISO 9001:2015', 'ISO 13485', 'IATA DGR', 'SFDA License', 'MOH Approval', 'Best Distributor Award', 'Green Supply Chain'][i],
  issuer: ['WHO', 'ISO', 'ISO', 'IATA', 'SFDA', 'UAE MOH', 'MENA Healthcare Awards', 'GreenBiz'][i],
  type: (['certification','certification','certification','certification','certification','certification','award','recognition'] as Certification['type'][])[i],
  description: 'International compliance credential confirming adherence to healthcare distribution standards.',
  issueDate: new Date(2023, i % 12, 1).toISOString(),
  expiryDate: i < 6 ? new Date(2026, i % 12, 1).toISOString() : undefined,
  image: IMG(i + 30),
  status: i < 6 ? 'valid' : 'expired',
  createdAt: new Date(2023, i % 12, 1).toISOString(),
}));

const JOBS: Job[] = Array.from({ length: 10 }, (_, i) => ({
  id: `job-${i + 1}`,
  title: ['Senior Pharma Sales Manager', 'Cold Chain Logistics Coordinator', 'Quality Assurance Specialist', 'Business Development Executive', 'Supply Chain Analyst'][i % 5] + ` #${i + 1}`,
  department: ['Commercial', 'Operations', 'Quality Assurance', 'Business Development', 'Finance'][i % 5],
  location: ['Dubai, UAE', 'Riyadh, KSA', 'Cairo, Egypt', 'Doha, Qatar', 'Abu Dhabi, UAE'][i % 5],
  type: (['full-time', 'full-time', 'contract', 'part-time', 'internship'] as Job['type'][])[i % 5],
  experience: ['3-5 years', '2-4 years', '5+ years', '1-3 years', 'Entry level'][i % 5],
  salary: ['AED 15,000 - 20,000', 'AED 8,000 - 12,000', undefined, 'AED 18,000+'][i % 4],
  description: 'We are looking for a talented professional to join the MediSource team and contribute to our growing operations.',
  responsibilities: ['Manage key accounts', 'Coordinate logistics', 'Ensure compliance', 'Report to management'],
  requirements: ['Bachelor\'s degree in relevant field', 'Experience in healthcare sector', 'Strong communication skills'],
  benefits: ['Health insurance', 'Annual bonus', 'Career development', 'Flexible work'],
  status: (['active', 'active', 'active', 'paused', 'expired', 'draft'] as Job['status'][])[i % 6],
  featured: i < 2,
  applicants: Math.floor(Math.random() * 45) + 1,
  postedAt: new Date(2025, 4, (i % 28) + 1).toISOString(),
  deadline: new Date(2025, 8, (i % 28) + 1).toISOString(),
}));

const APPLICANTS: Applicant[] = Array.from({ length: 15 }, (_, i) => ({
  id: `app-${i + 1}`,
  jobId: `job-${(i % 5) + 1}`,
  name: ['Ali Hassan', 'Sara Williams', 'Omar Khalid', 'Priya Sharma', 'David Lee'][i % 5],
  email: `applicant${i + 1}@email.com`,
  phone: `+971 55 ${String(1000000 + i * 12345).slice(0, 7)}`,
  experience: `${2 + (i % 8)} years`,
  coverLetter: 'I am excited to apply for this position at MediSource...',
  status: (['new', 'reviewing', 'shortlisted', 'rejected', 'hired'] as Applicant['status'][])[i % 5],
  appliedAt: new Date(2025, 5, (i % 28) + 1).toISOString(),
}));

const GALLERY: GalleryImage[] = Array.from({ length: 18 }, (_, i) => ({
  id: `img-${i + 1}`,
  title: `${['Warehouse', 'Facility', 'Team', 'Product', 'Event'][i % 5]} Photo ${i + 1}`,
  description: 'MediSource operations imagery',
  src: IMG(i + 70),
  thumbnail: IMG(i + 70),
  category: (['facility', 'warehouse', 'event', 'team', 'product'] as GalleryImage['category'][])[i % 5],
  size: Math.floor(Math.random() * 3000) + 500,
  uploadedAt: new Date(2025, i % 6, (i % 28) + 1).toISOString(),
}));

const USERS: AdminUser[] = [
  { id: '1', name: 'Ahmed Al-Rashidi', email: 'admin@medisource.com', role: 'admin', avatar: AVATAR('admin'), status: 'active', lastLogin: new Date().toISOString(), createdAt: '2023-01-01T00:00:00Z' },
  { id: '2', name: 'Sarah Johnson', email: 'editor@medisource.com', role: 'editor', avatar: AVATAR('editor'), status: 'active', lastLogin: new Date(2025, 5, 20).toISOString(), createdAt: '2023-06-01T00:00:00Z' },
  { id: '3', name: 'Omar Hassan', email: 'manager@medisource.com', role: 'manager', avatar: AVATAR('manager'), status: 'active', lastLogin: new Date(2025, 5, 18).toISOString(), createdAt: '2024-01-15T00:00:00Z' },
  { id: '4', name: 'Fatima Nasser', email: 'fatima@medisource.com', role: 'editor', avatar: AVATAR('fatima'), status: 'inactive', createdAt: '2024-03-20T00:00:00Z' },
];

const CHART_DATA: ChartDataPoint[] = Array.from({ length: 30 }, (_, i) => {
  const date = new Date(2025, 5, i + 1);
  return {
    date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    inquiries: Math.floor(Math.random() * 15) + 3,
    resolved: Math.floor(Math.random() * 10) + 1,
  };
});

const ACTIVITY: ActivityItem[] = [
  { id: '1', type: 'inquiry', action: 'New inquiry received', subject: 'Product pricing request from King Fahad Medical City', user: 'System', timestamp: new Date(Date.now() - 300000).toISOString() },
  { id: '2', type: 'product', action: 'Product updated', subject: 'Amoxicillin 500mg stock status changed to In Stock', user: 'Sarah Johnson', timestamp: new Date(Date.now() - 900000).toISOString() },
  { id: '3', type: 'news', action: 'Article published', subject: 'MediSource Expands Cold Chain Network', user: 'Omar Hassan', timestamp: new Date(Date.now() - 1800000).toISOString() },
  { id: '4', type: 'career', action: 'New applicant', subject: 'Application received for Senior Sales Manager', user: 'System', timestamp: new Date(Date.now() - 3600000).toISOString() },
  { id: '5', type: 'user', action: 'User created', subject: 'New editor account created for Fatima Nasser', user: 'Ahmed Al-Rashidi', timestamp: new Date(Date.now() - 7200000).toISOString() },
  { id: '6', type: 'inquiry', action: 'Inquiry resolved', subject: 'Partnership enquiry from SEHA Group marked resolved', user: 'Sarah Johnson', timestamp: new Date(Date.now() - 10800000).toISOString() },
];

const paginate = <T>(items: T[], page: number, perPage: number): PaginatedResponse<T> => ({
  data: items.slice((page - 1) * perPage, page * perPage),
  total: items.length,
  page,
  perPage,
  totalPages: Math.ceil(items.length / perPage),
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const filterItems = <T>(items: T[], search: string, keys: (keyof T)[]): T[] => {
  if (!search) return items;
  const q = search.toLowerCase();
  return items.filter((item) => keys.some((key) => String((item as any)[key] ?? '').toLowerCase().includes(q)));
};

// ============================================================
// Product Service
// ============================================================
export const productService = {
  getAll: async (filters?: TableFilters): Promise<PaginatedResponse<Product>> => {
    await delay();
    let items = [...PRODUCTS];
    if (filters?.search) items = filterItems(items, filters.search, ['name', 'sku', 'brand', 'category']);
    if (filters?.status && filters.status !== 'all') items = items.filter((p) => p.status === filters.status);
    if (filters?.category && filters.category !== 'all') items = items.filter((p) => p.category === filters.category);
    return paginate(items, filters?.page ?? 1, filters?.perPage ?? 10);
  },
  getById: async (id: string): Promise<Product | undefined> => { await delay(200); return PRODUCTS.find((p) => p.id === id); },
  create: async (data: ProductFormData): Promise<Product> => {
    await delay();
    const product: Product = { ...data, id: `prod-${Date.now()}`, image: IMG(99), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    PRODUCTS.unshift(product);
    return product;
  },
  update: async (id: string, data: ProductFormData): Promise<Product> => {
    await delay();
    const idx = PRODUCTS.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Product not found');
    PRODUCTS[idx] = { ...PRODUCTS[idx], ...data, updatedAt: new Date().toISOString() };
    return PRODUCTS[idx];
  },
  delete: async (id: string): Promise<void> => { await delay(); const idx = PRODUCTS.findIndex((p) => p.id === id); if (idx !== -1) PRODUCTS.splice(idx, 1); },
  getCategories: async (): Promise<ProductCategory[]> => { await delay(200); return CATEGORIES; },
};

// ============================================================
// Inquiry Service
// ============================================================
export const inquiryService = {
  getAll: async (filters?: TableFilters): Promise<PaginatedResponse<Inquiry>> => {
    await delay();
    let items = [...INQUIRIES];
    if (filters?.search) items = filterItems(items, filters.search, ['firstName', 'lastName', 'email', 'company', 'subject']);
    if (filters?.status && filters.status !== 'all') items = items.filter((i) => i.status === filters.status);
    return paginate(items, filters?.page ?? 1, filters?.perPage ?? 10);
  },
  getById: async (id: string): Promise<Inquiry | undefined> => { await delay(200); return INQUIRIES.find((i) => i.id === id); },
  updateStatus: async (id: string, status: Inquiry['status']): Promise<Inquiry> => {
    await delay(300);
    const inq = INQUIRIES.find((i) => i.id === id);
    if (!inq) throw new Error('Inquiry not found');
    inq.status = status;
    inq.updatedAt = new Date().toISOString();
    return inq;
  },
  delete: async (id: string): Promise<void> => { await delay(); const idx = INQUIRIES.findIndex((i) => i.id === id); if (idx !== -1) INQUIRIES.splice(idx, 1); },
};

// ============================================================
// News Service
// ============================================================
export const newsService = {
  getAll: async (filters?: TableFilters): Promise<PaginatedResponse<Article>> => {
    await delay();
    let items = [...ARTICLES];
    if (filters?.search) items = filterItems(items, filters.search, ['title', 'author', 'category']);
    if (filters?.status && filters.status !== 'all') items = items.filter((a) => a.status === filters.status);
    return paginate(items, filters?.page ?? 1, filters?.perPage ?? 10);
  },
  getById: async (id: string): Promise<Article | undefined> => { await delay(200); return ARTICLES.find((a) => a.id === id); },
  create: async (data: ArticleFormData): Promise<Article> => {
    await delay();
    const art: Article = {
      ...data,
      id: `art-${Date.now()}`,
      slug: data.title.toLowerCase().replace(/\s+/g, '-').slice(0, 60),
      tags: data.tags.split(',').map((t) => t.trim()),
      author: 'Admin User',
      authorImage: AVATAR('admin'),
      image: IMG(200),
      publishedAt: new Date().toISOString(),
      readingTime: Math.ceil(data.content.split(' ').length / 200),
      views: 0,
      createdAt: new Date().toISOString(),
    };
    ARTICLES.unshift(art);
    return art;
  },
  update: async (id: string, data: ArticleFormData): Promise<Article> => {
    await delay();
    const idx = ARTICLES.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error('Article not found');
    ARTICLES[idx] = { ...ARTICLES[idx], ...data, tags: data.tags.split(',').map((t) => t.trim()) };
    return ARTICLES[idx];
  },
  togglePublish: async (id: string): Promise<Article> => {
    await delay(300);
    const art = ARTICLES.find((a) => a.id === id);
    if (!art) throw new Error('Not found');
    art.status = art.status === 'published' ? 'draft' : 'published';
    return art;
  },
  delete: async (id: string): Promise<void> => { await delay(); const idx = ARTICLES.findIndex((a) => a.id === id); if (idx !== -1) ARTICLES.splice(idx, 1); },
};

// ============================================================
// Brand Service
// ============================================================
export const brandService = {
  getAll: async (filters?: TableFilters): Promise<PaginatedResponse<Brand>> => {
    await delay();
    let items = [...BRANDS];
    if (filters?.search) items = filterItems(items, filters.search, ['name', 'category', 'country']);
    if (filters?.status && filters.status !== 'all') items = items.filter((b) => b.status === filters.status);
    return paginate(items, filters?.page ?? 1, filters?.perPage ?? 12);
  },
  create: async (data: BrandFormData): Promise<Brand> => {
    await delay();
    const brand: Brand = { ...data, id: `brand-${Date.now()}`, createdAt: new Date().toISOString() };
    BRANDS.unshift(brand);
    return brand;
  },
  update: async (id: string, data: BrandFormData): Promise<Brand> => {
    await delay();
    const idx = BRANDS.findIndex((b) => b.id === id);
    if (idx === -1) throw new Error('Brand not found');
    BRANDS[idx] = { ...BRANDS[idx], ...data };
    return BRANDS[idx];
  },
  delete: async (id: string): Promise<void> => { await delay(); const idx = BRANDS.findIndex((b) => b.id === id); if (idx !== -1) BRANDS.splice(idx, 1); },
};

// ============================================================
// Certification Service
// ============================================================
export const certificationService = {
  getAll: async (filters?: TableFilters): Promise<PaginatedResponse<Certification>> => {
    await delay();
    let items = [...CERTS];
    if (filters?.search) items = filterItems(items, filters.search, ['name', 'issuer']);
    if (filters?.status && filters.status !== 'all') items = items.filter((c) => c.status === filters.status);
    return paginate(items, filters?.page ?? 1, filters?.perPage ?? 12);
  },
  delete: async (id: string): Promise<void> => { await delay(); const idx = CERTS.findIndex((c) => c.id === id); if (idx !== -1) CERTS.splice(idx, 1); },
};

// ============================================================
// Career Service
// ============================================================
export const careerService = {
  getAll: async (filters?: TableFilters): Promise<PaginatedResponse<Job>> => {
    await delay();
    let items = [...JOBS];
    if (filters?.search) items = filterItems(items, filters.search, ['title', 'department', 'location']);
    if (filters?.status && filters.status !== 'all') items = items.filter((j) => j.status === filters.status);
    return paginate(items, filters?.page ?? 1, filters?.perPage ?? 10);
  },
  getById: async (id: string): Promise<Job | undefined> => { await delay(200); return JOBS.find((j) => j.id === id); },
  create: async (data: JobFormData): Promise<Job> => {
    await delay();
    const job: Job = {
      ...data,
      id: `job-${Date.now()}`,
      responsibilities: data.responsibilities.split('\n').filter(Boolean),
      requirements: data.requirements.split('\n').filter(Boolean),
      benefits: data.benefits.split('\n').filter(Boolean),
      applicants: 0,
      postedAt: new Date().toISOString(),
    };
    JOBS.unshift(job);
    return job;
  },
  update: async (id: string, data: JobFormData): Promise<Job> => {
    await delay();
    const idx = JOBS.findIndex((j) => j.id === id);
    if (idx === -1) throw new Error('Job not found');
    JOBS[idx] = {
      ...JOBS[idx], ...data,
      responsibilities: data.responsibilities.split('\n').filter(Boolean),
      requirements: data.requirements.split('\n').filter(Boolean),
      benefits: data.benefits.split('\n').filter(Boolean),
    };
    return JOBS[idx];
  },
  delete: async (id: string): Promise<void> => { await delay(); const idx = JOBS.findIndex((j) => j.id === id); if (idx !== -1) JOBS.splice(idx, 1); },
  getApplicants: async (jobId: string): Promise<Applicant[]> => { await delay(); return APPLICANTS.filter((a) => a.jobId === jobId); },
};

// ============================================================
// Gallery Service
// ============================================================
export const galleryService = {
  getAll: async (filters?: TableFilters): Promise<PaginatedResponse<GalleryImage>> => {
    await delay();
    let items = [...GALLERY];
    if (filters?.category && filters.category !== 'all') items = items.filter((g) => g.category === filters.category);
    return paginate(items, filters?.page ?? 1, filters?.perPage ?? 18);
  },
  delete: async (id: string): Promise<void> => { await delay(); const idx = GALLERY.findIndex((g) => g.id === id); if (idx !== -1) GALLERY.splice(idx, 1); },
  upload: async (file: File): Promise<GalleryImage> => {
    await delay(1000);
    const img: GalleryImage = {
      id: `img-${Date.now()}`,
      title: file.name.replace(/\.[^.]+$/, ''),
      src: URL.createObjectURL(file),
      thumbnail: URL.createObjectURL(file),
      category: 'facility',
      size: file.size,
      uploadedAt: new Date().toISOString(),
    };
    GALLERY.unshift(img);
    return img;
  },
};

// ============================================================
// User Service
// ============================================================
export const userService = {
  getAll: async (filters?: TableFilters): Promise<PaginatedResponse<AdminUser>> => {
    await delay();
    let items = [...USERS];
    if (filters?.search) items = filterItems(items, filters.search, ['name', 'email', 'role']);
    if (filters?.status && filters.status !== 'all') items = items.filter((u) => u.status === filters.status);
    return paginate(items, filters?.page ?? 1, filters?.perPage ?? 10);
  },
  create: async (data: UserFormData): Promise<AdminUser> => {
    await delay();
    const user: AdminUser = { ...data, id: `user-${Date.now()}`, avatar: AVATAR(data.name), createdAt: new Date().toISOString() };
    USERS.push(user);
    return user;
  },
  update: async (id: string, data: UserFormData): Promise<AdminUser> => {
    await delay();
    const idx = USERS.findIndex((u) => u.id === id);
    if (idx === -1) throw new Error('User not found');
    USERS[idx] = { ...USERS[idx], ...data };
    return USERS[idx];
  },
  delete: async (id: string): Promise<void> => { await delay(); const idx = USERS.findIndex((u) => u.id === id); if (idx !== -1) USERS.splice(idx, 1); },
};

// ============================================================
// Dashboard Service
// ============================================================
export const dashboardService = {
  getKPIs: async (): Promise<KPIStat[]> => {
    await delay(300);
    return [
      { label: 'Total Products',  value: PRODUCTS.length, change: 12, changeType: 'increase', icon: 'Package',   color: 'blue' },
      { label: 'Open Inquiries',  value: INQUIRIES.filter((i) => i.status === 'new').length, change: 5, changeType: 'increase', icon: 'MessageSquare', color: 'amber' },
      { label: 'Published News',  value: ARTICLES.filter((a) => a.status === 'published').length, change: 2, changeType: 'increase', icon: 'Newspaper',  color: 'teal' },
      { label: 'Active Jobs',     value: JOBS.filter((j) => j.status === 'active').length, change: 1, changeType: 'increase', icon: 'Briefcase',  color: 'purple' },
      { label: 'Admin Users',     value: USERS.length, change: 0, changeType: 'neutral',  icon: 'Users',      color: 'indigo' },
      { label: 'Gallery Items',   value: GALLERY.length, change: 3, changeType: 'increase', icon: 'Image',      color: 'rose' },
    ];
  },
  getChartData: async (): Promise<ChartDataPoint[]> => { await delay(400); return CHART_DATA; },
  getCategoryData: async () => {
    await delay(300);
    return CATEGORIES.map((c) => ({ name: c.name, value: c.count }));
  },
  getRecentActivity: async (): Promise<ActivityItem[]> => { await delay(200); return ACTIVITY; },
};
