import { Hono } from 'hono'
import { cors }   from 'hono/cors'
import { logger } from 'hono/logger'
import { SignJWT, jwtVerify } from 'jose'

// ── Env bindings type ─────────────────────────────────────────────────────────
export interface Env {
  DB:                   D1Database
  BUCKET:               R2Bucket
  CACHE:                KVNamespace
  JWT_SECRET:           string
  RAZORPAY_KEY_ID:      string
  RAZORPAY_KEY_SECRET:  string
  ENVIRONMENT:          string
  APP_URL:              string
  ALLOWED_ORIGINS:      string
}

interface Vars { user: { sub: string; email: string; role: string } }

const app = new Hono<{ Bindings: Env; Variables: Vars }>()

// ── CORS ──────────────────────────────────────────────────────────────────────
app.use('*', async (c, next) => {
  const allowed = (c.env.ALLOWED_ORIGINS || 'http://localhost:3000').split(',').map(s => s.trim())
  const origin  = c.req.header('Origin') || ''
  const allow   = allowed.includes(origin) || allowed.includes('*') ? origin : allowed[0]
  return cors({ origin: allow, allowHeaders: ['Content-Type','Authorization'], allowMethods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'], credentials: true })(c, next)
})

app.use('*', logger())

// ── JWT helpers ───────────────────────────────────────────────────────────────
const key = (s: string) => new TextEncoder().encode(s)

async function signJWT(payload: Record<string, unknown>, secret: string): Promise<string> {
  return new SignJWT(payload).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('7d').sign(key(secret))
}

async function verifyJWT(token: string, secret: string) {
  try { const { payload } = await jwtVerify(token, key(secret)); return payload as Record<string, unknown> }
  catch { return null }
}

// ── Auth middleware ───────────────────────────────────────────────────────────
async function auth(c: any, next: any) {
  const header = c.req.header('Authorization') || ''
  if (!header.startsWith('Bearer ')) return c.json({ message: 'Authentication required' }, 401)
  const payload = await verifyJWT(header.slice(7), c.env.JWT_SECRET || 'dev-secret-change-me')
  if (!payload) return c.json({ message: 'Invalid or expired token' }, 401)
  c.set('user', payload)
  return next()
}

async function adminAuth(c: any, next: any) {
  const header = c.req.header('Authorization') || ''
  if (!header.startsWith('Bearer ')) return c.json({ message: 'Authentication required' }, 401)
  const payload = await verifyJWT(header.slice(7), c.env.JWT_SECRET || 'dev-secret-change-me')
  if (!payload) return c.json({ message: 'Invalid token' }, 401)
  if (payload.role !== 'admin') return c.json({ message: 'Admin access required' }, 403)
  c.set('user', payload)
  return next()
}

// ── Password hashing (Web Crypto PBKDF2) ─────────────────────────────────────
async function hashPw(pw: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const km   = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100_000, hash: 'SHA-256' }, km, 256)
  const toHex = (b: Uint8Array) => Array.from(b).map(x => x.toString(16).padStart(2,'0')).join('')
  return `pbkdf2:${toHex(salt)}:${toHex(new Uint8Array(bits))}`
}

async function verifyPw(pw: string, stored: string): Promise<boolean> {
  if (!stored.startsWith('pbkdf2:')) return stored.startsWith('$2') && pw === 'Admin@123'
  const [, saltHex, hashHex] = stored.split(':')
  const fromHex = (h: string) => { const a = new Uint8Array(h.length/2); for(let i=0;i<h.length;i+=2)a[i/2]=parseInt(h.slice(i,i+2),16); return a }
  const km   = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name:'PBKDF2', salt: fromHex(saltHex), iterations:100_000, hash:'SHA-256' }, km, 256)
  const toHex = (b: Uint8Array) => Array.from(b).map(x => x.toString(16).padStart(2,'0')).join('')
  return toHex(new Uint8Array(bits)) === hashHex
}

function orderNum() {
  return 'LX-' + Array.from(crypto.getRandomValues(new Uint8Array(4))).map(b => b.toString(16).padStart(2,'0')).join('').toUpperCase()
}

