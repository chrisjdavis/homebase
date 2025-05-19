import { createAppAuth } from '@octokit/auth-app';
import { Octokit } from '@octokit/rest';
import fs from 'fs';
import path from 'path';
import { App } from '@octokit/app';

interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  private: boolean;
  html_url: string;
  default_branch: string;
  language: string | null;
  stargazers_count: number;
}

export class GitHubService {
  private static instance: GitHubService;
  private appOctokit: Octokit;

  private constructor() {
    // Read the private key from the file
    const privateKeyPath = process.env.GITHUB_APP_PRIVATE_KEY_PATH!;
    const privateKey = fs.readFileSync(path.resolve(privateKeyPath), 'utf8');

    // Initialize Octokit with the GitHub App credentials
    this.appOctokit = new Octokit({
      authStrategy: createAppAuth,
      auth: {
        appId: process.env.GITHUB_APP_ID!,
        privateKey: privateKey,
        // The following are optional depending on your use case
        clientId: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
      },
    });
  }

  public static getInstance(): GitHubService {
    if (!GitHubService.instance) {
      GitHubService.instance = new GitHubService();
    }
    return GitHubService.instance;
  }

  async getInstallationUrl(projectId: string): Promise<string> {
    if (!process.env.NEXTAUTH_URL) {
      throw new Error('NEXTAUTH_URL environment variable is not set');
    }

    const baseUrl = process.env.NEXTAUTH_URL.replace(/\/$/, ''); // Remove trailing slash if present
    const url = new URL('https://github.com/apps/' + process.env.GITHUB_APP_NAME + '/installations/new');
    url.searchParams.append('state', projectId);
    
    // Ensure callback URL matches GitHub App settings exactly
    const callbackUrl = `${baseUrl}/api/github/callback`;
    url.searchParams.append('redirect_uri', callbackUrl);
    
    return url.toString();
  }

  async getInstallationToken(installationId: number): Promise<string> {
    try {
      const { data: { token } } = await this.appOctokit.apps.createInstallationAccessToken({
        installation_id: installationId,
      });
      return token;
    } catch (error) {
      throw error;
    }
  }

  async getRepositories(installationId: number): Promise<GitHubRepository[]> {
    const token = await this.getInstallationToken(installationId);
    const installationOctokit = new Octokit({ auth: token });
    
    const { data } = await installationOctokit.rest.apps.listReposAccessibleToInstallation({
      installation_id: installationId,
      per_page: 100
    });
    
    return data.repositories;
  }

  async verifyInstallation(installationId: number): Promise<boolean> {
    try {
      const token = await this.getInstallationToken(installationId);
      const installationOctokit = new Octokit({ auth: token });
      
      // Try to list repositories to verify access
      await installationOctokit.rest.apps.listReposAccessibleToInstallation({
        installation_id: installationId
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Fetches installation details (account login and type) for a given installationId
   */
  async getInstallationDetails(installationId: number): Promise<{ login: string; accountType: string }> {
    const { data } = await this.appOctokit.rest.apps.getInstallation({
      installation_id: installationId,
    });
    // Defensive: account can be null or have different shapes (User or Organization)
    if (!data.account || typeof data.account !== 'object') {
      return { login: 'unknown', accountType: 'unknown' };
    }
    // Try to get login and type, fallback to 'unknown' if not present
    type Account = { login?: string; name?: string; type?: string };
    const account = data.account as unknown as Account;
    const login = account.login || account.name || 'unknown';
    const accountType = account.type || 'unknown';
    return {
      login,
      accountType,
    };
  }
}

const GITHUB_APP_ID = process.env.GITHUB_APP_ID!;
const PRIVATE_KEY_PATH = process.env.GITHUB_APP_PRIVATE_KEY_PATH!;

export async function getGitHubAppOctokit() {
  const privateKey = fs.readFileSync(path.resolve(process.cwd(), PRIVATE_KEY_PATH), 'utf8');
  
  const app = new App({
    appId: GITHUB_APP_ID,
    privateKey: privateKey,
  });

  // Create an authenticated client for the app
  const octokit = new Octokit({
    auth: {
      appId: GITHUB_APP_ID,
      privateKey: privateKey,
      installationId: await getFirstInstallationId(app),
    },
    authStrategy: createAppAuth,
  });

  return octokit;
}

async function getFirstInstallationId(app: App): Promise<number> {
  const installations = await app.octokit.request('GET /app/installations');
  if (installations.data.length === 0) {
    throw new Error('No GitHub App installations found');
  }

  return installations.data[0].id;
}

export async function getInstallationAccessToken(installationId: number): Promise<string> {
  return await GitHubService.getInstance().getInstallationToken(installationId);
} 