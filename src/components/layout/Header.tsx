"use client";

import { signOut } from "next-auth/react";
import { useSession } from "next-auth/react";
import { LogOut, User, ChevronDown } from "lucide-react";
import { useState } from "react";
import { getIniciais } from "@/lib/utils";

export function Header() {
  const { data: session } = useSession();
  const [menuAberto, setMenuAberto] = useState(false);

  const nomeUsuario = session?.user?.name ?? "Usuário";
  const tenantNome = session?.user?.tenantNome ?? "Madereira";
  const perfil = session?.user?.perfil ?? "VENDEDOR";

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-20">
      {/* Nome do tenant */}
      <div>
        <h2 className="text-sm font-semibold text-gray-900">{tenantNome}</h2>
        <p className="text-xs text-gray-500">
          {perfil === "ADMIN" ? "Administrador" : "Vendedor"}
        </p>
      </div>

      {/* Menu do usuário */}
      <div className="relative">
        <button
          onClick={() => setMenuAberto(!menuAberto)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          {/* Avatar com iniciais */}
          <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
            <span className="text-xs font-semibold text-white">
              {getIniciais(nomeUsuario)}
            </span>
          </div>
          <span className="text-sm font-medium text-gray-700 hidden sm:block">
            {nomeUsuario}
          </span>
          <ChevronDown className="h-4 w-4 text-gray-500 hidden sm:block" />
        </button>

        {/* Dropdown */}
        {menuAberto && (
          <>
            {/* Overlay para fechar */}
            <div
              className="fixed inset-0 z-10"
              onClick={() => setMenuAberto(false)}
            />

            <div className="absolute right-0 top-12 w-52 bg-white rounded-lg shadow-lg border border-gray-200 z-20 overflow-hidden">
              {/* Info do usuário */}
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-900">
                  {nomeUsuario}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {session?.user?.email}
                </p>
              </div>

              {/* Itens */}
              <div className="py-1">
                <button
                  onClick={() => setMenuAberto(false)}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <User className="h-4 w-4" />
                  Meu perfil
                </button>

                <button
                  onClick={() => signOut({ callbackUrl: "/auth/login" })}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  Sair
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
