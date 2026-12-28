CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL CHECK (category IN ('gifts','usernames','numbers','collections','nft')),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  asset_reference TEXT NOT NULL,
  price_amount NUMERIC(24,9) NOT NULL CHECK (price_amount > 0),
  price_currency TEXT NOT NULL CHECK (price_currency IN ('TON','XTR','GRAM')),
  seller_telegram_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','sold','cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES listings(id),
  buyer_telegram_id TEXT NOT NULL,
  amount NUMERIC(24,9) NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL CHECK (currency IN ('TON','XTR','GRAM')),
  provider_charge_id TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','fulfilled','refunded','failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  paid_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS listings_category_status_created_idx ON listings(category,status,created_at DESC);
CREATE INDEX IF NOT EXISTS orders_buyer_created_idx ON orders(buyer_telegram_id,created_at DESC);
