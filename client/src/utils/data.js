// ── Helpers ───────────────────────────────────────────────────────────────────
export const fmt = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })

export const truncate = (s, n = 80) => s?.length > n ? s.slice(0, n) + '…' : s

export const STATUS_COLOR = {
  pending:    'bg-yellow-500/15 text-yellow-400',
  processing: 'bg-blue-500/15 text-blue-400',
  shipped:    'bg-purple-500/15 text-purple-400',
  delivered:  'bg-green-500/15 text-green-400',
  cancelled:  'bg-red-500/15 text-red-400',
}

// ── Working product images (picsum.photos — always loads) ─────────────────────
const IMG = (id, w = 600, h = 600) => `https://picsum.photos/seed/${id}/${w}/${h}`

export const PRODUCTS = [
  {
    _id: 'p1', name: 'Obsidian Chronograph',
    price: 74999, originalPrice: 99999,
    category: 'Watches', badge: 'Best Seller', stock: 12,
    rating: 4.8, reviewCount: 234,
    images: [IMG('watch1'), IMG('watch2'), IMG('watch3'), IMG('watch4')],
    sizes: [],
    description: 'Precision Swiss movement, sapphire crystal glass, 100m water resistance. A statement of refined taste on your wrist.',
  },
  {
    _id: 'p2', name: 'Silk Bomber Jacket',
    price: 28999, originalPrice: 41999,
    category: 'Fashion', badge: 'New', stock: 25,
    rating: 4.6, reviewCount: 89,
    images: [IMG('jacket1'), IMG('jacket2'), IMG('jacket3')],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    description: 'Luxurious silk-blend bomber with premium hardware detailing and hand-stitched inner lining.',
  },
  {
    _id: 'p3', name: 'Phantom Wireless Pro',
    price: 37499, originalPrice: 49999,
    category: 'Electronics', badge: 'Top Rated', stock: 8,
    rating: 4.9, reviewCount: 512,
    images: [IMG('headphones1'), IMG('headphones2'), IMG('headphones3')],
    sizes: [],
    description: 'Studio-grade ANC with 40-hour battery, Hi-Res Audio certified, titanium headband.',
  },
  {
    _id: 'p4', name: 'Marble Fragrance Set',
    price: 15749, originalPrice: 20999,
    category: 'Beauty', badge: 'Limited', stock: 30,
    rating: 4.7, reviewCount: 156,
    images: [IMG('perfume1'), IMG('perfume2')],
    sizes: [],
    description: 'Three artisanal fragrances inspired by Mediterranean coastlines. Each bottle hand-poured.',
  },
  {
    _id: 'p5', name: 'Carbon Fiber Wallet',
    price: 10749, originalPrice: null,
    category: 'Accessories', badge: null, stock: 50,
    rating: 4.5, reviewCount: 78,
    images: [IMG('wallet1'), IMG('wallet2')],
    sizes: [],
    description: 'Ultra-slim 4mm carbon fibre bifold with RFID blocking technology. Holds 12 cards.',
  },
  {
    _id: 'p6', name: 'Aura Sneaker Elite',
    price: 24999, originalPrice: 32499,
    category: 'Footwear', badge: 'Trending', stock: 15,
    rating: 4.8, reviewCount: 342,
    images: [IMG('sneaker1'), IMG('sneaker2'), IMG('sneaker3')],
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
    description: 'Next-gen reactive foam sole, sustainable mesh upper, designed for all-day comfort.',
  },
  {
    _id: 'p7', name: 'Noir Travel Bag',
    price: 18249, originalPrice: 24999,
    category: 'Bags', badge: 'Sale', stock: 20,
    rating: 4.6, reviewCount: 93,
    images: [IMG('bag1'), IMG('bag2'), IMG('bag3')],
    sizes: [],
    description: 'Full-grain vegetable-tanned leather, solid brass fittings, suede interior. Built to last decades.',
  },
  {
    _id: 'p8', name: 'Crystal Smart Ring',
    price: 49999, originalPrice: 66499,
    category: 'Tech', badge: 'New', stock: 6,
    rating: 4.4, reviewCount: 61,
    images: [IMG('ring1'), IMG('ring2')],
    sizes: ['Size 5', 'Size 6', 'Size 7', 'Size 8', 'Size 9', 'Size 10'],
    description: 'Track HRV, SpO2, sleep stages & steps. Titanium shell, 7-day battery, IP68 waterproof.',
  },
  {
    _id: 'p9', name: 'Velvet Lounge Chair',
    price: 62499, originalPrice: 83249,
    category: 'Home', badge: 'Best Seller', stock: 5,
    rating: 4.7, reviewCount: 47,
    images: [IMG('chair1'), IMG('chair2')],
    sizes: [],
    description: 'Handcrafted oak frame, premium Italian velvet upholstery. Ships fully assembled.',
  },
  {
    _id: 'p10', name: 'Matte Titanium Pen',
    price: 7499, originalPrice: null,
    category: 'Accessories', badge: null, stock: 100,
    rating: 4.3, reviewCount: 34,
    images: [IMG('pen1'), IMG('pen2')],
    sizes: [],
    description: 'CNC-machined aerospace titanium, German Schmidt refill, writes for 3 years non-stop.',
  },
  {
    _id: 'p11', name: 'Linen Blazer',
    price: 21249, originalPrice: 28249,
    category: 'Fashion', badge: 'New', stock: 18,
    rating: 4.5, reviewCount: 72,
    images: [IMG('blazer1'), IMG('blazer2')],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    description: 'Premium Irish linen, unstructured silhouette, mother-of-pearl buttons.',
  },
  {
    _id: 'p12', name: 'Ceramic Pour-Over Set',
    price: 8999, originalPrice: 11999,
    category: 'Home', badge: null, stock: 40,
    rating: 4.6, reviewCount: 118,
    images: [IMG('coffee1'), IMG('coffee2')],
    sizes: [],
    description: 'Hand-thrown stoneware dripper, carafe and two mugs. Dishwasher safe.',
  },
]

