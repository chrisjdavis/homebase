import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GitHubProvider from "next-auth/providers/github";
import { prisma } from "@/lib/prisma";
import { compare } from "bcrypt";

interface GitHubProfile {
  login: string;
  id: number;
  node_id: string;
  avatar_url: string;
  name: string;
  email: string;
}

if (!process.env.NEXTAUTH_SECRET) {
  throw new Error("Please provide process.env.NEXTAUTH_SECRET");
}

if (!process.env.NEXTAUTH_URL) {
  throw new Error("Please provide process.env.NEXTAUTH_URL");
}

export const authOptions: NextAuthOptions = {
  debug: process.env.NODE_ENV === "development",
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 24 * 60 * 60, // 24 hours
  },
  pages: {
    signIn: "/auth/login",
    signOut: "/auth/logout",
    error: "/auth/error",
  },
  providers: [
    ...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
      ? [
          GitHubProvider({
            clientId: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
            authorization: {
              params: {
                scope: "read:user user:email"
              },
            },
          }),
        ]
      : []),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          console.log("Missing credentials");
          return null;
        }

        try {
          const user = await prisma.user.findUnique({
            where: {
              email: credentials.email,
            },
          });

          if (!user) {
            console.log("User not found");
            return null;
          }

          const isPasswordValid = await compare(credentials.password, user.password);

          if (!isPasswordValid) {
            console.log("Invalid password");
            return null;
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            image: user.image,
          };
        } catch (error) {
          console.error("Auth error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.sub as string;
        session.user.role = token.role as string;
        session.user.image = token.picture as string | null;
        session.user.email = token.email as string;
        session.user.name = token.name as string;
        
        // Add session expiry check with buffer time
        const sessionExpiry = new Date(token.exp as number * 1000);
        const bufferTime = 5 * 60 * 1000; // 5 minutes buffer
        if (sessionExpiry.getTime() - Date.now() < bufferTime) {
          // Refresh token if close to expiry
          token.exp = Math.floor((Date.now() + 30 * 24 * 60 * 60 * 1000) / 1000);
        }
      }
      return session;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.sub = user.id;
        token.role = user.role;
        token.picture = user.image;
        token.email = user.email;
        token.name = user.name;
        token.exp = Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60); // 30 days
      }

      // Handle session updates
      if (trigger === "update" && session) {
        token.picture = session.user.image;
        token.name = session.user.name;
        token.email = session.user.email;
        token.role = session.user.role;
        // Refresh token expiration on update
        token.exp = Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60);
      }

      // Proactively refresh token if it's about to expire
      const tokenExpiry = token.exp as number;
      const timeUntilExpiry = tokenExpiry - Date.now() / 1000;
      if (timeUntilExpiry < 60 * 60) { // Refresh if less than 1 hour remains
        token.exp = Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60);
      }

      return token;
    },
    async signIn({ user, account, profile: _githubProfile }) {
      if (account?.provider === "github") {
        try {
          const _unusedGithubProfile = _githubProfile as GitHubProfile;
          
          // Check if user exists
          let dbUser = await prisma.user.findUnique({
            where: { email: user.email! },
            include: { githubIntegrations: true },
          });

          if (!dbUser) {
            // Create new user if doesn't exist
            dbUser = await prisma.user.create({
              data: {
                email: user.email!,
                name: user.name || user.email!.split("@")[0],
                password: "", // Empty password for OAuth users
                image: user.image,
              },
              include: { githubIntegrations: true },
            });
          }

          // Update or create GitHub integration
          if (account.access_token) {
            // Note: We can't create a GitHub integration here because we need a projectId
            // and installationId. These will be handled during the GitHub App installation
            // process in the GitHub callback route.
            console.log("GitHub access token received, integration will be created during app installation");
          }

          return true;
        } catch (error) {
          console.error("Error in GitHub sign in:", error);
          return false;
        }
      }

      return true;
    },
  },
  events: {
    async signOut({ token }) {
      // Clear any custom session data if needed
      console.log("User signed out", token);
    },
    async session({ session: _session, token: _token }) {
      // Log session updates for debugging
      if (process.env.NODE_ENV === "development") {
        // console.log("Session updated", { session, token });
      }
    },
  },
  logger: {
    error(code, metadata) {
      console.error(code, metadata);
    },
    warn(code) {
      console.warn(code);
    },
    debug(code, metadata) {
      console.debug(code, metadata);
    },
  },
};

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      role: string;
      image?: string | null;
    };
  }

  interface User {
    role: string;
    image?: string | null;
  }
} 