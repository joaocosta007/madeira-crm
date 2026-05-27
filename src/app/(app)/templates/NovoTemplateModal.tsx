"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, X, Loader2 } from "lucide-react";
import { salvarTemplate } from "@/actions/configuracoes";

export function NovoTemplateModal() {
  const [aberto, setAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function fechar() {
    setAberto(false);
    setNome("");
    setMensagem("");
  }

  function salvar() {
    if (!nome.trim() || !mensagem.trim()) {
      toast.error("Preencha nome e mensagem.");
      return;
    }
    startTransition(async () => {
      const resultado = await salvarTemplate(null, { nome, mensagem });
      if (resultado.erro) {
        toast.error(resultado.erro);
        return;
      }
      toast.success("Template criado!");
      fechar();
      router.refresh();
    });
  }

  return (
    <>
      <button
        onClick={() => setAberto(true)}
        className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white text-sm font-medium rounded-lg transition-colors"
      >
        <Plus className="h-4 w-4" />
        Novo Template
      </button>

      {aberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Novo Template</h2>
              <button onClick={fechar} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
                <input
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Ex: Envio de orçamento"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mensagem *{" "}
                  <span className="text-gray-400 font-normal">
                    ({"{nome}"}, {"{orcamento}"}, {"{valor}"}, {"{validade}"})
                  </span>
                </label>
                <textarea
                  value={mensagem}
                  onChange={(e) => setMensagem(e.target.value)}
                  rows={5}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                  placeholder="Olá {nome}, segue orçamento #{orcamento}..."
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={fechar}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={salvar}
                  disabled={pending}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Criar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
