import { createClient } from '@supabase/supabase-js';
import axios from 'axios';
import { JSDOM } from 'jsdom';
import * as dotenv from 'dotenv';
import path from 'path';

// Carregar variáveis de ambiente do .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function scrapeLot(lotId: string) {
  const url = `https://autolandrini.com/lot/${lotId}`;
  console.log(`Buscando dados do lote: ${url}`);
  
  try {
    const { data: html } = await axios.get(url);
    const dom = new JSDOM(html);
    const doc = dom.window.document;

    // Extração básica (ajustada conforme a estrutura do site)
    const title = doc.querySelector('h1')?.textContent?.trim() || `Lote ${lotId}`;
    
    // Buscar preço e incremento (exemplo de seletores, podem precisar de ajuste fino)
    const priceText = doc.querySelector('.current-bid, .valor-lance, h2')?.textContent || '0';
    const price = parseFloat(priceText.replace(/[^\d,]/g, '').replace(',', '.')) || 1000;

    // Galeria de Imagens
    const images: string[] = [];
    doc.querySelectorAll('img').forEach(img => {
      const src = img.getAttribute('src');
      if (src && src.includes('/lotes/') && !images.includes(src)) {
        images.push(src.startsWith('http') ? src : `https://autolandrini.com${src}`);
      }
    });

    // Atributos Técnicos
    const specs: any = {};
    doc.querySelectorAll('tr, .spec-item').forEach(el => {
      const label = el.querySelector('td:first-child, .label')?.textContent?.trim();
      const value = el.querySelector('td:last-child, .value')?.textContent?.trim();
      if (label && value) specs[label] = value;
    });

    return {
      lot_number: parseInt(lotId),
      title,
      description: doc.querySelector('.description, .infos')?.textContent?.trim() || '',
      initial_price: price,
      current_price: price,
      min_increment: 500,
      main_image: images[0] || '',
      images_gallery: images,
      year_fab: specs['Ano Fab.'] || specs['Ano'],
      year_model: specs['Ano Modelo'],
      brand: specs['Marca'],
      model: specs['Modelo'],
      km: specs['KM'],
      status: 'open',
      end_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), // 7 dias a partir de agora
    };
  } catch (error) {
    console.error(`Erro ao raspar lote ${lotId}:`, error);
    return null;
  }
}

async function main() {
  console.log('Iniciando carga de dados...');

  // 1. Criar um leilão de exemplo se não existir
  const { data: auction, error: aError } = await supabase
    .from('auctions')
    .insert([{
      title: 'Leilão de Veículos - Landrini Clone',
      description: 'Leilão sincronizado com dados reais.',
      status: 'active',
      start_date: new Date().toISOString(),
      end_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString()
    }])
    .select()
    .single();

  if (aError) {
    console.error('Erro ao criar leilão:', aError);
    return;
  }

  // 2. Raspar e inserir lotes
  const lotIds = ['61066', '61067', '61068']; // Exemplo de IDs
  for (const id of lotIds) {
    const lotData = await scrapeLot(id);
    if (lotData) {
      const { error: lError } = await supabase
        .from('lots')
        .insert([{ ...lotData, auction_id: auction.id }]);
      
      if (lError) console.error(`Erro ao inserir lote ${id}:`, lError);
      else console.log(`Lote ${id} inserido com sucesso!`);
    }
  }

  console.log('Carga concluída!');
}

main();
