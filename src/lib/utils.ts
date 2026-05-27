import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Combina classes Tailwind sem conflito */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Formata valor em Real Brasileiro */
export function formatarMoeda(valor: number | string): string {
  const numero = typeof valor === "string" ? parseFloat(valor) : valor;
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(numero);
}

/** Formata data para exibição no padrão brasileiro */
export function formatarData(data: Date | string): string {
  const d = typeof data === "string" ? new Date(data) : data;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

/** Formata data e hora */
export function formatarDataHora(data: Date | string): string {
  const d = typeof data === "string" ? new Date(data) : data;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

/** Retorna quantos dias se passaram desde a data */
export function diasDesde(data: Date | string): number {
  const d = typeof data === "string" ? new Date(data) : data;
  const agora = new Date();
  const diffMs = agora.getTime() - d.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

/** Formata telefone para link do WhatsApp (remove não numéricos, adiciona 55) */
export function formatarWhatsApp(telefone: string): string {
  const numeros = telefone.replace(/\D/g, "");
  const comDDI = numeros.startsWith("55") ? numeros : `55${numeros}`;
  return `https://wa.me/${comDDI}`;
}

/** Preenche variáveis em template de mensagem */
export function preencherTemplate(
  template: string,
  variaveis: Record<string, string>
): string {
  return Object.entries(variaveis).reduce((acc, [chave, valor]) => {
    return acc.replace(new RegExp(`\\{${chave}\\}`, "g"), valor);
  }, template);
}

/** Gera slug a partir de texto */
export function gerarSlug(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

/** Iniciais do nome para avatar */
export function getIniciais(nome: string): string {
  return nome
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}
