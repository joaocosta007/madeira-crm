"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import {
  leadSchema,
  moverLeadSchema,
  interacaoSchema,
  followUpSchema,
  type LeadInput,
  type InteracaoInput,
  type FollowUpInput,
} from "@/lib/validations";
import { revalidatePath } from "next/cache";

/** Cria um novo lead */
export async function criarLead(dados: LeadInput) {
  const session = await auth();
  if (!session?.user) return { erro: "Não autenticado" };

  const parsed = leadSchema.safeParse(dados);
  if (!parsed.success) return { erro: parsed.error.issues[0].message };

  const tenantId = session.user.tenantId;
  const vendedorId = dados.vendedorId || session.user.id;

  try {
    const lead = await prisma.lead.create({
      data: {
        tenantId,
        vendedorId,
        nome: parsed.data.nome,
        tipo: parsed.data.tipo,
        telefone: parsed.data.telefone,
        cidade: parsed.data.cidade,
        origem: parsed.data.origem,
        etapa: parsed.data.etapa ?? "NOVO_CONTATO",
      },
    });

    revalidatePath("/leads");
    revalidatePath("/leads/kanban");
    return { sucesso: true, leadId: lead.id };
  } catch (error) {
    console.error("Erro ao criar lead:", error);
    return { erro: "Erro ao criar lead." };
  }
}

/** Atualiza dados de um lead */
export async function atualizarLead(leadId: string, dados: Partial<LeadInput>) {
  const session = await auth();
  if (!session?.user) return { erro: "Não autenticado" };

  const tenantId = session.user.tenantId;

  try {
    // Verifica que o lead pertence ao tenant
    const lead = await prisma.lead.findFirst({ where: { id: leadId, tenantId } });
    if (!lead) return { erro: "Lead não encontrado" };

    // VENDEDOR só pode editar próprios leads
    if (session.user.perfil === "VENDEDOR" && lead.vendedorId !== session.user.id) {
      return { erro: "Sem permissão para editar este lead" };
    }

    await prisma.lead.update({
      where: { id: leadId },
      data: {
        ...(dados.nome && { nome: dados.nome }),
        ...(dados.tipo && { tipo: dados.tipo }),
        ...(dados.telefone !== undefined && { telefone: dados.telefone }),
        ...(dados.cidade !== undefined && { cidade: dados.cidade }),
        ...(dados.origem && { origem: dados.origem }),
        ...(dados.vendedorId && { vendedorId: dados.vendedorId }),
      },
    });

    revalidatePath(`/leads/${leadId}`);
    revalidatePath("/leads/kanban");
    return { sucesso: true };
  } catch (error) {
    console.error("Erro ao atualizar lead:", error);
    return { erro: "Erro ao atualizar lead." };
  }
}

/** Move um lead para outra etapa do kanban */
export async function moverLead(dados: { leadId: string; etapa: string; motivoPerda?: string }) {
  const session = await auth();
  if (!session?.user) return { erro: "Não autenticado" };

  const parsed = moverLeadSchema.safeParse(dados);
  if (!parsed.success) return { erro: parsed.error.issues[0].message };

  const tenantId = session.user.tenantId;

  try {
    const lead = await prisma.lead.findFirst({
      where: { id: parsed.data.leadId, tenantId },
    });
    if (!lead) return { erro: "Lead não encontrado" };

    if (session.user.perfil === "VENDEDOR" && lead.vendedorId !== session.user.id) {
      return { erro: "Sem permissão" };
    }

    await prisma.lead.update({
      where: { id: parsed.data.leadId },
      data: {
        etapa: parsed.data.etapa,
        motivoPerda: parsed.data.etapa === "PERDIDO" ? parsed.data.motivoPerda : null,
        ultimoContatoEm: new Date(),
      },
    });

    revalidatePath("/leads/kanban");
    revalidatePath(`/leads/${parsed.data.leadId}`);
    return { sucesso: true };
  } catch (error) {
    console.error("Erro ao mover lead:", error);
    return { erro: "Erro ao mover lead." };
  }
}

/** Registra uma interação na timeline do lead */
export async function registrarInteracao(dados: InteracaoInput) {
  const session = await auth();
  if (!session?.user) return { erro: "Não autenticado" };

  const parsed = interacaoSchema.safeParse(dados);
  if (!parsed.success) return { erro: parsed.error.issues[0].message };

  const tenantId = session.user.tenantId;
  const vendedorId = session.user.id;

  try {
    const lead = await prisma.lead.findFirst({
      where: { id: parsed.data.leadId, tenantId },
    });
    if (!lead) return { erro: "Lead não encontrado" };

    await prisma.$transaction([
      // Cria a interação
      prisma.interacao.create({
        data: {
          leadId: parsed.data.leadId,
          tenantId,
          vendedorId,
          tipo: parsed.data.tipo,
          conteudo: parsed.data.conteudo,
        },
      }),
      // Atualiza data do último contato
      prisma.lead.update({
        where: { id: parsed.data.leadId },
        data: { ultimoContatoEm: new Date() },
      }),
    ]);

    revalidatePath(`/leads/${parsed.data.leadId}`);
    return { sucesso: true };
  } catch (error) {
    console.error("Erro ao registrar interação:", error);
    return { erro: "Erro ao registrar interação." };
  }
}

/** Cria um follow-up agendado */
export async function criarFollowUp(dados: FollowUpInput) {
  const session = await auth();
  if (!session?.user) return { erro: "Não autenticado" };

  const parsed = followUpSchema.safeParse(dados);
  if (!parsed.success) return { erro: parsed.error.issues[0].message };

  const tenantId = session.user.tenantId;
  const vendedorId = session.user.id;

  try {
    const lead = await prisma.lead.findFirst({
      where: { id: parsed.data.leadId, tenantId },
    });
    if (!lead) return { erro: "Lead não encontrado" };

    await prisma.followUp.create({
      data: {
        leadId: parsed.data.leadId,
        tenantId,
        vendedorId,
        tipo: parsed.data.tipo,
        dataHora: new Date(parsed.data.dataHora),
        nota: parsed.data.nota,
      },
    });

    revalidatePath(`/leads/${parsed.data.leadId}`);
    revalidatePath("/followups");
    revalidatePath("/dashboard");
    return { sucesso: true };
  } catch (error) {
    console.error("Erro ao criar follow-up:", error);
    return { erro: "Erro ao criar follow-up." };
  }
}

/** Marca follow-up como concluído */
export async function concluirFollowUp(followUpId: string) {
  const session = await auth();
  if (!session?.user) return { erro: "Não autenticado" };

  const tenantId = session.user.tenantId;

  try {
    const fu = await prisma.followUp.findFirst({
      where: { id: followUpId, tenantId },
    });
    if (!fu) return { erro: "Follow-up não encontrado" };

    await prisma.followUp.update({
      where: { id: followUpId },
      data: { concluido: true },
    });

    revalidatePath("/dashboard");
    revalidatePath("/followups");
    return { sucesso: true };
  } catch (error) {
    console.error("Erro ao concluir follow-up:", error);
    return { erro: "Erro ao concluir follow-up." };
  }
}
