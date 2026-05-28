import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Filter, X, SlidersHorizontal, ChevronDown } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { CardSkeleton } from '../components/Skeleton'
import { PRODUCTS, CATEGORIES } from '../utils/data'

const SORT_OPTS = [
  { v: 'newest',     l: 'Newest First'        },
  { v: 'popular',    l: 'Most Popular'         },
  { v: 'price-asc',  l: 'Price: Low → High'   },
  { v: 'price-desc', l: 'Price: High → Low'   },
  { v: 'rating',     l: 'Highest Rated'        },
]

function Sidebar({ filters, setFilters, onClose }) {
  const toggle = (cat) => setFilters(f => ({
    ...f,
    cats: f.cats.includes(cat) ? f.cats.filter(c => c !== cat) : [...f.cats, cat],
  }))

  const clear = () => setFilters({ cats: [], maxPrice: '', minRating: 0, inStock: false })

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between p-5 border-b border-white/[0.07] shrink-0">
        <span className="font-semibold text-white flex items-center gap-2"><SlidersHorizontal size={15} className="text-gold-400" /> Filters</span>
        <div className="flex items-center gap-3">
          <button onClick={clear} className="text-xs text-white/40 hover:text-gold-400 transition-colors">Clear all</button>
          {onClose && <button onClick={onClose} className="text-white/50 hover:text-white"><X size={16} /></button>}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-7">
        {/* Categories */}
        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Category</h4>
          <div className="space-y-2">
            {CATEGORIES.map(cat => (
              <label key={cat.slug} className="flex items-center gap-3 cursor-pointer group">
                <div onClick={() => toggle(cat.slug)}
                  className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all cursor-pointer ${filters.cats.includes(cat.slug) ? 'bg-gold-500 border-gold-500' : 'border-white/20 group-hover:border-gold-500/50'}`}>
                  {filters.cats.includes(cat.slug) && <span className="text-dark-950 text-[10px] font-bold">✓</span>}
                </div>
                <span className="text-sm text-white/60 group-hover:text-white transition-colors flex-1">{cat.label}</span>
                <span className="text-xs text-white/25">{cat.count}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Max price */}
        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Max Price</h4>
          <input type="number" placeholder="e.g. 50000"
            value={filters.maxPrice} onChange={e => setFilters(f => ({ ...f, maxPrice: e.target.value }))}
            className="input-dark"
          />
        </div>

        {/* Min rating */}
        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Min Rating</h4>
          {[4.5, 4, 3.5, 3].map(r => (
            <label key={r} className="flex items-center gap-3 cursor-pointer mb-2 group">
              <input type="radio" name="rating" checked={filters.minRating === r}
                onChange={() => setFilters(f => ({ ...f, minRating: r }))} className="accent-yellow-400" />
              <span className="text-yellow-400 text-sm">{'★'.repeat(Math.floor(r))}</span>
              <span className="text-white/50 text-sm">& up</span>
            </label>
          ))}
        </div>

        {/* In stock toggle */}
        <label className="flex items-center gap-3 cursor-pointer">
          <div onClick={() => setFilters(f => ({ ...f, inStock: !f.inStock }))}
            className={`w-10 h-5 rounded-full transition-colors cursor-pointer relative ${filters.inStock ? 'bg-gold-500' : 'bg-white/10'}`}>
            <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${filters.inStock ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </div>
          <span className="text-white text-sm font-medium">In Stock Only</span>
        </label>
      </div>
    </div>
  )
}

export default function ProductsPage() {
  const [sp] = useSearchParams()
  const [loading,  setLoading]  = useState(true)
  const [products, setProducts] = useState([])
  const [sort,     setSort]     = useState(sp.get('sort') || 'newest')
  const [filters,  setFilters]  = useState({ cats: sp.get('category') ? [sp.get('category')] : [], maxPrice: '', minRating: 0, inStock: false })
  const [showSide, setShowSide] = useState(false)
  const [page,     setPage]     = useState(1)
  const PER = 12
  const search = sp.get('search') || ''

  useEffect(() => {
    setLoading(true)
    setPage(1)
    const t = setTimeout(() => {
      let res = [...PRODUCTS]
      if (search) res = res.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()))
      if (filters.cats.length)  res = res.filter(p => filters.cats.includes(p.category))
      if (filters.maxPrice)     res = res.filter(p => p.price <= Number(filters.maxPrice))
      if (filters.minRating)    res = res.filter(p => (p.rating||0) >= filters.minRating)
      if (filters.inStock)      res = res.filter(p => p.stock > 0)
      if (sort === 'price-asc')  res.sort((a,b) => a.price - b.price)
      else if (sort === 'price-desc') res.sort((a,b) => b.price - a.price)
      else if (sort === 'rating')     res.sort((a,b) => (b.rating||0) - (a.rating||0))
      else if (sort === 'popular')    res.sort((a,b) => (b.reviewCount||0) - (a.reviewCount||0))
      setProducts(res)
      setLoading(false)
    }, 500)
    return () => clearTimeout(t)
  }, [search, sort, filters])

  const shown = products.slice(0, page * PER)
  const hasMore = shown.length < products.length

  const activeTags = [
    ...filters.cats.map(c => ({ label: c, clear: () => setFilters(f => ({ ...f, cats: f.cats.filter(x => x !== c) })) })),
    ...(filters.maxPrice ? [{ label: `Max ₹${filters.maxPrice}`, clear: () => setFilters(f => ({ ...f, maxPrice: '' })) }] : []),
    ...(filters.minRating ? [{ label: `${filters.minRating}★+`, clear: () => setFilters(f => ({ ...f, minRating: 0 })) }] : []),
    ...(filters.inStock ? [{ label: 'In Stock', clear: () => setFilters(f => ({ ...f, inStock: false })) }] : []),
  ]

  return (
    <div className="min-h-screen bg-dark-950 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/[0.07]">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {search ? `Results for "${search}"` : 'All Products'}
            </h1>
            <p className="text-white/40 text-sm mt-1">{loading ? '…' : `${products.length} products`}</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setShowSide(true)} className="flex items-center gap-2 btn-outline text-sm py-2 px-4 lg:hidden">
              <Filter size={14} /> Filters
            </button>
            <div className="relative">
              <select value={sort} onChange={e => setSort(e.target.value)} className="input-dark pr-8 appearance-none text-sm cursor-pointer">
                {SORT_OPTS.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
              </select>
              <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Active filter tags */}
        {activeTags.length > 0 && (
          <div className="flex flex-wrap gap-2 py-4">
            {activeTags.map(({ label, clear }) => (
              <button key={label} onClick={clear}
                className="flex items-center gap-1.5 badge-gold hover:bg-red-500/15 hover:text-red-400 hover:border-red-500/30 transition-colors">
                {label} <X size={11} />
              </button>
            ))}
          </div>
        )}

        <div className="flex gap-7 pt-6">
          {/* Sidebar desktop */}
          <aside className="hidden lg:block w-60 shrink-0">
            <div className="card-dark sticky top-24">
              <Sidebar filters={filters} setFilters={setFilters} />
            </div>
          </aside>

          {/* Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
                {Array(6).fill(0).map((_, i) => <CardSkeleton key={i} />)}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-24">
                <p className="text-5xl mb-4">🔍</p>
                <h3 className="font-display text-xl font-bold text-white mb-2">No products found</h3>
                <p className="text-white/40 text-sm">Try adjusting your filters.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
                  {shown.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
                </div>
                {hasMore && (
                  <div className="text-center mt-10">
                    <button onClick={() => setPage(p => p + 1)} className="btn-outline px-8 py-3">
                      Load More
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile sidebar drawer */}
      <AnimatePresence>
        {showSide && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowSide(false)} />
            <motion.div className="fixed inset-y-0 right-0 z-50 w-72 card-dark rounded-r-none flex flex-col"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 40 }}>
              <Sidebar filters={filters} setFilters={setFilters} onClose={() => setShowSide(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
