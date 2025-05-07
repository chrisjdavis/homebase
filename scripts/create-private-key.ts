import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

function generatePrivateKey() {
  try {
    // Generate a new RSA key pair
    const { privateKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: {
        type: 'spki',
        format: 'pem'
      },
      privateKeyEncoding: {
        type: 'pkcs8',
        format: 'pem'
      }
    });

    // Save the private key to a file
    const keyPath = path.join(process.cwd(), 'github-app-key.pem');
    fs.writeFileSync(keyPath, privateKey);

    console.log('✅ New private key has been generated and saved to github-app-key.pem');
    console.log('\nPlease follow these steps:');
    console.log('1. Go to your GitHub App settings');
    console.log('2. Delete the existing private key');
    console.log('3. Click "Generate a new private key" and save the downloaded file');
    console.log('4. Compare the downloaded key with the generated key to ensure they match');
    console.log('5. If they match, encode the key and update your .env file:');
    console.log('\nTo encode the key:');
    console.log('cat github-app-key.pem | base64');
    console.log('\nThen update GITHUB_APP_PRIVATE_KEY in your .env file with the encoded value');
    
  } catch (error) {
    console.error('❌ Error generating private key:', error);
    process.exit(1);
  }
}

generatePrivateKey(); 