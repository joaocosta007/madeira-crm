"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { criarFollowUp } from "@/actions/leads";
import type { TipoFollowUp } from "@prisma/client";

const TIPOS: { value: TipoFollowUp; label: string }[] = [
  { value: "LIGACAO", label: "Ligação" },
  { value: "WHATSAPP", label: "WhatsApp" },
  { value: "VISITA", label: "Visita" },
];

export function AgendarFollowUpForm({ leadId }: { leadId: string }) {
  const [tipo, setTipo] = useState<TipoFollowUp>("LIGACAO");
  const [dataHora, setDataHora] = useState("");
  const [nota, setNota] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function enviar() {
    if (!dataHora) {
      toast.error("Informe a data e hora do follow-up.");
      return;
    }
    startTransition(async () => {
      const resultado = await criarFollowUp({ leadId, tipo, dataHora, nota: nota || undefined });
      if (resultado.erro) {
        toast.error(resultado.erro);
        return;
      }
      toast.success("Follow-up agendado!");
      setDataHora("");
      setNota("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2 flex-wrap">
        {TIPOS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setTipo(t.value)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              tipo === t.value
                ? "bg-gray-900 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <input
        type="datetime-local"
        value={dataHora}
        onChange={(e) => setDataHora(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
      />
      <input
        value={nota}
        onChange={(e) => setNota(e.target.value)}
        placeholder="Observação (opcional)"
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
      />
      <button
        onClick={enviar}
        disabled={pending}
        className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white text-sm font-medium rounded-lg transition-colors"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Agendar
      </button>
    </div>
  );
}
