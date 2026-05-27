import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  ETAPA_LABELS,
  ETAPA_CORES,
  TIPO_LEAD_LABELS,
  ORIGEM_LABELS,
} from "@/types";
import { formatarData, diasDesde } from "@/lib/utils";
import Link from "next/link";
import { Users, Plus } from "lucide-react";
import { NovoLeadModal } from "./NovoLeadModal";
import type { EtapaLead, OrigemLead } from "@prisma/client";

type SearchParams = Promise<{
  etapa?: string;
  busca?: string;
}>;

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await auth();
  const tenantId = session!.user.tenantId;
  const userId = session!.user.id;
  const perfil = session!.user.perfil;

  const { etapa, busca } = await searchParams;

  const whereBase = perfil === "VENDEDOR" ? { tenantId, vendedorId: userId } : { tenantId };

  const leads = await prisma.lead.findMany({
    where: {
      ...whereBase,
      ...(etapa ? { etapa: etapa as EtapaLead } : {}),
      ...(busca
        ? {
            OR: [
              { nome: { contains: busca, mode: "insensitive" } },
              { cidade: { contains: busca, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      vendedor: { select: { id: true, nome: true } },
      _count: { select: { orcamentos: true, followUps: true } },
    },
    orderBy: { ultimoContatoEm: "desc" },
  });

  const vendedores =
    perfil === "ADMIN"
      ? await prisma.user.findMany({
          where: { tenantId, ativo: true },
          select: { id: true, nome: true },
          orderBy: { nome: "asc" },
        })
      : [];

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Clientes / Leads</h1>
          <p className="text-gray-500 text-sm mt-1">{leads.length} registro(s)</p>
        </div>
        <NovoLeadModal vendedores={vendedores} perfil={perfil} userId={userId} />
      </div>

      {/* Filtros */}
      <form method="GET" className="flex flex-wrap gap-3">
        <input
          name="busca"
          defaultValue={busca ?? ""}
          placeholder="Buscar por nome ou cidade..."
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 w-64"
        />
        <select
          name="etapa"
          defaultValue={etapa ?? ""}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="">Todas as etapas</option>
          {(Object.keys(ETAPA_LABELS) as EtapaLead[]).map((e) => (
            <option key={e} value={e}>
              {ETAPA_LABELS[e]}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="px-4 py-2 bg-gray-900 text-white text-sm rounded-lg hover:bg-gray-700 transition-colors"
        >
          Filtrar
        </button>
        {(etapa || busca) && (
          <Link
            href="/leads"
            className="px-4 py-2 text-sm text-gray-500 hover:text-gray-900 transition-colors"
          >
            Limpar
          </Link>
        )}
      </form>

      {/* Tabela */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {leads.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Users className="h-10 w-10 text-gray-300 mb-3" />
            <p className="text-gray-500 font-medium">Nenhum lead encontrado</p>
            <p className="text-gray-400 text-sm mt-1">
              Ajuste os filtros ou cadastre um novo lead.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Nome</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600">Etapa</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 hidden sm:table-cell">Tipo</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 hidden md:table-cell">Origem</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 hidden lg:table-cell">Vendedor</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 hidden lg:table-cell">Último contato</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-600">Orç.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <Link
                        href={`/leads/${lead.id}`}
                        className="font-medium text-gray-900 hover:text-green-600"
                      >
                        {lead.nome}
                      </Link>
                      {lead.cidade && (
                        <p className="text-xs text-gray-400">{lead.cidade}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${ETAPA_CORES[lead.etapa]}`}
                      >
                        {ETAPA_LABELS[lead.etapa]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">
                      {TIPO_LEAD_LABELS[lead.tipo]}
                    </td>
                    <td className="px-4 py-3 text-gray-600 hidden md:table-cell">
                      {ORIGEM_LABELS[lead.origem as OrigemLead]}
                    </td>
                    <td className="px-4 py-3 text-gray-600 hidden lg:table-cell">
                      {lead.vendedor.nome}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span
                        className={
                          diasDesde(lead.ultimoContatoEm) > 3
                            ? "text-amber-600 font-medium"
                            : "text-gray-500"
                        }
                      >
                        {formatarData(lead.ultimoContatoEm)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-500">
                      {lead._count.orcamentos}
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
