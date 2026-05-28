import { motion } from 'framer-motion'
import { Heart, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import ProductCard from '../components/ProductCard'

export default function WishlistPage() {
  const { wishlist } = useCart()

  return (
    <div className="min-h-screen bg-dark-950 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Heart size={22} className="text-gold-400" />
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">My Wishlist</h1>
          <span className="badge-gold">{wishlist.length} items</span>
        </div>

        {wishlist.length === 0 ? (
          <motion.div className="text-center py-24"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="w-24 h-24 rounded-full bg-dark-800 flex items-center justify-center mx-auto mb-6">
              <Heart size={36} className="text-white/20" />
            </div>
            <h2 className="font-display text-2xl font-bold text-white mb-2">Your wishlist is empty</h2>
            <p className="text-white/40 text-sm mb-8">Save items you love to buy later.</p>
            <Link to="/products" className="btn-gold">
              Discover Products <ArrowRight size={16} />
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {wishlist.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
          </div>
        )}
      </div>
    </div>
  )
}
