import { prisma } from "../src/lib/prisma";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const bcrypt = require("bcryptjs");

async function main() {
  console.log("Iniciando seed...");

  // Cria tenant demo
  const tenant = await prisma.tenant.upsert({
    where: { slug: "demo" },
    update: {},
    create: {
      nome: "Madereira Demo",
      slug: "demo",
      plano: "BASICO",
      cidade: "São Paulo, SP",
      diasSemInteracao: 3,
    },
  });

  console.log(`Tenant: ${tenant.nome} (slug: ${tenant.slug})`);

  // Cria usuário ADMIN
  const senhaAdmin = await bcrypt.hash("demo123456", 12);
  const admin = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: "admin@demo.com" } },
    update: {},
    create: {
      tenantId: tenant.id,
      nome: "Admin Demo",
      email: "admin@demo.com",
      senhaHash: senhaAdmin,
      perfil: "ADMIN",
    },
  });
  console.log(`Admin: ${admin.email} / demo123456`);

  // Cria vendedor de exemplo
  const senhaVendedor = await bcrypt.hash("vendedor123", 12);
  const vendedor = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: "joao@demo.com" } },
    update: {},
    create: {
      tenantId: tenant.id,
      nome: "João Vendedor",
      email: "joao@demo.com",
      senhaHash: senhaVendedor,
      perfil: "VENDEDOR",
    },
  });
  console.log(`Vendedor: ${vendedor.email} / vendedor123`);

  // Cria leads de exemplo
  const leads = await Promise.all([
    prisma.lead.upsert({
      where: { id: "lead-demo-1" },
      update: {},
      create: {
        id: "lead-demo-1",
        tenantId: tenant.id,
        vendedorId: vendedor.id,
        nome: "Marcenaria do Zé",
        tipo: "MARCENEIRO",
        telefone: "11999990001",
        cidade: "São Paulo, SP",
        origem: "WHATSAPP",
        etapa: "EM_NEGOCIACAO",
        ultimoContatoEm: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.lead.upsert({
      where: { id: "lead-demo-2" },
      update: {},
      create: {
        id: "lead-demo-2",
        tenantId: tenant.id,
        vendedorId: admin.id,
        nome: "Construtora ABC",
        tipo: "CONSTRUTORA",
        telefone: "11988880002",
        cidade: "Guarulhos, SP",
        origem: "INDICACAO",
        etapa: "ORCAMENTO_ENVIADO",
        ultimoContatoEm: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.lead.upsert({
      where: { id: "lead-demo-3" },
      update: {},
      create: {
        id: "lead-demo-3",
        tenantId: tenant.id,
        vendedorId: vendedor.id,
        nome: "Carlos Pereira",
        tipo: "PESSOA_FISICA",
        telefone: "11977770003",
        cidade: "Santo André, SP",
        origem: "BALCAO",
        etapa: "NOVO_CONTATO",
        ultimoContatoEm: new Date(),
      },
    }),
  ]);
  console.log(`${leads.length} leads criados`);

  // Follow-up para hoje às 14h
  await prisma.followUp.upsert({
    where: { id: "followup-demo-1" },
    update: {},
    create: {
      id: "followup-demo-1",
      tenantId: tenant.id,
      leadId: "lead-demo-1",
      vendedorId: vendedor.id,
      tipo: "WHATSAPP",
      dataHora: new Date(
        new Date().getFullYear(),
        new Date().getMonth(),
        new Date().getDate(),
        14,
        0
      ),
      nota: "Confirmar volume de pinus e eucalipto",
      concluido: false,
    },
  });
  console.log("Follow-up de hoje criado");

  console.log("\nSeed concluído");
  console.log("─────────────────────────────");
  console.log("URL:      http://localhost:3000");
  console.log("Empresa:  demo");
  console.log("Admin:    admin@demo.com / demo123456");
  console.log("Vendedor: joao@demo.com  / vendedor123");
}

main()
  .catch((e: unknown) => {
    console.error("Erro no seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
