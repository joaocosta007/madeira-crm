import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MessageSquare } from "lucide-react";
import { TemplateCard } from "./TemplateCard";
import { NovoTemplateModal } from "./NovoTemplateModal";

export default async function TemplatesPage() {
  const session = await auth();
  const tenantId = session!.user.tenantId;
  const perfil = session!.user.perfil;

  const templates = await prisma.templateWhatsApp.findMany({
    where: { tenantId },
    orderBy: { criadoEm: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Templates WhatsApp</h1>
          <p className="text-gray-500 text-sm mt-1">
            Use {"{nome}"}, {"{orcamento}"}, {"{valor}"}, {"{validade}"} como variáveis.
          </p>
        </div>
        {perfil === "ADMIN" && <NovoTemplateModal />}
      </div>

      {templates.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 flex flex-col items-center justify-center py-16 text-center">
          <MessageSquare className="h-10 w-10 text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">Nenhum template cadastrado</p>
          {perfil === "ADMIN" && (
            <p className="text-gray-400 text-sm mt-1">
              Crie templates para agilizar o contato com clientes.
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {templates.map((t) => (
            <TemplateCard key={t.id} template={t} isAdmin={perfil === "ADMIN"} />
          ))}
        </div>
      )}
    </div>
  );
}