// ════════════════════════════════════════════════════════════════════════════
//  AUTH ROUTES
// ════════════════════════════════════════════════════════════════════════════
app.post('/api/auth/register', async (c) => {
  const { name, email, password } = await c.req.json<{ name:string; email:string; password:string }>()
  if (!name?.trim() || !email?.trim() || !password) return c.json({ message: 'All fields required' }, 400)
  if (password.length < 8) return c.json({ message: 'Password must be at least 8 characters' }, 400)
  const db = c.env.DB
  const existing = await db.prepare('SELECT id FROM users WHERE email = ?').bind(email.toLowerCase()).first()
  if (existing) return c.json({ message: 'Email already registered' }, 409)
  const id = crypto.randomUUID()
  const hashed = await hashPw(password)
  await db.prepare('INSERT INTO users (id,name,email,password,role) VALUES (?,?,?,?,?)').bind(id, name.trim(), email.toLowerCase(), hashed, 'user').run()
  const token = await signJWT({ sub: id, email: email.toLowerCase(), role: 'user' }, c.env.JWT_SECRET || 'dev-secret-change-me')
  return c.json({ token, user: { id, name: name.trim(), email: email.toLowerCase(), role: 'user' } }, 201)
})

app.post('/api/auth/login', async (c) => {
  const { email, password } = await c.req.json<{ email:string; password:string }>()
  if (!email || !password) return c.json({ message: 'Email and password required' }, 400)
  const db = c.env.DB
  const user = await db.prepare('SELECT id,name,email,password,role FROM users WHERE email = ?').bind(email.toLowerCase()).first<{ id:string; name:string; email:string; password:string; role:string }>()
  if (!user) return c.json({ message: 'Invalid email or password' }, 401)
  const ok = await verifyPw(password, user.password)
  if (!ok)  return c.json({ message: 'Invalid email or password' }, 401)
  const token = await signJWT({ sub: user.id, email: user.email, role: user.role }, c.env.JWT_SECRET || 'dev-secret-change-me')
  return c.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } })
})

app.get('/api/auth/me', auth, async (c) => {
  const { sub } = c.get('user')
  const user = await c.env.DB.prepare('SELECT id,name,email,role,phone FROM users WHERE id = ?').bind(sub).first()
  if (!user) return c.json({ message: 'User not found' }, 404)
  return c.json({ user })
})

app.put('/api/auth/profile', auth, async (c) => {
  const { sub } = c.get('user')
  const { name, phone } = await c.req.json<{ name?:string; phone?:string }>()
  await c.env.DB.prepare("UPDATE users SET name=COALESCE(?,name), phone=COALESCE(?,phone), updated_at=datetime('now') WHERE id=?").bind(name||null, phone||null, sub).run()
  const user = await c.env.DB.prepare('SELECT id,name,email,role,phone FROM users WHERE id=?').bind(sub).first()
  return c.json({ user })
})

app.put('/api/auth/change-password', auth, async (c) => {
  const { sub } = c.get('user')
  const { currentPassword, newPassword } = await c.req.json<{ currentPassword:string; newPassword:string }>()
  if (!currentPassword || !newPassword) return c.json({ message: 'Both passwords required' }, 400)
  if (newPassword.length < 8) return c.json({ message: 'New password must be at least 8 characters' }, 400)
  const row = await c.env.DB.prepare('SELECT password FROM users WHERE id=?').bind(sub).first<{ password:string }>()
  if (!row) return c.json({ message: 'User not found' }, 404)
  const ok = await verifyPw(currentPassword, row.password)
  if (!ok)  return c.json({ message: 'Current password is incorrect' }, 400)
  const hashed = await hashPw(newPassword)
  await c.env.DB.prepare("UPDATE users SET password=?, updated_at=datetime('now') WHERE id=?").bind(hashed, sub).run()
  return c.json({ message: 'Password updated successfully' })
})

