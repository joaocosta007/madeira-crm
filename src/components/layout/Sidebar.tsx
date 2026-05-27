"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  TreePine,
  LayoutDashboard,
  Kanban,
  Users,
  FileText,
  CalendarClock,
  BarChart3,
  Settings,
  MessageSquare,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ITENS_MENU = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Kanban",
    href: "/leads/kanban",
    icon: Kanban,
  },
  {
    label: "Clientes",
    href: "/leads",
    icon: Users,
  },
  {
    label: "Orçamentos",
    href: "/orcamentos",
    icon: FileText,
  },
  {
    label: "Follow-ups",
    href: "/followups",
    icon: CalendarClock,
  },
  {
    label: "WhatsApp",
    href: "/templates",
    icon: MessageSquare,
  },
  {
    label: "Relatórios",
    href: "/relatorios",
    icon: BarChart3,
  },
  {
    label: "Configurações",
    href: "/configuracoes",
    icon: Settings,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 min-h-screen bg-gray-900 flex flex-col fixed left-0 top-0 z-30">
      {/* Logo */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-gray-700">
        <div className="bg-green-500 text-white p-1.5 rounded-md">
          <TreePine className="h-5 w-5" />
        </div>
        <span className="text-white font-semibold text-lg">MadeiraCRM</span>
      </div>

      {/* Navegação */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {ITENS_MENU.map((item) => {
          const ativo =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                ativo
                  ? "bg-green-500 text-white"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              )}
            >
              <item.icon className="h-4 w-4 flex-shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Versão */}
      <div className="px-6 py-4 border-t border-gray-700">
        <p className="text-xs text-gray-500">v1.0.0 — Beta</p>
      </div>
    </aside>
  );
}
