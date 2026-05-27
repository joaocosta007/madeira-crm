"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Loader2 } from "lucide-react";
import { concluirFollowUp } from "@/actions/leads";

export function ConcluirFollowUpBtn({ followUpId }: { followUpId: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function concluir() {
    startTransition(async () => {
      const resultado = await concluirFollowUp(followUpId);
      if (resultado.erro) {
        toast.error(resultado.erro);
        return;
      }
      toast.success("Follow-up concluído!");
      router.refresh();
    });
  }

  return (
    <button
      onClick={concluir}
      disabled={pending}
      title="Marcar como concluído"
      className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-green-50 hover:bg-green-100 disabled:opacity-50 text-green-700 text-xs font-medium rounded-lg transition-colors"
    >
      {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
      Concluir
    </button>
  );
}
