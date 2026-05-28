import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, CreditCard, Truck, Check, ShoppingBag, ArrowLeft, AlertCircle } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { fmt } from '../utils/data'
import { apiFetch } from '../context/AuthContext'
import toast from 'react-hot-toast'

// ── Address form fields config ─────────────────────────────────────────────────
const FIELDS = [
  { key: 'name',    label: 'Full Name',     placeholder: 'Your full name',    span: 2, required: true  },
  { key: 'phone',   label: 'Phone',         placeholder: '+91 98765 43210',   span: 1, required: true  },
  { key: 'line1',   label: 'Address Line 1',placeholder: '123, Street Name',  span: 2, required: true  },
  { key: 'line2',   label: 'Address Line 2',placeholder: 'Apartment, Suite…', span: 2, required: false },
  { key: 'city',    label: 'City',          placeholder: 'Mumbai',            span: 1, required: true  },
  { key: 'state',   label: 'State',         placeholder: 'Maharashtra',       span: 1, required: true  },
  { key: 'pincode', label: 'PIN Code',      placeholder: '400001',            span: 1, required: true  },
]

const EMPTY_ADDR = { name:'', phone:'', line1:'', line2:'', city:'', state:'', pincode:'' }

export default function CheckoutPage() {
  const { items, subtotal, discAmt, shipping, tax, total, coupon, clearCart } = useCart()
  const { user } = useAuth()
  const navigate  = useNavigate()

  const [step,    setStep]    = useState(1)   // 1=address 2=payment
  const [addr,    setAddr]    = useState({ ...EMPTY_ADDR, name: user?.name || '' })
  const [method,  setMethod]  = useState('cod')  // 'cod' | 'razorpay'
  const [loading, setLoading] = useState(false)
  const [addrErr, setAddrErr] = useState({})

  // ── Validate address ─────────────────────────────────────────────────────────
  const validateAddr = () => {
    const errs = {}
    FIELDS.filter(f => f.required).forEach(f => {
      if (!addr[f.key]?.trim()) errs[f.key] = 'Required'
    })
    if (addr.phone && !/^[6-9]\d{9}$/.test(addr.phone.replace(/\D/g, ''))) {
      errs.phone = 'Enter valid 10-digit Indian mobile number'
    }
    if (addr.pincode && !/^\d{6}$/.test(addr.pincode)) {
      errs.pincode = 'Enter valid 6-digit PIN code'
    }
    setAddrErr(errs)
    return Object.keys(errs).length === 0
  }

  // ── Place order via API (COD) ─────────────────────────────────────────────────
  const placeOrder = async (paymentId = null, paymentStatus = 'pending') => {
    const body = {
      items: items.map(i => ({
        product_id: i._id, name: i.name,
        image: i.images?.[0] || '', price: i.price,
        quantity: i.qty, size: i.size || '',
      })),
      shipping_address: addr,
      payment_method:   method,
      payment_id:       paymentId,
      payment_status:   paymentStatus,
      coupon_code:      coupon || '',
      subtotal, discount: discAmt, shipping_cost: shipping, tax, total,
    }
    const data = await apiFetch('/orders', { method: 'POST', body: JSON.stringify(body) })
    return data
  }

  // ── Handle COD ────────────────────────────────────────────────────────────────
  const handleCOD = async () => {
    setLoading(true)
    try {
      let orderNumber = 'LX-' + Math.random().toString(36).slice(2,8).toUpperCase()
      let orderId     = 'local-' + Date.now()

      // Try real API, fall back gracefully if offline
      try {
        const data  = await placeOrder(null, 'pending')
        orderNumber = data.orderNumber || orderNumber
        orderId     = data.orderId     || orderId
      } catch {
        // Backend not connected — demo mode
        console.log('Backend offline — demo order created locally')
      }

      clearCart()
      navigate('/order-success', { state: { orderNumber, orderId, method: 'cod' } })
    } catch (err) {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // ── Handle Razorpay ───────────────────────────────────────────────────────────
  const handleRazorpay = async () => {
    setLoading(true)
    try {
      // Check if Razorpay script is loaded
      if (typeof window.Razorpay === 'undefined') {
        // Load Razorpay script dynamically
        await new Promise((resolve, reject) => {
          const s = document.createElement('script')
          s.src = 'https://checkout.razorpay.com/v1/checkout.js'
          s.onload  = resolve
          s.onerror = reject
          document.body.appendChild(s)
        })
      }

      // Create order on backend
      let rpOrderId    = null
      let rpKey        = 'rzp_test_placeholder'
      let backendOnline = false

      try {
        const data  = await apiFetch('/payments/razorpay/create-order', {
          method: 'POST',
          body: JSON.stringify({ amount: total }),
        })
        rpOrderId    = data.orderId
        rpKey        = data.key
        backendOnline = true
      } catch {
        toast.error('Payment gateway not configured. Please use Cash on Delivery.')
        setMethod('cod')
        setLoading(false)
        return
      }

      const options = {
        key:         rpKey,
        amount:      Math.round(total * 100), // paise
        currency:    'INR',
        name:        'LUXE Store',
        description: 'Order Payment',
        order_id:    rpOrderId,
        prefill: {
          name:    user?.name  || addr.name,
          email:   user?.email || '',
          contact: addr.phone,
        },
        theme: { color: '#d4a017' },
        handler: async (response) => {
          try {
            const data = await placeOrder(response.razorpay_payment_id, 'paid')
            clearCart()
            navigate('/order-success', {
              state: { orderNumber: data.orderNumber, orderId: data.orderId, method: 'razorpay' },
            })
          } catch {
            toast.error('Order creation failed. Please contact support.')
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false)
            toast('Payment cancelled', { icon: 'ℹ️' })
          },
        },
      }

      const rp = new window.Razorpay(options)
      rp.open()
      setLoading(false)
    } catch (err) {
      toast.error('Could not load payment gateway.')
      setLoading(false)
    }
  }

  const handlePay = () => {
    if (method === 'cod') handleCOD()
    else handleRazorpay()
  }

  return (
    <div className="min-h-screen bg-dark-950 pt-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mb-8">Checkout</h1>

        {/* Steps */}
        <div className="flex items-center gap-3 mb-8">
          {['Shipping Address','Payment'].map((label, i) => {
            const n = i + 1
            return (
              <div key={n} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  step >= n ? 'bg-gold-500 text-dark-950' : 'bg-dark-800 text-white/30 border border-white/10'
                }`}>
                  {step > n ? <Check size={14} /> : n}
                </div>
                <span className={`text-sm font-medium hidden sm:block ${step >= n ? 'text-white' : 'text-white/30'}`}>{label}</span>
                {n < 2 && <div className="w-8 sm:w-16 h-px bg-white/10 mx-1" />}
              </div>
            )
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">

              {/* Step 1 — Address */}
              {step === 1 && (
                <motion.div key="step1" className="card-dark p-6"
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                  <h2 className="font-semibold text-white flex items-center gap-2 mb-5">
                    <MapPin size={16} className="text-gold-400" /> Shipping Address
                  </h2>
                  <div className="grid grid-cols-2 gap-4">
                    {FIELDS.map(({ key, label, placeholder, span, required }) => (
                      <div key={key} className={span === 2 ? 'col-span-2' : 'col-span-2 sm:col-span-1'}>
                        <label className="block text-xs font-medium text-white/40 mb-1.5">
                          {label} {required && <span className="text-red-400">*</span>}
                        </label>
                        <input
                          type="text"
                          value={addr[key] || ''}
                          onChange={e => { setAddr(a => ({ ...a, [key]: e.target.value })); setAddrErr(e2 => ({ ...e2, [key]: '' })) }}
                          placeholder={placeholder}
                          className={`input-dark ${addrErr[key] ? '!border-red-500/50' : ''}`}
                        />
                        {addrErr[key] && <p className="text-red-400 text-xs mt-1">{addrErr[key]}</p>}
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => { if (validateAddr()) setStep(2) }}
                    className="btn-gold w-full mt-6 py-3.5 rounded-2xl">
                    Continue to Payment <Check size={16} />
                  </button>
                </motion.div>
              )}

              {/* Step 2 — Payment */}
              {step === 2 && (
                <motion.div key="step2" className="space-y-4"
                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>

                  {/* Address summary */}
                  <div className="card-dark p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-white text-sm">{addr.name}</p>
                        <p className="text-white/40 text-xs mt-0.5">
                          {addr.line1}{addr.line2 ? ', ' + addr.line2 : ''}, {addr.city}, {addr.state} - {addr.pincode}
                        </p>
                        <p className="text-white/40 text-xs">{addr.phone}</p>
                      </div>
                      <button onClick={() => setStep(1)}
                        className="flex items-center gap-1 text-gold-400 text-xs hover:text-gold-300 transition-colors">
                        <ArrowLeft size={11} /> Edit
                      </button>
                    </div>
                  </div>

                  {/* Payment method */}
                  <div className="card-dark p-6">
                    <h2 className="font-semibold text-white flex items-center gap-2 mb-5">
                      <CreditCard size={16} className="text-gold-400" /> Payment Method
                    </h2>

                    <div className="space-y-3">
                      {/* COD */}
                      <label className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                        method === 'cod' ? 'border-gold-500/60 bg-gold-500/5' : 'border-white/10 hover:border-white/20'
                      }`}>
                        <input type="radio" name="method" value="cod" checked={method === 'cod'}
                          onChange={() => setMethod('cod')} className="mt-1 accent-yellow-400" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <Truck size={16} className="text-gold-400" />
                            <span className="text-white font-semibold text-sm">Cash on Delivery</span>
                            <span className="badge-gold text-[10px]">Recommended</span>
                          </div>
                          <p className="text-white/40 text-xs mt-1">Pay when your order arrives. No card required.</p>
                        </div>
                      </label>

                      {/* Razorpay */}
                      <label className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                        method === 'razorpay' ? 'border-gold-500/60 bg-gold-500/5' : 'border-white/10 hover:border-white/20'
                      }`}>
                        <input type="radio" name="method" value="razorpay" checked={method === 'razorpay'}
                          onChange={() => setMethod('razorpay')} className="mt-1 accent-yellow-400" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <CreditCard size={16} className="text-gold-400" />
                            <span className="text-white font-semibold text-sm">Razorpay</span>
                          </div>
                          <p className="text-white/40 text-xs mt-1">UPI, Cards, Net Banking, Wallets — all supported.</p>
                          {method === 'razorpay' && (
                            <div className="flex items-center gap-2 mt-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
                              <AlertCircle size={13} className="text-amber-400 shrink-0" />
                              <p className="text-amber-400/80 text-xs">Requires Razorpay API keys in backend to be configured.</p>
                            </div>
                          )}
                        </div>
                      </label>
                    </div>

                    {/* Place order */}
                    <motion.button
                      onClick={handlePay}
                      disabled={loading}
                      className="btn-gold w-full mt-6 py-4 text-base rounded-2xl shadow-[0_0_25px_rgba(212,160,23,0.3)] disabled:opacity-60"
                      whileTap={{ scale: 0.97 }}
                    >
                      {loading ? (
                        <span className="flex items-center justify-center gap-2">
                          <span className="w-4 h-4 border-2 border-dark-950/30 border-t-dark-950 rounded-full animate-spin" />
                          Processing…
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-2">
                          <Check size={18} />
                          {method === 'cod' ? `Place Order — ${fmt(total)}` : `Pay ${fmt(total)} via Razorpay`}
                        </span>
                      )}
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Summary sidebar */}
          <div className="card-dark p-5 h-fit sticky top-24">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <ShoppingBag size={15} className="text-gold-400" /> Order ({items.length} {items.length === 1 ? 'item' : 'items'})
            </h3>
            <div className="space-y-3 mb-4">
              {items.map(item => (
                <div key={item._id + item.size} className="flex items-center gap-3">
                  <img
                    src={item.images?.[0] || `https://picsum.photos/seed/${item._id}/40/40`}
                    alt={item.name}
                    className="w-10 h-10 rounded-lg object-cover shrink-0"
                    onError={e => { e.target.src = `https://picsum.photos/seed/${item._id}x/40/40` }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-white/80 text-xs font-medium line-clamp-1">{item.name}</p>
                    <p className="text-white/30 text-xs">×{item.qty}{item.size ? ` · ${item.size}` : ''}</p>
                  </div>
                  <span className="text-white text-sm font-semibold shrink-0">{fmt(item.price * item.qty)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-white/[0.07] pt-3 space-y-2 text-sm">
              <div className="flex justify-between text-white/40"><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
              {discAmt > 0 && <div className="flex justify-between text-green-400"><span>Discount</span><span>-{fmt(discAmt)}</span></div>}
              <div className="flex justify-between text-white/40">
                <span>Shipping</span>
                <span>{shipping === 0 ? <span className="text-green-400">FREE</span> : fmt(shipping)}</span>
              </div>
              <div className="flex justify-between text-white/40"><span>GST</span><span>{fmt(tax)}</span></div>
              <div className="border-t border-white/[0.07] pt-2 flex justify-between font-bold text-white text-base">
                <span>Total</span><span>{fmt(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
