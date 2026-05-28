import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Star, Shield, Truck, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { CardSkeleton } from '../components/Skeleton'
import { PRODUCTS, CATEGORIES, TESTIMONIALS, fmt } from '../utils/data'

// ── Hero ──────────────────────────────────────────────────────────────────────
function Hero() {
  const navigate = useNavigate()
  const slides = [
    { tag: 'New Collection 2025', h1: 'Redefine', h2: 'Your World',    sub: 'Curated luxury for those who demand only the finest.', cta: 'Explore Now',     color: 'from-gold-600 to-gold-400'     },
    { tag: 'Limited Edition',     h1: 'Beyond',   h2: 'Ordinary',      sub: 'Exclusive pieces crafted by artisans for the discerning few.', cta: 'Shop Limited',  color: 'from-cyan-500 to-teal-400'   },
    { tag: 'Premium Tech',        h1: 'Future',   h2: 'Forward',       sub: 'Next-generation products engineered for extraordinary living.', cta: 'Discover Tech', color: 'from-violet-500 to-purple-400' },
  ]
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setIdx(i => (i + 1) % slides.length), 5000)
    return () => clearInterval(t)
  }, [paused])

  const s = slides[idx]

  return (
    <section
      className="relative min-h-screen flex items-center bg-dark-950 overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,rgba(212,160,23,0.18)_0%,transparent_60%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_70%,rgba(108,99,255,0.1)_0%,transparent_55%)] pointer-events-none" />

      {/* Grid */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.035] pointer-events-none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="1"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)"/>
      </svg>

      {/* Floating orbs */}
      {[[300,'10%','15%',0],[200,'68%','55%',2],[140,'82%','8%',4]].map(([size,x,y,delay],i) => (
        <motion.div key={i}
          className="absolute rounded-full blur-3xl opacity-15 pointer-events-none"
          style={{ width: size, height: size, left: x, top: y, background: 'radial-gradient(circle,rgba(212,160,23,0.6),transparent)' }}
          animate={{ y: [0,-25,0], x: [0,12,0] }}
          transition={{ duration: 8, delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-24 pb-16">
        <AnimatePresence mode="wait">
          <motion.div key={idx}
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.55 }}
            className="max-w-3xl"
          >
            {/* Tag line */}
            <div className="flex items-center gap-3 mb-6">
              <div className={`h-px w-12 bg-gradient-to-r ${s.color}`} />
              <span className={`text-sm font-mono tracking-[0.2em] uppercase bg-gradient-to-r ${s.color} bg-clip-text text-transparent`}>
                {s.tag}
              </span>
            </div>

            {/* Headline */}
            <h1 className="font-display text-6xl sm:text-7xl lg:text-[5.5rem] font-bold text-white leading-[0.92] tracking-tight mb-6">
              {s.h1}<br />
              <span className={`bg-gradient-to-r ${s.color} bg-clip-text text-transparent`}>{s.h2}</span>
            </h1>

            <p className="text-white/55 text-lg leading-relaxed mb-10 max-w-xl">{s.sub}</p>

            <div className="flex flex-wrap items-center gap-4">
              <motion.button
                onClick={() => navigate('/products')}
                className="btn-gold text-base px-8 py-4 rounded-2xl shadow-[0_0_30px_rgba(212,160,23,0.35)]"
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              >
                {s.cta} <ArrowRight size={18} />
              </motion.button>
              <Link to="/products?sort=popular" className="btn-outline text-base px-8 py-4 rounded-2xl">
                View Trending
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Stats */}
        <motion.div className="grid grid-cols-3 gap-6 max-w-xs mt-16 sm:mt-20"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          {[['50K+','Customers'],['2K+','Products'],['99%','Satisfaction']].map(([v,l]) => (
            <div key={l} className="text-center">
              <p className="font-display text-2xl font-bold text-white">{v}</p>
              <p className="text-white/35 text-xs mt-1">{l}</p>
            </div>
          ))}
        </motion.div>

        {/* Slide dots */}
        <div className="absolute bottom-10 right-8 flex items-center gap-2.5">
          {slides.map((_, i) => (
            <button key={i} onClick={() => setIdx(i)}
              className={`rounded-full transition-all duration-300 ${i === idx ? 'w-6 h-2 bg-gold-500' : 'w-2 h-2 bg-white/20 hover:bg-white/40'}`}
            />
          ))}
        </div>
      </div>

      {/* Scroll cue */}
      <motion.div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5"
        animate={{ y: [0,8,0] }} transition={{ duration: 2, repeat: Infinity }}>
        <div className="w-px h-10 bg-gradient-to-b from-white/30 to-transparent" />
        <span className="text-white/25 text-[10px] tracking-widest font-mono">SCROLL</span>
      </motion.div>
    </section>
  )
}

// ── Marquee strip ─────────────────────────────────────────────────────────────
function Marquee() {
  const items = ['Free shipping over ₹4,999','New arrivals weekly','30-day returns','Secure payments','Exclusive member discounts','Premium quality guaranteed']
  return (
    <div className="bg-gold-500 py-3 overflow-hidden">
      <div className="flex w-max" style={{ animation: 'marquee 22s linear infinite' }}>
        {[...items,...items].map((t,i) => (
          <span key={i} className="flex items-center gap-5 px-8 text-dark-950 text-sm font-semibold whitespace-nowrap">
            <Star size={11} fill="currentColor" />{t}
          </span>
        ))}
      </div>
      <style>{`@keyframes marquee{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}`}</style>
    </div>
  )
}

