"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { UserPlus, Loader2, Power, X } from "lucide-react";
import { convidarUsuarioSchema, type ConvidarUsuarioInput } from "@/lib/validations";
import { criarUsuario, toggleUsuarioAtivo } from "@/actions/auth";
import { formatarData } from "@/lib/utils";

type Usuario = {
  id: string;
  nome: string;
  email: string;
  perfil: "ADMIN" | "VENDEDOR";
  ativo: boolean;
  criadoEm: Date;
};

type Props = {
  usuarios: Usuario[];
  tenantId: string;
};

export function UsuariosList({ usuarios }: Props) {
  const [modalAberto, setModalAberto] = useState(false);
  const [pendingToggle, startToggle] = useTransition();
  const [pendingCriar, startCriar] = useTransition();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ConvidarUsuarioInput>({
    resolver: zodResolver(convidarUsuarioSchema),
    defaultValues: { perfil: "VENDEDOR" },
  });

  function onSubmit(dados: ConvidarUsuarioInput) {
    startCriar(async () => {
      const resultado = await criarUsuario(dados);
      if (resultado.erro) {
        toast.error(resultado.erro);
        return;
      }
      toast.success("Usuário criado com sucesso!");
      setModalAberto(false);
      reset();
      router.refresh();
    });
  }

  function toggle(usuarioId: string) {
    startToggle(async () => {
      const resultado = await toggleUsuarioAtivo(usuarioId);
      if (resultado.erro) {
        toast.error(resultado.erro);
        return;
      }
      router.refresh();
    });
  }

  return (
    <>
      <div className="divide-y divide-gray-100">
        {usuarios.map((u) => (
          <div key={u.id} className="flex items-center gap-4 px-5 py-4">
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${u.ativo ? "text-gray-900" : "text-gray-400"}`}>
                {u.nome}
              </p>
              <p className="text-xs text-gray-400">{u.email}</p>
            </div>
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                u.perfil === "ADMIN"
                  ? "bg-purple-100 text-purple-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {u.perfil}
            </span>
            <span className="text-xs text-gray-400 hidden sm:block">
              {formatarData(u.criadoEm)}
            </span>
            <button
              onClick={() => toggle(u.id)}
              disabled={pendingToggle}
              title={u.ativo ? "Desativar usuário" : "Ativar usuário"}
              className={`p-1.5 rounded-lg transition-colors ${
                u.ativo
                  ? "text-green-500 hover:bg-green-50"
                  : "text-gray-300 hover:bg-gray-100 hover:text-gray-500"
              }`}
            >
              {pendingToggle ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Power className="h-4 w-4" />
              )}
            </button>
          </div>
        ))}

        {/* Adicionar usuário */}
        <div className="px-5 py-4">
          <button
            onClick={() => setModalAberto(true)}
            className="flex items-center gap-2 text-sm text-green-600 hover:text-green-700 font-medium transition-colors"
          >
            <UserPlus className="h-4 w-4" />
            Adicionar usuário
          </button>
        </div>
      </div>

      {/* Modal novo usuário */}
      {modalAberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Novo Usuário</h2>
              <button
                onClick={() => { setModalAberto(false); reset(); }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
                <input
                  {...register("nome")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                {errors.nome && <p className="mt-1 text-xs text-red-500">{errors.nome.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">E-mail *</label>
                <input
                  type="email"
                  {...register("email")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Perfil *</label>
                  <select
                    {...register("perfil")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="VENDEDOR">Vendedor</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Senha *</label>
                  <input
                    type="password"
                    {...register("senha")}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  {errors.senha && <p className="mt-1 text-xs text-red-500">{errors.senha.message}</p>}
                </div>
              </div>
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => { setModalAberto(false); reset(); }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={pendingCriar}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white text-sm font-medium rounded-lg"
                >
                  {pendingCriar ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Criar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
