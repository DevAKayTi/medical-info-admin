import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Package, MessageSquare, Newspaper,
  Building2, Award, Briefcase, Image, Users, Settings,
  ChevronLeft, ChevronRight, Heart, LogOut,
} from 'lucide-react';
import { useAuth } from '@/store/AuthContext';
import { RoleBadge } from '@/components/ui/Badge';

interface NavItem {
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  to: string;
  badge?: number;
}

const navItems: NavItem[] = [
  { label: 'Dashboard',       icon: LayoutDashboard, to: '/dashboard' },
  { label: 'Products',        icon: Package,          to: '/products' },
  { label: 'Inquiries',       icon: MessageSquare,    to: '/inquiries' },
  { label: 'News & Blog',     icon: Newspaper,        to: '/news' },
  { label: 'Brands',          icon: Building2,        to: '/brands' },
  { label: 'Certifications',  icon: Award,            to: '/certifications' },
  { label: 'Careers',         icon: Briefcase,        to: '/careers' },
  { label: 'Gallery',         icon: Image,            to: '/gallery' },
  { label: 'Users',           icon: Users,            to: '/users' },
  { label: 'Settings',        icon: Settings,         to: '/settings' },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="sidebar-bg flex flex-col h-screen flex-shrink-0 relative z-20"
      style={{ minWidth: collapsed ? 72 : 240 }}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-white/10">
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-2.5 overflow-hidden"
            >
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <Heart size={16} className="text-white" />
              </div>
              <div>
                <div className="text-white font-heading font-bold text-sm leading-none">MediSource</div>
                <div className="text-slate-400 text-xs mt-0.5">Admin Panel</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {collapsed && (
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mx-auto">
            <Heart size={16} className="text-white" />
          </div>
        )}
        <button
          onClick={onToggle}
          className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors flex-shrink-0 ml-auto"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-2 space-y-0.5">
        {navItems.map(({ label, icon: Icon, to }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar-item ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-0' : ''}`
            }
            title={collapsed ? label : undefined}
          >
            <Icon size={19} className="flex-shrink-0" />
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.15 }}
                  className="overflow-hidden whitespace-nowrap"
                >
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}
      </nav>

      {/* User Profile */}
      <div className="border-t border-white/10 p-3">
        {user && (
          <div className={`flex items-center gap-3 ${collapsed ? 'flex-col' : ''}`}>
            <img
              src={user.avatar ?? `https://i.pravatar.cc/150?u=${user.email}`}
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover flex-shrink-0 ring-2 ring-blue-500/40"
            />
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 min-w-0"
                >
                  <p className="text-white text-xs font-semibold truncate">{user.name}</p>
                  <RoleBadge role={user.role} />
                </motion.div>
              )}
            </AnimatePresence>
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-red-400 transition-colors flex-shrink-0"
            >
              <LogOut size={15} />
            </button>
          </div>
        )}
      </div>
    </motion.aside>
  );
}
