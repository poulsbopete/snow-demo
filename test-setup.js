const { Client } = require('@elastic/elasticsearch');
require('dotenv').config();

async function testSetup() {
  console.log('🧪 Testing Snowflake Demo Setup...\n');

  // Test environment variables
  console.log('📋 Environment Variables:');
  console.log(`  ELASTICSEARCH_URL: ${process.env.ELASTICSEARCH_URL ? '✅ Set' : '❌ Missing'}`);
  console.log(`  ELASTICSEARCH_API_KEY: ${process.env.ELASTICSEARCH_API_KEY ? '✅ Set' : '❌ Missing'}`);
  console.log(`  ELASTICSEARCH_INDEX: ${process.env.ELASTICSEARCH_INDEX ? '✅ Set' : '❌ Missing'}`);
  console.log(`  OPENAI_API_KEY: ${process.env.OPENAI_API_KEY ? '✅ Set' : '❌ Missing'}\n`);

  // Test Elasticsearch connection
  console.log('🔍 Testing Elasticsearch Connection:');
  try {
    const client = new Client({
      node: process.env.ELASTICSEARCH_URL,
      auth: {
        apiKey: process.env.ELASTICSEARCH_API_KEY
      }
    });

    const response = await client.ping();
    console.log('  ✅ Elasticsearch connection successful');
    
    // Test index existence
    const indexExists = await client.indices.exists({
      index: process.env.ELASTICSEARCH_INDEX
    });
    
    if (indexExists.body) {
      console.log(`  ✅ Index '${process.env.ELASTICSEARCH_INDEX}' exists`);
      
      // Get document count
      const countResponse = await client.count({
        index: process.env.ELASTICSEARCH_INDEX
      });
      console.log(`  📊 Document count: ${countResponse.body.count}`);
    } else {
      console.log(`  ⚠️  Index '${process.env.ELASTICSEARCH_INDEX}' does not exist (will be created when seeding)`);
    }
    
  } catch (error) {
    console.log('  ❌ Elasticsearch connection failed:', error.message);
  }

  console.log('\n🚀 Setup test completed!');
  console.log('\n📝 Next steps:');
  console.log('1. Run: npm start (to start the backend server)');
  console.log('2. Run: cd client && npm start (to start the frontend)');
  console.log('3. Visit: http://localhost:3000');
  console.log('4. Click "Seed Sample Data" to populate with sample data');
}

testSetup().catch(console.error);
