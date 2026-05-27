// ─────────────────────────────────────────────
// Tipos Prisma — re-exportados após `prisma generate`
// Execute: npm run db:generate
// ─────────────────────────────────────────────

// Os tipos abaixo são gerados pelo Prisma. Caso o TS reclame antes de rodar
// `npx prisma generate`, isso é esperado — rode o comando primeiro.
export type {
  Tenant,
  User,
  Lead,
  Orcamento,
  ItemOrcamento,
  Interacao,
  FollowUp,
  TemplateWhatsApp,
  EtapaLead,
  TipoLead,
  OrigemLead,
  StatusOrcamento,
  TipoInteracao,
  TipoFollowUp,
  Perfil,
} from "@prisma/client";

// ─────────────────────────────────────────────
// Tipos compostos para a UI
// ─────────────────────────────────────────────

import type {
  Lead,
  User,
  Orcamento,
  ItemOrcamento,
  Interacao,
  FollowUp,
  EtapaLead,
  TipoLead,
  OrigemLead,
  StatusOrcamento,
  TipoInteracao,
  TipoFollowUp,
} from "@prisma/client";

/** Lead com vendedor e contagem de orçamentos */
export type LeadComResumo = Lead & {
  vendedor: Pick<User, "id" | "nome">;
  _count: { orcamentos: number; interacoes: number; followUps: number };
  orcamentos: Pick<Orcamento, "id" | "valorTotal" | "status">[];
};

/** Lead com timeline completa */
export type LeadDetalhado = Lead & {
  vendedor: Pick<User, "id" | "nome" | "email">;
  orcamentos: (Orcamento & { itens: ItemOrcamento[] })[];
  interacoes: (Interacao & { vendedor: Pick<User, "id" | "nome"> })[];
  followUps: (FollowUp & { vendedor: Pick<User, "id" | "nome"> })[];
};

/** Follow-up com informações do lead */
export type FollowUpComLead = FollowUp & {
  lead: Pick<Lead, "id" | "nome" | "telefone">;
  vendedor: Pick<User, "id" | "nome">;
};

/** Estrutura de coluna do Kanban */
export type ColunaKanban = {
  id: EtapaLead;
  titulo: string;
  cor: string;
  leads: LeadComResumo[];
};

/** Métricas do dashboard */
export type MetricasDashboard = {
  totalLeadsAbertos: number;
  valorOrcamentosAbertos: number;
  taxaConversaoMes: number;
  followUpsHoje: FollowUpComLead[];
  leadsSemInteracao: LeadComResumo[];
  rankingVendedores: {
    vendedor: Pick<User, "id" | "nome">;
    fechamentos: number;
    valorTotal: number;
  }[];
};

/** Dados de relatório */
export type DadosRelatorio = {
  conversaoPorVendedor: {
    vendedor: string;
    leads: number;
    fechados: number;
    taxa: number;
  }[];
  motivosPerda: { motivo: string; quantidade: number }[];
  pipelineValor: { etapa: string; valor: number }[];
  leadsPorOrigem: { origem: string; quantidade: number }[];
};

// ─────────────────────────────────────────────
// Labels e cores para exibição
// ─────────────────────────────────────────────

export const ETAPA_LABELS: Record<EtapaLead, string> = {
  NOVO_CONTATO: "Novo Contato",
  ORCAMENTO_ENVIADO: "Orçamento Enviado",
  EM_NEGOCIACAO: "Em Negociação",
  AGUARDANDO_APROVACAO: "Aguardando Aprovação",
  FECHADO: "Fechado",
  PERDIDO: "Perdido",
};

export const ETAPA_CORES: Record<EtapaLead, string> = {
  NOVO_CONTATO: "bg-blue-100 text-blue-800",
  ORCAMENTO_ENVIADO: "bg-yellow-100 text-yellow-800",
  EM_NEGOCIACAO: "bg-orange-100 text-orange-800",
  AGUARDANDO_APROVACAO: "bg-purple-100 text-purple-800",
  FECHADO: "bg-green-100 text-green-800",
  PERDIDO: "bg-red-100 text-red-800",
};

export const TIPO_LEAD_LABELS: Record<TipoLead, string> = {
  MARCENEIRO: "Marceneiro",
  CONSTRUTORA: "Construtora",
  PESSOA_FISICA: "Pessoa Física",
  REVENDEDOR: "Revendedor",
};

export const ORIGEM_LABELS: Record<OrigemLead, string> = {
  WHATSAPP: "WhatsApp",
  INDICACAO: "Indicação",
  GOOGLE: "Google",
  BALCAO: "Balcão",
  INSTAGRAM: "Instagram",
};

export const STATUS_ORCAMENTO_LABELS: Record<StatusOrcamento, string> = {
  RASCUNHO: "Rascunho",
  ENVIADO: "Enviado",
  EM_REVISAO: "Em Revisão",
  APROVADO: "Aprovado",
  RECUSADO: "Recusado",
};

export const TIPO_INTERACAO_LABELS: Record<TipoInteracao, string> = {
  NOTA: "Nota",
  LIGACAO: "Ligação",
  WHATSAPP: "WhatsApp",
  VISITA: "Visita",
};

export const TIPO_FOLLOWUP_LABELS: Record<TipoFollowUp, string> = {
  LIGACAO: "Ligação",
  WHATSAPP: "WhatsApp",
  VISITA: "Visita",
};

export const MOTIVOS_PERDA = [
  "Preço",
  "Concorrência",
  "Desistiu",
  "Sem Resposta",
  "Outros",
] as const;

export type MotivoPerda = (typeof MOTIVOS_PERDA)[number];
