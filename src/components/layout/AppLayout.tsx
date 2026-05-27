"use client";

import { SessionProvider } from "next-auth/react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { Toaster } from "sonner";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <SessionProvider>
      <div className="min-h-screen bg-gray-50">
        {/* Sidebar fixa */}
        <Sidebar />

        {/* Conteúdo principal com margem da sidebar */}
        <div className="ml-64">
          <Header />
          <main className="p-6">{children}</main>
        </div>
      </div>

      {/* Toast global */}
      <Toaster
        position="top-right"
        richColors
        closeButton
        toastOptions={{
          duration: 4000,
        }}
      />
    </SessionProvider>
  );
}
