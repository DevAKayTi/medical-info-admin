// ===================== AUTH =====================
export type UserRole = 'admin' | 'editor' | 'manager';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  permissions?: string[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

// ===================== PRODUCT =====================
export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  brand: string;
  description: string;
  inStock: boolean;
  featured: boolean;
  status: 'active' | 'inactive' | 'draft';
  image: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductFormData {
  name: string;
  sku: string;
  category: string;
  brand: string;
  description: string;
  inStock: boolean;
  featured: boolean;
  status: 'active' | 'inactive' | 'draft';
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  count: number;
}

// ===================== INQUIRY =====================
export type InquiryStatus = 'new' | 'in_progress' | 'resolved' | 'archived';

export interface Inquiry {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  company?: string;
  department: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
}

// ===================== NEWS =====================
export type ArticleStatus = 'published' | 'draft' | 'scheduled' | 'archived';

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  authorImage: string;
  image: string;
  tags: string[];
  status: ArticleStatus;
  featured: boolean;
  publishedAt: string;
  scheduledAt?: string;
  readingTime: number;
  views: number;
  createdAt: string;
}

export interface ArticleFormData {
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string;
  status: ArticleStatus;
  featured: boolean;
  scheduledAt?: string;
}

// ===================== BRAND =====================
export interface Brand {
  id: string;
  name: string;
  category: string;
  country: string;
  description: string;
  logo?: string;
  website?: string;
  featured: boolean;
  since?: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface BrandFormData {
  name: string;
  category: string;
  country: string;
  description: string;
  website?: string;
  featured: boolean;
  since?: string;
  status: 'active' | 'inactive';
}

// ===================== CERTIFICATION =====================
export type CertType = 'certification' | 'award' | 'recognition';

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  type: CertType;
  description: string;
  issueDate: string;
  expiryDate?: string;
  image: string;
  documentUrl?: string;
  status: 'valid' | 'expired' | 'pending';
  createdAt: string;
}

// ===================== CAREER =====================
export type JobType = 'full-time' | 'part-time' | 'contract' | 'internship';
export type JobStatus = 'active' | 'expired' | 'draft' | 'paused';

export interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  type: JobType;
  experience: string;
  salary?: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  status: JobStatus;
  featured: boolean;
  applicants: number;
  postedAt: string;
  deadline?: string;
}

export interface JobFormData {
  title: string;
  department: string;
  location: string;
  type: JobType;
  experience: string;
  salary?: string;
  description: string;
  responsibilities: string;
  requirements: string;
  benefits: string;
  status: JobStatus;
  featured: boolean;
  deadline?: string;
}

export interface Applicant {
  id: string;
  jobId: string;
  name: string;
  email: string;
  phone: string;
  experience: string;
  coverLetter: string;
  resumeUrl?: string;
  status: 'new' | 'reviewing' | 'shortlisted' | 'rejected' | 'hired';
  appliedAt: string;
}

// ===================== GALLERY =====================
export interface GalleryImage {
  id: string;
  title: string;
  description?: string;
  src: string;
  thumbnail: string;
  category: 'facility' | 'warehouse' | 'event' | 'team' | 'product';
  size: number;
  uploadedAt: string;
}

// ===================== USER =====================
export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  status: 'active' | 'inactive' | 'suspended';
  lastLogin?: string;
  createdAt: string;
}

export interface UserFormData {
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  status: 'active' | 'inactive';
}

// ===================== DASHBOARD =====================
export interface KPIStat {
  label: string;
  value: number | string;
  change: number;
  changeType: 'increase' | 'decrease' | 'neutral';
  icon: string;
  color: string;
}

export interface ChartDataPoint {
  date: string;
  inquiries: number;
  resolved: number;
}

export interface ActivityItem {
  id: string;
  type: 'inquiry' | 'product' | 'news' | 'user' | 'career';
  action: string;
  subject: string;
  user: string;
  timestamp: string;
}

// ===================== SHARED =====================
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface SelectOption {
  value: string;
  label: string;
}

export type SortDirection = 'asc' | 'desc';

export interface TableFilters {
  search?: string;
  status?: string;
  category?: string;
  page?: number;
  perPage?: number;
  sortBy?: string;
  sortDir?: SortDirection;
}
