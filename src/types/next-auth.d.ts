import { DefaultSession } from "next-auth";

// Estende os tipos do NextAuth para incluir campos customizados do tenant
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      tenantId: string;
      tenantSlug: string;
      tenantNome: string;
      perfil: string; // "ADMIN" | "VENDEDOR"
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    tenantId: string;
    tenantSlug: string;
    tenantNome: string;
    perfil: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    tenantId: string;
    tenantSlug: string;
    tenantNome: string;
    perfil: string;
  }
}
