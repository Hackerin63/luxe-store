import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Mail, Phone, Lock, Package, Heart, Check, Edit2, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { apiFetch } from '../context/AuthContext'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

const TABS = [
  { id: 'profile',  label: 'Profile',  Icon: User    },
  { id: 'orders',   label: 'Orders',   Icon: Package },
  { id: 'wishlist', label: 'Wishlist', Icon: Heart   },
  { id: 'security', label: 'Security', Icon: Lock    },
]

// ── Profile tab ────────────────────────────────────────────────────────────────
function ProfileTab() {
  const { user, updateProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [name,  setName]  = useState(user?.name  || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [saving, setSaving] = useState(false)

  const save = async () => {
    setSaving(true)
    const res = await updateProfile({ name, phone })
    if (res.ok) setEditing(false)
    setSaving(false)
  }

  return (
    <div className="space-y-5">
      {/* Avatar card */}
      <div className="card-dark p-5 flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-dark-950 text-2xl font-display font-bold shrink-0">
          {user?.name?.charAt(0)?.toUpperCase()}
        </div>
        <div>
          <p className="font-bold text-white text-lg">{user?.name}</p>
          <p className="text-white/40 text-sm">{user?.email}</p>
          <span className="badge-gold text-xs mt-1.5 inline-block">
            {user?.role === 'admin' ? '✦ Admin' : '✦ Member'}
          </span>
        </div>
      </div>

      {/* Edit form */}
      <div className="card-dark p-5">
        <div className="flex justify-between items-center mb-5">
          <h3 className="font-semibold text-white">Personal Info</h3>
          <button onClick={() => setEditing(!editing)}
            className="flex items-center gap-1.5 text-xs text-gold-400 hover:text-gold-300 transition-colors">
            <Edit2 size={11} /> {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        <div className="space-y-4">
          {[
            { label: 'Full Name', value: name, setter: setName, Icon: User,  editable: true  },
            { label: 'Email',     value: user?.email || '', setter: null, Icon: Mail,  editable: false },
            { label: 'Phone',     value: phone, setter: setPhone, Icon: Phone, editable: true  },
          ].map(({ label, value, setter, Icon, editable }) => (
            <div key={label}>
              <label className="text-xs font-medium text-white/40 block mb-1.5">{label}</label>
              <div className="relative">
                <Icon size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25" />
                <input type="text" value={value} readOnly={!editable || !editing}
                  onChange={e => setter?.(e.target.value)}
                  className={`input-dark pl-10 ${(!editable || !editing) ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
              </div>
            </div>
          ))}
        </div>

        <AnimatePresence>
          {editing && (
            <motion.button initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }} onClick={save} disabled={saving}
              className="btn-gold w-full mt-4 py-3 rounded-xl disabled:opacity-60">
              {saving ? 'Saving…' : <><Check size={14} /> Save Changes</>}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

// ── Orders tab ─────────────────────────────────────────────────────────────────
function OrdersTab() {
  // Show empty state (orders come from backend)
  return (
    <div className="text-center py-16">
      <Package size={40} className="mx-auto text-white/20 mb-3" />
      <p className="font-semibold text-white mb-1">No orders yet</p>
      <p className="text-white/40 text-sm mb-5">Your order history will appear here after checkout.</p>
      <Link to="/products" className="btn-gold text-sm px-6 py-2.5 rounded-full">Start Shopping</Link>
    </div>
  )
}

// ── Wishlist tab ───────────────────────────────────────────────────────────────
function WishlistTab() {
  const { wishlist, toggleWish, addToCart } = useCart()
  if (!wishlist.length) return (
    <div className="text-center py-16">
      <Heart size={40} className="mx-auto text-white/20 mb-3" />
      <p className="font-semibold text-white mb-1">Wishlist empty</p>
      <p className="text-white/40 text-sm mb-5">Heart items to save them here.</p>
      <Link to="/products" className="btn-gold text-sm px-6 py-2.5 rounded-full">Browse Products</Link>
    </div>
  )
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
      {wishlist.map((p, i) => (
        <motion.div key={p._id} className="card-dark overflow-hidden group"
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.06 }}>
          <Link to={`/products/${p._id}`} className="block aspect-square overflow-hidden bg-dark-800">
            <img src={p.images?.[0]} alt={p.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={e => { e.target.src = `https://picsum.photos/seed/${p._id}/200/200` }} />
          </Link>
          <div className="p-3">
            <p className="text-white text-xs font-medium line-clamp-1 mb-2">{p.name}</p>
            <div className="flex items-center justify-between gap-1">
              <span className="text-gold-400 font-bold text-sm">{p.price?.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })}</span>
              <div className="flex gap-1">
                <button onClick={() => addToCart(p)} title="Add to cart"
                  className="p-1.5 rounded-lg bg-gold-500/10 text-gold-400 hover:bg-gold-500/20 transition-colors">
                  <Package size={12} />
                </button>
                <button onClick={() => toggleWish(p)} title="Remove"
                  className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors">
                  <Heart size={12} fill="currentColor" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

// ── Security tab ───────────────────────────────────────────────────────────────
function SecurityTab() {
  const [cur,    setCur]    = useState('')
  const [next,   setNext]   = useState('')
  const [conf,   setConf]   = useState('')
  const [showPw, setShowPw] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleChange = async (e) => {
    e.preventDefault()
    if (next !== conf) { toast.error('Passwords do not match'); return }
    if (next.length < 8) { toast.error('Min 8 characters'); return }
    setSaving(true)
    try {
      await apiFetch('/auth/change-password', { method: 'PUT', body: JSON.stringify({ currentPassword: cur, newPassword: next }) })
      toast.success('Password changed!')
      setCur(''); setNext(''); setConf('')
    } catch (err) {
      toast.error(err.message || 'Failed to change password')
    } finally { setSaving(false) }
  }

  return (
    <form onSubmit={handleChange} className="card-dark p-6 space-y-4 max-w-md">
      <h3 className="font-semibold text-white mb-1">Change Password</h3>
      {[
        { label: 'Current Password', value: cur,  setter: setCur  },
        { label: 'New Password',     value: next, setter: setNext },
        { label: 'Confirm Password', value: conf, setter: setConf },
      ].map(({ label, value, setter }) => (
        <div key={label}>
          <label className="text-xs font-medium text-white/40 block mb-1.5">{label}</label>
          <div className="relative">
            <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/25" />
            <input type={showPw ? 'text' : 'password'} value={value} onChange={e => setter(e.target.value)}
              required className="input-dark pl-10 pr-10" placeholder="••••••••" />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
              {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </div>
      ))}
      <button type="submit" disabled={saving} className="btn-gold w-full py-3 rounded-xl disabled:opacity-60">
        {saving ? 'Updating…' : 'Update Password'}
      </button>
    </form>
  )
}

// ── Main ───────────────────────────────────────────────────────────────────────
export default function ProfilePage() {
  const [tab, setTab] = useState('profile')

  return (
    <div className="min-h-screen bg-dark-950 pt-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mb-8">My Account</h1>

        <div className="flex flex-col sm:flex-row gap-6">
          {/* Sidebar */}
          <nav className="sm:w-48 shrink-0">
            <div className="card-dark p-2 space-y-1">
              {TABS.map(({ id, label, Icon }) => (
                <button key={id} onClick={() => setTab(id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    tab === id ? 'bg-gold-500/10 text-gold-400' : 'text-white/50 hover:text-white hover:bg-white/5'
                  }`}>
                  <Icon size={15} /> {label}
                </button>
              ))}
            </div>
          </nav>

          {/* Content */}
          <div className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div key={tab}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
                {tab === 'profile'  && <ProfileTab />}
                {tab === 'orders'   && <OrdersTab />}
                {tab === 'wishlist' && <WishlistTab />}
                {tab === 'security' && <SecurityTab />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
