import { Link } from 'react-router-dom'
import { Instagram, Twitter, Youtube, Mail, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function Footer() {
  const [email, setEmail] = useState('')

  const subscribe = (e) => {
    e.preventDefault()
    if (!email.trim()) return
    toast.success('Subscribed! Welcome to LUXE.', { icon: '🎉' })
    setEmail('')
  }

  return (
    <footer className="bg-dark-950 border-t border-white/[0.06] mt-20">
      {/* Newsletter */}
      <div className="bg-gradient-to-r from-gold-600 via-gold-500 to-gold-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-2xl font-bold text-dark-950 mb-1">Join the LUXE Circle</h3>
              <p className="text-dark-900/70 text-sm">Exclusive drops, early access and member-only discounts.</p>
            </div>
            <form onSubmit={subscribe} className="flex gap-2 w-full md:w-auto">
              <div className="flex items-center gap-2 flex-1 md:w-72 bg-dark-950/20 rounded-full px-4">
                <Mail size={15} className="text-dark-900/60 shrink-0" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 bg-transparent text-dark-950 placeholder-dark-900/60 text-sm outline-none py-2.5"
                />
              </div>
              <button type="submit"
                className="px-5 py-2.5 bg-dark-950 text-gold-500 font-semibold text-sm rounded-full hover:bg-dark-900 transition-colors flex items-center gap-2">
                Subscribe <ArrowRight size={14} />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center">
                <span className="font-display font-bold text-dark-950 text-lg">L</span>
              </div>
              <span className="font-display font-bold text-xl text-white">LUXE</span>
            </Link>
            <p className="text-white/40 text-sm leading-relaxed mb-5">
              Curating the world's finest products for those who demand excellence.
            </p>
            <div className="flex gap-3">
              {[Instagram, Twitter, Youtube].map((Icon, i) => (
                <a key={i} href="#"
                  className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-white/40 hover:text-gold-400 hover:bg-gold-500/10 transition-all">
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {[
            { title: 'Shop', links: [['New Arrivals', '/products?sort=newest'], ['Best Sellers', '/products?sort=popular'], ['Sale', '/products?sale=true'], ['All Products', '/products']] },
            { title: 'Support', links: [['My Orders', '/orders'], ['Track Order', '/orders'], ['Returns', '#'], ['Help Centre', '#']] },
            { title: 'Company', links: [['About Us', '#'], ['Careers', '#'], ['Press', '#'], ['Blog', '#']] },
          ].map(({ title, links }) => (
            <div key={title}>
              <h4 className="text-white font-semibold text-sm mb-4 tracking-wide">{title}</h4>
              <ul className="space-y-2.5">
                {links.map(([label, to]) => (
                  <li key={label}>
                    <Link to={to} className="text-white/40 text-sm hover:text-gold-400 transition-colors">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/30 text-xs">© {new Date().getFullYear()} LUXE Store. All rights reserved.</p>
          <div className="flex items-center gap-2">
            {['Razorpay', 'UPI', 'COD', 'NetBanking'].map(p => (
              <span key={p} className="px-2 py-1 border border-white/10 rounded text-[10px] font-mono text-white/30">{p}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