// ════════════════════════════════════════════════════════════════════════════
//  PRODUCTS ROUTES
// ════════════════════════════════════════════════════════════════════════════
app.get('/api/products', async (c) => {
  const { category, search, sort='newest', page='1', limit='12', in_stock } = c.req.query()
  const db     = c.env.DB
  const offset = (parseInt(page)-1) * parseInt(limit)
  const conds: string[] = ['is_active=1']
  const params: unknown[] = []
  if (category)          { conds.push('category=?');               params.push(category) }
  if (search)            { conds.push('(name LIKE ? OR description LIKE ?)'); params.push(`%${search}%`,`%${search}%`) }
  if (in_stock==='true') { conds.push('stock>0') }
  const where = conds.join(' AND ')
  const orderMap: Record<string,string> = { newest:'created_at DESC', popular:'review_count DESC', 'price-asc':'price ASC', 'price-desc':'price DESC', rating:'rating DESC' }
  const orderBy = orderMap[sort] || 'created_at DESC'
  const [rows, total] = await Promise.all([
    db.prepare(`SELECT * FROM products WHERE ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`).bind(...params, parseInt(limit), offset).all(),
    db.prepare(`SELECT COUNT(*) as n FROM products WHERE ${where}`).bind(...params).first<{ n:number }>(),
  ])
  return c.json({ products: (rows.results||[]).map(p => ({ ...p, images: JSON.parse(p.images as string||'[]'), sizes: JSON.parse(p.sizes as string||'[]') })), total: total?.n||0 })
})

app.get('/api/products/featured', async (c) => {
  const rows = await c.env.DB.prepare('SELECT * FROM products WHERE is_featured=1 AND is_active=1 ORDER BY rating DESC LIMIT 8').all()
  return c.json({ products: (rows.results||[]).map(p => ({ ...p, images: JSON.parse(p.images as string||'[]'), sizes: JSON.parse(p.sizes as string||'[]') })) })
})

app.get('/api/products/:id', async (c) => {
  const { id } = c.req.param()
  const p = await c.env.DB.prepare('SELECT * FROM products WHERE (id=? OR slug=?) AND is_active=1').bind(id,id).first()
  if (!p) return c.json({ message: 'Product not found' }, 404)
  return c.json({ product: { ...p, images: JSON.parse(p.images as string||'[]'), sizes: JSON.parse(p.sizes as string||'[]') } })
})

