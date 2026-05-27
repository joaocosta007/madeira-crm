import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { STATUS_ORCAMENTO_LABELS } from "@/types";
import { formatarData, formatarMoeda } from "@/lib/utils";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StatusOrcamentoSelector } from "./StatusOrcamentoSelector";
import type { StatusOrcamento } from "@prisma/client";

type Props = { params: Promise<{ id: string }> };

const STATUS_CORES: Record<StatusOrcamento, string> = {
  RASCUNHO: "bg-gray-100 text-gray-700",
  ENVIADO: "bg-blue-100 text-blue-700",
  EM_REVISAO: "bg-yellow-100 text-yellow-700",
  APROVADO: "bg-green-100 text-green-700",
  RECUSADO: "bg-red-100 text-red-700",
};

export default async function OrcamentoDetailPage({ params }: Props) {
  const { id } = await params;
  const session = await auth();
  const tenantId = session!.user.tenantId;

  const orc = await prisma.orcamento.findFirst({
    where: { id, tenantId },
    include: {
      itens: true,
      lead: {
        select: {
          id: true,
          nome: true,
          vendedor: { select: { id: true, nome: true } },
        },
      },
    },
  });

  if (!orc) notFound();

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Cabeçalho */}
      <div className="flex items-center gap-4">
        <Link href="/orcamentos" className="text-gray-400 hover:text-gray-700 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Orçamento #{orc.numero}</h1>
          <p className="text-sm text-gray-500">
            Cliente:{" "}
            <Link href={`/leads/${orc.lead.id}`} className="text-green-600 hover:underline">
              {orc.lead.nome}
            </Link>
            {" · "}Vendedor: {orc.lead.vendedor.nome}
          </p>
        </div>
        <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${STATUS_CORES[orc.status]}`}>
          {STATUS_ORCAMENTO_LABELS[orc.status]}
        </span>
      </div>

      {/* Dados gerais */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
        <div>
          <p className="text-gray-400 mb-0.5">Criado em</p>
          <p className="font-medium text-gray-800">{formatarData(orc.criadoEm)}</p>
        </div>
        <div>
          <p className="text-gray-400 mb-0.5">Validade</p>
          <p className="font-medium text-gray-800">
            {orc.prazoValidade ? formatarData(orc.prazoValidade) : "—"}
          </p>
        </div>
        <div>
          <p className="text-gray-400 mb-0.5">Pagamento</p>
          <p className="font-medium text-gray-800">{orc.condicaoPagamento || "—"}</p>
        </div>
      </div>

      {/* Itens */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Itens</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-600">Descrição</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 hidden sm:table-cell">Espécie</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-600">Volume</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600">Un.</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-600">Vl. Unit.</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-600">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orc.itens.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-800">{item.descricao}</td>
                  <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">{item.especie || "—"}</td>
                  <td className="px-4 py-3 text-right text-gray-800">{Number(item.volume).toFixed(3)}</td>
                  <td className="px-4 py-3 text-gray-500">{item.unidade}</td>
                  <td className="px-4 py-3 text-right text-gray-800">
                    {formatarMoeda(Number(item.valorUnitario))}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">
                    {formatarMoeda(Number(item.valorTotal))}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t-2 border-gray-200">
              <tr>
                <td colSpan={5} className="px-4 py-3 text-right font-semibold text-gray-700">
                  Total
                </td>
                <td className="px-4 py-3 text-right font-bold text-gray-900 text-base">
                  {formatarMoeda(Number(orc.valorTotal))}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Observações */}
      {orc.observacoes && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900 mb-2">Observações</h2>
          <p className="text-sm text-gray-600 whitespace-pre-wrap">{orc.observacoes}</p>
        </div>
      )}

      {/* Alterar status */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-900 mb-3">Alterar status</h2>
        <StatusOrcamentoSelector
          orcamentoId={orc.id}
          statusAtual={orc.status}
          perfil={session!.user.perfil}
        />
      </div>
    </div>
  );
}
