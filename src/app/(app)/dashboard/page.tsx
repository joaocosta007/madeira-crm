import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatarMoeda, diasDesde, formatarDataHora } from "@/lib/utils";
import {
  Users,
  FileText,
  TrendingUp,
  Clock,
  AlertTriangle,
  Trophy,
} from "lucide-react";
import { TIPO_FOLLOWUP_LABELS } from "@/types";
import type { TipoFollowUp } from "@/types";
import Link from "next/link";

// ─── Tipos locais para as queries ────────────────────────────────────────────

type FollowUpHoje = {
  id: string;
  tipo: TipoFollowUp;
  dataHora: Date;
  lead: { id: string; nome: string; telefone: string | null };
  vendedor: { id: string; nome: string };
};

type LeadSemInteracao = {
  id: string;
  nome: string;
  ultimoContatoEm: Date;
  vendedor: { id: string; nome: string };
};

type VendedorRanking = {
  id: string;
  nome: string;
  leads: { orcamentos: { valorTotal: unknown }[] }[];
};

// ─────────────────────────────────────────────────────────────────────────────

async function buscarMetricas(tenantId: string, userId: string, perfil: string) {
  const agora = new Date();
  const inicioMes = new Date(agora.getFullYear(), agora.getMonth(), 1);
  const fimMes = new Date(agora.getFullYear(), agora.getMonth() + 1, 0);

  const filtroLead =
    perfil === "VENDEDOR"
      ? { tenantId, vendedorId: userId, etapa: { notIn: ["FECHADO", "PERDIDO"] as never[] } }
      : { tenantId, etapa: { notIn: ["FECHADO", "PERDIDO"] as never[] } };

  const [
    totalLeadsAbertos,
    orcamentosAbertos,
    leadsFechadosMes,
    totalLeadsMes,
    followUpsHoje,
    leadsSemInteracao,
    rankingRaw,
  ] = await Promise.all([
    prisma.lead.count({ where: filtroLead }),

    prisma.orcamento.findMany({
      where: {
        tenantId,
        status: { in: ["RASCUNHO", "ENVIADO", "EM_REVISAO"] },
        ...(perfil === "VENDEDOR" ? { lead: { vendedorId: userId } } : {}),
      },
      select: { valorTotal: true },
    }),

    prisma.lead.count({
      where: {
        tenantId,
        etapa: "FECHADO",
        ultimoContatoEm: { gte: inicioMes, lte: fimMes },
        ...(perfil === "VENDEDOR" ? { vendedorId: userId } : {}),
      },
    }),

    prisma.lead.count({
      where: {
        tenantId,
        criadoEm: { gte: inicioMes, lte: fimMes },
        ...(perfil === "VENDEDOR" ? { vendedorId: userId } : {}),
      },
    }),

    prisma.followUp.findMany({
      where: {
        tenantId,
        concluido: false,
        dataHora: {
          gte: new Date(agora.getFullYear(), agora.getMonth(), agora.getDate()),
          lt: new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1),
        },
        ...(perfil === "VENDEDOR" ? { vendedorId: userId } : {}),
      },
      include: {
        lead: { select: { id: true, nome: true, telefone: true } },
        vendedor: { select: { id: true, nome: true } },
      },
      orderBy: { dataHora: "asc" },
    }),

    prisma.lead.findMany({
      where: {
        tenantId,
        etapa: { notIn: ["FECHADO", "PERDIDO"] },
        ultimoContatoEm: {
          lt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        },
        ...(perfil === "VENDEDOR" ? { vendedorId: userId } : {}),
      },
      include: {
        vendedor: { select: { id: true, nome: true } },
      },
      orderBy: { ultimoContatoEm: "asc" },
      take: 5,
    }),

    perfil === "ADMIN"
      ? prisma.user.findMany({
          where: { tenantId, ativo: true },
          include: {
            leads: {
              where: {
                etapa: "FECHADO",
                ultimoContatoEm: { gte: inicioMes, lte: fimMes },
              },
              include: {
                orcamentos: {
                  select: { valorTotal: true },
                  where: { status: "APROVADO" },
                },
              },
            },
          },
        })
      : Promise.resolve([] as VendedorRanking[]),
  ]);

  const valorOrcamentos = orcamentosAbertos.reduce(
    (acc: number, o: { valorTotal: unknown }) => acc + Number(o.valorTotal),
    0
  );

  const taxaConversao =
    totalLeadsMes > 0 ? (leadsFechadosMes / totalLeadsMes) * 100 : 0;

  const rankingVendedores = (rankingRaw as VendedorRanking[])
    .map((v) => ({
      vendedor: { id: v.id, nome: v.nome },
      fechamentos: v.leads.length,
      valorTotal: v.leads.reduce(
        (acc, l) =>
          acc + l.orcamentos.reduce((a, o) => a + Number(o.valorTotal), 0),
        0
      ),
    }))
    .sort((a, b) => b.fechamentos - a.fechamentos);

  return {
    totalLeadsAbertos,
    valorOrcamentosAbertos: valorOrcamentos,
    taxaConversaoMes: taxaConversao,
    followUpsHoje: followUpsHoje as FollowUpHoje[],
    leadsSemInteracao: leadsSemInteracao as LeadSemInteracao[],
    rankingVendedores,
  };
}

