/**
 * middleware.ts — Edge Runtime
 *
 * Importa APENAS authConfig (sem Prisma, sem bcrypt).
 * A validação de sessão usa JWT puro, compatível com o Edge Runtime.
 */

import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

// Instância leve do NextAuth para o middleware (sem PrismaAdapter)
const { auth } = NextAuth(authConfig);

export default auth(function middleware(req) {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  // ── Rotas API de auth sempre passam ─────────────────────────────────────
  if (pathname.startsWith("/api/auth")) {
    return;
  }

  // ── Rotas públicas ───────────────────────────────────────────────────────
  if (pathname.startsWith("/auth")) {
    // Se já está logado redireciona para /dashboard
    if (session?.user) {
      return Response.redirect(new URL("/dashboard", req.url));
    }
    return;
  }

  // ── Rota raiz ────────────────────────────────────────────────────────────
  if (pathname === "/") {
    const destino = session?.user ? "/dashboard" : "/auth/login";
    return Response.redirect(new URL(destino, req.url));
  }

  // ── Rotas protegidas — não autenticado → login ───────────────────────────
  if (!session?.user) {
    const loginUrl = new URL("/auth/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return Response.redirect(loginUrl);
  }

  // ── Isolamento multi-tenant ──────────────────────────────────────────────
  // Produção: extrai o subdomínio (slug.madeiracrm.com.br)
  // Dev: usa o slug da sessão JWT (sem verificação de subdomínio)
  const isDev = process.env.NODE_ENV === "development";

  if (!isDev) {
    const hostname  = req.headers.get("host") ?? "";
    const partes    = hostname.split(".");

    if (partes.length >= 3) {
      const slugDaUrl     = partes[0];
      const slugDaSessao  = session.user.tenantSlug;

      if (slugDaSessao && slugDaUrl !== slugDaSessao) {
        return new Response("Acesso negado: tenant incorreto", { status: 403 });
      }
    }
  }

  // Continua normalmente — dados do tenant ficam no JWT (disponíveis via auth())
});

export const config = {
  // Aplica em tudo exceto assets estáticos e imagens do Next.js
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|svg|ico)$).*)"],
};
