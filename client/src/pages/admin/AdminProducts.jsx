import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Edit2, Trash2, Search, X, Check, Upload, Package } from 'lucide-react'
import { AdminSidebar } from './AdminDashboard'
import { apiFetch } from '../../context/AuthContext'
import { fmt } from '../../utils/data'
import { PRODUCTS } from '../../utils/data'
import toast from 'react-hot-toast'

const EMPTY = {
  name: '', description: '', price: '', originalPrice: '',
  category: '', stock: '0', badge: '', isFeatured: false,
  images: [], sizes: [],
}

const CATEGORIES = ['Watches','Fashion','Electronics','Beauty','Footwear','Bags','Accessories','Tech','Home']
const BADGES     = ['', 'New', 'Best Seller', 'Top Rated', 'Limited', 'Sale', 'Trending']

// ── Product Modal ─────────────────────────────────────────────────────────────
function ProductModal({ product, onClose, onSaved }) {
  const isEdit = !!product
  const [form,    setForm]    = useState(isEdit ? {
    name: product.name, description: product.description, price: String(product.price),
    originalPrice: product.originalPrice ? String(product.originalPrice) : '',
    category: product.category, stock: String(product.stock), badge: product.badge || '',
    isFeatured: !!product.is_featured, images: product.images || [], sizes: product.sizes || [],
  } : { ...EMPTY })
  const [saving,   setSaving]   = useState(false)
  const [sizeInput, setSizeInput] = useState('')
  const [imgUrl,   setImgUrl]   = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const addSize = () => {
    const s = sizeInput.trim()
    if (s && !form.sizes.includes(s)) { set('sizes', [...form.sizes, s]); setSizeInput('') }
  }

  const addImage = () => {
    const u = imgUrl.trim()
    if (u) { set('images', [...form.images, u]); setImgUrl('') }
  }

  const handleSave = async () => {
    if (!form.name || !form.price || !form.category) {
      toast.error('Name, price and category are required'); return
    }
    setSaving(true)
    try {
      const payload = {
        name: form.name, description: form.description,
        price: parseFloat(form.price),
        originalPrice: form.originalPrice ? parseFloat(form.originalPrice) : null,
        category: form.category, stock: parseInt(form.stock) || 0,
        badge: form.badge || null, isFeatured: form.isFeatured,
        images: form.images.length ? form.images : [`https://picsum.photos/seed/${form.name}/600/600`],
        sizes: form.sizes,
      }
      if (isEdit) await apiFetch(`/admin/products/${product._id || product.id}`, { method: 'PUT', body: JSON.stringify(payload) })
      else        await apiFetch('/admin/products', { method: 'POST', body: JSON.stringify(payload) })
      toast.success(isEdit ? 'Product updated!' : 'Product created!')
      onSaved()
    } catch (err) {
      toast.error(err.message || 'Save failed')
    } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose} />
      <motion.div className="relative w-full max-w-2xl card-dark shadow-2xl flex flex-col max-h-[90vh]"
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}>

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/[0.07] shrink-0">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <Package size={15} className="text-gold-400" />
            {isEdit ? 'Edit Product' : 'New Product'}
          </h3>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 space-y-4 flex-1">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="text-xs text-white/40 block mb-1.5">Product Name *</label>
              <input value={form.name} onChange={e => set('name', e.target.value)} className="input-dark" placeholder="e.g. Obsidian Chronograph" />
            </div>
            <div className="col-span-2">
              <label className="text-xs text-white/40 block mb-1.5">Description *</label>
              <textarea value={form.description} onChange={e => set('description', e.target.value)}
                className="input-dark resize-none" rows={3} placeholder="Product description…" />
            </div>

            <div>
              <label className="text-xs text-white/40 block mb-1.5">Price (₹) *</label>
              <input type="number" min="0" value={form.price} onChange={e => set('price', e.target.value)}
                className="input-dark" placeholder="0" />
            </div>
            <div>
              <label className="text-xs text-white/40 block mb-1.5">Original Price (₹)</label>
              <input type="number" min="0" value={form.originalPrice} onChange={e => set('originalPrice', e.target.value)}
                className="input-dark" placeholder="Leave blank if no discount" />
            </div>

            <div>
              <label className="text-xs text-white/40 block mb-1.5">Category *</label>
              <select value={form.category} onChange={e => set('category', e.target.value)} className="input-dark cursor-pointer">
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-white/40 block mb-1.5">Stock</label>
              <input type="number" min="0" value={form.stock} onChange={e => set('stock', e.target.value)} className="input-dark" />
            </div>

            <div>
              <label className="text-xs text-white/40 block mb-1.5">Badge</label>
              <select value={form.badge} onChange={e => set('badge', e.target.value)} className="input-dark cursor-pointer">
                {BADGES.map(b => <option key={b} value={b}>{b || '— None —'}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-3 pt-5">
              <div onClick={() => set('isFeatured', !form.isFeatured)}
                className={`w-10 h-5 rounded-full cursor-pointer relative transition-colors ${form.isFeatured ? 'bg-gold-500' : 'bg-white/10'}`}>
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.isFeatured ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </div>
              <span className="text-white text-sm">Featured</span>
            </div>

            {/* Images */}
            <div className="col-span-2">
              <label className="text-xs text-white/40 block mb-2">Images</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {form.images.map((img, i) => (
                  <div key={i} className="relative group">
                    <img src={img} alt="" className="w-14 h-14 rounded-xl object-cover border border-white/10"
                      onError={e => { e.target.src = `https://picsum.photos/seed/${i}/56/56` }} />
                    <button type="button" onClick={() => set('images', form.images.filter((_,j) => j !== i))}
                      className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={imgUrl} onChange={e => setImgUrl(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addImage())}
                  placeholder="Paste image URL and press Enter or click Add"
                  className="input-dark flex-1 text-xs" />
                <button type="button" onClick={addImage}
                  className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white text-sm transition-colors">
                  Add
                </button>
              </div>
              <p className="text-white/20 text-xs mt-1">Tip: use https://picsum.photos/seed/anything/600/600 for placeholders</p>
            </div>

            {/* Sizes */}
            <div className="col-span-2">
              <label className="text-xs text-white/40 block mb-2">Sizes (optional)</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {form.sizes.map(s => (
                  <span key={s} className="flex items-center gap-1 badge-gold text-xs">
                    {s}
                    <button onClick={() => set('sizes', form.sizes.filter(x => x !== s))}><X size={10} /></button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={sizeInput} onChange={e => setSizeInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSize() } }}
                  placeholder="e.g. S, M, L, XL or UK 8" className="input-dark flex-1 text-sm" />
                <button type="button" onClick={addSize}
                  className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white text-sm transition-colors">
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-5 border-t border-white/[0.07] shrink-0">
          <button onClick={onClose} className="btn-outline flex-1 py-2.5 text-sm">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-gold flex-1 py-2.5 text-sm disabled:opacity-60">
            {saving ? 'Saving…' : <><Check size={14} /> {isEdit ? 'Update' : 'Create'} Product</>}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function AdminProducts() {
  // Use sample data as fallback when backend is offline
  const [products,  setProducts]  = useState([])
  const [loading,   setLoading]   = useState(true)
  const [search,    setSearch]    = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing,   setEditing]   = useState(null)

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const data = await apiFetch(`/admin/products${search ? `?search=${encodeURIComponent(search)}` : ''}`)
      setProducts(data.products || [])
    } catch {
      // Backend offline — show sample data
      const filtered = PRODUCTS.filter(p =>
        !search || p.name.toLowerCase().includes(search.toLowerCase())
      )
      setProducts(filtered)
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchProducts() }, [search])

  const handleDelete = async (id) => {
    if (!confirm('Deactivate this product?')) return
    try {
      await apiFetch(`/admin/products/${id}`, { method: 'DELETE' })
      toast.success('Product deactivated')
      fetchProducts()
    } catch {
      // Remove from local list if backend offline
      setProducts(ps => ps.filter(p => (p._id || p.id) !== id))
      toast.success('Product removed (demo mode)')
    }
  }

  return (
    <div className="min-h-screen bg-dark-950 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="font-display text-2xl font-bold text-white mb-8 flex items-center gap-2">
          <Package size={22} className="text-gold-400" /> Products
        </h1>

        <div className="flex gap-8">
          <AdminSidebar />

          <div className="flex-1 space-y-5">
            {/* Toolbar */}
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <div className="relative flex-1 min-w-48 max-w-xs">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search products…" className="input-dark pl-9 text-sm" />
              </div>
              <button onClick={() => { setEditing(null); setShowModal(true) }} className="btn-gold text-sm px-4 py-2.5">
                <Plus size={15} /> Add Product
              </button>
            </div>

            {/* Table */}
            <div className="card-dark overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.07]">
                      {['Product','Category','Price','Stock','Featured','Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-medium text-white/30 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {loading ? (
                      Array(5).fill(0).map((_, i) => (
                        <tr key={i}>
                          {Array(6).fill(0).map((_, j) => (
                            <td key={j} className="px-4 py-3"><div className="h-4 skeleton rounded" /></td>
                          ))}
                        </tr>
                      ))
                    ) : products.length === 0 ? (
                      <tr><td colSpan={6} className="px-4 py-12 text-center text-white/25 text-xs">No products found</td></tr>
                    ) : products.map(p => (
                      <tr key={p._id || p.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img src={p.images?.[0] || `https://picsum.photos/seed/${p._id}/40/40`} alt=""
                              className="w-10 h-10 rounded-lg object-cover border border-white/10 shrink-0"
                              onError={e => { e.target.src = `https://picsum.photos/seed/${p._id}x/40/40` }} />
                            <div>
                              <p className="font-medium text-white/80 text-xs line-clamp-1 max-w-[160px]">{p.name}</p>
                              {p.badge && <span className="text-gold-400 text-[10px]">{p.badge}</span>}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-white/40 text-xs">{p.category || p.category_name}</td>
                        <td className="px-4 py-3 font-semibold text-white text-xs">{fmt(p.price)}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                            p.stock > 10 ? 'bg-green-500/10 text-green-400' :
                            p.stock > 0  ? 'bg-yellow-500/10 text-yellow-400' :
                                           'bg-red-500/10 text-red-400'
                          }`}>{p.stock === 0 ? 'Out' : p.stock}</span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={p.isFeatured || p.is_featured ? 'text-gold-400' : 'text-white/15'}>★</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button onClick={() => { setEditing(p); setShowModal(true) }}
                              className="p-1.5 rounded-lg hover:bg-white/5 text-white/40 hover:text-gold-400 transition-colors">
                              <Edit2 size={14} />
                            </button>
                            <button onClick={() => handleDelete(p._id || p.id)}
                              className="p-1.5 rounded-lg hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-colors">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <ProductModal
            product={editing}
            onClose={() => setShowModal(false)}
            onSaved={() => { setShowModal(false); fetchProducts() }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
