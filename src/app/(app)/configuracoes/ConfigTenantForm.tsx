"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { configTenantSchema, type ConfigTenantInput } from "@/lib/validations";
import { atualizarConfigTenant } from "@/actions/configuracoes";

type Tenant = {
  nome: string;
  cidade: string | null;
  logoUrl: string | null;
  diasSemInteracao: number;
};

export function ConfigTenantForm({ tenant }: { tenant: Tenant }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ConfigTenantInput>({
    // z.coerce causes resolver type mismatch — cast required
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(configTenantSchema) as any,
    defaultValues: {
      nome: tenant.nome,
      cidade: tenant.cidade ?? "",
      logoUrl: tenant.logoUrl ?? "",
      diasSemInteracao: tenant.diasSemInteracao,
    },
  });

  function onSubmit(dados: ConfigTenantInput) {
    startTransition(async () => {
      const resultado = await atualizarConfigTenant(dados);
      if (resultado.erro) {
        toast.error(resultado.erro);
        return;
      }
      toast.success("Configurações salvas!");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Nome da empresa *
        </label>
        <input
          {...register("nome")}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        {errors.nome && <p className="mt-1 text-xs text-red-500">{errors.nome.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
        <input
          {...register("cidade")}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="Ex: São Paulo - SP"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">URL do logo</label>
        <input
          {...register("logoUrl")}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="https://..."
        />
        {errors.logoUrl && <p className="mt-1 text-xs text-red-500">{errors.logoUrl.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Alerta de inatividade (dias)
        </label>
        <input
          type="number"
          min={1}
          max={30}
          {...register("diasSemInteracao")}
          className="w-32 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <p className="mt-1 text-xs text-gray-400">
          Leads sem contato há mais que este número de dias aparecem como alerta.
        </p>
        {errors.diasSemInteracao && (
          <p className="mt-1 text-xs text-red-500">{errors.diasSemInteracao.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="flex items-center gap-2 px-5 py-2 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white text-sm font-medium rounded-lg transition-colors"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Salvar alterações
      </button>
    </form>
  );
}
