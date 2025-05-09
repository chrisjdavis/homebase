import { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { LoginSchema } from "@/schemas";
import { getUserByEmail } from "@/data/user";
import bcrypt from "bcryptjs";

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  image?: string | null;
}

interface Credentials {
  email: string;
  password: string;
  rememberMe?: string | boolean;
}

interface ExtendedUser extends User {
  rememberMe?: boolean;
}

interface ExtendedSession {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    image?: string | null;
  };
  rememberMe?: boolean;
}

export const authConfig: NextAuthOptions = {
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        rememberMe: { label: "Remember me", type: "checkbox" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        // Convert rememberMe to boolean if it exists
        const processedCredentials = {
          ...credentials,
          rememberMe: typeof credentials.rememberMe === "string" 
            ? credentials.rememberMe === "true" || credentials.rememberMe === "on"
            : Boolean(credentials.rememberMe)
        };

        const validatedFields = LoginSchema.safeParse(processedCredentials);

        if (!validatedFields.success) {
          return null;
        }

        const { email, password, rememberMe } = validatedFields.data;
        const user = await getUserByEmail(email);

        if (!user || !user.password) {
          return null;
        }

        const passwordsMatch = await bcrypt.compare(password, user.password);

        if (!passwordsMatch) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          image: user.image,
          rememberMe,
        };
      },
    }),
  ],
  pages: {
    signIn: "/auth/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 12 * 60 * 60, // Update session every 12 hours instead of 24
  },
  jwt: {
    maxAge: 30 * 24 * 60 * 60, // 30 days
    secret: process.env.NEXTAUTH_SECRET,
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (trigger === "update") {
        return { ...token, ...session };
      }
      
      if (user) {
        token.id = (user as User).id;
        token.role = (user as User).role;
        token.picture = (user as User).image;
        token.rememberMe = (user as ExtendedUser).rememberMe;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        (session.user as ExtendedSession['user']).role = token.role as string;
        session.user.image = token.picture as string | null;
        (session as ExtendedSession).rememberMe = token.rememberMe as boolean | undefined;
      }
      return session;
    },
  },
  events: {
    async signOut() {
      // Clear any client-side session data
      if (typeof window !== "undefined") {
        localStorage.removeItem("nextauth.message");
      }
    },
  },
}; 