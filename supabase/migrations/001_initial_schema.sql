-- =============================================================================
-- VELOCEVAULT 2.0 — SUPABASE POSTGRESQL SCHEMA & RLS MIGRATION
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper function for automatic updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- 1. PROFILES
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  preferred_theme TEXT NOT NULL DEFAULT 'dark' CHECK (preferred_theme IN ('dark', 'light')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Automatically create profile on new auth user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================================================
-- 2. VEHICLES (Encyclopedia Dossier Catalog / Cache)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  manufacturer TEXT NOT NULL,
  model TEXT NOT NULL,
  generation TEXT,
  category TEXT,
  launch_year INTEGER,
  production_years TEXT,
  country TEXT,
  hero_image_url TEXT,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  verification_summary TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  search_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vehicles_slug ON public.vehicles(slug);
CREATE INDEX IF NOT EXISTS idx_vehicles_manufacturer ON public.vehicles(manufacturer);
CREATE INDEX IF NOT EXISTS idx_vehicles_category ON public.vehicles(category);
CREATE INDEX IF NOT EXISTS idx_vehicles_featured ON public.vehicles(is_featured) WHERE is_featured = TRUE;
CREATE INDEX IF NOT EXISTS idx_vehicles_search_count ON public.vehicles(search_count DESC);

CREATE TRIGGER trg_vehicles_updated_at
  BEFORE UPDATE ON public.vehicles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================================
-- 3. FAVORITES (Supports Saved Collections)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE SET NULL,
  vehicle_slug TEXT NOT NULL,
  vehicle_name TEXT NOT NULL,
  manufacturer TEXT,
  category TEXT,
  hero_image_url TEXT,
  collection_name TEXT NOT NULL DEFAULT 'Favorites',
  snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, vehicle_slug, collection_name)
);

CREATE INDEX IF NOT EXISTS idx_favorites_user_created ON public.favorites(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_favorites_user_collection ON public.favorites(user_id, collection_name);

-- =============================================================================
-- 4. SEARCH HISTORY
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.search_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  query TEXT NOT NULL,
  matched_vehicle_slug TEXT,
  matched_vehicle_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_search_history_user_created ON public.search_history(user_id, created_at DESC);

-- =============================================================================
-- 5. RECENTLY VIEWED
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.recently_viewed (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE SET NULL,
  vehicle_slug TEXT NOT NULL,
  vehicle_name TEXT NOT NULL,
  manufacturer TEXT,
  category TEXT,
  hero_image_url TEXT,
  snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, vehicle_slug)
);

CREATE INDEX IF NOT EXISTS idx_recently_viewed_user_viewed ON public.recently_viewed(user_id, viewed_at DESC);

-- =============================================================================
-- 6. VEHICLE COMPARISONS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.vehicle_comparisons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  vehicle_slugs TEXT[] NOT NULL,
  vehicle_names TEXT[] NOT NULL,
  comparison_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vehicle_comparisons_user_created ON public.vehicle_comparisons(user_id, created_at DESC);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.search_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recently_viewed ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicle_comparisons ENABLE ROW LEVEL SECURITY;

-- Profiles: Owner-only read/insert/update
CREATE POLICY "profiles_select_own"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Vehicles: Public encyclopedia read; writes via service_role only
CREATE POLICY "vehicles_public_read"
  ON public.vehicles FOR SELECT
  USING (TRUE);

-- Favorites: Owner-only CRUD
CREATE POLICY "favorites_select_own"
  ON public.favorites FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "favorites_insert_own"
  ON public.favorites FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "favorites_update_own"
  ON public.favorites FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "favorites_delete_own"
  ON public.favorites FOR DELETE
  USING (auth.uid() = user_id);

-- Search History: Owner-only read/insert/delete
CREATE POLICY "search_history_select_own"
  ON public.search_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "search_history_insert_own"
  ON public.search_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "search_history_delete_own"
  ON public.search_history FOR DELETE
  USING (auth.uid() = user_id);

-- Recently Viewed: Owner-only CRUD
CREATE POLICY "recently_viewed_select_own"
  ON public.recently_viewed FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "recently_viewed_insert_own"
  ON public.recently_viewed FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "recently_viewed_update_own"
  ON public.recently_viewed FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "recently_viewed_delete_own"
  ON public.recently_viewed FOR DELETE
  USING (auth.uid() = user_id);

-- Vehicle Comparisons: Owner-only read/insert/delete
CREATE POLICY "vehicle_comparisons_select_own"
  ON public.vehicle_comparisons FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "vehicle_comparisons_insert_own"
  ON public.vehicle_comparisons FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "vehicle_comparisons_delete_own"
  ON public.vehicle_comparisons FOR DELETE
  USING (auth.uid() = user_id);