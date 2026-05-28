import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingBag, Trash2, Plus, Minus, Tag, ArrowRight, X, ShoppingCart } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { fmt } from '../utils/data'
import toast from 'react-hot-toast'

const COUPONS = { LUXE10: 10, LUXE20: 20, WELCOME15: 15, SAVE25: 25 }

export default function CartPage() {
  const { items, removeFromCart, setQty, subtotal, discAmt, shipping, tax, total, count, coupon, discount, applyCoupon, removeCoupon } = useCart()
  const { isAuth } = useAuth()
  const navigate   = useNavigate()
  const [code, setCode]       = useState('')
  const [codeErr, setCodeErr] = useState('')

  const handleCoupon = () => {
    const upper = code.trim().toUpperCase()
    if (!upper) return
    if (COUPONS[upper]) {
      applyCoupon(upper, COUPONS[upper])
      setCode('')
      setCodeErr('')
    } else {
      setCodeErr('Invalid coupon code')
    }
  }

  const handleCheckout = () => {
    if (!isAuth) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } })
    } else {
      navigate('/checkout')
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-dark-950 pt-20 flex items-center justify-center px-4">
        <motion.div className="text-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="w-24 h-24 rounded-full bg-dark-800 flex items-center justify-center mx-auto mb-6">
            <ShoppingCart size={36} className="text-white/20" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white mb-2">Your cart is empty</h2>
          <p className="text-white/40 text-sm mb-8">Looks like you haven't added anything yet.</p>
          <Link to="/products" className="btn-gold">Start Shopping <ArrowRight size={16} /></Link>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-950 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-8">
          <ShoppingBag size={22} className="text-gold-400" />
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Shopping Cart</h1>
          <span className="badge-gold">{count} {count === 1 ? 'item' : 'items'}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {items.map((item) => {
                const key = item._id + (item.size || '')
                return (
                  <motion.div key={key} layout
                    initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.25 }}
                    className="card-dark p-4 flex gap-4"
                  >
                    {/* Thumbnail */}
                    <Link to={`/products/${item._id}`} className="shrink-0">
                      <img
                        src={item.images?.[0] || `https://picsum.photos/seed/${item._id}/80/80`}
                        alt={item.name}
                        className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl"
                        onError={e => { e.target.src = `https://picsum.photos/seed/${item._id}x/80/80` }}
                      />
                    </Link>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-2">
                        <div>
                          <p className="text-white/40 text-xs mb-0.5">{item.category}</p>
                          <Link to={`/products/${item._id}`}
                            className="font-medium text-white text-sm hover:text-gold-400 transition-colors line-clamp-1">
                            {item.name}
                          </Link>
                          {item.size && (
                            <p className="text-white/30 text-xs mt-0.5">Size: <span className="text-white/50">{item.size}</span></p>
                          )}
                        </div>
                        <button onClick={() => removeFromCart(key)}
                          className="p-1.5 text-white/30 hover:text-red-400 transition-colors shrink-0">
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        {/* Qty */}
                        <div className="flex items-center border border-white/10 rounded-xl overflow-hidden">
                          <button onClick={() => setQty(key, item.qty - 1)}
                            className="px-2.5 py-1.5 hover:bg-white/5 text-white/60 hover:text-white transition-colors">
                            <Minus size={13} />
                          </button>
                          <span className="w-8 text-center text-sm font-semibold text-white">{item.qty}</span>
                          <button onClick={() => setQty(key, item.qty + 1)}
                            className="px-2.5 py-1.5 hover:bg-white/5 text-white/60 hover:text-white transition-colors">
                            <Plus size={13} />
                          </button>
                        </div>
                        {/* Line total */}
                        <div className="text-right">
                          <p className="font-bold text-white">{fmt(item.price * item.qty)}</p>
                          {item.qty > 1 && (
                            <p className="text-white/30 text-xs">{fmt(item.price)} each</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>

            <Link to="/products" className="flex items-center gap-2 text-sm text-white/30 hover:text-gold-400 transition-colors pt-2">
              <ArrowRight size={13} className="rotate-180" /> Continue Shopping
            </Link>
          </div>

          {/* Summary */}
          <div className="card-dark p-6 h-fit sticky top-24">
            <h2 className="font-semibold text-white mb-5">Order Summary</h2>

            {/* Coupon */}
            <div className="mb-5">
              {coupon ? (
                <div className="flex items-center justify-between p-3 rounded-xl bg-gold-500/10 border border-gold-500/20">
                  <div className="flex items-center gap-2">
                    <Tag size={13} className="text-gold-400" />
                    <span className="text-gold-400 text-sm font-semibold">{coupon}</span>
                    <span className="text-gold-400/60 text-xs">(-{discount}%)</span>
                  </div>
                  <button onClick={removeCoupon} className="text-white/30 hover:text-red-400 transition-colors">
                    <X size={13} />
                  </button>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex gap-2">
                    <input
                      value={code} onChange={e => { setCode(e.target.value.toUpperCase()); setCodeErr('') }}
                      onKeyDown={e => e.key === 'Enter' && handleCoupon()}
                      placeholder="Coupon code"
                      className="input-dark flex-1 text-sm"
                    />
                    <button onClick={handleCoupon} className="btn-outline text-sm px-4 whitespace-nowrap py-2.5 rounded-xl">
                      Apply
                    </button>
                  </div>
                  {codeErr && <p className="text-red-400 text-xs">{codeErr}</p>}
                  <p className="text-white/20 text-xs">Try: LUXE10, LUXE20, WELCOME15, SAVE25</p>
                </div>
              )}
            </div>

            {/* Breakdown */}
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-white/50">
                <span>Subtotal</span><span>{fmt(subtotal)}</span>
              </div>
              {discAmt > 0 && (
                <div className="flex justify-between text-green-400">
                  <span>Discount ({discount}%)</span><span>-{fmt(discAmt)}</span>
                </div>
              )}
              <div className="flex justify-between text-white/50">
                <span>Shipping</span>
                <span>{shipping === 0 ? <span className="text-green-400">FREE</span> : fmt(shipping)}</span>
              </div>
              <div className="flex justify-between text-white/50">
                <span>GST (5%)</span><span>{fmt(tax)}</span>
              </div>
              {subtotal < 4999 && (
                <p className="text-xs text-gold-400 bg-gold-500/5 rounded-lg p-2.5 border border-gold-500/10">
                  Add {fmt(4999 - subtotal)} more for free shipping!
                </p>
              )}
              <div className="border-t border-white/[0.07] pt-3 flex justify-between font-bold text-white text-base">
                <span>Total</span><span>{fmt(total)}</span>
              </div>
            </div>

            <motion.button onClick={handleCheckout}
              className="btn-gold w-full mt-5 py-3.5 text-base rounded-2xl shadow-[0_0_25px_rgba(212,160,23,0.25)]"
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              {isAuth ? 'Proceed to Checkout' : 'Sign In to Checkout'}
              <ArrowRight size={17} />
            </motion.button>

            {/* Payment icons */}
            <div className="flex items-center justify-center gap-2 mt-4">
              {['Razorpay','UPI','COD','NetBanking'].map(p => (
                <span key={p} className="px-2 py-1 border border-white/10 rounded text-[10px] font-mono text-white/25">{p}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
