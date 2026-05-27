import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { enviarLembreteFollowUp } from "@/lib/resend";
import { formatarDataHora } from "@/lib/utils";

/**
 * Cron job de lembretes de follow-up
 * Chamado pelo Vercel Cron Jobs a cada hora
 * Configurar em vercel.json: { "crons": [{ "path": "/api/followups/lembretes", "schedule": "0 * * * *" }] }
 */
export async function GET(req: Request) {
  // Valida o token secreto do cron (segurança básica)
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const agora = new Date();
    // Janela de 1 hora: busca follow-ups que vencem na próxima hora
    const em1Hora = new Date(agora.getTime() + 60 * 60 * 1000);

    // Busca follow-ups pendentes na próxima hora
    const followUps = await prisma.followUp.findMany({
      where: {
        concluido: false,
        dataHora: {
          gte: agora,
          lt: em1Hora,
        },
      },
      include: {
        lead: { select: { id: true, nome: true, telefone: true } },
        vendedor: { select: { id: true, nome: true, email: true } },
      },
    });

    if (followUps.length === 0) {
      return NextResponse.json({ enviados: 0, mensagem: "Nenhum follow-up na próxima hora" });
    }

    // Tipo inline para o follow-up retornado (sem depender do @prisma/client pré-gerado)
    type FUComInclude = {
      tipo: string;
      dataHora: Date;
      nota: string | null;
      lead: { nome: string };
      vendedor: { nome: string; email: string };
    };

    // Envia e-mail para cada vendedor
    const resultados = await Promise.allSettled(
      (followUps as FUComInclude[]).map((fu) =>
        enviarLembreteFollowUp({
          para: fu.vendedor.email,
          nomeVendedor: fu.vendedor.nome,
          nomeLead: fu.lead.nome,
          tipoFollowUp: fu.tipo,
          dataHora: formatarDataHora(fu.dataHora),
          nota: fu.nota,
        })
      )
    );

    const enviados = resultados.filter((r) => r.status === "fulfilled").length;
    const erros   = resultados.filter((r) => r.status === "rejected").length;

    console.log(`[Cron] Follow-ups: ${enviados} e-mails enviados, ${erros} erros`);

    return NextResponse.json({
      enviados,
      erros,
      total: followUps.length,
    });
  } catch (error) {
    console.error("[Cron] Erro ao enviar lembretes:", error);
    return NextResponse.json(
      { error: "Erro interno ao processar lembretes" },
      { status: 500 }
    );
  }
}