export default async function DashboardPage() {
  const session = await auth();
  const tenantId = session!.user.tenantId;
  const userId = session!.user.id;
  const perfil = session!.user.perfil;

  const metricas = await buscarMetricas(tenantId, userId, perfil);

  return (
    <div className="space-y-6">
      {/* Título */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">
          Visão geral do seu funil de vendas
        </p>
      </div>

      {/* Cards de métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500 font-medium">Leads Abertos</p>
            <div className="bg-blue-50 p-2 rounded-lg">
              <Users className="h-4 w-4 text-blue-500" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {metricas.totalLeadsAbertos}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500 font-medium">
              Orçamentos Abertos
            </p>
            <div className="bg-yellow-50 p-2 rounded-lg">
              <FileText className="h-4 w-4 text-yellow-500" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {formatarMoeda(metricas.valorOrcamentosAbertos)}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500 font-medium">
              Conversão do Mês
            </p>
            <div className="bg-green-50 p-2 rounded-lg">
              <TrendingUp className="h-4 w-4 text-green-500" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {metricas.taxaConversaoMes.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Follow-ups + alertas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Follow-ups de hoje */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="flex items-center gap-2 p-5 border-b border-gray-100">
            <Clock className="h-4 w-4 text-green-500" />
            <h2 className="font-semibold text-gray-900">Follow-ups de Hoje</h2>
            <span className="ml-auto bg-green-100 text-green-700 text-xs font-medium px-2 py-0.5 rounded-full">
              {metricas.followUpsHoje.length}
            </span>
          </div>

          <div className="divide-y divide-gray-50 max-h-72 overflow-y-auto">
            {metricas.followUpsHoje.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">
                Nenhum follow-up agendado para hoje 🎉
              </p>
            ) : (
              metricas.followUpsHoje.map((fu) => (
                <Link
                  key={fu.id}
                  href={`/leads/${fu.lead.id}`}
                  className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {fu.lead.nome}
                    </p>
                    <p className="text-xs text-gray-500">
                      {TIPO_FOLLOWUP_LABELS[fu.tipo]} — {fu.vendedor.nome}
                    </p>
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">
                    {formatarDataHora(fu.dataHora).split(" ")[1]}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Leads sem interação */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="flex items-center gap-2 p-5 border-b border-gray-100">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <h2 className="font-semibold text-gray-900">
              Sem Interação +3 dias
            </h2>
            <span className="ml-auto bg-amber-100 text-amber-700 text-xs font-medium px-2 py-0.5 rounded-full">
              {metricas.leadsSemInteracao.length}
            </span>
          </div>

          <div className="divide-y divide-gray-50 max-h-72 overflow-y-auto">
            {metricas.leadsSemInteracao.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">
                Todos os leads foram contactados recentemente ✅
              </p>
            ) : (
              metricas.leadsSemInteracao.map((lead) => (
                <Link
                  key={lead.id}
                  href={`/leads/${lead.id}`}
                  className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {lead.nome}
                    </p>
                    <p className="text-xs text-gray-500">
                      {lead.vendedor.nome}
                    </p>
                  </div>
                  <span className="text-xs text-amber-600 font-medium flex-shrink-0">
                    {diasDesde(lead.ultimoContatoEm)}d atrás
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Ranking de vendedores (só ADMIN) */}
      {perfil === "ADMIN" && metricas.rankingVendedores.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="flex items-center gap-2 p-5 border-b border-gray-100">
            <Trophy className="h-4 w-4 text-yellow-500" />
            <h2 className="font-semibold text-gray-900">
              Ranking de Vendedores —{" "}
              {new Date().toLocaleString("pt-BR", { month: "long" })}
            </h2>
          </div>

          <div className="p-5 space-y-3">
            {metricas.rankingVendedores.map((item, i) => (
              <div key={item.vendedor.id} className="flex items-center gap-3">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                    i === 0
                      ? "bg-yellow-100 text-yellow-700"
                      : i === 1
                      ? "bg-gray-100 text-gray-600"
                      : "bg-orange-50 text-orange-700"
                  }`}
                >
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900 truncate">
                      {item.vendedor.nome}
                    </span>
                    <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                      {item.fechamentos} fechamentos •{" "}
                      {formatarMoeda(item.valorTotal)}
                    </span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500 rounded-full"
                      style={{
                        width: `${
                          metricas.rankingVendedores[0].fechamentos > 0
                            ? (item.fechamentos /
                                metricas.rankingVendedores[0].fechamentos) *
                              100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
