import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GitHubProvider from "next-auth/providers/github";
import { prisma } from "@/lib/prisma";
import { compare } from "bcryptjs";
import { Role } from "@prisma/client";

interface GitHubProfile {
  login: string;
  id: number;
  node_id: string;
  avatar_url: string;
  name: string;
  email: string;
}

// Environment variable validation
const requiredEnvVars = {
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
  NEXTAUTH_URL: process.env.NEXTAUTH_URL,
  DATABASE_URL: process.env.DATABASE_URL,
};

Object.entries(requiredEnvVars).forEach(([key, value]) => {
  if (!value) {
    throw new Error(`Please provide process.env.${key}`);
  }
});

// Session duration constants
const SESSION_MAXAGE = 30 * 24 * 60 * 60; // 30 days
const SESSION_UPDATEAGE = 24 * 60 * 60; // 24 hours
const TOKEN_REFRESH_THRESHOLD = 60 * 60; // 1 hour

// Error messages
const AUTH_ERRORS = {
  InvalidCredentials: "Invalid email or password",
  EmailRequired: "Email is required",
  GithubEmailRequired: "GitHub email is required",
  UnexpectedError: "An unexpected error occurred",
  UserNotFound: "User not found",
  DatabaseError: "Database error occurred",
} as const;

export const authOptions: NextAuthOptions = {
  debug: process.env.NODE_ENV === "development",
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAXAGE,
    updateAge: SESSION_UPDATEAGE,
  },
  pages: {
    signIn: "/auth/login",
    signOut: "/auth/logout",
    error: "/auth/error",
    verifyRequest: "/auth/verify",
  },
  providers: [
    ...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
      ? [
          GitHubProvider({
            clientId: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
            authorization: {
              params: {
                scope: "read:user user:email repo"
              },
            },
            profile(profile) {
              if (!profile.email) {
                throw new Error(AUTH_ERRORS.GithubEmailRequired);
              }
              return {
                id: profile.id.toString(),
                name: profile.name || profile.login,
                email: profile.email,
                image: profile.avatar_url,
                role: "USER" as Role,
              };
            },
          }),
        ]
      : []),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { 
          label: "Email", 
          type: "email",
          placeholder: "Enter your email",
        },
        password: { 
          label: "Password", 
          type: "password",
          placeholder: "Enter your password",
        },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error(AUTH_ERRORS.InvalidCredentials);
        }

        try {
          const user = await prisma.user.findUnique({
            where: {
              email: credentials.email.toLowerCase(),
            },
            select: {
              id: true,
              email: true,
              name: true,
              password: true,
              role: true,
              image: true,
              emailVerified: true,
              lastLogin: true,
            },
          });

          if (!user) {
            console.warn(`Login attempt failed: User not found - ${credentials.email}`);
            return null;
          }

          const isPasswordValid = await compare(credentials.password, user.password);

          if (!isPasswordValid) {
            console.warn(`Login attempt failed: Invalid password - ${credentials.email}`);
            return null;
          }

          // Don't include sensitive data in the returned user object
          const { password: _, emailVerified: __, lastLogin: ___, ...safeUser } = user;

          return safeUser;
        } catch (error) {
          console.error("Authorization error:", error);
          throw new Error(AUTH_ERRORS.UnexpectedError);
        }
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.sub as string;
        session.user.role = token.role as Role;
        session.user.image = token.picture as string | null;
        session.user.email = token.email as string;
        session.user.name = token.name as string;
      }
      return session;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        // Initial sign in
        token.sub = user.id;
        token.role = user.role;
        token.picture = user.image;
        token.email = user.email;
        token.name = user.name;
        token.exp = Math.floor(Date.now() / 1000) + SESSION_MAXAGE;
      }

      // Handle session updates
      if (trigger === "update" && session) {
        token.picture = session.user.image;
        token.name = session.user.name;
        token.email = session.user.email;
        token.role = session.user.role;
        token.exp = Math.floor(Date.now() / 1000) + SESSION_MAXAGE;
      }

      // Refresh token if it's about to expire
      const tokenExpiry = token.exp as number;
      const timeUntilExpiry = tokenExpiry - Date.now() / 1000;
      if (timeUntilExpiry < TOKEN_REFRESH_THRESHOLD) {
        token.exp = Math.floor(Date.now() / 1000) + SESSION_MAXAGE;
      }

      return token;
    },
    async signIn({ user, account, profile }) {
      try {
        if (account?.provider === "github") {
          const githubProfile = profile as GitHubProfile;
          
          if (!user.email) {
            throw new Error(AUTH_ERRORS.GithubEmailRequired);
          }

          // Check if user exists
          let dbUser = await prisma.user.findUnique({
            where: { email: user.email },
            select: {
              id: true,
              githubIntegrations: true,
              emailVerified: true,
            },
          });

          if (!dbUser) {
            // Create new user if doesn't exist
            dbUser = await prisma.user.create({
              data: {
                email: user.email,
                name: user.name || user.email.split("@")[0],
                password: "", // Empty password for OAuth users
                image: user.image,
                role: "USER",
                emailVerified: new Date(), // OAuth users are automatically verified
              },
              select: {
                id: true,
                githubIntegrations: true,
                emailVerified: true,
              },
            });
          }

          return true;
        }

        return true;
      } catch (error) {
        console.error("Sign in error:", error);
        return false;
      }
    },
  },
  events: {
    async signIn({ user }) {
      try {
        if (user.email) {
          await prisma.user.update({
            where: { email: user.email },
            data: { 
              lastLogin: new Date(),
            },
          });
        }
      } catch (error) {
        console.error("Error updating last login:", error);
      }
    },
    async signOut({ token }) {
      try {
        if (token?.sub) {
          // Add any necessary cleanup here
          // For example, invalidate user sessions, clear caches, etc.
        }
      } catch (error) {
        console.error("Sign out error:", error);
      }
    },
  },
  logger: {
    error(code, metadata) {
      console.error(`Auth error [${code}]:`, metadata);
    },
    warn(code) {
      console.warn(`Auth warning [${code}]`);
    },
    debug(code, metadata) {
      if (process.env.NODE_ENV === "development") {
        console.debug(`Auth debug [${code}]:`, metadata);
      }
    },
  },
};

// Type augmentation for better type safety
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      role: Role;
      image?: string | null;
    };
  }

  interface User {
    role: Role;
    image?: string | null;
  }
} 