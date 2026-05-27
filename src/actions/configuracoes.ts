"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { configTenantSchema, type ConfigTenantInput } from "@/lib/validations";
import { revalidatePath } from "next/cache";

/** Atualiza configurações do tenant */
export async function atualizarConfigTenant(dados: ConfigTenantInput) {
  const session = await auth();

  if (!session?.user || session.user.perfil !== "ADMIN") {
    return { erro: "Sem permissão" };
  }

  const parsed = configTenantSchema.safeParse(dados);
  if (!parsed.success) return { erro: parsed.error.issues[0].message };

  try {
    await prisma.tenant.update({
      where: { id: session.user.tenantId },
      data: {
        nome: parsed.data.nome,
        cidade: parsed.data.cidade,
        logoUrl: parsed.data.logoUrl || null,
        diasSemInteracao: parsed.data.diasSemInteracao,
      },
    });

    revalidatePath("/configuracoes");
    return { sucesso: true };
  } catch (error) {
    console.error("Erro ao atualizar configurações:", error);
    return { erro: "Erro ao salvar configurações." };
  }
}

/** Cria/atualiza template de WhatsApp */
export async function salvarTemplate(
  id: string | null,
  dados: { nome: string; mensagem: string }
) {
  const session = await auth();
  if (!session?.user || session.user.perfil !== "ADMIN") {
    return { erro: "Sem permissão" };
  }

  const tenantId = session.user.tenantId;

  try {
    if (id) {
      // Verifica que pertence ao tenant
      const existente = await prisma.templateWhatsApp.findFirst({
        where: { id, tenantId },
      });
      if (!existente) return { erro: "Template não encontrado" };

      await prisma.templateWhatsApp.update({
        where: { id },
        data: { nome: dados.nome, mensagem: dados.mensagem },
      });
    } else {
      await prisma.templateWhatsApp.create({
        data: { tenantId, nome: dados.nome, mensagem: dados.mensagem },
      });
    }

    revalidatePath("/templates");
    return { sucesso: true };
  } catch (error) {
    console.error("Erro ao salvar template:", error);
    return { erro: "Erro ao salvar template." };
  }
}

/** Exclui um template */
export async function excluirTemplate(id: string) {
  const session = await auth();
  if (!session?.user || session.user.perfil !== "ADMIN") {
    return { erro: "Sem permissão" };
  }

  try {
    await prisma.templateWhatsApp.deleteMany({
      where: { id, tenantId: session.user.tenantId },
    });

    revalidatePath("/templates");
    return { sucesso: true };
  } catch (error) {
    console.error("Erro ao excluir template:", error);
    return { erro: "Erro ao excluir template." };
  }
}
