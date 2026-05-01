const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://vrfpgcmiubecnkaaejrz.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZyZnBnY21pdWJlY25rYWFlanJ6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NzU5NjExOCwiZXhwIjoyMDkzMTcyMTE4fQ.NjLtfofTB4XiPUGOC33wI6XyxwWjniXyVAK_XknogdQ';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function fixAdminFinal() {
  const email = 'flavioramos6711@gmail.com';
  
  const { data: { users } } = await supabase.auth.admin.listUsers();
  const user = users.find(u => u.email === email);

  if (!user) {
    console.error("❌ Usuário não cadastrado.");
    return;
  }

  // Upsert sem a coluna email que não existe
  const { error } = await supabase
    .from('profiles')
    .upsert({ 
      id: user.id, 
      role: 'admin', 
      full_name: 'Flavio Ramos',
      is_approved: true 
    }, { onConflict: 'id' });

  if (error) {
    console.error("❌ Erro:", error.message);
  } else {
    console.log("🚀 SUCESSO ABSOLUTO: Flavio Ramos agora é ADMIN Master.");
  }
}

fixAdminFinal();
