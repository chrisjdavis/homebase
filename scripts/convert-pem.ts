import * as fs from 'fs';
import * as path from 'path';

function convertPemToEnvFormat() {
  try {
    // Read the PEM file
    const pemPath = path.join(process.cwd(), 'github-app-key.pem');
    const privateKey = fs.readFileSync(pemPath, 'utf-8');
    
    // Ensure the key has the correct format
    if (!privateKey.includes('-----BEGIN RSA PRIVATE KEY-----') && !privateKey.includes('-----BEGIN PRIVATE KEY-----')) {
      throw new Error('Invalid private key format: missing valid BEGIN marker');
    }
    if (!privateKey.includes('-----END RSA PRIVATE KEY-----') && !privateKey.includes('-----END PRIVATE KEY-----')) {
      throw new Error('Invalid private key format: missing valid END marker');
    }
    
    // Convert to base64
    const base64Key = Buffer.from(privateKey).toString('base64');
    
    // Read the current .env file
    const envPath = path.join(process.cwd(), '.env');
    const envContent = fs.readFileSync(envPath, 'utf-8');
    
    // Update the private key in .env
    const updatedContent = envContent.replace(
      /GITHUB_APP_PRIVATE_KEY="[^"]*"/,
      `GITHUB_APP_PRIVATE_KEY="${base64Key}"`
    );
    
    // Write the updated content back to .env
    fs.writeFileSync(envPath, updatedContent);
    
    console.log('✅ Private key has been converted and updated in .env');
    console.log('\nVerifying the key format:');
    const decodedKey = Buffer.from(base64Key, 'base64').toString('utf-8');
    console.log(decodedKey);
    
  } catch (error: unknown) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      console.error('❌ Error: Please ensure github-app-key.pem exists in the current directory');
    } else {
      console.error('❌ Error converting private key:', error);
    }
    process.exit(1);
  }
}

convertPemToEnvFormat(); 