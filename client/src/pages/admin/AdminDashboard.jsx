import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LayoutDashboard, Package, ShoppingCart, Users, DollarSign, TrendingUp, ArrowUpRight } from 'lucide-react'
import { apiFetch } from '../../context/AuthContext'
import { fmt, fmtDate, STATUS_COLOR } from '../../utils/data'

// ── Sidebar shared across admin pages ─────────────────────────────────────────
export function AdminSidebar() {
  const { pathname } = useLocation()
  const links = [
    { to: '/admin',          label: 'Dashboard', Icon: LayoutDashboard },
    { to: '/admin/products', label: 'Products',  Icon: Package         },
    { to: '/admin/orders',   label: 'Orders',    Icon: ShoppingCart    },
    { to: '/admin/users',    label: 'Users',     Icon: Users           },
  ]
  return (
    <aside className="w-52 shrink-0 hidden lg:block">
      <div className="card-dark p-2 sticky top-24 space-y-1">
        {links.map(({ to, label, Icon }) => (
          <Link key={to} to={to}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              pathname === to ? 'bg-gold-500/10 text-gold-400' : 'text-white/50 hover:text-white hover:bg-white/5'
            }`}>
            <Icon size={15} /> {label}
          </Link>
        ))}
      </div>
    </aside>
  )
}

// ── KPI card ──────────────────────────────────────────────────────────────────
function KPI({ icon: Icon, label, value, trend, color, bg, i }) {
  return (
    <motion.div className="card-dark p-5"
      initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}>
          <Icon size={18} className={color} />
        </div>
        {trend !== undefined && (
          <span className={`flex items-center gap-0.5 text-xs font-semibold ${trend >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            <ArrowUpRight size={12} className={trend < 0 ? 'rotate-90' : ''} />{Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="text-white/40 text-xs mb-1">{label}</p>
      <p className="font-display text-2xl font-bold text-white">{value}</p>
    </motion.div>
  )
}

// ── Mini bar chart ─────────────────────────────────────────────────────────────
function BarChart({ data }) {
  const max = Math.max(...data.map(d => d.revenue || 1), 1)
  return (
    <div className="flex items-end gap-1.5 h-16 mt-4">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <motion.div
            className="w-full rounded-t bg-gold-500/70 hover:bg-gold-500 transition-colors cursor-default"
            style={{ height: `${Math.max(6, (d.revenue / max) * 100)}%` }}
            initial={{ scaleY: 0, originY: 1 }} animate={{ scaleY: 1 }}
            transition={{ delay: i * 0.05 }}
            title={`${d.month}: ${fmt(d.revenue)}`}
          />
          <span className="text-white/20 text-[9px]">{d.month?.slice(5)}</span>
        </div>
      ))}
    </div>
  )
}

export default function AdminDashboard() {
  const [data, setData] = useState(null)

  useEffect(() => {
    apiFetch('/admin/stats').then(setData).catch(() => {})
  }, [])

  // Demo values shown if backend is offline
  const stats   = data?.stats || { totalOrders: 1284, totalRevenue: 2841900, totalUsers: 8420, totalProducts: 347 }
  const recent  = data?.recentOrders || []
  const monthly = data?.monthlyRevenue || [
    { month: '2024-10', revenue: 382000 },
    { month: '2024-11', revenue: 448000 },
    { month: '2024-12', revenue: 612000 },
    { month: '2025-01', revenue: 524000 },
    { month: '2025-02', revenue: 471000 },
    { month: '2025-03', revenue: 583000 },
  ]
  const topProducts = data?.topProducts || []

  const KPIS = [
    { icon: DollarSign,   label: 'Total Revenue', value: fmt(stats.totalRevenue), trend: 12, color: 'text-gold-400',   bg: 'bg-gold-500/10'   },
    { icon: ShoppingCart, label: 'Total Orders',  value: stats.totalOrders.toLocaleString(), trend: 8, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    { icon: Users,        label: 'Customers',     value: stats.totalUsers.toLocaleString(),  trend: 14, color: 'text-violet-400', bg: 'bg-violet-500/10' },
    { icon: Package,      label: 'Products',      value: stats.totalProducts.toLocaleString(), trend: 4, color: 'text-pink-400', bg: 'bg-pink-500/10' },
  ]

  return (
    <div className="min-h-screen bg-dark-950 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="font-display text-2xl font-bold text-white mb-8 flex items-center gap-2">
          <LayoutDashboard size={22} className="text-gold-400" /> Admin Dashboard
        </h1>

        <div className="flex gap-8">
          <AdminSidebar />

          <div className="flex-1 space-y-7">
            {/* KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {KPIS.map((k, i) => <KPI key={k.label} {...k} i={i} />)}
            </div>

            {/* Revenue + top products */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2 card-dark p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-white">Revenue (last 6 months)</h3>
                  <TrendingUp size={16} className="text-white/30" />
                </div>
                <BarChart data={monthly} />
              </div>

              <div className="card-dark p-6">
                <h3 className="font-semibold text-white mb-4">Top Products</h3>
                {topProducts.length === 0 ? (
                  <p className="text-white/30 text-xs">No data yet</p>
                ) : (
                  <div className="space-y-3">
                    {topProducts.map((p, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-lg bg-gold-500/10 flex items-center justify-center text-gold-400 text-xs font-bold shrink-0">{i+1}</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white/80 text-xs font-medium line-clamp-1">{p.name}</p>
                          <p className="text-white/30 text-[10px]">{p.units_sold} sold</p>
                        </div>
                        <p className="text-gold-400 text-xs font-semibold shrink-0">{fmt(p.revenue)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Recent orders */}
            <div className="card-dark overflow-hidden">
              <div className="flex items-center justify-between p-5 border-b border-white/[0.07]">
                <h3 className="font-semibold text-white">Recent Orders</h3>
                <Link to="/admin/orders" className="text-gold-400 text-xs hover:text-gold-300 transition-colors flex items-center gap-1">
                  View All <ArrowUpRight size={12} />
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.07]">
                      {['Order', 'Customer', 'Total', 'Status', 'Date'].map(h => (
                        <th key={h} className="px-5 py-3 text-left text-xs font-medium text-white/30 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {recent.length === 0 ? (
                      <tr><td colSpan={5} className="px-5 py-10 text-center text-white/25 text-xs">No orders yet</td></tr>
                    ) : recent.map(o => (
                      <tr key={o.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-3.5 font-mono text-xs text-gold-400">#{o.order_number}</td>
                        <td className="px-5 py-3.5 text-white/70">{o.user_name || 'Guest'}</td>
                        <td className="px-5 py-3.5 font-semibold text-white">{fmt(o.total)}</td>
                        <td className="px-5 py-3.5">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLOR[o.status] || 'bg-white/10 text-white/40'}`}>
                            {o.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-white/30 text-xs">{fmtDate(o.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
