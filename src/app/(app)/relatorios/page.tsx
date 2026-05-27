import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ORIGEM_LABELS, ETAPA_LABELS } from "@/types";
import { formatarMoeda } from "@/lib/utils";
import type { OrigemLead, EtapaLead } from "@prisma/client";

export default async function RelatoriosPage() {
  const session = await auth();
  const tenantId = session!.user.tenantId;

  const agora = new Date();
  const inicioMes = new Date(agora.getFullYear(), agora.getMonth(), 1);

  const [
    leadsPorOrigem,
    leadsPorEtapa,
    motivosPerda,
    vendedoresStats,
    pipelineValor,
  ] = await Promise.all([
    prisma.lead.groupBy({
      by: ["origem"],
      where: { tenantId },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
    }),

    prisma.lead.groupBy({
      by: ["etapa"],
      where: { tenantId, etapa: { notIn: ["FECHADO", "PERDIDO"] } },
      _count: { id: true },
    }),

    prisma.lead.groupBy({
      by: ["motivoPerda"],
      where: { tenantId, etapa: "PERDIDO", motivoPerda: { not: null } },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
      take: 5,
    }),

    prisma.user.findMany({
      where: { tenantId, ativo: true },
      include: {
        leads: {
          where: { tenantId },
          select: {
            etapa: true,
            orcamentos: {
              where: { status: "APROVADO", criadoEm: { gte: inicioMes } },
              select: { valorTotal: true },
            },
          },
        },
      },
    }),

    prisma.orcamento.groupBy({
      by: ["status"],
      where: { tenantId, status: { in: ["RASCUNHO", "ENVIADO", "EM_REVISAO", "APROVADO"] } },
      _sum: { valorTotal: true },
      _count: { id: true },
    }),
  ]);

  const totalLeads = leadsPorOrigem.reduce((acc, r) => acc + r._count.id, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Relatórios</h1>
        <p className="text-gray-500 text-sm mt-1">Visão analítica do seu pipeline</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leads por origem */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Leads por Origem</h2>
          <div className="space-y-3">
            {leadsPorOrigem.map((r) => {
              const pct = totalLeads > 0 ? (r._count.id / totalLeads) * 100 : 0;
              return (
                <div key={r.origem}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-700">
                      {ORIGEM_LABELS[r.origem as OrigemLead]}
                    </span>
                    <span className="text-gray-500 font-medium">{r._count.id}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {leadsPorOrigem.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">Sem dados</p>
            )}
          </div>
        </div>

        {/* Pipeline ativo */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Pipeline Ativo (leads)</h2>
          <div className="space-y-2">
            {leadsPorEtapa.map((r) => (
              <div key={r.etapa} className="flex items-center justify-between text-sm">
                <span className="text-gray-700">{ETAPA_LABELS[r.etapa as EtapaLead]}</span>
                <span className="font-medium text-gray-900">{r._count.id}</span>
              </div>
            ))}
            {leadsPorEtapa.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">Pipeline vazio</p>
            )}
          </div>
        </div>

        {/* Motivos de perda */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Principais Motivos de Perda</h2>
          <div className="space-y-2">
            {motivosPerda.map((r) => (
              <div key={r.motivoPerda} className="flex items-center justify-between text-sm">
                <span className="text-gray-700">{r.motivoPerda || "Sem motivo"}</span>
                <span className="font-medium text-gray-900">{r._count.id}</span>
              </div>
            ))}
            {motivosPerda.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">Nenhuma perda registrada</p>
            )}
          </div>
        </div>

        {/* Valor em pipeline por status */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Valor em Orçamentos</h2>
          <div className="space-y-2">
            {pipelineValor.map((r) => (
              <div key={r.status} className="flex items-center justify-between text-sm">
                <span className="text-gray-700">{r.status.replace(/_/g, " ")}</span>
                <span className="font-medium text-gray-900">
                  {formatarMoeda(Number(r._sum.valorTotal ?? 0))}
                  <span className="text-gray-400 font-normal ml-1">({r._count.id})</span>
                </span>
              </div>
            ))}
            {pipelineValor.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">Sem orçamentos</p>
            )}
          </div>
        </div>
      </div>

      {/* Performance dos vendedores */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Performance dos Vendedores (mês)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-600">Vendedor</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-600">Leads ativos</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-600">Fechados</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-600">Valor aprovado (mês)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {vendedoresStats.map((v) => {
                const ativos = v.leads.filter(
                  (l) => !["FECHADO", "PERDIDO"].includes(l.etapa)
                ).length;
                const fechados = v.leads.filter((l) => l.etapa === "FECHADO").length;
                const valorAprovado = v.leads.reduce(
                  (acc, l) =>
                    acc + l.orcamentos.reduce((s, o) => s + Number(o.valorTotal), 0),
                  0
                );

                return (
                  <tr key={v.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{v.nome}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{ativos}</td>
                    <td className="px-4 py-3 text-right text-gray-600">{fechados}</td>
                    <td className="px-4 py-3 text-right font-medium text-green-700">
                      {formatarMoeda(valorAprovado)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
