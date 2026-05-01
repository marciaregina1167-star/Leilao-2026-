const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://postgres.vrfpgcmiubecnkaaejrz:Trabalho%40171@aws-1-sa-east-1.pooler.supabase.com:5432/postgres',
});

const sql = `
-- Tabela de Leilões
CREATE TABLE IF NOT EXISTS public.auctions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT CHECK (status IN ('aberto', 'finalizado', 'futuro')) DEFAULT 'futuro',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.auctions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.auctions;
CREATE POLICY "Public profiles are viewable by everyone" ON public.auctions FOR SELECT USING (true);

-- Adicionar colunas em lots
DO $$ 
BEGIN 
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='lots' AND column_name='auction_id') THEN
    ALTER TABLE public.lots ADD COLUMN auction_id UUID REFERENCES public.auctions(id) ON DELETE CASCADE;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='lots' AND column_name='sale_type') THEN
    ALTER TABLE public.lots ADD COLUMN sale_type TEXT CHECK (sale_type IN ('Leilao', 'Venda Direta')) DEFAULT 'Leilao';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='lots' AND column_name='gallery_images') THEN
    ALTER TABLE public.lots ADD COLUMN gallery_images TEXT[] DEFAULT '{}';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='lots' AND column_name='chassis') THEN
    ALTER TABLE public.lots ADD COLUMN chassis TEXT;
  END IF;
END $$;

ALTER TABLE public.lots ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public lots are viewable by everyone" ON public.lots;
CREATE POLICY "Public lots are viewable by everyone" ON public.lots FOR SELECT USING (true);

-- Criar bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('vehicles', 'vehicles', true) ON CONFLICT (id) DO NOTHING;
DROP POLICY IF EXISTS "Public Access to Vehicles" ON storage.objects;
CREATE POLICY "Public Access to Vehicles" ON storage.objects FOR SELECT USING (bucket_id = 'vehicles');

DROP POLICY IF EXISTS "Auth Users can upload to Vehicles" ON storage.objects;
CREATE POLICY "Auth Users can upload to Vehicles" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'vehicles');
`;

async function runMigration() {
  try {
    console.log("Conectando ao banco de dados...");
    await client.connect();
    console.log("Conectado! Executando migration...");
    await client.query(sql);
    console.log("Migration executada com sucesso!");
  } catch (error) {
    console.error("Erro na migration:", error);
  } finally {
    await client.end();
  }
}

runMigration();
