import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Package, ArrowLeft, MapPin, CreditCard, Truck, Check } from 'lucide-react'
import { apiFetch } from '../context/AuthContext'
import { fmt, fmtDate, STATUS_COLOR } from '../utils/data'
import { Spin } from '../components/Skeleton'

// ── Orders list ────────────────────────────────────────────────────────────────
export function OrdersPage() {
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch('/orders/my-orders')
      .then(d => setOrders(d.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="min-h-screen bg-dark-950 pt-20"><Spin /></div>

  return (
    <div className="min-h-screen bg-dark-950 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mb-8 flex items-center gap-3">
          <Package size={24} className="text-gold-400" /> My Orders
        </h1>

        {orders.length === 0 ? (
          <div className="text-center py-24">
            <Package size={48} className="mx-auto text-white/15 mb-4" />
            <h3 className="font-semibold text-white mb-2">No orders yet</h3>
            <p className="text-white/40 text-sm mb-6">Your order history will appear here.</p>
            <Link to="/products" className="btn-gold">Start Shopping</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((o, i) => (
              <motion.div key={o.id} className="card-dark p-5"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                  <div>
                    <p className="font-semibold text-white">#{o.order_number}</p>
                    <p className="text-white/30 text-xs mt-0.5">{fmtDate(o.created_at)}</p>
                  </div>
                  <span className={`badge ${STATUS_COLOR[o.status] || 'bg-white/10 text-white/50'} text-xs font-semibold px-3 py-1 rounded-full`}>
                    {o.status?.charAt(0).toUpperCase() + o.status?.slice(1)}
                  </span>
                </div>

                {o.items?.length > 0 && (
                  <div className="flex gap-2 mb-4">
                    {o.items.slice(0, 5).map((item, j) => (
                      <img key={j} src={item.image || `https://picsum.photos/seed/${j}/48/48`} alt={item.name}
                        className="w-12 h-12 rounded-xl object-cover border border-white/10"
                        onError={e => { e.target.src = `https://picsum.photos/seed/img${j}/48/48` }} />
                    ))}
                    {o.items.length > 5 && (
                      <div className="w-12 h-12 rounded-xl bg-dark-800 border border-white/10 flex items-center justify-center text-white/40 text-xs">
                        +{o.items.length - 5}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <p className="font-bold text-white">{fmt(o.total)}</p>
                  <Link to={`/orders/${o.id}`} className="text-gold-400 text-xs hover:text-gold-300 transition-colors font-medium">
                    View Details →
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Order detail ───────────────────────────────────────────────────────────────
export function OrderDetailPage() {
  const { id } = useParams()
  const [order,    setOrder]    = useState(null)
  const [timeline, setTimeline] = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    Promise.all([
      apiFetch(`/orders/${id}`),
      apiFetch(`/orders/${id}/track`),
    ])
      .then(([oData, tData]) => {
        setOrder(oData.order)
        setTimeline(tData.timeline || [])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="min-h-screen bg-dark-950 pt-20"><Spin /></div>
  if (!order)  return (
    <div className="min-h-screen bg-dark-950 pt-20 flex items-center justify-center">
      <div className="text-center">
        <p className="text-white font-semibold mb-4">Order not found</p>
        <Link to="/orders" className="btn-gold">Back to Orders</Link>
      </div>
    </div>
  )

  const STEP_ICONS = [Package, CreditCard, Truck, Check]

  return (
    <div className="min-h-screen bg-dark-950 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/orders" className="flex items-center gap-2 text-white/40 hover:text-gold-400 transition-colors text-sm mb-6">
          <ArrowLeft size={14} /> Back to Orders
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">Order #{order.order_number}</h1>
            <p className="text-white/40 text-sm mt-1">{fmtDate(order.created_at)}</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${STATUS_COLOR[order.status] || 'bg-white/10 text-white/50'}`}>
              {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
            </span>
            <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${order.payment_status === 'paid' ? 'bg-green-500/15 text-green-400' : 'bg-yellow-500/15 text-yellow-400'}`}>
              {order.payment_status === 'paid' ? '✓ Paid' : 'Payment Pending'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {/* Timeline */}
            {timeline.length > 0 && (
              <div className="card-dark p-6">
                <h3 className="font-semibold text-white mb-5">Tracking</h3>
                <div className="space-y-4">
                  {timeline.map((step, i) => {
                    const Icon = STEP_ICONS[i] || Package
                    return (
                      <div key={i} className="flex items-center gap-4">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                          step.done ? 'bg-gold-500 text-dark-950' : 'bg-dark-800 text-white/25 border border-white/10'
                        }`}>
                          {step.done ? <Check size={15} /> : <Icon size={15} />}
                        </div>
                        <div>
                          <p className={`text-sm font-medium ${step.done ? 'text-white' : 'text-white/30'}`}>{step.step}</p>
                          {step.date && <p className="text-xs text-white/25 mt-0.5">{fmtDate(step.date)}</p>}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Items */}
            <div className="card-dark p-5">
              <h3 className="font-semibold text-white mb-4">Items Ordered</h3>
              <div className="space-y-4">
                {(order.items || []).map((item, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <img src={item.image || `https://picsum.photos/seed/${i}/56/56`} alt={item.name}
                      className="w-14 h-14 rounded-xl object-cover border border-white/10 shrink-0"
                      onError={e => { e.target.src = `https://picsum.photos/seed/ord${i}/56/56` }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium text-sm line-clamp-1">{item.name}</p>
                      <p className="text-white/30 text-xs mt-0.5">
                        {item.size ? `Size: ${item.size} · ` : ''}{fmt(item.price)} × {item.quantity}
                      </p>
                    </div>
                    <p className="font-semibold text-white text-sm shrink-0">{fmt(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {/* Price summary */}
            <div className="card-dark p-5">
              <h3 className="font-semibold text-white mb-4">Summary</h3>
              <div className="space-y-2 text-sm">
                {[
                  ['Subtotal',  order.subtotal,       ''],
                  order.discount > 0 && ['Discount', -order.discount, 'text-green-400'],
                  ['Shipping',  order.shipping_cost,  ''],
                  ['GST',       order.tax,            ''],
                ].filter(Boolean).map(([label, val, cls]) => (
                  <div key={label} className={`flex justify-between ${cls || 'text-white/40'}`}>
                    <span>{label}</span>
                    <span>{val < 0 ? '-' : ''}{fmt(Math.abs(val))}</span>
                  </div>
                ))}
                <div className="border-t border-white/[0.07] pt-2 flex justify-between font-bold text-white text-base">
                  <span>Total</span><span>{fmt(order.total)}</span>
                </div>
              </div>
            </div>

            {/* Shipping address */}
            <div className="card-dark p-5">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                <MapPin size={14} className="text-gold-400" /> Ship To
              </h3>
              <div className="text-sm text-white/40 space-y-0.5">
                <p className="text-white/70 font-medium">{order.ship_name}</p>
                {order.ship_phone && <p>{order.ship_phone}</p>}
                <p>{order.ship_line1}</p>
                <p>{order.ship_city}, {order.ship_state} {order.ship_zip}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrdersPage
