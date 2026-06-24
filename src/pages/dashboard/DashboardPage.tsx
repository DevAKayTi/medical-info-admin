import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import {
  Package, MessageSquare, Newspaper, Briefcase, Users, Image,
  TrendingUp, TrendingDown, Minus, ArrowRight, Plus, ExternalLink,
} from 'lucide-react';
import { dashboardService } from '@/services/mockData';
import type { KPIStat, ChartDataPoint, ActivityItem } from '@/types';
import { SkeletonKPI } from '@/components/ui/Skeleton';
import { timeAgo } from '@/utils';
import { Link } from 'react-router-dom';

const iconMap: Record<string, React.ComponentType<{size?: number; className?: string}>> = {
  Package, MessageSquare, Newspaper, Briefcase, Users, Image,
};

const colorMap: Record<string, { bg: string; text: string; ring: string }> = {
  blue:   { bg: 'bg-blue-50',   text: 'text-blue-600',   ring: 'ring-blue-100' },
  amber:  { bg: 'bg-amber-50',  text: 'text-amber-600',  ring: 'ring-amber-100' },
  teal:   { bg: 'bg-teal-50',   text: 'text-teal-600',   ring: 'ring-teal-100' },
  purple: { bg: 'bg-purple-50', text: 'text-purple-600', ring: 'ring-purple-100' },
  indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', ring: 'ring-indigo-100' },
  rose:   { bg: 'bg-rose-50',   text: 'text-rose-600',   ring: 'ring-rose-100' },
};

const CHART_COLORS = ['#2563eb','#14b8a6','#f59e0b','#8b5cf6','#ef4444'];

const activityIcon: Record<string, string> = {
  inquiry: '💬', product: '📦', news: '📰', user: '👤', career: '💼',
};

const quickActions = [
  { label: 'Add Product',    to: '/products', icon: Plus,    color: 'bg-blue-600' },
  { label: 'Create Article', to: '/news',     icon: Plus,    color: 'bg-teal-600' },
  { label: 'Post a Job',     to: '/careers',  icon: Plus,    color: 'bg-purple-600' },
  { label: 'View Inquiries', to: '/inquiries',icon: ArrowRight, color: 'bg-amber-600' },
];

export default function DashboardPage() {
  const [kpis, setKpis] = useState<KPIStat[]>([]);
  const [chart, setChart] = useState<ChartDataPoint[]>([]);
  const [pie, setPie] = useState<{name: string; value: number}[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardService.getKPIs(),
      dashboardService.getChartData(),
      dashboardService.getCategoryData(),
      dashboardService.getRecentActivity(),
    ]).then(([k, c, p, a]) => {
      setKpis(k);
      setChart(c.slice(-14));
      setPie(p);
      setActivity(a);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">Welcome back! Here's what's happening at MediSource.</p>
        </div>
        <Link to="/inquiries" className="btn btn-primary btn-sm">
          <ExternalLink size={14} /> View Inquiries
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonKPI key={i} />)
          : kpis.map((kpi, i) => {
              const Icon = iconMap[kpi.icon] ?? Package;
              const c = colorMap[kpi.color] ?? colorMap.blue;
              return (
                <motion.div
                  key={kpi.label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.35 }}
                  className="kpi-card"
                >
                  <div className="flex items-center justify-between">
                    <div className={`w-9 h-9 ${c.bg} ${c.text} rounded-xl flex items-center justify-center ring-1 ${c.ring}`}>
                      <Icon size={17} />
                    </div>
                    <div className={`flex items-center gap-1 text-xs font-semibold ${
                      kpi.changeType === 'increase' ? 'text-green-600' :
                      kpi.changeType === 'decrease' ? 'text-red-500' : 'text-gray-400'
                    }`}>
                      {kpi.changeType === 'increase' ? <TrendingUp size={12} /> :
                       kpi.changeType === 'decrease' ? <TrendingDown size={12} /> : <Minus size={12} />}
                      {kpi.change > 0 ? `+${kpi.change}` : kpi.change}
                    </div>
                  </div>
                  <div>
                    <p className="font-heading font-bold text-2xl text-gray-900">{kpi.value}</p>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">{kpi.label}</p>
                  </div>
                </motion.div>
              );
            })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Area chart */}
        <div className="lg:col-span-2 admin-card p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-heading font-semibold text-gray-900">Inquiry Trend</h2>
              <p className="text-xs text-gray-400 mt-0.5">Last 14 days</p>
            </div>
            <span className="badge badge-blue">Live</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chart}>
              <defs>
                <linearGradient id="gInq" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gRes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="inquiries" stroke="#2563eb" strokeWidth={2} fill="url(#gInq)" name="Inquiries" />
              <Area type="monotone" dataKey="resolved"  stroke="#14b8a6" strokeWidth={2} fill="url(#gRes)"  name="Resolved" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="admin-card p-5">
          <div className="mb-5">
            <h2 className="font-heading font-semibold text-gray-900">Products by Category</h2>
            <p className="text-xs text-gray-400 mt-0.5">SKU distribution</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pie} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                {pie.map((_, index) => (
                  <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => [Number(v).toLocaleString(), 'SKUs']} contentStyle={{ borderRadius: 8, border: 'none', fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {pie.map((p, i) => (
              <div key={p.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                  <span className="text-gray-600 truncate max-w-[100px]">{p.name}</span>
                </div>
                <span className="font-semibold text-gray-900">{p.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Activity */}
        <div className="lg:col-span-2 admin-card">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-heading font-semibold text-gray-900">Recent Activity</h2>
            <span className="text-xs text-gray-400">{activity.length} events</span>
          </div>
          <div className="divide-y divide-gray-50">
            {activity.map((item) => (
              <div key={item.id} className="px-5 py-3.5 flex items-start gap-3 hover:bg-gray-50 transition-colors">
                <div className="w-8 h-8 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0 text-sm">
                  {activityIcon[item.type] ?? '📋'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800">{item.action}</p>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">{item.subject}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-400">{item.user}</span>
                    <span className="text-gray-200">·</span>
                    <span className="text-xs text-gray-400">{timeAgo(item.timestamp)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="admin-card p-5">
          <h2 className="font-heading font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-2.5">
            {quickActions.map(({ label, to, icon: Icon, color }) => (
              <Link
                key={label}
                to={to}
                className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition-all group"
              >
                <div className={`w-8 h-8 ${color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                  <Icon size={15} className="text-white" />
                </div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-blue-700">{label}</span>
                <ArrowRight size={14} className="ml-auto text-gray-300 group-hover:text-blue-500 transition-colors" />
              </Link>
            ))}
          </div>

          {/* Mini stats */}
          <div className="mt-5 pt-5 border-t border-gray-100 space-y-2.5">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">This Month</p>
            {[
              { label: 'New Inquiries', value: '18' },
              { label: 'Products Added', value: '4' },
              { label: 'Articles Published', value: '3' },
              { label: 'Job Applications', value: '27' },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between text-sm">
                <span className="text-gray-500">{label}</span>
                <span className="font-bold text-gray-900">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
