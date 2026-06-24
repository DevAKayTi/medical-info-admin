import { useLocation } from 'react-router-dom';
import { Bell, Moon, Sun, Menu, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '@/store/AuthContext';

const routeLabels: Record<string, string> = {
  '/dashboard':       'Dashboard',
  '/products':        'Products',
  '/products/new':    'New Product',
  '/inquiries':       'Inquiries',
  '/news':            'News & Blog',
  '/news/new':        'New Article',
  '/brands':          'Brands & Partners',
  '/certifications':  'Certifications',
  '/careers':         'Careers',
  '/careers/new':     'New Job Post',
  '/gallery':         'Media Gallery',
  '/users':           'User Management',
  '/settings':        'Settings',
};

interface TopNavbarProps {
  onMenuToggle: () => void;
}

export default function TopNavbar({ onMenuToggle }: TopNavbarProps) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [dark, setDark] = useState(() => localStorage.getItem('admin_dark') === 'true');
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('admin_dark', String(dark));
  }, [dark]);

  const pageLabel = routeLabels[pathname] ?? 'Admin Panel';
  const segments = pathname.split('/').filter(Boolean);

  const mockNotifications = [
    { id: 1, text: '3 new inquiries received', time: '5m ago', read: false },
    { id: 2, text: 'New applicant for Sales Manager', time: '1h ago', read: false },
    { id: 3, text: 'Cold Chain article published', time: '2h ago', read: true },
  ];
  const unread = mockNotifications.filter((n) => !n.read).length;

  return (
    <header className="h-16 bg-white border-b border-gray-100 flex items-center px-5 gap-4 flex-shrink-0 sticky top-0 z-10">
      {/* Mobile menu toggle */}
      <button onClick={onMenuToggle} className="btn btn-ghost p-2 md:hidden">
        <Menu size={20} />
      </button>

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm flex-1 min-w-0">
        <span className="text-gray-400 font-medium">Admin</span>
        {segments.map((seg, i) => (
          <span key={i} className="flex items-center gap-1.5">
            <ChevronRight size={13} className="text-gray-300" />
            <span className={i === segments.length - 1 ? 'text-gray-900 font-semibold' : 'text-gray-400 font-medium capitalize'}>
              {routeLabels[`/${segments.slice(0, i + 1).join('/')}`] ?? seg}
            </span>
          </span>
        ))}
        {segments.length === 0 && <span className="flex items-center gap-1.5"><ChevronRight size={13} className="text-gray-300" /><span className="text-gray-900 font-semibold">{pageLabel}</span></span>}
      </nav>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* Dark mode */}
        <button
          onClick={() => setDark(!dark)}
          className="btn btn-ghost p-2 rounded-xl"
          title="Toggle dark mode"
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="btn btn-ghost p-2 rounded-xl relative"
          >
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            )}
          </button>

          {notifOpen && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-30 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                  <h3 className="font-heading font-semibold text-gray-900 text-sm">Notifications</h3>
                  <span className="badge badge-blue">{unread} new</span>
                </div>
                <div className="divide-y divide-gray-50">
                  {mockNotifications.map((n) => (
                    <div key={n.id} className={`px-4 py-3 flex gap-3 ${!n.read ? 'bg-blue-50/50' : ''}`}>
                      <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${!n.read ? 'bg-blue-500' : 'bg-gray-200'}`} />
                      <div>
                        <p className="text-sm text-gray-700">{n.text}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{n.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-2.5 border-t border-gray-100">
                  <button className="text-xs text-blue-600 font-semibold hover:text-blue-800">Mark all as read</button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Avatar */}
        {user && (
          <div className="flex items-center gap-2.5 pl-1">
            <img src={user.avatar ?? ''} alt={user.name} className="w-8 h-8 rounded-full object-cover ring-2 ring-blue-100" />
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-gray-800 leading-none">{user.name}</p>
              <p className="text-xs text-gray-400 mt-0.5 capitalize">{user.role}</p>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
