import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import {
  ETAPA_LABELS,
  ETAPA_CORES,
  TIPO_LEAD_LABELS,
  ORIGEM_LABELS,
  TIPO_INTERACAO_LABELS,
  TIPO_FOLLOWUP_LABELS,
  STATUS_ORCAMENTO_LABELS,
} from "@/types";
import {
  formatarData,
  formatarDataHora,
  formatarMoeda,
  formatarWhatsApp,
} from "@/lib/utils";
import Link from "next/link";
import {
  ArrowLeft,
  Phone,
  MapPin,
  Calendar,
  FileText,
} from "lucide-react";
import { EtapaSelector } from "./EtapaSelector";
import { RegistrarInteracaoForm } from "./RegistrarInteracaoForm";
import { AgendarFollowUpForm } from "./AgendarFollowUpForm";

type Props = { params: Promise<{ id: string }> };

export default async function LeadDetailPage({ params }: Props) {
  const { id } = await params;
  const session = await auth();
  const tenantId = session!.user.tenantId;

  const lead = await prisma.lead.findFirst({
    where: { id, tenantId },
    include: {
      vendedor: { select: { id: true, nome: true, email: true } },
      orcamentos: {
        include: { itens: true },
        orderBy: { criadoEm: "desc" },
      },
      interacoes: {
        include: { vendedor: { select: { id: true, nome: true } } },
        orderBy: { criadoEm: "desc" },
      },
      followUps: {
        include: { vendedor: { select: { id: true, nome: true } } },
        orderBy: { dataHora: "asc" },
        where: { concluido: false },
      },
    },
  });

  if (!lead) notFound();

  const statusCores: Record<string, string> = {
    RASCUNHO: "bg-gray-100 text-gray-700",
    ENVIADO: "bg-blue-100 text-blue-700",
    EM_REVISAO: "bg-yellow-100 text-yellow-700",
    APROVADO: "bg-green-100 text-green-700",
    RECUSADO: "bg-red-100 text-red-700",
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Voltar + título */}
      <div className="flex items-center gap-4">
        <Link
          href="/leads"
          className="text-gray-400 hover:text-gray-700 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-gray-900 truncate">{lead.nome}</h1>
          <p className="text-sm text-gray-500">{TIPO_LEAD_LABELS[lead.tipo]}</p>
        </div>
        <span
          className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${ETAPA_CORES[lead.etapa]}`}
        >
          {ETAPA_LABELS[lead.etapa]}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Coluna esquerda: dados + etapa */}
        <div className="space-y-4">
          {/* Dados do lead */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
            <h2 className="font-semibold text-gray-900">Informações</h2>

            {lead.telefone && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Phone className="h-4 w-4 text-gray-400 flex-shrink-0" />
                <a
                  href={formatarWhatsApp(lead.telefone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-green-600"
                >
                  {lead.telefone}
                </a>
              </div>
            )}

            {lead.cidade && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0" />
                {lead.cidade}
              </div>
            )}

            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="h-4 w-4 text-gray-400 flex-shrink-0" />
              Criado em {formatarData(lead.criadoEm)}
            </div>

            <div className="pt-1 border-t border-gray-100 text-sm space-y-1">
              <p className="text-gray-500">
                Origem: <span className="text-gray-700">{ORIGEM_LABELS[lead.origem]}</span>
              </p>
              <p className="text-gray-500">
                Vendedor: <span className="text-gray-700">{lead.vendedor.nome}</span>
              </p>
            </div>
          </div>

          {/* Mover etapa */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="font-semibold text-gray-900 mb-3">Mover etapa</h2>
            <EtapaSelector
              leadId={lead.id}
              etapaAtual={lead.etapa}
              perfil={session!.user.perfil}
              leadVendedorId={lead.vendedorId}
              userId={session!.user.id}
            />
          </div>

          {/* Follow-ups pendentes */}
          {lead.followUps.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h2 className="font-semibold text-gray-900 mb-3">
                Follow-ups pendentes
              </h2>
              <div className="space-y-2">
                {lead.followUps.map((fu) => (
                  <div
                    key={fu.id}
                    className="text-sm border border-gray-100 rounded-lg p-3"
                  >
                    <p className="font-medium text-gray-800">
                      {TIPO_FOLLOWUP_LABELS[fu.tipo]}
                    </p>
                    <p className="text-gray-500 text-xs mt-0.5">
                      {formatarDataHora(fu.dataHora)}
                    </p>
                    {fu.nota && (
                      <p className="text-gray-600 text-xs mt-1">{fu.nota}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Coluna direita: timeline + orçamentos + ações */}
        <div className="lg:col-span-2 space-y-6">
          {/* Orçamentos */}
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="flex items-center gap-2 p-5 border-b border-gray-100">
              <FileText className="h-4 w-4 text-gray-400" />
              <h2 className="font-semibold text-gray-900">Orçamentos</h2>
              <span className="ml-auto text-xs text-gray-400">
                {lead.orcamentos.length} total
              </span>
            </div>
            {lead.orcamentos.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6">
                Nenhum orçamento ainda.
              </p>
            ) : (
              <div className="divide-y divide-gray-50">
                {lead.orcamentos.map((orc) => (
                  <Link
                    key={orc.id}
                    href={`/orcamentos/${orc.id}`}
                    className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Orç. #{orc.numero}
                      </p>
                      <p className="text-xs text-gray-400">
                        {orc.itens.length} iten(s) — {formatarData(orc.criadoEm)}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${statusCores[orc.status]}`}
                      >
                        {STATUS_ORCAMENTO_LABELS[orc.status]}
                      </span>
                      <p className="text-sm font-semibold text-gray-900 mt-0.5">
                        {formatarMoeda(Number(orc.valorTotal))}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Agendar follow-up */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Agendar Follow-up</h2>
            <AgendarFollowUpForm leadId={lead.id} />
          </div>

          {/* Registrar interação */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Registrar Interação</h2>
            <RegistrarInteracaoForm leadId={lead.id} />
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="p-5 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Timeline</h2>
            </div>
            {lead.interacoes.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6">
                Nenhuma interação registrada ainda.
              </p>
            ) : (
              <div className="divide-y divide-gray-50">
                {lead.interacoes.map((int) => (
                  <div key={int.id} className="px-5 py-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {TIPO_INTERACAO_LABELS[int.tipo]}
                      </span>
                      <span className="text-xs text-gray-400">
                        {formatarDataHora(int.criadoEm)} — {int.vendedor.nome}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">
                      {int.conteudo}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
