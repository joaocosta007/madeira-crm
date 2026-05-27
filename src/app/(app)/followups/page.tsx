import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TIPO_FOLLOWUP_LABELS } from "@/types";
import { formatarDataHora } from "@/lib/utils";
import Link from "next/link";
import { CalendarClock } from "lucide-react";
import { ConcluirFollowUpBtn } from "./ConcluirFollowUpBtn";

type SearchParams = Promise<{ concluido?: string }>;

export default async function FollowUpsPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await auth();
  const tenantId = session!.user.tenantId;
  const userId = session!.user.id;
  const perfil = session!.user.perfil;

  const { concluido } = await searchParams;
  const mostraConcluidos = concluido === "1";

  const followUps = await prisma.followUp.findMany({
    where: {
      tenantId,
      concluido: mostraConcluidos,
      ...(perfil === "VENDEDOR" ? { vendedorId: userId } : {}),
    },
    include: {
      lead: { select: { id: true, nome: true, telefone: true } },
      vendedor: { select: { id: true, nome: true } },
    },
    orderBy: { dataHora: mostraConcluidos ? "desc" : "asc" },
  });

  const agora = new Date();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Follow-ups</h1>
        <p className="text-gray-500 text-sm mt-1">{followUps.length} registro(s)</p>
      </div>

      <div className="flex gap-2">
        <Link
          href="/followups"
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            !mostraConcluidos ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Pendentes
        </Link>
        <Link
          href="/followups?concluido=1"
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            mostraConcluidos ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Concluídos
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {followUps.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <CalendarClock className="h-10 w-10 text-gray-300 mb-3" />
            <p className="text-gray-500 font-medium">
              Nenhum follow-up {mostraConcluidos ? "concluído" : "pendente"}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {followUps.map((fu) => {
              const atrasado = !mostraConcluidos && fu.dataHora < agora;

              return (
                <div key={fu.id} className="flex items-center gap-4 px-5 py-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          atrasado
                            ? "bg-red-100 text-red-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {TIPO_FOLLOWUP_LABELS[fu.tipo]}
                      </span>
                      {atrasado && (
                        <span className="text-xs text-red-500 font-medium">Atrasado</span>
                      )}
                    </div>
                    <Link
                      href={`/leads/${fu.lead.id}`}
                      className="text-sm font-medium text-gray-900 hover:text-green-600 mt-1 block truncate"
                    >
                      {fu.lead.nome}
                    </Link>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {formatarDataHora(fu.dataHora)} · {fu.vendedor.nome}
                    </p>
                    {fu.nota && (
                      <p className="text-xs text-gray-500 mt-1 italic">{fu.nota}</p>
                    )}
                  </div>

                  {!mostraConcluidos && (
                    <ConcluirFollowUpBtn followUpId={fu.id} />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
