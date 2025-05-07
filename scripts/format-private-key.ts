import { config } from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

// Load environment variables
config();

function formatPrivateKey() {
  try {
    const privateKey = Buffer.from(process.env.GITHUB_APP_PRIVATE_KEY!, 'base64').toString('utf-8');
    
    // Format the key properly
    const formattedKey = privateKey
      .replace(/\\n/g, '\n')
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .trim();
    
    // Verify the key format
    if (!formattedKey.startsWith('-----BEGIN PRIVATE KEY-----')) {
      throw new Error('Invalid private key format: missing BEGIN marker');
    }
    if (!formattedKey.endsWith('-----END PRIVATE KEY-----')) {
      throw new Error('Invalid private key format: missing END marker');
    }
    
    // Read the current .env file
    const envPath = path.join(process.cwd(), '.env');
    const envContent = fs.readFileSync(envPath, 'utf-8');
    
    // Create the new key in the correct format
    const newKey = Buffer.from(formattedKey).toString('base64');
    
    // Replace the old key with the new one
    const updatedContent = envContent.replace(
      /GITHUB_APP_PRIVATE_KEY="[^"]*"/,
      `GITHUB_APP_PRIVATE_KEY="${newKey}"`
    );
    
    // Write the updated content back to .env
    fs.writeFileSync(envPath, updatedContent);
    
    console.log('✅ Private key has been reformatted and saved to .env');
    console.log('\nVerifying the new key format:');
    const decodedKey = Buffer.from(newKey, 'base64').toString('utf-8');
    console.log(decodedKey);
    
  } catch (error) {
    console.error('❌ Error formatting private key:', error);
    process.exit(1);
  }
}

formatPrivateKey(); 