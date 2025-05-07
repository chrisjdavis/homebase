import { config } from 'dotenv';
import { createAppAuth } from '@octokit/auth-app';
import { Octokit } from '@octokit/rest';

// Load environment variables
config();

async function verifyGitHubConfig() {
  try {
    console.log('Verifying GitHub App Configuration...');
    
    // Check if required environment variables are present
    const requiredVars = ['GITHUB_APP_ID', 'GITHUB_APP_NAME', 'GITHUB_APP_PRIVATE_KEY'];
    const missingVars = requiredVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
      throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
    }
    
    console.log('App ID:', process.env.GITHUB_APP_ID);
    console.log('App Name:', process.env.GITHUB_APP_NAME);
    
    let privateKey = process.env.GITHUB_APP_PRIVATE_KEY!;
    
    // If the key doesn't contain PEM markers, try to base64 decode it
    if (!privateKey.includes('-----BEGIN') && !privateKey.includes('-----END')) {
      privateKey = Buffer.from(privateKey, 'base64').toString('utf-8');
    }
    
    // Ensure the key has the correct format
    if (!privateKey.includes('-----BEGIN RSA PRIVATE KEY-----') && !privateKey.includes('-----BEGIN PRIVATE KEY-----')) {
      throw new Error('Invalid private key format: missing valid BEGIN marker');
    }
    if (!privateKey.includes('-----END RSA PRIVATE KEY-----') && !privateKey.includes('-----END PRIVATE KEY-----')) {
      throw new Error('Invalid private key format: missing valid END marker');
    }
    
    // Normalize line endings
    privateKey = privateKey
      .replace(/\\n/g, '\n')
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .trim();
    
    // Ensure proper formatting
    const lines = privateKey.split('\n');
    console.log('\nPrivate Key Structure:');
    console.log('First line:', lines[0]);
    console.log('Number of lines:', lines.length);
    console.log('Last line:', lines[lines.length - 1]);
    
    // Try to initialize Octokit with the configuration
    const octokit = new Octokit({
      authStrategy: createAppAuth,
      auth: {
        appId: process.env.GITHUB_APP_ID!,
        privateKey: privateKey,
      },
    });
    
    console.log('\nTesting authentication...');
    const response = await octokit.apps.getAuthenticated();
    
    if (!response.data) {
      throw new Error('Failed to get authenticated app data');
    }
    
    console.log('✅ Successfully authenticated as GitHub App:', response.data.name);
    
  } catch (error: unknown) {
    console.error('❌ Error verifying GitHub App configuration:', error);
    process.exit(1);
  }
}

verifyGitHubConfig(); 