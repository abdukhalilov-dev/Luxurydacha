-- Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guest_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  guests INTEGER NOT NULL DEFAULT 1,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  total_price DECIMAL(10, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name TEXT NOT NULL,
  author_name_ru TEXT,
  author_name_uz TEXT,
  content TEXT NOT NULL,
  content_ru TEXT,
  content_uz TEXT,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create gallery_items table
CREATE TABLE IF NOT EXISTS gallery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('exterior', 'interior', 'amenities', 'surroundings')),
  alt_text TEXT,
  alt_text_ru TEXT,
  alt_text_uz TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create amenities table
CREATE TABLE IF NOT EXISTS amenities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  icon TEXT NOT NULL,
  name TEXT NOT NULL,
  name_ru TEXT,
  name_uz TEXT,
  description TEXT,
  description_ru TEXT,
  description_uz TEXT,
  category TEXT NOT NULL DEFAULT 'general',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create site_settings table for dynamic content
CREATE TABLE IF NOT EXISTS site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  value_en TEXT,
  value_ru TEXT,
  value_uz TEXT,
  value_type TEXT NOT NULL DEFAULT 'text' CHECK (value_type IN ('text', 'number', 'boolean', 'json')),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create pricing table
CREATE TABLE IF NOT EXISTS pricing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_ru TEXT,
  name_uz TEXT,
  price_usd DECIMAL(10, 2) NOT NULL,
  price_type TEXT NOT NULL DEFAULT 'per_night' CHECK (price_type IN ('per_night', 'flat', 'per_person')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE amenities ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing ENABLE ROW LEVEL SECURITY;

-- Public read policies (anyone can view published content)
CREATE POLICY "Anyone can view published reviews" ON reviews FOR SELECT USING (is_published = true);
CREATE POLICY "Anyone can view published gallery items" ON gallery_items FOR SELECT USING (is_published = true);
CREATE POLICY "Anyone can view published amenities" ON amenities FOR SELECT USING (is_published = true);
CREATE POLICY "Anyone can view site settings" ON site_settings FOR SELECT USING (true);
CREATE POLICY "Anyone can view active pricing" ON pricing FOR SELECT USING (is_active = true);

-- Public insert policy for bookings (guests can create bookings)
CREATE POLICY "Anyone can create bookings" ON bookings FOR INSERT WITH CHECK (true);

-- Admin policies (authenticated users with is_admin metadata can do everything)
CREATE POLICY "Admins can view all bookings" ON bookings FOR SELECT USING (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);
CREATE POLICY "Admins can update bookings" ON bookings FOR UPDATE USING (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);
CREATE POLICY "Admins can delete bookings" ON bookings FOR DELETE USING (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);

CREATE POLICY "Admins can view all reviews" ON reviews FOR SELECT USING (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);
CREATE POLICY "Admins can insert reviews" ON reviews FOR INSERT WITH CHECK (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);
CREATE POLICY "Admins can update reviews" ON reviews FOR UPDATE USING (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);
CREATE POLICY "Admins can delete reviews" ON reviews FOR DELETE USING (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);

CREATE POLICY "Admins can view all gallery items" ON gallery_items FOR SELECT USING (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);
CREATE POLICY "Admins can insert gallery items" ON gallery_items FOR INSERT WITH CHECK (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);
CREATE POLICY "Admins can update gallery items" ON gallery_items FOR UPDATE USING (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);
CREATE POLICY "Admins can delete gallery items" ON gallery_items FOR DELETE USING (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);

CREATE POLICY "Admins can view all amenities" ON amenities FOR SELECT USING (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);
CREATE POLICY "Admins can insert amenities" ON amenities FOR INSERT WITH CHECK (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);
CREATE POLICY "Admins can update amenities" ON amenities FOR UPDATE USING (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);
CREATE POLICY "Admins can delete amenities" ON amenities FOR DELETE USING (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);

CREATE POLICY "Admins can insert site settings" ON site_settings FOR INSERT WITH CHECK (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);
CREATE POLICY "Admins can update site settings" ON site_settings FOR UPDATE USING (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);
CREATE POLICY "Admins can delete site settings" ON site_settings FOR DELETE USING (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);

CREATE POLICY "Admins can view all pricing" ON pricing FOR SELECT USING (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);
CREATE POLICY "Admins can insert pricing" ON pricing FOR INSERT WITH CHECK (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);
CREATE POLICY "Admins can update pricing" ON pricing FOR UPDATE USING (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);
CREATE POLICY "Admins can delete pricing" ON pricing FOR DELETE USING (
  (SELECT (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean) = true
);

-- Insert default pricing
INSERT INTO pricing (name, name_ru, name_uz, price_usd, price_type) VALUES
  ('Base Rate', 'Базовая ставка', 'Asosiy narx', 250.00, 'per_night'),
  ('Weekend Rate', 'Ставка выходного дня', 'Dam olish kuni narxi', 300.00, 'per_night'),
  ('Cleaning Fee', 'Уборка', 'Tozalash xizmati', 50.00, 'flat');
