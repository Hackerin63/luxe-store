import { useLocation, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle, Package, ArrowRight, Truck } from 'lucide-react'

export default function OrderSuccessPage() {
  const { state } = useLocation()
  const orderNumber = state?.orderNumber || ('LX-' + Math.random().toString(36).slice(2,8).toUpperCase())
  const isCOD       = state?.method === 'cod'

  return (
    <div className="min-h-screen bg-dark-950 pt-20 flex items-center justify-center px-4">
      <div className="relative max-w-md w-full">
        {/* Confetti particles */}
        {Array.from({ length: 16 }, (_, i) => (
          <motion.div key={i}
            className="absolute w-2 h-2 rounded-full pointer-events-none"
            style={{
              backgroundColor: ['#d4a017','#f5c400','#00d4c8','#6c63ff','#ff4d6d'][i % 5],
              left: '50%', top: '30%',
            }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: Math.cos((i / 16) * Math.PI * 2) * 130,
              y: Math.sin((i / 16) * Math.PI * 2) * 110 - 50,
              opacity: 0, scale: 0,
            }}
            transition={{ delay: 0.1, duration: 1, ease: 'easeOut' }}
          />
        ))}

        <motion.div className="card-dark p-8 sm:p-12 text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}>

          <motion.div
            className="w-20 h-20 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-6"
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 400, damping: 18 }}>
            <CheckCircle size={40} className="text-green-400" />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
            <h1 className="font-display text-3xl font-bold text-white mb-3">
              {isCOD ? 'Order Placed! 🎉' : 'Payment Successful! 🎉'}
            </h1>
            <p className="text-white/50 text-sm leading-relaxed mb-5">
              {isCOD
                ? 'Your order has been confirmed. Pay cash when it arrives at your doorstep.'
                : 'Payment received. Your order is being processed and will be shipped soon.'}
            </p>

            {/* Order number */}
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gold-500/10 border border-gold-500/20 mb-3">
              <Package size={14} className="text-gold-400" />
              <span className="text-gold-400 font-semibold text-sm">Order #{orderNumber}</span>
            </div>

            {/* COD note */}
            {isCOD && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 mb-6 text-left">
                <Truck size={15} className="text-amber-400 shrink-0" />
                <p className="text-amber-400/80 text-xs">Keep exact change ready. Delivery in 3-5 business days.</p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
              <Link to="/orders" className="btn-gold">
                Track Order <ArrowRight size={16} />
              </Link>
              <Link to="/products" className="btn-outline">
                Continue Shopping
              </Link>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}
