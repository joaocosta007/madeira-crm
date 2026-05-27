import { z } from "zod";

// ─────────────────────────────────────────────
// Auth
// ─────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  senha: z.string().min(6, "Senha deve ter ao menos 6 caracteres"),
  tenantSlug: z.string().min(1, "Tenant obrigatório"),
});

export type LoginInput = z.infer<typeof loginSchema>;

// ─────────────────────────────────────────────
// Lead
// ─────────────────────────────────────────────

export const leadSchema = z.object({
  nome: z.string().min(2, "Nome deve ter ao menos 2 caracteres"),
  tipo: z.enum(["MARCENEIRO", "CONSTRUTORA", "PESSOA_FISICA", "REVENDEDOR"]),
  telefone: z.string().optional(),
  cidade: z.string().optional(),
  origem: z.enum(["WHATSAPP", "INDICACAO", "GOOGLE", "BALCAO", "INSTAGRAM"]),
  etapa: z
    .enum([
      "NOVO_CONTATO",
      "ORCAMENTO_ENVIADO",
      "EM_NEGOCIACAO",
      "AGUARDANDO_APROVACAO",
      "FECHADO",
      "PERDIDO",
    ])
    .optional(),
  vendedorId: z.string().optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;

export const moverLeadSchema = z.object({
  leadId: z.string(),
  etapa: z.enum([
    "NOVO_CONTATO",
    "ORCAMENTO_ENVIADO",
    "EM_NEGOCIACAO",
    "AGUARDANDO_APROVACAO",
    "FECHADO",
    "PERDIDO",
  ]),
  motivoPerda: z.string().optional(),
});

// ─────────────────────────────────────────────
// Orçamento
// ─────────────────────────────────────────────

export const itemOrcamentoSchema = z.object({
  descricao: z.string().min(1, "Descrição obrigatória"),
  especie: z.string().optional(),
  volume: z.coerce
    .number()
    .positive("Volume deve ser positivo"),
  unidade: z.string().min(1, "Unidade obrigatória"),
  valorUnitario: z.coerce
    .number()
    .positive("Valor unitário deve ser positivo"),
});

export type ItemOrcamentoInput = z.infer<typeof itemOrcamentoSchema>;

export const orcamentoSchema = z.object({
  leadId: z.string(),
  prazoValidade: z.string().optional(),
  condicaoPagamento: z.string().optional(),
  observacoes: z.string().optional(),
  itens: z.array(itemOrcamentoSchema).min(1, "Adicione ao menos um item"),
});

export type OrcamentoInput = z.infer<typeof orcamentoSchema>;

// ─────────────────────────────────────────────
// Interação
// ─────────────────────────────────────────────

export const interacaoSchema = z.object({
  leadId: z.string(),
  tipo: z.enum(["NOTA", "LIGACAO", "WHATSAPP", "VISITA"]),
  conteudo: z.string().min(1, "Conteúdo obrigatório"),
});

export type InteracaoInput = z.infer<typeof interacaoSchema>;

// ─────────────────────────────────────────────
// Follow-up
// ─────────────────────────────────────────────

export const followUpSchema = z.object({
  leadId: z.string(),
  tipo: z.enum(["LIGACAO", "WHATSAPP", "VISITA"]),
  dataHora: z.string().min(1, "Data e hora obrigatórias"),
  nota: z.string().optional(),
});

export type FollowUpInput = z.infer<typeof followUpSchema>;

// ─────────────────────────────────────────────
// Template WhatsApp
// ─────────────────────────────────────────────

export const templateSchema = z.object({
  nome: z.string().min(1, "Nome do template obrigatório"),
  mensagem: z.string().min(1, "Mensagem obrigatória"),
});

export type TemplateInput = z.infer<typeof templateSchema>;

// ─────────────────────────────────────────────
// Configurações do Tenant
// ─────────────────────────────────────────────

export const configTenantSchema = z.object({
  nome: z.string().min(2, "Nome obrigatório"),
  cidade: z.string().optional(),
  logoUrl: z.string().url("URL inválida").optional().or(z.literal("")),
  diasSemInteracao: z.coerce
    .number()
    .int()
    .min(1, "Mínimo de 1 dia")
    .max(30, "Máximo de 30 dias"),
});

export type ConfigTenantInput = z.infer<typeof configTenantSchema>;

// ─────────────────────────────────────────────
// Usuário (convite de vendedor)
// ─────────────────────────────────────────────

export const convidarUsuarioSchema = z.object({
  nome: z.string().min(2, "Nome obrigatório"),
  email: z.string().email("E-mail inválido"),
  perfil: z.enum(["ADMIN", "VENDEDOR"]),
  senha: z.string().min(6, "Senha deve ter ao menos 6 caracteres"),
});

export type ConvidarUsuarioInput = z.infer<typeof convidarUsuarioSchema>;
