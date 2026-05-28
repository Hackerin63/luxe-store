import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, Heart, ShoppingBag, Truck, RefreshCw, Shield, Plus, Minus, Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { useCart } from '../context/CartContext'
import ProductCard from '../components/ProductCard'
import { Spin } from '../components/Skeleton'
import { PRODUCTS, fmt, fmtDate } from '../utils/data'

const MOCK_REVIEWS = [
  { id: 1, user: 'Priya S.',  rating: 5, date: '2025-01-20', text: 'Absolutely stunning quality. Worth every rupee. The craftsmanship is unlike anything I own.' },
  { id: 2, user: 'Arjun M.',  rating: 4, date: '2025-01-15', text: 'Great product overall. Arrived perfectly packaged. Minor quibble with sizing but the team sorted it immediately.' },
  { id: 3, user: 'Kavya R.',  rating: 5, date: '2025-01-08', text: 'Gift for my partner — they were blown away. The unboxing experience is premium from start to finish.' },
]

export default function ProductDetailPage() {
  const { id }  = useParams()
  const { addToCart, toggleWish, inWish } = useCart()

  const [product,  setProduct]  = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [imgIdx,   setImgIdx]   = useState(0)
  const [size,     setSize]     = useState('')
  const [qty,      setQty]      = useState(1)
  const [tab,      setTab]      = useState('desc')
  const [added,    setAdded]    = useState(false)
  const [related,  setRelated]  = useState([])

  useEffect(() => {
    window.scrollTo(0, 0)
    setLoading(true)
    setImgIdx(0); setQty(1); setSize(''); setTab('desc')
    const t = setTimeout(() => {
      const p = PRODUCTS.find(x => x._id === id) || PRODUCTS[0]
      setProduct(p)
      setSize(p.sizes?.[0] || '')
      setRelated(PRODUCTS.filter(x => x._id !== p._id && x.category === p.category).slice(0, 4))
      setLoading(false)
    }, 500)
    return () => clearTimeout(t)
  }, [id])

  if (loading) return <div className="min-h-screen bg-dark-950 pt-20"><Spin /></div>
  if (!product) return null

  const disc = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : 0
  const imgs = product.images?.length ? product.images : [`https://picsum.photos/seed/${id}/600/600`]
  const wished = inWish(product._id)

  const handleAdd = () => {
    if (product.sizes?.length && !size) { alert('Please select a size'); return }
    addToCart({ ...product, size: size || '' })
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <div className="min-h-screen bg-dark-950 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-white/30 mb-8">
          <Link to="/" className="hover:text-gold-400 transition-colors">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-gold-400 transition-colors">Products</Link>
          <span>/</span>
          <Link to={`/products?category=${product.category}`} className="hover:text-gold-400 transition-colors">{product.category}</Link>
          <span>/</span>
          <span className="text-white/60 line-clamp-1">{product.name}</span>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

          {/* Gallery */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
            {/* Main image */}
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-dark-800 mb-3 group">
              <AnimatePresence mode="wait">
                <motion.img key={imgIdx}
                  src={imgs[imgIdx]}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  onError={(e) => { e.target.src = `https://picsum.photos/seed/${product._id}${imgIdx}/600/600` }}
                />
              </AnimatePresence>

              {/* Arrows */}
              {imgs.length > 1 && <>
                <button onClick={() => setImgIdx(i => (i - 1 + imgs.length) % imgs.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/70 transition-colors">
                  <ChevronLeft size={16} />
                </button>
                <button onClick={() => setImgIdx(i => (i + 1) % imgs.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/70 transition-colors">
                  <ChevronRight size={16} />
                </button>
              </>}

              {disc > 0 && (
                <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">-{disc}%</div>
              )}
            </div>

            {/* Thumbnails */}
            {imgs.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {imgs.map((img, i) => (
                  <button key={i} onClick={() => setImgIdx(i)}
                    className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${i === imgIdx ? 'border-gold-500' : 'border-transparent hover:border-white/20'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = `https://picsum.photos/seed/${product._id}${i}/120/120` }} />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Info */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} className="py-2">
            <p className="text-gold-400 font-mono text-xs tracking-widest mb-2 uppercase">{product.category}</p>
            {product.badge && <span className="badge-gold text-xs mb-3 inline-block">{product.badge}</span>}

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight mb-4">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-5">
              <div className="flex gap-0.5">
                {[1,2,3,4,5].map(s => (
                  <Star key={s} size={15} fill={s <= Math.round(product.rating||0) ? '#d4a017' : 'none'} stroke={s <= Math.round(product.rating||0) ? '#d4a017' : '#ffffff20'} />
                ))}
              </div>
              <span className="text-white font-semibold text-sm">{product.rating}</span>
              <span className="text-white/30 text-sm">({product.reviewCount} reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-3 mb-6">
              <span className="font-display text-4xl font-bold text-white">{fmt(product.price)}</span>
              {product.originalPrice && (
                <span className="text-white/30 text-xl line-through">{fmt(product.originalPrice)}</span>
              )}
              {disc > 0 && <span className="badge-gold">Save {disc}%</span>}
            </div>

            <p className="text-white/60 text-sm leading-relaxed mb-7">{product.description}</p>

            {/* Size */}
            {product.sizes?.length > 0 && (
              <div className="mb-6">
                <p className="text-white font-semibold text-sm mb-3">Size: <span className="text-gold-400">{size}</span></p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(s => (
                    <button key={s} onClick={() => setSize(s)}
                      className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
                        size === s ? 'border-gold-500 bg-gold-500/10 text-gold-400' : 'border-white/10 text-white/60 hover:border-white/30'
                      }`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Qty */}
            <div className="flex items-center gap-4 mb-7">
              <div className="flex items-center border border-white/10 rounded-xl overflow-hidden">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} className="px-3 py-2.5 hover:bg-white/5 transition-colors text-white/70 hover:text-white">
                  <Minus size={14} />
                </button>
                <span className="w-10 text-center text-sm font-semibold text-white">{qty}</span>
                <button onClick={() => setQty(q => Math.min(10, q + 1))} className="px-3 py-2.5 hover:bg-white/5 transition-colors text-white/70 hover:text-white">
                  <Plus size={14} />
                </button>
              </div>
              <span className={`text-sm ${product.stock > 5 ? 'text-green-400' : product.stock > 0 ? 'text-yellow-400' : 'text-red-400'}`}>
                {product.stock > 5 ? `In Stock (${product.stock})` : product.stock > 0 ? `Only ${product.stock} left!` : 'Out of Stock'}
              </span>
            </div>

            {/* CTAs */}
            <div className="flex gap-3 mb-8">
              <motion.button onClick={handleAdd} disabled={product.stock === 0}
                className="flex-1 btn-gold py-4 text-base rounded-2xl shadow-[0_0_25px_rgba(212,160,23,0.3)] disabled:opacity-40"
                whileTap={{ scale: 0.97 }}>
                <AnimatePresence mode="wait">
                  {added
                    ? <motion.span key="ok" className="flex items-center gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><Check size={18} /> Added!</motion.span>
                    : <motion.span key="add" className="flex items-center gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><ShoppingBag size={18} /> Add to Cart</motion.span>
                  }
                </AnimatePresence>
              </motion.button>
              <button onClick={() => toggleWish(product)}
                className={`w-14 h-14 rounded-2xl border flex items-center justify-center transition-all ${
                  wished ? 'border-red-500/50 bg-red-500/10 text-red-400' : 'border-white/10 text-white/50 hover:border-red-500/40 hover:text-red-400'
                }`}>
                <Heart size={20} fill={wished ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* Trust */}
            <div className="grid grid-cols-3 gap-3 pt-6 border-t border-white/[0.07]">
              {[[Truck,'Free delivery over ₹4,999'],[RefreshCw,'30-day returns'],[Shield,'Secure checkout']].map(([Icon,text]) => (
                <div key={text} className="flex flex-col items-center gap-2 text-center">
                  <Icon size={16} className="text-gold-400" />
                  <span className="text-white/40 text-xs leading-tight">{text}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Tabs */}
        <div className="mt-16">
          <div className="flex gap-1 border-b border-white/[0.07] mb-8">
            {[['desc','Description'],['reviews',`Reviews (${MOCK_REVIEWS.length})`],['shipping','Shipping']].map(([k,l]) => (
              <button key={k} onClick={() => setTab(k)}
                className={`relative px-5 py-3 text-sm font-medium transition-colors ${tab === k ? 'text-gold-400' : 'text-white/40 hover:text-white'}`}>
                {l}
                {tab === k && <motion.div layoutId="tab-line" className="absolute bottom-0 inset-x-0 h-0.5 bg-gold-500 rounded-full" />}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {tab === 'desc' && (
              <motion.div key="desc" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="max-w-2xl text-white/60 text-sm leading-relaxed space-y-4">
                <p>{product.description}</p>
                <p>Each item undergoes rigorous quality control before dispatch. Comes in premium gift packaging ready for gifting.</p>
                <ul className="space-y-2 mt-3">
                  {['Premium quality materials','Expert craftsmanship','Sustainably sourced','Lifetime quality guarantee','Gift packaging included'].map(f => (
                    <li key={f} className="flex items-center gap-2"><Check size={14} className="text-gold-400 shrink-0" /> {f}</li>
                  ))}
                </ul>
              </motion.div>
            )}
            {tab === 'reviews' && (
              <motion.div key="reviews" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4 max-w-2xl">
                {MOCK_REVIEWS.map((r, i) => (
                  <motion.div key={r.id} className="card-dark p-5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-dark-950 text-xs font-bold">
                          {r.user.charAt(0)}
                        </div>
                        <div>
                          <p className="text-white font-semibold text-sm">{r.user}</p>
                          <p className="text-white/30 text-xs">{fmtDate(r.date)}</p>
                        </div>
                      </div>
                      <div className="flex gap-0.5">{[1,2,3,4,5].map(s => <Star key={s} size={12} fill={s<=r.rating?'#d4a017':'none'} stroke={s<=r.rating?'#d4a017':'#ffffff20'} />)}</div>
                    </div>
                    <p className="text-white/60 text-sm">{r.text}</p>
                  </motion.div>
                ))}
              </motion.div>
            )}
            {tab === 'shipping' && (
              <motion.div key="ship" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-2xl space-y-4">
                {[
                  { Icon: Truck,     title: 'Shipping', body: 'Free shipping on orders over ₹4,999. Standard delivery 3-5 business days (₹199). Express 1-2 days (₹399).' },
                  { Icon: RefreshCw, title: 'Returns',  body: '30-day hassle-free returns. Items must be in original condition. Refunds processed within 5-7 business days.' },
                ].map(({ Icon, title, body }) => (
                  <div key={title} className="card-dark p-5">
                    <h4 className="font-semibold text-white mb-2 flex items-center gap-2"><Icon size={15} className="text-gold-400" /> {title}</h4>
                    <p className="text-white/50 text-sm">{body}</p>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-20">
            <h2 className="font-display text-2xl font-bold text-white mb-8">Related Products</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
              {related.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