export const CATEGORIES = [
  { slug: 'Watches',     label: 'Watches',     icon: '⌚', count: 48 },
  { slug: 'Fashion',     label: 'Fashion',     icon: '👔', count: 124 },
  { slug: 'Electronics', label: 'Electronics', icon: '🎧', count: 87 },
  { slug: 'Beauty',      label: 'Beauty',      icon: '✨', count: 63 },
  { slug: 'Footwear',    label: 'Footwear',    icon: '👟', count: 95 },
  { slug: 'Bags',        label: 'Bags',        icon: '👜', count: 72 },
  { slug: 'Accessories', label: 'Accessories', icon: '💎', count: 56 },
  { slug: 'Tech',        label: 'Tech',        icon: '💍', count: 39 },
  { slug: 'Home',        label: 'Home',        icon: '🏠', count: 28 },
]

export const TESTIMONIALS = [
  { name: 'Priya Sharma',   role: 'Fashion Designer',   rating: 5, text: 'LUXE completely changed how I shop. Every product feels genuinely premium. The packaging alone is a luxury experience.' },
  { name: 'Arjun Mehta',    role: 'Tech Lead',           rating: 5, text: 'Ordered the Phantom headphones — arrived next day, build quality is insane. Customer support answered at midnight!' },
  { name: 'Kavya Nair',     role: 'Interior Stylist',    rating: 5, text: 'Found pieces here I could not find elsewhere. Consistently outstanding quality across every category.' },
  { name: 'Rohan Kapoor',   role: 'Entrepreneur',        rating: 5, text: 'The Smart Ring has replaced three other devices. Worth every rupee. COD made it risk-free to try.' },
  { name: 'Shreya Pillai',  role: 'Creative Director',   rating: 5, text: 'The limited fragrance set is divine. Gifted one to my friend and she immediately ordered three more.' },
]
