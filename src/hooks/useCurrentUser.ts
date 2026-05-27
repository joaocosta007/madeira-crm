"use client";

import { useSession } from "next-auth/react";

/**
 * Hook conveniente para acessar dados do usuário logado
 * Retorna: id, nome, email, tenantId, tenantSlug, tenantNome, perfil
 */
export function useCurrentUser() {
  const { data: session, status } = useSession();

  return {
    user: session?.user ?? null,
    isAdmin: session?.user?.perfil === "ADMIN",
    isVendedor: session?.user?.perfil === "VENDEDOR",
    isLoading: status === "loading",
    isAuthenticated: status === "authenticated",
  };
}
