import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, ShoppingBag, Star } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { fmt } from '../utils/data'

export default function ProductCard({ product, index = 0 }) {
  const { addToCart, toggleWish, inWish } = useCart()
  const [imgError, setImgError] = useState(false)
  const [adding, setAdding] = useState(false)
  const wished = inWish(product._id)

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100) : 0

  const handleAdd = (e) => {
    e.preventDefault()
    setAdding(true)
    addToCart({ ...product, size: product.sizes?.[0] || '' })
    setTimeout(() => setAdding(false), 800)
  }

  // Fallback gradient if image fails
  const fallback = `https://picsum.photos/seed/${product._id}/600/600`

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
    >
      <Link to={`/products/${product._id}`} className="block group card-dark overflow-hidden hover:-translate-y-1 transition-all duration-300 hover:border-white/15 hover:shadow-2xl">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-dark-800">
          <img
            src={imgError ? fallback : (product.images?.[0] || fallback)}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
            loading="lazy"
          />

          {/* Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Top badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {product.badge && (
              <span className="badge-gold text-[11px]">{product.badge}</span>
            )}
            {discount > 0 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-500/90 text-white">
                -{discount}%
              </span>
            )}
          </div>

          {/* Wishlist button */}
          <button
            onClick={(e) => { e.preventDefault(); toggleWish(product) }}
            className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm border transition-all ${
              wished
                ? 'bg-red-500/20 border-red-500/50 text-red-400'
                : 'bg-black/30 border-white/10 text-white/60 opacity-0 group-hover:opacity-100'
            }`}
          >
            <Heart size={14} fill={wished ? 'currentColor' : 'none'} />
          </button>

          {/* Add to cart */}
          <div className="absolute bottom-0 inset-x-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button
              onClick={handleAdd}
              className="w-full py-2.5 rounded-xl bg-gold-500 hover:bg-gold-400 text-dark-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingBag size={15} />
              {adding ? 'Added ✓' : 'Add to Cart'}
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <p className="text-white/40 text-xs mb-1">{product.category}</p>
          <h3 className="text-white font-medium text-sm line-clamp-1 group-hover:text-gold-400 transition-colors mb-2">
            {product.name}
          </h3>

          {/* Stars */}
          <div className="flex items-center gap-1.5 mb-3">
            <div className="flex gap-0.5">
              {[1,2,3,4,5].map(s => (
                <Star key={s} size={10}
                  fill={s <= Math.round(product.rating) ? '#d4a017' : 'none'}
                  stroke={s <= Math.round(product.rating) ? '#d4a017' : '#ffffff30'}
                />
              ))}
            </div>
            <span className="text-white/30 text-xs">({product.reviewCount})</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-2">
            <span className="font-display font-bold text-white text-base">{fmt(product.price)}</span>
            {product.originalPrice && (
              <span className="text-white/30 text-xs line-through">{fmt(product.originalPrice)}</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
