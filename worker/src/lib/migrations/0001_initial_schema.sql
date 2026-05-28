-- 0001_initial_schema.sql
-- Cloudflare D1 (SQLite) schema for LUXE Store

CREATE TABLE IF NOT EXISTS users (
  id         TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  name       TEXT NOT NULL,
  email      TEXT UNIQUE NOT NULL,
  password   TEXT NOT NULL,
  role       TEXT NOT NULL DEFAULT 'user',
  phone      TEXT,
  avatar     TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS products (
  id             TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  name           TEXT NOT NULL,
  slug           TEXT UNIQUE NOT NULL,
  description    TEXT,
  price          REAL NOT NULL DEFAULT 0,
  original_price REAL,
  category       TEXT NOT NULL DEFAULT '',
  stock          INTEGER NOT NULL DEFAULT 0,
  badge          TEXT,
  is_featured    INTEGER NOT NULL DEFAULT 0,
  is_active      INTEGER NOT NULL DEFAULT 1,
  rating         REAL NOT NULL DEFAULT 0,
  review_count   INTEGER NOT NULL DEFAULT 0,
  images         TEXT NOT NULL DEFAULT '[]',
  sizes          TEXT NOT NULL DEFAULT '[]',
  created_at     TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_featured  ON products(is_featured);
CREATE INDEX IF NOT EXISTS idx_products_active    ON products(is_active);

CREATE TABLE IF NOT EXISTS orders (
  id             TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  order_number   TEXT UNIQUE NOT NULL,
  user_id        TEXT REFERENCES users(id),
  status         TEXT NOT NULL DEFAULT 'pending',
  payment_status TEXT NOT NULL DEFAULT 'pending',
  payment_method TEXT NOT NULL DEFAULT 'cod',
  payment_id     TEXT,
  subtotal       REAL NOT NULL DEFAULT 0,
  discount       REAL NOT NULL DEFAULT 0,
  shipping_cost  REAL NOT NULL DEFAULT 0,
  tax            REAL NOT NULL DEFAULT 0,
  total          REAL NOT NULL DEFAULT 0,
  coupon_code    TEXT,
  ship_name      TEXT NOT NULL DEFAULT '',
  ship_phone     TEXT,
  ship_line1     TEXT NOT NULL DEFAULT '',
  ship_line2     TEXT,
  ship_city      TEXT NOT NULL DEFAULT '',
  ship_state     TEXT NOT NULL DEFAULT '',
  ship_zip       TEXT NOT NULL DEFAULT '',
  ship_country   TEXT NOT NULL DEFAULT 'IN',
  tracking_number TEXT,
  shipped_at     TEXT,
  delivered_at   TEXT,
  notes          TEXT,
  created_at     TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_orders_user   ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_number ON orders(order_number);

CREATE TABLE IF NOT EXISTS order_items (
  id         TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  order_id   TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT,
  name       TEXT NOT NULL,
  image      TEXT,
  price      REAL NOT NULL,
  quantity   INTEGER NOT NULL DEFAULT 1,
  size       TEXT,
  subtotal   REAL NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_order_items ON order_items(order_id);

CREATE TABLE IF NOT EXISTS reviews (
  id         TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating     INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
  comment    TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(product_id, user_id)
);

CREATE TABLE IF NOT EXISTS newsletter (
  id         TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  email      TEXT UNIQUE NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Auto-update updated_at
CREATE TRIGGER IF NOT EXISTS users_updated_at
  AFTER UPDATE ON users
  BEGIN UPDATE users SET updated_at = datetime('now') WHERE id = NEW.id; END;

CREATE TRIGGER IF NOT EXISTS products_updated_at
  AFTER UPDATE ON products
  BEGIN UPDATE products SET updated_at = datetime('now') WHERE id = NEW.id; END;

CREATE TRIGGER IF NOT EXISTS orders_updated_at
  AFTER UPDATE ON orders
  BEGIN UPDATE orders SET updated_at = datetime('now') WHERE id = NEW.id; END;

-- Auto-recalculate product rating
CREATE TRIGGER IF NOT EXISTS update_rating_insert
  AFTER INSERT ON reviews
  BEGIN
    UPDATE products SET
      rating       = (SELECT ROUND(AVG(CAST(rating AS REAL)),1) FROM reviews WHERE product_id = NEW.product_id),
      review_count = (SELECT COUNT(*) FROM reviews WHERE product_id = NEW.product_id)
    WHERE id = NEW.product_id;
  END;
