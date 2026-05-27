"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { registrarInteracao } from "@/actions/leads";
import type { TipoInteracao } from "@prisma/client";

const TIPOS: { value: TipoInteracao; label: string }[] = [
  { value: "NOTA", label: "Nota" },
  { value: "LIGACAO", label: "Ligação" },
  { value: "WHATSAPP", label: "WhatsApp" },
  { value: "VISITA", label: "Visita" },
];

export function RegistrarInteracaoForm({ leadId }: { leadId: string }) {
  const [tipo, setTipo] = useState<TipoInteracao>("NOTA");
  const [conteudo, setConteudo] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function enviar() {
    if (!conteudo.trim()) {
      toast.error("Digite o conteúdo da interação.");
      return;
    }
    startTransition(async () => {
      const resultado = await registrarInteracao({ leadId, tipo, conteudo });
      if (resultado.erro) {
        toast.error(resultado.erro);
        return;
      }
      toast.success("Interação registrada!");
      setConteudo("");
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
      <textarea
        value={conteudo}
        onChange={(e) => setConteudo(e.target.value)}
        rows={3}
        placeholder="Descreva o que foi discutido..."
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
      />
      <button
        onClick={enviar}
        disabled={pending}
        className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white text-sm font-medium rounded-lg transition-colors"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Registrar
      </button>
    </div>
  );
}
