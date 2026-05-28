import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingCart, Search, X, Check, Users, ChevronDown } from 'lucide-react'
import { AdminSidebar } from './AdminDashboard'
import { apiFetch } from '../../context/AuthContext'
import { fmt, fmtDate, STATUS_COLOR } from '../../utils/data'
import toast from 'react-hot-toast'

const ORDER_STATUSES  = ['pending','processing','shipped','delivered','cancelled']
const PAYMENT_STATUSES = ['pending','paid','failed','refunded']

// ── Order update modal ─────────────────────────────────────────────────────────
function OrderModal({ order, onClose, onUpdated }) {
  const [status,   setStatus]   = useState(order.status)
  const [payment,  setPayment]  = useState(order.payment_status)
  const [tracking, setTracking] = useState(order.tracking_number || '')
  const [saving,   setSaving]   = useState(false)

  const save = async () => {
    setSaving(true)
    try {
      await apiFetch(`/admin/orders/${order.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status, payment_status: payment, tracking_number: tracking }),
      })
      toast.success('Order updated!')
      onUpdated(); onClose()
    } catch (err) {
      toast.error(err.message || 'Update failed')
    } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose} />
      <motion.div className="relative w-full max-w-md card-dark shadow-2xl"
        initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}>

        <div className="flex items-center justify-between p-5 border-b border-white/[0.07]">
          <h3 className="font-semibold text-white">Update Order #{order.order_number}</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={16} /></button>
        </div>

        <div className="p-5 space-y-4">
          {/* Summary */}
          <div className="p-4 rounded-xl bg-dark-900 grid grid-cols-2 gap-3 text-sm">
            <div><p className="text-white/30 text-xs">Customer</p><p className="text-white font-medium mt-0.5">{order.user_name || 'Guest'}</p></div>
            <div><p className="text-white/30 text-xs">Total</p><p className="text-white font-bold mt-0.5">{fmt(order.total)}</p></div>
            <div><p className="text-white/30 text-xs">Ship to</p><p className="text-white/60 text-xs mt-0.5">{order.ship_city}, {order.ship_state}</p></div>
            <div><p className="text-white/30 text-xs">Method</p><p className="text-white/60 text-xs mt-0.5 capitalize">{order.payment_method}</p></div>
          </div>

          <div>
            <label className="text-xs text-white/40 block mb-1.5">Order Status</label>
            <select value={status} onChange={e => setStatus(e.target.value)} className="input-dark capitalize">
              {ORDER_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-white/40 block mb-1.5">Payment Status</label>
            <select value={payment} onChange={e => setPayment(e.target.value)} className="input-dark capitalize">
              {PAYMENT_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-white/40 block mb-1.5">Tracking Number</label>
            <input value={tracking} onChange={e => setTracking(e.target.value)}
              className="input-dark font-mono text-sm" placeholder="e.g. EM123456789IN" />
          </div>
        </div>

        <div className="flex gap-3 p-5 border-t border-white/[0.07]">
          <button onClick={onClose} className="btn-outline flex-1 py-2.5 text-sm">Cancel</button>
          <button onClick={save} disabled={saving} className="btn-gold flex-1 py-2.5 text-sm disabled:opacity-60">
            {saving ? 'Saving…' : <><Check size={14} /> Update Order</>}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// Admin Orders Page
// ══════════════════════════════════════════════════════════════════════════════
export function AdminOrdersPage() {
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [status,  setStatus]  = useState('')
  const [editing, setEditing] = useState(null)

  const fetch = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (status) params.set('status', status)
      const data = await apiFetch(`/admin/orders?${params}`)
      setOrders(data.orders || [])
    } catch { setOrders([]) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [search, status])

  return (
    <div className="min-h-screen bg-dark-950 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="font-display text-2xl font-bold text-white mb-8 flex items-center gap-2">
          <ShoppingCart size={22} className="text-gold-400" /> Orders
        </h1>

        <div className="flex gap-8">
          <AdminSidebar />
          <div className="flex-1 space-y-5">
            {/* Filters */}
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-48 max-w-xs">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search order # or name…" className="input-dark pl-9 text-sm" />
              </div>
              <div className="relative">
                <select value={status} onChange={e => setStatus(e.target.value)} className="input-dark pr-8 text-sm appearance-none cursor-pointer">
                  <option value="">All Statuses</option>
                  {ORDER_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
                <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
              </div>
            </div>

            <div className="card-dark overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.07]">
                      {['Order #','Customer','Total','Status','Payment','Date',''].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-medium text-white/30 uppercase tracking-wide whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {loading ? (
                      Array(6).fill(0).map((_, i) => (
                        <tr key={i}>{Array(7).fill(0).map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 skeleton rounded" /></td>)}</tr>
                      ))
                    ) : orders.length === 0 ? (
                      <tr><td colSpan={7} className="px-4 py-12 text-center text-white/25 text-xs">No orders found</td></tr>
                    ) : orders.map(o => (
                      <tr key={o.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-4 py-3 font-mono text-xs text-gold-400">#{o.order_number}</td>
                        <td className="px-4 py-3">
                          <p className="text-white/70 text-xs font-medium">{o.user_name || 'Guest'}</p>
                          <p className="text-white/25 text-[11px]">{o.user_email || ''}</p>
                        </td>
                        <td className="px-4 py-3 font-semibold text-white text-xs">{fmt(o.total)}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLOR[o.status] || 'bg-white/10 text-white/40'}`}>
                            {o.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            o.payment_status === 'paid'   ? 'bg-green-500/15 text-green-400' :
                            o.payment_status === 'failed' ? 'bg-red-500/15 text-red-400' :
                                                            'bg-yellow-500/15 text-yellow-400'
                          }`}>{o.payment_status}</span>
                        </td>
                        <td className="px-4 py-3 text-white/30 text-xs whitespace-nowrap">{fmtDate(o.created_at)}</td>
                        <td className="px-4 py-3">
                          <button onClick={() => setEditing(o)} className="text-gold-400 text-xs hover:text-gold-300 transition-colors font-medium">
                            Edit →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {editing && <OrderModal order={editing} onClose={() => setEditing(null)} onUpdated={fetch} />}
      </AnimatePresence>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// Admin Users Page
// ══════════════════════════════════════════════════════════════════════════════
export function AdminUsersPage() {
  const [users,   setUsers]   = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')

  useEffect(() => {
    apiFetch('/admin/users')
      .then(d => setUsers(d.users || []))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = search
    ? users.filter(u => u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()))
    : users

  return (
    <div className="min-h-screen bg-dark-950 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="font-display text-2xl font-bold text-white mb-8 flex items-center gap-2">
          <Users size={22} className="text-gold-400" /> Users
        </h1>

        <div className="flex gap-8">
          <AdminSidebar />
          <div className="flex-1 space-y-5">
            <div className="relative max-w-xs">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search users…" className="input-dark pl-9 text-sm" />
            </div>

            <div className="card-dark overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.07]">
                      {['User','Email','Role','Orders','Spent','Joined'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-medium text-white/30 uppercase tracking-wide whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {loading ? (
                      Array(6).fill(0).map((_, i) => (
                        <tr key={i}>{Array(6).fill(0).map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 skeleton rounded" /></td>)}</tr>
                      ))
                    ) : filtered.length === 0 ? (
                      <tr><td colSpan={6} className="px-4 py-12 text-center text-white/25 text-xs">No users found</td></tr>
                    ) : filtered.map(u => (
                      <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-dark-950 text-xs font-bold shrink-0">
                              {u.name?.charAt(0)?.toUpperCase()}
                            </div>
                            <p className="text-white/70 text-xs font-medium">{u.name}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-white/40 text-xs">{u.email}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${u.role === 'admin' ? 'bg-gold-500/15 text-gold-400' : 'bg-white/5 text-white/40'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-white/60 text-xs font-medium">{u.order_count ?? 0}</td>
                        <td className="px-4 py-3 text-white font-semibold text-xs">{fmt(u.total_spent ?? 0)}</td>
                        <td className="px-4 py-3 text-white/30 text-xs whitespace-nowrap">{fmtDate(u.created_at)}</td>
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

export default AdminOrdersPage
