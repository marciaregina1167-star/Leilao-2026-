const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://postgres.vrfpgcmiubecnkaaejrz:Trabalho%40171@aws-1-sa-east-1.pooler.supabase.com:5432/postgres'
});

async function run() {
  try {
    await client.connect();
    console.log('Connected to DB');
    
    await client.query("UPDATE profiles SET full_name = 'Admin Master' WHERE id = '1bfca45d-5db5-4f33-8082-22611558f106'");
    await client.query("UPDATE profiles SET full_name = 'Ricardo Landrini' WHERE id = '19005280-1c62-4660-a928-30bf99ee4417'");
    await client.query("UPDATE profiles SET full_name = 'Licitante VIP' WHERE id = 'db1d20d7-ed4c-4574-aa26-588b45749b7d'");
    
    console.log('Update successful');
  } catch (err) {
    console.error('Error updating profiles:', err);
  } finally {
    await client.end();
  }
}

run();
