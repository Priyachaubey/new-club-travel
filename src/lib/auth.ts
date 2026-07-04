import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/lib/auth.config";
import { rateLimit } from "@/lib/rateLimit";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" }, // required: Credentials provider is incompatible with "database" sessions
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      // If someone registered with email/password first, then signs in with Google using
      // the same email, link the Google account to that existing user instead of erroring.
      // Safe here because Google has already verified the email address.
      allowDangerousEmailAccountLinking: true,
    }),
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email = credentials?.email as string | undefined;
        const password = credentials?.password as string | undefined;
        if (!email || !password) return null;

        const { allowed } = rateLimit(`login:${email.toLowerCase()}`, { limit: 8, windowMs: 15 * 60_000 });
        if (!allowed) return null; // throttled — treated as invalid credentials, no detail leaked

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.passwordHash) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
          membershipTier: user.membershipTier,
        };
      },
    }),
  ],
  events: {
    createUser: async ({ user }) => {
      // Fires for brand-new users created via the adapter (i.e. first-time Google
      // sign-in) — mirrors the welcome notification + reward points the /register
      // API gives credentials sign-ups, so both paths get the same welcome treatment.
      if (!user.id) return;
      await prisma.notification.create({
        data: {
          userId: user.id,
          title: "Welcome to Club Radiant",
          message: "Your account has been created. Start planning your next luxury journey.",
        },
      });
      await prisma.rewardPoint.create({
        data: { userId: user.id, points: 500, reason: "Welcome bonus" },
      });
    },
  },
  callbacks: {
    ...authConfig.callbacks,
    jwt: async ({ token, user }) => {
      if (user) {
        // Credentials provider already returns role/membershipTier directly. Google
        // sign-ins only return the OAuth profile fields, so look the user up to get
        // our custom fields instead.
        if (user.role && user.membershipTier) {
          token.role = user.role;
          token.membershipTier = user.membershipTier;
        } else {
          const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
          token.role = dbUser?.role ?? "MEMBER";
          token.membershipTier = dbUser?.membershipTier ?? "SILVER";
        }
        token.id = user.id;
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.membershipTier = token.membershipTier as string;
      }
      return session;
    },
  },
});
