/**
 * auth.config.ts — configuração leve do NextAuth
 *
 * Este arquivo NÃO importa Prisma nem bcryptjs.
 * Pode ser importado com segurança pelo Edge Runtime (middleware).
 *
 * O arquivo auth.ts importa este config E adiciona o PrismaAdapter
 * (só roda no ambiente Node.js: Server Components, Server Actions, API routes).
 */

import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  secret: process.env.AUTH_SECRET,

  pages: {
    signIn: "/auth/login",
    error: "/auth/login",
  },

  // O provider Credentials só é registrado em auth.ts (Node.js).
  // Aqui definimos apenas as regras de autorização baseadas no JWT.
  providers: [],

  callbacks: {
    // Decide se o usuário pode acessar uma rota
    // O middleware chama este callback para checar a sessão JWT
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isPublic =
        nextUrl.pathname.startsWith("/auth") ||
        nextUrl.pathname.startsWith("/api/auth");

      if (isPublic) return true;
      if (isLoggedIn) return true;

      // Não autenticado em rota protegida → false redireciona para signIn
      return false;
    },

    // JWT: persiste campos customizados no token
    async jwt({ token, user }) {
      if (user) {
        const u = user as unknown as Record<string, unknown>;
        token.id         = u.id         as string;
        token.tenantId   = u.tenantId   as string;
        token.tenantSlug = u.tenantSlug as string;
        token.tenantNome = u.tenantNome as string;
        token.perfil     = u.perfil     as string;
      }
      return token;
    },

    // Session: expõe os campos do JWT na session
    async session({ session, token }) {
      if (token) {
        session.user.id         = token.id         as string;
        session.user.tenantId   = token.tenantId   as string;
        session.user.tenantSlug = token.tenantSlug as string;
        session.user.tenantNome = token.tenantNome as string;
        session.user.perfil     = token.perfil     as string;
      }
      return session;
    },
  },

  session: { strategy: "jwt" },
};
