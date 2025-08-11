// Script para testar conectividade com Supabase
import postgres from 'postgres';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('❌ DATABASE_URL não configurado');
  process.exit(1);
}

console.log('🔍 Testando conexão com Supabase...');
console.log('📡 URL:', connectionString.replace(/:[^:]*@/, ':****@'));

async function testConnection() {
  try {
    const sql = postgres(connectionString, {
      ssl: 'require',
      max: 1,
      idle_timeout: 5,
      connect_timeout: 10,
    });

    console.log('⏳ Tentando conectar...');
    const result = await sql`SELECT version()`;
    console.log('✅ Conexão bem-sucedida!');
    console.log('📊 Versão do PostgreSQL:', result[0].version);
    
    // Testar se as tabelas existem
    console.log('\n🔍 Verificando tabelas existentes...');
    const tables = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `;
    
    if (tables.length > 0) {
      console.log('📋 Tabelas encontradas:');
      tables.forEach(table => console.log(`  - ${table.table_name}`));
    } else {
      console.log('📝 Nenhuma tabela encontrada. Será necessário criar as tabelas.');
    }
    
    await sql.end();
    return true;
  } catch (error) {
    console.error('❌ Erro na conexão:', error.message);
    
    // Sugestões de troubleshooting
    console.log('\n🔧 Possíveis soluções:');
    console.log('1. Verifique se a URL do Supabase está correta');
    console.log('2. Confirme se a senha não contém caracteres especiais');
    console.log('3. Verifique se o projeto Supabase está ativo');
    console.log('4. Tente gerar uma nova senha no painel do Supabase');
    
    return false;
  }
}

testConnection().then(success => {
  process.exit(success ? 0 : 1);
});