// ── Trust badges ──────────────────────────────────────────────────────────────
function Trust() {
  const items = [
    { Icon: Truck,     title: 'Free Shipping',   sub: 'On orders over ₹4,999'   },
    { Icon: Shield,    title: 'Secure Payment',  sub: 'Razorpay & UPI secured'   },
    { Icon: RefreshCw, title: '30-Day Returns',  sub: 'Hassle-free returns'      },
  ]
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {items.map(({ Icon, title, sub }, i) => (
          <motion.div key={title} className="card-dark p-5 flex items-center gap-4"
            initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
            <div className="w-10 h-10 rounded-xl bg-gold-500/10 flex items-center justify-center shrink-0">
              <Icon size={18} className="text-gold-400" />
            </div>
            <div>
              <p className="font-semibold text-white text-sm">{title}</p>
              <p className="text-white/40 text-xs mt-0.5">{sub}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

// ── Categories ────────────────────────────────────────────────────────────────
function Categories() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-10">
        <p className="text-gold-400 font-mono text-xs tracking-widest mb-2">EXPLORE</p>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">Shop by Category</h2>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-3">
        {CATEGORIES.map((cat, i) => (
          <motion.div key={cat.slug}
            initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
            <Link to={`/products?category=${cat.slug}`}
              className="flex flex-col items-center gap-2 p-4 card-dark hover:border-white/15 hover:-translate-y-1 transition-all duration-200 group text-center">
              <span className="text-2xl group-hover:scale-110 transition-transform duration-200">{cat.icon}</span>
              <p className="text-white/70 text-xs font-medium group-hover:text-gold-400 transition-colors line-clamp-1">{cat.label}</p>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

// ── Featured products ─────────────────────────────────────────────────────────
function Featured() {
  const [loading, setLoading] = useState(true)
  const [products, setProducts] = useState([])

  useEffect(() => {
    const t = setTimeout(() => {
      setProducts(PRODUCTS.slice(0, 8))
      setLoading(false)
    }, 600)
    return () => clearTimeout(t)
  }, [])

  return (
    <section className="bg-dark-900 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-gold-400 font-mono text-xs tracking-widest mb-2">HANDPICKED</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">Featured Products</h2>
          </div>
          <Link to="/products" className="hidden sm:flex items-center gap-2 text-gold-400 hover:text-gold-300 text-sm font-medium transition-colors">
            View All <ArrowRight size={15} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {loading
            ? Array(8).fill(0).map((_, i) => <CardSkeleton key={i} />)
            : products.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)
          }
        </div>
        <div className="text-center mt-8 sm:hidden">
          <Link to="/products" className="btn-gold">View All Products <ArrowRight size={16} /></Link>
        </div>
      </div>
    </section>
  )
}

// ── Testimonials ──────────────────────────────────────────────────────────────
function Testimonials() {
  const [active, setActive] = useState(0)

  return (
    <section className="py-16 bg-dark-950">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-gold-400 font-mono text-xs tracking-widest mb-2">TESTIMONIALS</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">What Customers Say</h2>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={active} className="card-dark p-8 sm:p-12 text-center"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
            <div className="flex justify-center gap-1 mb-6">
              {[1,2,3,4,5].map(s => <Star key={s} size={18} fill="#d4a017" stroke="#d4a017" />)}
            </div>
            <p className="text-white/80 text-lg leading-relaxed font-display italic mb-8">
              "{TESTIMONIALS[active].text}"
            </p>
            <div className="flex items-center justify-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-dark-950 font-bold text-sm">
                {TESTIMONIALS[active].name.charAt(0)}
              </div>
              <div className="text-left">
                <p className="text-white font-semibold text-sm">{TESTIMONIALS[active].name}</p>
                <p className="text-white/40 text-xs">{TESTIMONIALS[active].role}</p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-center gap-4 mt-6">
          <button onClick={() => setActive(a => (a - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
            className="w-9 h-9 rounded-full card-dark flex items-center justify-center text-white/50 hover:text-gold-400 transition-colors">
            <ChevronLeft size={16} />
          </button>
          <div className="flex gap-2">
            {TESTIMONIALS.map((_, i) => (
              <button key={i} onClick={() => setActive(i)}
                className={`rounded-full transition-all ${i === active ? 'w-5 h-2 bg-gold-500' : 'w-2 h-2 bg-white/20'}`} />
            ))}
          </div>
          <button onClick={() => setActive(a => (a + 1) % TESTIMONIALS.length)}
            className="w-9 h-9 rounded-full card-dark flex items-center justify-center text-white/50 hover:text-gold-400 transition-colors">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </section>
  )
}

export default function HomePage() {
  return (
    <div>
      <Hero />
      <Marquee />
      <Trust />
      <Categories />
      <Featured />
      <Testimonials />
    </div>
  )
}
