"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { atualizarStatusOrcamento } from "@/actions/orcamentos";
import { STATUS_ORCAMENTO_LABELS } from "@/types";
import type { StatusOrcamento } from "@prisma/client";

const TODOS_STATUS: StatusOrcamento[] = [
  "RASCUNHO",
  "ENVIADO",
  "EM_REVISAO",
  "APROVADO",
  "RECUSADO",
];

type Props = {
  orcamentoId: string;
  statusAtual: StatusOrcamento;
  perfil: string;
};

export function StatusOrcamentoSelector({ orcamentoId, statusAtual, perfil }: Props) {
  const [status, setStatus] = useState(statusAtual);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function salvar() {
    startTransition(async () => {
      const resultado = await atualizarStatusOrcamento(orcamentoId, status);
      if (resultado.erro) {
        toast.error(resultado.erro);
        return;
      }
      toast.success("Status atualizado!");
      router.refresh();
    });
  }

  return (
    <div className="flex gap-3 flex-wrap items-center">
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value as StatusOrcamento)}
        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
      >
        {TODOS_STATUS.map((s) => (
          <option key={s} value={s}>
            {STATUS_ORCAMENTO_LABELS[s]}
          </option>
        ))}
      </select>
      <button
        onClick={salvar}
        disabled={pending || status === statusAtual}
        className="flex items-center gap-2 px-4 py-2 bg-gray-900 hover:bg-gray-700 disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-medium rounded-lg transition-colors"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Salvar
      </button>
    </div>
  );
}