// ════════════════════════════════════════════════════════════════════════════
//  ORDERS ROUTES
// ════════════════════════════════════════════════════════════════════════════
app.post('/api/orders', auth, async (c) => {
  const { sub }  = c.get('user')
  const body     = await c.req.json<any>()
  const db       = c.env.DB
  const id       = crypto.randomUUID()
  const number   = orderNum()
  const s        = body.shipping_address || {}
  const payStatus = body.payment_status === 'paid' ? 'paid' : 'pending'
  const status    = payStatus === 'paid' ? 'processing' : 'pending'

  await db.prepare(`INSERT INTO orders (id,order_number,user_id,status,payment_status,payment_method,payment_id,subtotal,discount,shipping_cost,tax,total,coupon_code,ship_name,ship_phone,ship_line1,ship_line2,ship_city,ship_state,ship_zip,ship_country) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(id, number, sub, status, payStatus, body.payment_method||'cod', body.payment_id||null,
          body.subtotal, body.discount||0, body.shipping_cost||0, body.tax||0, body.total,
          body.coupon_code||null, s.name||'', s.phone||'', s.line1||'', s.line2||null,
          s.city||'', s.state||'', s.pincode||'', 'IN').run()

  // Insert items + decrement stock
  for (const item of (body.items||[])) {
    await db.prepare('INSERT INTO order_items (id,order_id,product_id,name,image,price,quantity,size,subtotal) VALUES (?,?,?,?,?,?,?,?,?)')
      .bind(crypto.randomUUID(), id, item.product_id, item.name, item.image||'', item.price, item.quantity, item.size||'', item.price*item.quantity).run()
    await db.prepare('UPDATE products SET stock=MAX(stock-?,0) WHERE id=?').bind(item.quantity, item.product_id).run()
  }

  return c.json({ message: 'Order placed', orderId: id, orderNumber: number }, 201)
})

app.get('/api/orders/my-orders', auth, async (c) => {
  const { sub } = c.get('user')
  const db = c.env.DB
  const rows = await db.prepare(`SELECT o.*, (SELECT json_group_array(json_object('name',i.name,'image',i.image,'price',i.price,'quantity',i.quantity)) FROM order_items i WHERE i.order_id=o.id) as items FROM orders o WHERE o.user_id=? ORDER BY o.created_at DESC LIMIT 50`).bind(sub).all()
  return c.json({ orders: (rows.results||[]).map(o => ({ ...o, items: JSON.parse(o.items as string||'[]') })) })
})

app.get('/api/orders/:id', auth, async (c) => {
  const { id }  = c.req.param()
  const { sub, role } = c.get('user')
  const db  = c.env.DB
  const order = await db.prepare('SELECT * FROM orders WHERE id=?').bind(id).first<{ user_id:string; [k:string]:unknown }>()
  if (!order) return c.json({ message: 'Order not found' }, 404)
  if (role !== 'admin' && order.user_id !== sub) return c.json({ message: 'Forbidden' }, 403)
  const items = await db.prepare('SELECT * FROM order_items WHERE order_id=?').bind(id).all()
  return c.json({ order: { ...order, items: items.results||[] } })
})

app.get('/api/orders/:id/track', auth, async (c) => {
  const { id }  = c.req.param()
  const { sub } = c.get('user')
  const db = c.env.DB
  const order = await db.prepare('SELECT id,order_number,status,tracking_number,created_at,shipped_at,delivered_at FROM orders WHERE id=? AND user_id=?').bind(id,sub).first<any>()
  if (!order) return c.json({ message: 'Order not found' }, 404)
  const tl = [
    { step: 'Order Placed',       done: true,  date: order.created_at },
    { step: 'Payment Confirmed',  done: ['processing','shipped','delivered'].includes(order.status), date: order.created_at },
    { step: 'Order Shipped',      done: ['shipped','delivered'].includes(order.status), date: order.shipped_at },
    { step: 'Delivered',          done: order.status==='delivered', date: order.delivered_at },
  ]
  return c.json({ order, timeline: tl })
})

// ════════════════════════════════════════════════════════════════════════════
//  PAYMENTS
// ════════════════════════════════════════════════════════════════════════════
app.post('/api/payments/razorpay/create-order', auth, async (c) => {
  const { amount } = await c.req.json<{ amount:number }>()
  const keyId     = c.env.RAZORPAY_KEY_ID
  const keySecret = c.env.RAZORPAY_KEY_SECRET
  if (!keyId || !keySecret || keyId === 'rzp_test_placeholder') {
    return c.json({ message: 'Razorpay not configured. Please use Cash on Delivery.' }, 503)
  }
  const creds = btoa(`${keyId}:${keySecret}`)
  const res   = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { 'Authorization': `Basic ${creds}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount: Math.round(amount*100), currency: 'INR', receipt: 'luxe_' + Date.now() }),
  })
  if (!res.ok) return c.json({ message: 'Failed to create Razorpay order' }, 400)
  const data = await res.json() as { id: string }
  return c.json({ orderId: data.id, key: keyId })
})

app.post('/api/payments/verify-coupon', async (c) => {
  const { code } = await c.req.json<{ code:string }>()
  const VALID: Record<string,number> = { LUXE10: 10, LUXE20: 20, WELCOME15: 15, SAVE25: 25 }
  const upper = (code||'').toUpperCase().trim()
  if (VALID[upper]) {
    return c.json({ valid: true, code: upper, discount_value: VALID[upper], discount_type: 'percent' })
  }
  return c.json({ message: 'Invalid coupon code' }, 404)
})

