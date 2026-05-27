import { Resend } from "resend";

// Instância única do cliente Resend
export const resend = new Resend(process.env.RESEND_API_KEY);

export const EMAIL_FROM =
  process.env.EMAIL_FROM ?? "MadeiraCRM <noreply@madeiracrm.com.br>";

/** Envia e-mail de lembrete de follow-up */
export async function enviarLembreteFollowUp({
  para,
  nomeVendedor,
  nomeLead,
  tipoFollowUp,
  dataHora,
  nota,
}: {
  para: string;
  nomeVendedor: string;
  nomeLead: string;
  tipoFollowUp: string;
  dataHora: string;
  nota?: string | null;
}) {
  const tiposLabel: Record<string, string> = {
    LIGACAO: "Ligação",
    WHATSAPP: "WhatsApp",
    VISITA: "Visita",
  };

  return resend.emails.send({
    from: EMAIL_FROM,
    to: para,
    subject: `🌲 Lembrete: ${tiposLabel[tipoFollowUp] ?? tipoFollowUp} com ${nomeLead}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #2ECC71; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 24px;">🌲 MadeiraCRM</h1>
        </div>
        <div style="background: #f9f9f9; padding: 24px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 8px 8px;">
          <p style="font-size: 16px; color: #333;">Olá, <strong>${nomeVendedor}</strong>!</p>
          <p style="font-size: 16px; color: #333;">
            Você tem um <strong>${tiposLabel[tipoFollowUp] ?? tipoFollowUp}</strong> agendado:
          </p>
          <div style="background: white; padding: 16px; border-radius: 6px; border-left: 4px solid #2ECC71; margin: 16px 0;">
            <p style="margin: 0; font-size: 15px;"><strong>Cliente:</strong> ${nomeLead}</p>
            <p style="margin: 8px 0 0; font-size: 15px;"><strong>Horário:</strong> ${dataHora}</p>
            ${nota ? `<p style="margin: 8px 0 0; font-size: 15px;"><strong>Nota:</strong> ${nota}</p>` : ""}
          </div>
          <p style="font-size: 14px; color: #666; margin-top: 24px;">
            Acesse o MadeiraCRM para registrar o resultado da conversa.
          </p>
        </div>
      </div>
    `,
  });
}
