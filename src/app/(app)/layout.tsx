import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";

// Layout para todas as rotas protegidas (dashboard, leads, orçamentos, etc.)
export default async function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  // Garante autenticação no lado do servidor
  if (!session?.user) {
    redirect("/auth/login");
  }

  return <AppLayout>{children}</AppLayout>;
}
