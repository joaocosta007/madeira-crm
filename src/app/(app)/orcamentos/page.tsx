import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { STATUS_ORCAMENTO_LABELS } from "@/types";
import { formatarData, formatarMoeda } from "@/lib/utils";
import Link from "next/link";
import { FileText } from "lucide-react";
import type { StatusOrcamento } from "@prisma/client";

type SearchParams = Promise<{ status?: string }>;

const STATUS_CORES: Record<StatusOrcamento, string> = {
  RASCUNHO: "bg-gray-100 text-gray-700",
  ENVIADO: "bg-blue-100 text-blue-700",
  EM_REVISAO: "bg-yellow-100 text-yellow-700",
  APROVADO: "bg-green-100 text-green-700",
  RECUSADO: "bg-red-100 text-red-700",
};

export default async function OrcamentosPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await auth();
  const tenantId = session!.user.tenantId;
  const userId = session!.user.id;
  const perfil = session!.user.perfil;

  const { status } = await searchParams;

  const orcamentos = await prisma.orcamento.findMany({
    where: {
      tenantId,
      ...(perfil === "VENDEDOR" ? { lead: { vendedorId: userId } } : {}),
      ...(status ? { status: status as StatusOrcamento } : {}),
    },
    include: {
      lead: {
        select: {
          id: true,
          nome: true,
          vendedor: { select: { id: true, nome: true } },
        },
      },
      _count: { select: { itens: true } },
    },
    orderBy: { criadoEm: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orçamentos</h1>
          <p className="text-gray-500 text-sm mt-1">{orcamentos.length} registro(s)</p>
        </div>
      </div>

      {/* Filtro por status */}
      <form method="GET" className="flex flex-wrap gap-2">
        {([null, ...Object.keys(STATUS_ORCAMENTO_LABELS)] as (StatusOrcamento | null)[]).map((s) => (
          <Link
            key={s ?? "todos"}
            href={s ? `/orcamentos?status=${s}` : "/orcamentos"}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              (status ?? null) === s
                ? "bg-gray-900 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {s ? STATUS_ORCAMENTO_LABELS[s] : "Todos"}
          </Link>
        ))}
      </form>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {orcamentos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <FileText className="h-10 w-10 text-gray-300 mb-3" />
            <p className="text-gray-500 font-medium">Nenhum orçamento encontrado</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Nº</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Cliente</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 hidden md:table-cell">Valor</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 hidden lg:table-cell">Itens</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 hidden lg:table-cell">Validade</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 hidden md:table-cell">Criado em</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orcamentos.map((orc) => (
                  <tr key={orc.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900">
                      <Link href={`/orcamentos/${orc.id}`} className="hover:text-green-600">
                        #{orc.numero}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/leads/${orc.lead.id}`} className="text-gray-900 hover:text-green-600">
                        {orc.lead.nome}
                      </Link>
                      <p className="text-xs text-gray-400">{orc.lead.vendedor.nome}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_CORES[orc.status]}`}>
                        {STATUS_ORCAMENTO_LABELS[orc.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900 hidden md:table-cell">
                      {formatarMoeda(Number(orc.valorTotal))}
                    </td>
                    <td className="px-4 py-3 text-gray-500 hidden lg:table-cell">
                      {orc._count.itens}
                    </td>
                    <td className="px-4 py-3 text-gray-500 hidden lg:table-cell">
                      {orc.prazoValidade ? formatarData(orc.prazoValidade) : "—"}
                    </td>
                    <td className="px-4 py-3 text-gray-500 hidden md:table-cell">
                      {formatarData(orc.criadoEm)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