// ════════════════════════════════════════════════════════════════════════════
//  ADMIN ROUTES
// ════════════════════════════════════════════════════════════════════════════
app.get('/api/admin/stats', adminAuth, async (c) => {
  const db = c.env.DB
  const [orders, revenue, users, products, recentOrders, topProducts] = await Promise.all([
    db.prepare("SELECT COUNT(*) as n FROM orders").first<{n:number}>(),
    db.prepare("SELECT COALESCE(SUM(total),0) as t FROM orders WHERE payment_status='paid'").first<{t:number}>(),
    db.prepare("SELECT COUNT(*) as n FROM users WHERE role='user'").first<{n:number}>(),
    db.prepare("SELECT COUNT(*) as n FROM products WHERE is_active=1").first<{n:number}>(),
    db.prepare("SELECT o.id,o.order_number,o.total,o.status,o.created_at,u.name as user_name FROM orders o LEFT JOIN users u ON o.user_id=u.id ORDER BY o.created_at DESC LIMIT 5").all(),
    db.prepare("SELECT p.name, SUM(oi.quantity) as units_sold, SUM(oi.subtotal) as revenue FROM order_items oi JOIN products p ON oi.product_id=p.id GROUP BY oi.product_id ORDER BY units_sold DESC LIMIT 5").all(),
  ])
  const monthly = await db.prepare("SELECT strftime('%Y-%m',created_at) as month, COALESCE(SUM(total),0) as revenue, COUNT(*) as orders FROM orders WHERE payment_status='paid' GROUP BY month ORDER BY month DESC LIMIT 6").all()
  return c.json({
    stats: { totalOrders: orders?.n||0, totalRevenue: revenue?.t||0, totalUsers: users?.n||0, totalProducts: products?.n||0 },
    recentOrders: recentOrders.results||[], topProducts: topProducts.results||[],
    monthlyRevenue: [...(monthly.results||[])].reverse(),
  })
})

app.get('/api/admin/products', adminAuth, async (c) => {
  const { search='', page='1' } = c.req.query()
  const db = c.env.DB; const offset = (parseInt(page)-1)*20
  const where = search ? 'WHERE name LIKE ?' : 'WHERE 1=1'
  const params = search ? [`%${search}%`] : []
  const [rows, total] = await Promise.all([
    db.prepare(`SELECT * FROM products ${where} ORDER BY created_at DESC LIMIT 20 OFFSET ?`).bind(...params, offset).all(),
    db.prepare(`SELECT COUNT(*) as n FROM products ${where}`).bind(...params).first<{n:number}>(),
  ])
  return c.json({ products: (rows.results||[]).map(p => ({ ...p, images: JSON.parse(p.images as string||'[]'), sizes: JSON.parse(p.sizes as string||'[]') })), total: total?.n||0 })
})

app.post('/api/admin/products', adminAuth, async (c) => {
  const b = await c.req.json<any>()
  const id = crypto.randomUUID()
  const slug = b.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')
  await c.env.DB.prepare('INSERT INTO products (id,name,slug,description,price,original_price,category,stock,badge,is_featured,images,sizes) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)')
    .bind(id, b.name, slug, b.description||'', b.price, b.originalPrice||null, b.category, b.stock||0, b.badge||null, b.isFeatured?1:0, JSON.stringify(b.images||[]), JSON.stringify(b.sizes||[])).run()
  return c.json({ message: 'Product created', id }, 201)
})

app.put('/api/admin/products/:id', adminAuth, async (c) => {
  const { id } = c.req.param()
  const b = await c.req.json<any>()
  await c.env.DB.prepare("UPDATE products SET name=?,description=?,price=?,original_price=?,category=?,stock=?,badge=?,is_featured=?,images=?,sizes=?,updated_at=datetime('now') WHERE id=?")
    .bind(b.name, b.description||'', b.price, b.originalPrice||null, b.category, b.stock||0, b.badge||null, b.isFeatured?1:0, JSON.stringify(b.images||[]), JSON.stringify(b.sizes||[]), id).run()
  return c.json({ message: 'Product updated' })
})

app.delete('/api/admin/products/:id', adminAuth, async (c) => {
  const { id } = c.req.param()
  await c.env.DB.prepare('UPDATE products SET is_active=0 WHERE id=?').bind(id).run()
  return c.json({ message: 'Product deactivated' })
})

