"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, Pencil, Trash2, Loader2, X, Check } from "lucide-react";
import { salvarTemplate, excluirTemplate } from "@/actions/configuracoes";
import type { TemplateWhatsApp } from "@prisma/client";

type Props = { template: TemplateWhatsApp; isAdmin: boolean };

export function TemplateCard({ template, isAdmin }: Props) {
  const [editando, setEditando] = useState(false);
  const [nome, setNome] = useState(template.nome);
  const [mensagem, setMensagem] = useState(template.mensagem);
  const [copiado, setCopiado] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function copiar() {
    navigator.clipboard.writeText(template.mensagem);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  function salvar() {
    startTransition(async () => {
      const resultado = await salvarTemplate(template.id, { nome, mensagem });
      if (resultado.erro) {
        toast.error(resultado.erro);
        return;
      }
      toast.success("Template salvo!");
      setEditando(false);
      router.refresh();
    });
  }

  function excluir() {
    if (!confirm(`Excluir o template "${template.nome}"?`)) return;
    startTransition(async () => {
      const resultado = await excluirTemplate(template.id);
      if (resultado.erro) {
        toast.error(resultado.erro);
        return;
      }
      toast.success("Template excluído.");
      router.refresh();
    });
  }

  if (editando) {
    return (
      <div className="bg-white rounded-xl border border-green-300 p-4 space-y-3">
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="Nome do template"
        />
        <textarea
          value={mensagem}
          onChange={(e) => setMensagem(e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
        />
        <div className="flex gap-2">
          <button
            onClick={() => setEditando(false)}
            className="flex-1 px-3 py-1.5 border border-gray-300 text-gray-600 text-sm rounded-lg hover:bg-gray-50"
          >
            <X className="h-4 w-4 mx-auto" />
          </button>
          <button
            onClick={salvar}
            disabled={pending}
            className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-sm rounded-lg"
          >
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            Salvar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="flex items-start justify-between mb-2">
        <p className="font-semibold text-gray-900 text-sm">{template.nome}</p>
        <div className="flex gap-1.5">
          <button
            onClick={copiar}
            title="Copiar mensagem"
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            {copiado ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          </button>
          {isAdmin && (
            <>
              <button
                onClick={() => setEditando(true)}
                title="Editar"
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                onClick={excluir}
                disabled={pending}
                title="Excluir"
                className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
              >
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              </button>
            </>
          )}
        </div>
      </div>
      <p className="text-sm text-gray-600 whitespace-pre-wrap">{template.mensagem}</p>
    </div>
  );
}
