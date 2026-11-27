const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');

const checkConnection = async () => {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;

  console.log('--- SAFE MONGODB ATLAS DIAGNOSTIC ---');
  console.log(`MONGODB_URI loaded: ${uri ? 'YES' : 'NO'}`);

  if (!uri) {
    console.error('❌ MONGODB_URI is undefined.');
    process.exit(1);
  }

  try {
    // Mask password in URI
    const maskedUri = uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:***@');
    console.log(`Masked URI: ${maskedUri}`);

    // Parse URI components safely
    const match = uri.match(/^mongodb(?:\+srv)?:\/\/([^:]+):([^@]+)@([^\/\?]+)(?:\/([^\?]*))?(?:\?(.*))?$/);
    if (match) {
      const username = match[1];
      const password = match[2];
      const host = match[3];
      const db = match[4] || '(default)';
      const query = match[5] || '(none)';

      console.log(`MongoDB host: ${host}`);
      console.log(`MongoDB user: ${username}`);
      console.log(`Database: ${db}`);
      console.log(`Query options: ${query}`);
      console.log(`Password length: ${password.length} characters`);
      
      const hasSpecialChars = /[@#:\/\?%&=!]/.test(password);
      const isPlaceholder = password === 'YOUR_PASSWORD' || password === 'YOUR_NEW_PASSWORD' || password === '<password>';
      console.log(`Password is placeholder: ${isPlaceholder ? 'YES (needs real password in .env)' : 'NO'}`);
      console.log(`Password has URI special characters: ${hasSpecialChars ? 'YES' : 'NO'}`);
    } else {
      console.log('⚠️ URI format does not match standard regex (could be malformed)');
    }

    console.log('\nAttempting connection to MongoDB Atlas...');
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log(`✅ SUCCESS: Connected to MongoDB Atlas: ${conn.connection.host} (DB: ${conn.connection.name})`);
    await mongoose.disconnect();
    console.log('🔌 Disconnected cleanly.');
  } catch (err) {
    console.error(`❌ Connection Test Result: ${err.name} - ${err.message}`);
    if (err.message.includes('bad auth') || err.message.includes('Authentication failed') || err.message.includes('auth failed')) {
      console.error('\n🔍 DIAGNOSIS: [bad auth : authentication failed]');
      console.error('Atlas cluster was reached, but the username/password combination was rejected by MongoDB Atlas.');
    }
  }
};

checkConnection();
