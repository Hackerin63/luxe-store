import { Suspense, lazy, useState, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { AuthProvider, useAuth } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'

// ── Lazy pages ────────────────────────────────────────────────────────────────
const HomePage         = lazy(() => import('./pages/HomePage'))
const ProductsPage     = lazy(() => import('./pages/ProductsPage'))
const ProductDetail    = lazy(() => import('./pages/ProductDetailPage'))
const CartPage         = lazy(() => import('./pages/CartPage'))
const CheckoutPage     = lazy(() => import('./pages/CheckoutPage'))
const WishlistPage     = lazy(() => import('./pages/WishlistPage'))
const LoginPage        = lazy(() => import('./pages/LoginPage'))
const RegisterPage     = lazy(() => import('./pages/RegisterPage'))
const ProfilePage      = lazy(() => import('./pages/ProfilePage'))
const OrdersPage       = lazy(() => import('./pages/OrdersPage'))
const OrderDetailPage  = lazy(() => import('./pages/OrderDetailPage'))
const OrderSuccessPage = lazy(() => import('./pages/OrderSuccessPage'))
const NotFoundPage     = lazy(() => import('./pages/NotFoundPage'))
// Admin
const AdminDashboard   = lazy(() => import('./pages/admin/AdminDashboard'))
const AdminProducts    = lazy(() => import('./pages/admin/AdminProducts'))
const AdminOrders      = lazy(() => import('./pages/admin/AdminOrders'))
const AdminUsers       = lazy(() => import('./pages/admin/AdminUsers'))

// ── Boot animation ────────────────────────────────────────────────────────────
function BootScreen({ onDone }) {
  const [phase, setPhase] = useState(0)
  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 500)
    const t2 = setTimeout(() => setPhase(2), 1600)
    const t3 = setTimeout(() => onDone(), 2000)
    return () => [t1, t2, t3].forEach(clearTimeout)
  }, [onDone])

  if (phase >= 2) return null

  return (
    <motion.div
      className="fixed inset-0 z-[9999] bg-dark-950 flex items-center justify-center"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(212,160,23,0.12)_0%,transparent_65%)]" />

      <motion.div className="flex flex-col items-center gap-5"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: phase >= 1 ? 1 : 0, scale: phase >= 1 ? 1 : 0.8 }}
        transition={{ duration: 0.5, ease: [0.33,1,0.68,1] }}>

        {/* Logo mark */}
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-[0_0_50px_rgba(212,160,23,0.5)]">
          <span className="font-display font-bold text-dark-950 text-5xl">L</span>
        </div>

        {/* Brand name */}
        <p className="font-mono text-xs tracking-[0.5em] text-gold-500/70 uppercase">LUXE Store</p>

        {/* Loading bar */}
        <div className="w-28 h-0.5 bg-white/5 rounded-full overflow-hidden">
          <motion.div className="h-full bg-gradient-to-r from-gold-600 to-gold-400 rounded-full"
            initial={{ scaleX: 0, originX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.3, duration: 1, ease: 'easeInOut' }} />
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Page loader spinner ───────────────────────────────────────────────────────
function PageLoader() {
  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-gold-500/20 border-t-gold-500 rounded-full animate-spin" />
    </div>
  )
}

// ── Wrap with Navbar + Footer ─────────────────────────────────────────────────
function Layout({ children }) {
  return (
    <>
      <Navbar />
      <main className="bg-dark-950 min-h-screen">{children}</main>
      <Footer />
    </>
  )
}

// ── Guard: redirect to login if not authenticated ────────────────────────────
function RequireAuth({ children }) {
  const { isAuth, loading } = useAuth()
  const location = useLocation()
  if (loading) return <PageLoader />
  if (!isAuth) return <Navigate to="/login" state={{ from: location }} replace />
  return children
}

// ── Guard: redirect to home if not admin ─────────────────────────────────────
function RequireAdmin({ children }) {
  const { isAuth, loading, user } = useAuth()
  const location = useLocation()
  if (loading) return <PageLoader />
  if (!isAuth) return <Navigate to="/login" state={{ from: location }} replace />
  if (user?.role !== 'admin') return <Navigate to="/" replace />
  return children
}

// ── Guard: redirect to home if already logged in ────────────────────────────
function GuestOnly({ children }) {
  const { isAuth, loading } = useAuth()
  if (loading) return <PageLoader />
  if (isAuth)  return <Navigate to="/" replace />
  return children
}

// ── Page transition wrapper ───────────────────────────────────────────────────
function Page({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

// ── Routes ────────────────────────────────────────────────────────────────────
function AppRoutes() {
  const location = useLocation()

  return (
    <Suspense fallback={<PageLoader />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>

          {/* ── Public pages ── */}
          <Route path="/" element={<Layout><Page><HomePage /></Page></Layout>} />
          <Route path="/products" element={<Layout><Page><ProductsPage /></Page></Layout>} />
          <Route path="/products/:id" element={<Layout><Page><ProductDetail /></Page></Layout>} />
          <Route path="/cart" element={<Layout><Page><CartPage /></Page></Layout>} />
          <Route path="/wishlist" element={<Layout><Page><WishlistPage /></Page></Layout>} />
          <Route path="/order-success" element={<Layout><Page><OrderSuccessPage /></Page></Layout>} />

          {/* ── Guest only (redirect if logged in) ── */}
          <Route path="/login" element={<GuestOnly><Page><LoginPage /></Page></GuestOnly>} />
          <Route path="/register" element={<GuestOnly><Page><RegisterPage /></Page></GuestOnly>} />

          {/* ── Protected user pages ── */}
          <Route path="/checkout" element={<RequireAuth><Layout><Page><CheckoutPage /></Page></Layout></RequireAuth>} />
          <Route path="/profile" element={<RequireAuth><Layout><Page><ProfilePage /></Page></Layout></RequireAuth>} />
          <Route path="/orders" element={<RequireAuth><Layout><Page><OrdersPage /></Page></Layout></RequireAuth>} />
          <Route path="/orders/:id" element={<RequireAuth><Layout><Page><OrderDetailPage /></Page></Layout></RequireAuth>} />

          {/* ── Admin pages ── */}
          <Route path="/admin" element={<RequireAdmin><Layout><Page><AdminDashboard /></Page></Layout></RequireAdmin>} />
          <Route path="/admin/products" element={<RequireAdmin><Layout><Page><AdminProducts /></Page></Layout></RequireAdmin>} />
          <Route path="/admin/orders" element={<RequireAdmin><Layout><Page><AdminOrders /></Page></Layout></RequireAdmin>} />
          <Route path="/admin/users" element={<RequireAdmin><Layout><Page><AdminUsers /></Page></Layout></RequireAdmin>} />

          {/* ── 404 ── */}
          <Route path="*" element={<Layout><Page><NotFoundPage /></Page></Layout>} />

        </Routes>
      </AnimatePresence>
    </Suspense>
  )
}

// ── Root App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [booted, setBooted] = useState(() => sessionStorage.getItem('luxe_booted') === '1')

  const handleBootDone = () => {
    sessionStorage.setItem('luxe_booted', '1')
    setBooted(true)
  }

  return (
    <AuthProvider>
      <CartProvider>
        <AnimatePresence>
          {!booted && <BootScreen onDone={handleBootDone} />}
        </AnimatePresence>
        {booted && <AppRoutes />}
      </CartProvider>
    </AuthProvider>
  )
}
