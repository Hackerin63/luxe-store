import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-dark-950 pt-20 flex items-center justify-center px-4">
      <motion.div className="text-center" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}>
        <p className="font-display text-9xl font-bold text-gold-500/20 leading-none select-none">404</p>
        <h1 className="font-display text-3xl font-bold text-white -mt-4 mb-3">Page Not Found</h1>
        <p className="text-white/40 text-sm mb-8">The page you are looking for doesn't exist or has been moved.</p>
        <Link to="/" className="btn-gold">Back to Home <ArrowRight size={16} /></Link>
      </motion.div>
    </div>
  )
}
