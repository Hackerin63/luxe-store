import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingBag, Heart, Search, Menu, X, User, LogOut, LayoutDashboard, Moon, Sun } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Navbar() {
  const [scrolled,  setScrolled]  = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQ,   setSearchQ]   = useState('')
  const [userOpen,  setUserOpen]  = useState(false)
  const [dark,      setDark]      = useState(true)

  const { user, isAuth, logout } = useAuth()
  const { count, wishlist }      = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    // Always dark mode
    document.documentElement.classList.add('dark')
  }, [])

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  const doSearch = (e) => {
    e.preventDefault()
    if (searchQ.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQ.trim())}`)
      setSearchOpen(false)
      setSearchQ('')
    }
  }

  const NAV = [
    { to: '/',        label: 'Home'   },
    { to: '/products',label: 'Shop'   },
    { to: '/products?sort=popular', label: 'Trending' },
  ]

  return (
    <>
      <nav
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled ? 'bg-dark-900/95 backdrop-blur-xl border-b border-white/[0.07] shadow-xl' : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-20 flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
              <span className="font-display font-bold text-dark-950 text-lg">L</span>
            </div>
            <span className="font-display font-bold text-xl text-white hidden sm:block tracking-wide">LUXE</span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden lg:flex items-center gap-1">
            {NAV.map(({ to, label }) => (
              <NavLink key={to} to={to}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive ? 'text-gold-400 bg-gold-500/10' : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`
                }
              >{label}</NavLink>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {/* Search */}
            <button onClick={() => setSearchOpen(true)}
              className="p-2.5 rounded-xl text-white/70 hover:text-white hover:bg-white/5 transition-colors">
              <Search size={18} />
            </button>

            {/* Wishlist */}
            <Link to="/wishlist" className="relative p-2.5 rounded-xl text-white/70 hover:text-white hover:bg-white/5 transition-colors hidden sm:flex">
              <Heart size={18} />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-3.5 h-3.5 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">{wishlist.length}</span>
              )}
            </Link>

            {/* Cart */}
            <Link to="/cart" className="relative p-2.5 rounded-xl text-white/70 hover:text-white hover:bg-white/5 transition-colors">
              <ShoppingBag size={18} />
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="absolute top-1.5 right-1.5 w-3.5 h-3.5 bg-gold-500 text-dark-950 text-[9px] font-bold rounded-full flex items-center justify-center"
                >
                  {count > 9 ? '9+' : count}
                </motion.span>
              )}
            </Link>

            {/* User */}
            {isAuth ? (
              <div className="relative">
                <button onClick={() => setUserOpen(!userOpen)}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-full border border-white/10 hover:border-gold-500/40 transition-colors ml-1">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-dark-950 text-xs font-bold">
                    {user?.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <span className="text-white/80 text-xs font-medium hidden md:block">{user?.name?.split(' ')[0]}</span>
                </button>
                <AnimatePresence>
                  {userOpen && (
                    <motion.div
                      className="absolute right-0 top-full mt-2 w-44 card-dark shadow-2xl py-1.5 z-50"
                      initial={{ opacity: 0, y: -8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                    >
                      {[
                        { to: '/profile', Icon: User,           label: 'Profile'    },
                        { to: '/orders',  Icon: ShoppingBag,    label: 'My Orders'  },
                        ...(user?.role === 'admin' ? [{ to: '/admin', Icon: LayoutDashboard, label: 'Admin' }] : []),
                      ].map(({ to, Icon, label }) => (
                        <Link key={to} to={to} onClick={() => setUserOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors">
                          <Icon size={14} /> {label}
                        </Link>
                      ))}
                      <div className="my-1 border-t border-white/[0.07]" />
                      <button onClick={() => { logout(); setUserOpen(false); navigate('/') }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-white/5 transition-colors">
                        <LogOut size={14} /> Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/login" className="hidden sm:flex btn-gold text-xs px-4 py-2 ml-1">Sign In</Link>
            )}

            {/* Mobile menu */}
            <button onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2.5 rounded-xl text-white/70 hover:text-white hover:bg-white/5 transition-colors">
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              className="lg:hidden bg-dark-900/98 backdrop-blur-xl border-t border-white/[0.07]"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
            >
              <div className="px-4 py-4 space-y-1">
                {NAV.map(({ to, label }) => (
                  <Link key={to} to={to} onClick={() => setMobileOpen(false)}
                    className="block px-4 py-3 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors">
                    {label}
                  </Link>
                ))}
                {!isAuth && (
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-gold w-full mt-2 justify-center">
                    Sign In
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Search modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div className="fixed inset-0 z-[60] flex items-start justify-center pt-24 px-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSearchOpen(false)} />
            <motion.form onSubmit={doSearch} className="relative w-full max-w-xl"
              initial={{ y: -20, scale: 0.97 }} animate={{ y: 0, scale: 1 }}>
              <input autoFocus type="text" value={searchQ} onChange={e => setSearchQ(e.target.value)}
                placeholder="Search products…"
                className="w-full px-5 py-4 bg-dark-800 border border-white/10 rounded-2xl text-white placeholder-white/30 text-base focus:outline-none focus:border-gold-500/60 pr-12"
              />
              <button type="submit" className="absolute right-4 top-1/2 -translate-y-1/2 text-gold-400 hover:text-gold-300">
                <Search size={20} />
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
