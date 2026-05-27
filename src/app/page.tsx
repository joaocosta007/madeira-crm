import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// Rota raiz: redireciona para dashboard ou login
export default async function RootPage() {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  redirect("/auth/login");
}
