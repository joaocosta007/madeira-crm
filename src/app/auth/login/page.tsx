"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { Loader2, TreePine } from "lucide-react";
import { loginSchema, type LoginInput } from "@/lib/validations";

export default function LoginPage() {
  const router = useRouter();
  const [carregando, setCarregando] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { tenantSlug: "" },
  });

  async function onSubmit(dados: LoginInput) {
    setCarregando(true);
    try {
      const result = await signIn("credentials", {
        email: dados.email,
        senha: dados.senha,
        tenantSlug: dados.tenantSlug,
        redirect: false,
      });

      if (result?.error) {
        toast.error("E-mail, senha ou empresa incorretos");
        return;
      }

      toast.success("Login realizado com sucesso!");
      router.push("/dashboard");
      router.refresh();
    } catch {
      toast.error("Erro inesperado. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="bg-green-500 text-white p-2 rounded-lg">
              <TreePine className="h-6 w-6" />
            </div>
            <span className="text-2xl font-bold text-gray-900">MadeiraCRM</span>
          </div>
          <p className="text-gray-500 text-sm">
            CRM especializado para madereiras
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <h1 className="text-xl font-semibold text-gray-900 mb-6">
            Entrar na sua conta
          </h1>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Empresa (slug do tenant) */}
            <div>
              <label
                htmlFor="tenantSlug"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Empresa (slug)
              </label>
              <input
                id="tenantSlug"
                type="text"
                placeholder="ex: madereira-silva"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                {...register("tenantSlug")}
              />
              {errors.tenantSlug && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.tenantSlug.message}
                </p>
              )}
            </div>

            {/* E-mail */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                E-mail
              </label>
              <input
                id="email"
                type="email"
                placeholder="voce@empresa.com"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                {...register("email")}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Senha */}
            <div>
              <label
                htmlFor="senha"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Senha
              </label>
              <input
                id="senha"
                type="password"
                placeholder="••••••••"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                {...register("senha")}
              />
              {errors.senha && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.senha.message}
                </p>
              )}
            </div>

            {/* Botão */}
            <button
              type="submit"
              disabled={carregando}
              className="w-full bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white font-medium py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {carregando ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Entrando...
                </>
              ) : (
                "Entrar"
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          MadeiraCRM © {new Date().getFullYear()} — Todos os direitos reservados
        </p>
      </div>
    </div>
  );
}
