"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { orcamentoSchema, type OrcamentoInput } from "@/lib/validations";
import { revalidatePath } from "next/cache";

/** Busca próximo número de orçamento do tenant */
async function proximoNumero(tenantId: string): Promise<number> {
  const ultimo = await prisma.orcamento.findFirst({
    where: { tenantId },
    orderBy: { numero: "desc" },
    select: { numero: true },
  });
  return (ultimo?.numero ?? 0) + 1;
}

/** Cria um novo orçamento com itens */
export async function criarOrcamento(dados: OrcamentoInput) {
  const session = await auth();
  if (!session?.user) return { erro: "Não autenticado" };

  const parsed = orcamentoSchema.safeParse(dados);
  if (!parsed.success) return { erro: parsed.error.issues[0].message };

  const tenantId = session.user.tenantId;

  try {
    // Verifica que o lead pertence ao tenant
    const lead = await prisma.lead.findFirst({
      where: { id: parsed.data.leadId, tenantId },
    });
    if (!lead) return { erro: "Lead não encontrado" };

    // Calcula o valor total dos itens
    const itens = parsed.data.itens.map((item) => ({
      ...item,
      valorTotal: item.volume * item.valorUnitario,
    }));

    const valorTotal = itens.reduce((acc, i) => acc + i.valorTotal, 0);
    const numero = await proximoNumero(tenantId);

    const orcamento = await prisma.orcamento.create({
      data: {
        leadId: parsed.data.leadId,
        tenantId,
        numero,
        valorTotal,
        prazoValidade: parsed.data.prazoValidade
          ? new Date(parsed.data.prazoValidade)
          : null,
        condicaoPagamento: parsed.data.condicaoPagamento,
        observacoes: parsed.data.observacoes,
        itens: {
          create: itens,
        },
      },
      include: { itens: true },
    });

    revalidatePath(`/leads/${parsed.data.leadId}`);
    revalidatePath("/orcamentos");
    return { sucesso: true, orcamentoId: orcamento.id, numero: orcamento.numero };
  } catch (error) {
    console.error("Erro ao criar orçamento:", error);
    return { erro: "Erro ao criar orçamento." };
  }
}

/** Atualiza status de um orçamento */
export async function atualizarStatusOrcamento(
  orcamentoId: string,
  status: "RASCUNHO" | "ENVIADO" | "EM_REVISAO" | "APROVADO" | "RECUSADO"
) {
  const session = await auth();
  if (!session?.user) return { erro: "Não autenticado" };

  const tenantId = session.user.tenantId;

  try {
    const orcamento = await prisma.orcamento.findFirst({
      where: { id: orcamentoId, tenantId },
    });
    if (!orcamento) return { erro: "Orçamento não encontrado" };

    await prisma.orcamento.update({
      where: { id: orcamentoId },
      data: { status },
    });

    revalidatePath(`/leads/${orcamento.leadId}`);
    revalidatePath("/orcamentos");
    return { sucesso: true };
  } catch (error) {
    console.error("Erro ao atualizar orçamento:", error);
    return { erro: "Erro ao atualizar orçamento." };
  }
}

/** Exclui um orçamento (apenas ADMIN) */
export async function excluirOrcamento(orcamentoId: string) {
  const session = await auth();
  if (!session?.user || session.user.perfil !== "ADMIN") {
    return { erro: "Sem permissão" };
  }

  const tenantId = session.user.tenantId;

  try {
    const orcamento = await prisma.orcamento.findFirst({
      where: { id: orcamentoId, tenantId },
    });
    if (!orcamento) return { erro: "Orçamento não encontrado" };

    await prisma.orcamento.delete({ where: { id: orcamentoId } });

    revalidatePath(`/leads/${orcamento.leadId}`);
    revalidatePath("/orcamentos");
    return { sucesso: true };
  } catch (error) {
    console.error("Erro ao excluir orçamento:", error);
    return { erro: "Erro ao excluir orçamento." };
  }
}
