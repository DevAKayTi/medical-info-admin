import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/store/AuthContext';
import { ToastProvider } from '@/store/ToastContext';
import AuthLayout from '@/layouts/AuthLayout';
import AdminLayout from '@/layouts/AdminLayout';
import LoginPage from '@/pages/auth/LoginPage';
import DashboardPage from '@/pages/dashboard/DashboardPage';
import ProductsPage from '@/pages/products/ProductsPage';
import InquiriesPage from '@/pages/inquiries/InquiriesPage';
import NewsPage from '@/pages/news/NewsPage';
import BrandsPage from '@/pages/brands/BrandsPage';
import CertificationsPage from '@/pages/certifications/CertificationsPage';
import CareersPage from '@/pages/careers/CareersPage';
import GalleryPage from '@/pages/gallery/GalleryPage';
import UsersPage from '@/pages/users/UsersPage';
import SettingsPage from '@/pages/settings/SettingsPage';

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="text-6xl font-heading font-bold text-gray-200 mb-2">404</div>
      <h2 className="text-xl font-heading font-semibold text-gray-900 mb-1">Page Not Found</h2>
      <p className="text-gray-500 text-sm mb-5">The page you're looking for doesn't exist.</p>
      <a href="/dashboard" className="btn btn-primary">Go to Dashboard</a>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Auth routes */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
            </Route>

            {/* Admin routes (protected) */}
            <Route element={<AdminLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/inquiries" element={<InquiriesPage />} />
              <Route path="/news" element={<NewsPage />} />
              <Route path="/brands" element={<BrandsPage />} />
              <Route path="/certifications" element={<CertificationsPage />} />
              <Route path="/careers" element={<CareersPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
