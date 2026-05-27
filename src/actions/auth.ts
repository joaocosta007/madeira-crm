"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { convidarUsuarioSchema, type ConvidarUsuarioInput } from "@/lib/validations";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

/**
 * Server Action: cria um novo usuário no tenant atual
 * Só pode ser chamada por ADMIN
 */
export async function criarUsuario(dados: ConvidarUsuarioInput) {
  const session = await auth();

  if (!session?.user) {
    return { erro: "Não autenticado" };
  }

  if (session.user.perfil !== "ADMIN") {
    return { erro: "Sem permissão" };
  }

  const parsed = convidarUsuarioSchema.safeParse(dados);
  if (!parsed.success) {
    return { erro: parsed.error.issues[0].message };
  }

  const { nome, email, perfil, senha } = parsed.data;
  const tenantId = session.user.tenantId;

  try {
    // Verifica se e-mail já existe neste tenant
    const existente = await prisma.user.findUnique({
      where: { tenantId_email: { tenantId, email } },
    });

    if (existente) {
      return { erro: "E-mail já cadastrado nesta empresa" };
    }

    const senhaHash = await bcrypt.hash(senha, 12);

    const usuario = await prisma.user.create({
      data: { tenantId, nome, email, senhaHash, perfil },
    });

    revalidatePath("/configuracoes");
    return { sucesso: true, usuarioId: usuario.id };
  } catch (error) {
    console.error("Erro ao criar usuário:", error);
    return { erro: "Erro ao criar usuário. Tente novamente." };
  }
}

/**
 * Server Action: ativa/desativa um usuário
 * Só pode ser chamada por ADMIN
 */
export async function toggleUsuarioAtivo(usuarioId: string) {
  const session = await auth();

  if (!session?.user || session.user.perfil !== "ADMIN") {
    return { erro: "Sem permissão" };
  }

  try {
    const usuario = await prisma.user.findFirst({
      where: { id: usuarioId, tenantId: session.user.tenantId },
    });

    if (!usuario) {
      return { erro: "Usuário não encontrado" };
    }

    await prisma.user.update({
      where: { id: usuarioId },
      data: { ativo: !usuario.ativo },
    });

    revalidatePath("/configuracoes");
    return { sucesso: true };
  } catch (error) {
    console.error("Erro ao atualizar usuário:", error);
    return { erro: "Erro ao atualizar usuário." };
  }
}
