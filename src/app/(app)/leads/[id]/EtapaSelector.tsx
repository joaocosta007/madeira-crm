"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { moverLead } from "@/actions/leads";
import { ETAPA_LABELS } from "@/types";
import type { EtapaLead } from "@prisma/client";

const ETAPAS: EtapaLead[] = [
  "NOVO_CONTATO",
  "ORCAMENTO_ENVIADO",
  "EM_NEGOCIACAO",
  "AGUARDANDO_APROVACAO",
  "FECHADO",
  "PERDIDO",
];

type Props = {
  leadId: string;
  etapaAtual: EtapaLead;
  perfil: string;
  leadVendedorId: string;
  userId: string;
};

export function EtapaSelector({ leadId, etapaAtual, perfil, leadVendedorId, userId }: Props) {
  const [etapa, setEtapa] = useState(etapaAtual);
  const [motivoPerda, setMotivoPerda] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const podeEditar = perfil === "ADMIN" || leadVendedorId === userId;

  if (!podeEditar) {
    return (
      <p className="text-sm text-gray-500">
        Somente o vendedor responsável pode alterar a etapa.
      </p>
    );
  }

  function salvar() {
    startTransition(async () => {
      const resultado = await moverLead({
        leadId,
        etapa,
        ...(etapa === "PERDIDO" && motivoPerda ? { motivoPerda } : {}),
      });
      if (resultado.erro) {
        toast.error(resultado.erro);
        return;
      }
      toast.success("Etapa atualizada!");
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      <select
        value={etapa}
        onChange={(e) => setEtapa(e.target.value as EtapaLead)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
      >
        {ETAPAS.map((e) => (
          <option key={e} value={e}>
            {ETAPA_LABELS[e]}
          </option>
        ))}
      </select>

      {etapa === "PERDIDO" && (
        <input
          value={motivoPerda}
          onChange={(e) => setMotivoPerda(e.target.value)}
          placeholder="Motivo da perda (opcional)"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        />
      )}

      <button
        onClick={salvar}
        disabled={pending || etapa === etapaAtual}
        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-900 hover:bg-gray-700 disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-medium rounded-lg transition-colors"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Salvar etapa
      </button>
    </div>
  );
}
