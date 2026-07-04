import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe base config, shared between the full Node-runtime auth (src/lib/auth.ts) and
 * middleware.ts. Middleware runs on the Edge Runtime by default, which cannot bundle
 * Prisma's Node engine or bcryptjs — importing the full config (with PrismaAdapter +
 * Credentials' bcrypt.compare) directly into middleware would fail to build/run on Vercel.
 * This file intentionally has zero providers and no adapter so it's edge-safe on its own;
 * the full provider list is added on top of this in lib/auth.ts for everywhere else
 * (API routes, server components) which run on the Node runtime and can use Prisma/bcrypt.
 */
export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/auth/login",
  },
  providers: [], // intentionally empty — see lib/auth.ts for the real provider list
};
