import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { ConfigTenantForm } from "./ConfigTenantForm";
import { UsuariosList } from "./UsuariosList";

export default async function ConfiguracoesPage() {
  const session = await auth();

  if (session!.user.perfil !== "ADMIN") {
    redirect("/dashboard");
  }

  const tenantId = session!.user.tenantId;

  const [tenant, usuarios] = await Promise.all([
    prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { id: true, nome: true, cidade: true, logoUrl: true, diasSemInteracao: true, slug: true },
    }),
    prisma.user.findMany({
      where: { tenantId },
      select: { id: true, nome: true, email: true, perfil: true, ativo: true, criadoEm: true },
      orderBy: { criadoEm: "asc" },
    }),
  ]);

  if (!tenant) redirect("/dashboard");

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
        <p className="text-gray-500 text-sm mt-1">Slug da empresa: <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">{tenant.slug}</code></p>
      </div>

      {/* Config do tenant */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-5">Dados da Empresa</h2>
        <ConfigTenantForm tenant={tenant} />
      </div>

      {/* Lista de usuários */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Usuários</h2>
        </div>
        <UsuariosList usuarios={usuarios} tenantId={tenantId} />
      </div>
    </div>
  );
}
