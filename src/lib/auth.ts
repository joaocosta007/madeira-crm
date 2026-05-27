/**
 * auth.ts — configuração completa do NextAuth (Node.js only)
 *
 * Importa o PrismaAdapter e o provider Credentials com bcryptjs.
 * NUNCA importar este arquivo no middleware.ts — use auth.config.ts.
 * Usar em: Server Components, Server Actions, API Routes.
 */

import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/lib/auth.config";
import { loginSchema } from "@/lib/validations";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,

  // Adiciona o PrismaAdapter (Node.js only)
  adapter: PrismaAdapter(prisma) as never,

  // Adiciona o provider de email/senha (não pode ficar no auth.config pois importa bcrypt)
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email:      { label: "Email",   type: "email"    },
        senha:      { label: "Senha",   type: "password" },
        tenantSlug: { label: "Tenant",  type: "text"     },
      },

      async authorize(credentials) {
        // Valida os campos com Zod
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, senha, tenantSlug } = parsed.data;

        // Busca o tenant pelo slug
        const tenant = await prisma.tenant.findUnique({
          where: { slug: tenantSlug },
        });
        if (!tenant) return null;

        // Busca o usuário dentro do tenant
        const usuario = await prisma.user.findUnique({
          where: { tenantId_email: { tenantId: tenant.id, email } },
        });
        if (!usuario || !usuario.ativo) return null;

        // Verifica a senha
        const senhaValida = await bcrypt.compare(senha, usuario.senhaHash);
        if (!senhaValida) return null;

        // Retorna o objeto de usuário que será persistido no JWT
        return {
          id:          usuario.id,
          email:       usuario.email,
          name:        usuario.nome,
          tenantId:    tenant.id,
          tenantSlug:  tenant.slug,
          tenantNome:  tenant.nome,
          perfil:      usuario.perfil,
        };
      },
    }),
  ],
});