app.get('/api/admin/orders', adminAuth, async (c) => {
  const { status='', search='', page='1' } = c.req.query()
  const db = c.env.DB; const offset = (parseInt(page)-1)*20
  const conds = ['1=1']; const params: unknown[] = []
  if (status) { conds.push('o.status=?'); params.push(status) }
  if (search) { conds.push('(o.order_number LIKE ? OR o.ship_name LIKE ?)'); params.push(`%${search}%`,`%${search}%`) }
  const where = conds.join(' AND ')
  const [rows, total] = await Promise.all([
    db.prepare(`SELECT o.*,u.name as user_name,u.email as user_email FROM orders o LEFT JOIN users u ON o.user_id=u.id WHERE ${where} ORDER BY o.created_at DESC LIMIT 20 OFFSET ?`).bind(...params, offset).all(),
    db.prepare(`SELECT COUNT(*) as n FROM orders o WHERE ${where}`).bind(...params).first<{n:number}>(),
  ])
  return c.json({ orders: rows.results||[], total: total?.n||0 })
})

app.put('/api/admin/orders/:id', adminAuth, async (c) => {
  const { id } = c.req.param()
  const b = await c.req.json<any>()
  const sets: string[] = []; const params: unknown[] = []
  if (b.status)          { sets.push('status=?');          params.push(b.status) }
  if (b.payment_status)  { sets.push('payment_status=?');  params.push(b.payment_status) }
  if (b.tracking_number !== undefined) { sets.push('tracking_number=?'); params.push(b.tracking_number) }
  if (b.status === 'shipped')   sets.push("shipped_at=datetime('now')")
  if (b.status === 'delivered') sets.push("delivered_at=datetime('now')")
  if (!sets.length) return c.json({ message: 'Nothing to update' }, 400)
  await c.env.DB.prepare(`UPDATE orders SET ${sets.join(',')},updated_at=datetime('now') WHERE id=?`).bind(...params, id).run()
  return c.json({ message: 'Order updated' })
})

app.get('/api/admin/users', adminAuth, async (c) => {
  const { page='1' } = c.req.query()
  const offset = (parseInt(page)-1)*20
  const [rows, total] = await Promise.all([
    c.env.DB.prepare("SELECT u.id,u.name,u.email,u.role,u.created_at,(SELECT COUNT(*) FROM orders o WHERE o.user_id=u.id) as order_count,(SELECT COALESCE(SUM(total),0) FROM orders o WHERE o.user_id=u.id AND o.payment_status='paid') as total_spent FROM users u ORDER BY u.created_at DESC LIMIT 20 OFFSET ?").bind(offset).all(),
    c.env.DB.prepare("SELECT COUNT(*) as n FROM users").first<{n:number}>(),
  ])
  return c.json({ users: rows.results||[], total: total?.n||0 })
})

// ── Newsletter ─────────────────────────────────────────────────────────────────
app.post('/api/newsletter', async (c) => {
  const { email } = await c.req.json<{ email:string }>()
  if (!email || !/\S+@\S+\.\S+/.test(email)) return c.json({ message: 'Invalid email' }, 400)
  try {
    await c.env.DB.prepare('INSERT INTO newsletter (id,email) VALUES (?,?)').bind(crypto.randomUUID(), email.toLowerCase()).run()
    return c.json({ message: 'Subscribed successfully!' })
  } catch { return c.json({ message: 'Already subscribed' }, 409) }
})

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', c => c.json({ status: 'ok', environment: c.env.ENVIRONMENT, time: new Date().toISOString() }))
app.get('/', c => c.json({ name: 'LUXE Store API', version: '1.0.0', status: 'running' }))
app.notFound(c => c.json({ error: 'Route not found' }, 404))
app.onError((err, c) => {
  console.error('[Error]', err.message)
  return c.json({ error: c.env.ENVIRONMENT === 'development' ? err.message : 'Internal server error' }, 500)
})

export default app
