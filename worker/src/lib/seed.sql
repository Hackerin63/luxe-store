-- seed.sql — run with: wrangler d1 execute luxe-db --local --file=./src/lib/seed.sql

-- Admin user  (password: Admin@123  — stored as bcrypt marker, verifyPw handles it)
INSERT OR IGNORE INTO users (id, name, email, password, role)
VALUES (
  'admin-001',
  'LUXE Admin',
  'admin@luxe.store',
  '$2bcrypt$Admin@123',
  'admin'
);

-- Products (using picsum.photos for real images)
INSERT OR IGNORE INTO products (id, name, slug, description, price, original_price, category, stock, badge, is_featured, rating, review_count, images, sizes)
VALUES
  ('p1','Obsidian Chronograph','obsidian-chronograph',
   'Precision Swiss movement, sapphire crystal glass, 100m water resistance.',
   74999, 99999, 'Watches', 12, 'Best Seller', 1, 4.8, 234,
   '["https://picsum.photos/seed/watch1/600/600","https://picsum.photos/seed/watch2/600/600","https://picsum.photos/seed/watch3/600/600"]',
   '[]'),

  ('p2','Silk Bomber Jacket','silk-bomber-jacket',
   'Luxurious silk-blend bomber with premium hardware detailing and hand-stitched lining.',
   28999, 41999, 'Fashion', 25, 'New', 1, 4.6, 89,
   '["https://picsum.photos/seed/jacket1/600/600","https://picsum.photos/seed/jacket2/600/600"]',
   '["XS","S","M","L","XL"]'),

  ('p3','Phantom Wireless Pro','phantom-wireless-pro',
   'Studio-grade ANC, 40-hour battery, Hi-Res Audio certified, titanium headband.',
   37499, 49999, 'Electronics', 8, 'Top Rated', 1, 4.9, 512,
   '["https://picsum.photos/seed/headphones1/600/600","https://picsum.photos/seed/headphones2/600/600"]',
   '[]'),

  ('p4','Marble Fragrance Set','marble-fragrance-set',
   'Three artisanal fragrances inspired by Mediterranean coastlines. Each bottle hand-poured.',
   15749, 20999, 'Beauty', 30, 'Limited', 1, 4.7, 156,
   '["https://picsum.photos/seed/perfume1/600/600","https://picsum.photos/seed/perfume2/600/600"]',
   '[]'),

  ('p5','Carbon Fiber Wallet','carbon-fiber-wallet',
   'Ultra-slim 4mm carbon fibre bifold with RFID blocking. Holds 12 cards.',
   10749, NULL, 'Accessories', 50, NULL, 0, 4.5, 78,
   '["https://picsum.photos/seed/wallet1/600/600","https://picsum.photos/seed/wallet2/600/600"]',
   '[]'),

  ('p6','Aura Sneaker Elite','aura-sneaker-elite',
   'Next-gen reactive foam sole, sustainable mesh upper, all-day comfort.',
   24999, 32499, 'Footwear', 15, 'Trending', 1, 4.8, 342,
   '["https://picsum.photos/seed/sneaker1/600/600","https://picsum.photos/seed/sneaker2/600/600"]',
   '["UK 6","UK 7","UK 8","UK 9","UK 10","UK 11"]'),

  ('p7','Noir Travel Bag','noir-travel-bag',
   'Full-grain vegetable-tanned leather, solid brass fittings, suede interior.',
   18249, 24999, 'Bags', 20, 'Sale', 0, 4.6, 93,
   '["https://picsum.photos/seed/bag1/600/600","https://picsum.photos/seed/bag2/600/600"]',
   '[]'),

  ('p8','Crystal Smart Ring','crystal-smart-ring',
   'Track HRV, SpO2, sleep stages. Titanium shell, 7-day battery, IP68.',
   49999, 66499, 'Tech', 6, 'New', 1, 4.4, 61,
   '["https://picsum.photos/seed/ring1/600/600","https://picsum.photos/seed/ring2/600/600"]',
   '["Size 5","Size 6","Size 7","Size 8","Size 9","Size 10"]'),

  ('p9','Velvet Lounge Chair','velvet-lounge-chair',
   'Handcrafted oak frame, premium Italian velvet upholstery. Ships assembled.',
   62499, 83249, 'Home', 5, 'Best Seller', 1, 4.7, 47,
   '["https://picsum.photos/seed/chair1/600/600","https://picsum.photos/seed/chair2/600/600"]',
   '[]'),

  ('p10','Matte Titanium Pen','matte-titanium-pen',
   'CNC-machined aerospace titanium, German Schmidt refill, writes for 3 years.',
   7499, NULL, 'Accessories', 100, NULL, 0, 4.3, 34,
   '["https://picsum.photos/seed/pen1/600/600","https://picsum.photos/seed/pen2/600/600"]',
   '[]'),

  ('p11','Linen Blazer','linen-blazer',
   'Premium Irish linen, unstructured silhouette, mother-of-pearl buttons.',
   21249, 28249, 'Fashion', 18, 'New', 0, 4.5, 72,
   '["https://picsum.photos/seed/blazer1/600/600","https://picsum.photos/seed/blazer2/600/600"]',
   '["XS","S","M","L","XL","XXL"]'),

  ('p12','Ceramic Pour-Over Set','ceramic-pour-over-set',
   'Hand-thrown stoneware dripper, carafe and two mugs. Dishwasher safe.',
   8999, 11999, 'Home', 40, NULL, 0, 4.6, 118,
   '["https://picsum.photos/seed/coffee1/600/600","https://picsum.photos/seed/coffee2/600/600"]',
   '[]');
