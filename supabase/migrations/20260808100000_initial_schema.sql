-- profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  display_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- transactions
CREATE TYPE transaction_source AS ENUM ('paypay', 'nishi_nippon', 'fukuoka');
CREATE TYPE transaction_category AS ENUM (
  'food', 'transport', 'daily', 'entertainment',
  'utilities', 'income', 'transfer', 'other'
);
CREATE TYPE share_pair_status AS ENUM ('pending', 'active', 'revoked');

CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  source transaction_source NOT NULL,
  external_id TEXT NOT NULL,
  transaction_date TIMESTAMPTZ NOT NULL,
  merchant TEXT,
  description TEXT,
  amount INTEGER NOT NULL,
  category transaction_category NOT NULL DEFAULT 'other',
  payment_method TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  geocoded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, source, external_id)
);

CREATE INDEX idx_transactions_user_date ON transactions(user_id, transaction_date DESC);
CREATE INDEX idx_transactions_category ON transactions(user_id, category);

-- share pairs
CREATE TABLE IF NOT EXISTS share_pairs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  approver_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  status share_pair_status NOT NULL DEFAULT 'pending',
  invite_token UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  activated_at TIMESTAMPTZ
);

CREATE INDEX idx_share_pairs_requester ON share_pairs(requester_id);
CREATE INDEX idx_share_pairs_approver ON share_pairs(approver_id);
CREATE INDEX idx_share_pairs_token ON share_pairs(invite_token);

-- RLS policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE share_pairs ENABLE ROW LEVEL SECURITY;

CREATE POLICY profiles_select_own ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY profiles_update_own ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY transactions_select_own ON transactions
  FOR SELECT USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM share_pairs sp
      WHERE sp.status = 'active'
        AND (
          (sp.requester_id = auth.uid() AND sp.approver_id = transactions.user_id)
          OR (sp.approver_id = auth.uid() AND sp.requester_id = transactions.user_id)
        )
    )
  );

CREATE POLICY transactions_insert_own ON transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY transactions_update_own ON transactions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY share_pairs_select ON share_pairs
  FOR SELECT USING (
    auth.uid() = requester_id OR auth.uid() = approver_id
  );

CREATE POLICY share_pairs_insert ON share_pairs
  FOR INSERT WITH CHECK (auth.uid() = requester_id);

CREATE POLICY share_pairs_update ON share_pairs
  FOR UPDATE USING (
    auth.uid() = requester_id OR auth.uid() = approver_id
  );

-- auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
