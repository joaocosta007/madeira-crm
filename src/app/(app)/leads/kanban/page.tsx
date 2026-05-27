import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ETAPA_LABELS, ETAPA_CORES } from "@/types";
import { formatarMoeda, diasDesde } from "@/lib/utils";
import Link from "next/link";
import type { EtapaLead } from "@prisma/client";

const COLUNAS: EtapaLead[] = [
  "NOVO_CONTATO",
  "ORCAMENTO_ENVIADO",
  "EM_NEGOCIACAO",
  "AGUARDANDO_APROVACAO",
  "FECHADO",
  "PERDIDO",
];

export default async function KanbanPage() {
  const session = await auth();
  const tenantId = session!.user.tenantId;
  const userId = session!.user.id;
  const perfil = session!.user.perfil;

  const leads = await prisma.lead.findMany({
    where: perfil === "VENDEDOR" ? { tenantId, vendedorId: userId } : { tenantId },
    include: {
      vendedor: { select: { id: true, nome: true } },
      orcamentos: { select: { id: true, valorTotal: true, status: true } },
      _count: { select: { followUps: true } },
    },
    orderBy: { ultimoContatoEm: "desc" },
  });

  const porEtapa = Object.fromEntries(
    COLUNAS.map((etapa) => [etapa, leads.filter((l) => l.etapa === etapa)])
  ) as Record<EtapaLead, typeof leads>;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Kanban</h1>
        <p className="text-gray-500 text-sm mt-1">{leads.length} lead(s) no funil</p>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUNAS.map((etapa) => {
          const colLeads = porEtapa[etapa];
          const valorTotal = colLeads.reduce((acc, l) => {
            return (
              acc +
              l.orcamentos
                .filter((o) => o.status !== "RECUSADO")
                .reduce((s, o) => s + Number(o.valorTotal), 0)
            );
          }, 0);

          return (
            <div key={etapa} className="flex-shrink-0 w-72">
              {/* Cabeçalho da coluna */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${ETAPA_CORES[etapa]}`}
                  >
                    {ETAPA_LABELS[etapa]}
                  </span>
                  <span className="text-xs text-gray-400 font-medium">
                    {colLeads.length}
                  </span>
                </div>
                {valorTotal > 0 && (
                  <span className="text-xs text-gray-400">
                    {formatarMoeda(valorTotal)}
                  </span>
                )}
              </div>

              {/* Cards */}
              <div className="space-y-2 min-h-16">
                {colLeads.map((lead) => {
                  const atrasado = diasDesde(lead.ultimoContatoEm) > 3;
                  const melhorOrc = lead.orcamentos.find(
                    (o) => o.status === "APROVADO" || o.status === "ENVIADO"
                  );

                  return (
                    <Link
                      key={lead.id}
                      href={`/leads/${lead.id}`}
                      className="block bg-white rounded-lg border border-gray-200 p-3 hover:shadow-sm hover:border-green-300 transition-all"
                    >
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {lead.nome}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {lead.vendedor.nome}
                      </p>
                      {melhorOrc && (
                        <p className="text-xs font-medium text-green-600 mt-1">
                          {formatarMoeda(Number(melhorOrc.valorTotal))}
                        </p>
                      )}
                      <div className="flex items-center justify-between mt-2">
                        {atrasado ? (
                          <span className="text-xs text-amber-600 font-medium">
                            {diasDesde(lead.ultimoContatoEm)}d sem contato
                          </span>
                        ) : (
                          <span className="text-xs text-gray-300">
                            {diasDesde(lead.ultimoContatoEm)}d
                          </span>
                        )}
                        {lead._count.followUps > 0 && (
                          <span className="text-xs bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">
                            {lead._count.followUps} FU
                          </span>
                        )}
                      </div>
                    </Link>
                  );
                })}

                {colLeads.length === 0 && (
                  <div className="border-2 border-dashed border-gray-200 rounded-lg h-16 flex items-center justify-center">
                    <p className="text-xs text-gray-300">Vazio</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
