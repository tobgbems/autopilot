"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Bot, ListTodo, Mail, MessageCircleReply, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ModeToggle = dynamic(
  () => import("@/components/theme-toggle").then((mod) => mod.ModeToggle),
  { ssr: false },
);

const links = [
  { href: "/", label: "Content Queue", icon: ListTodo },
  { href: "/generate", label: "Content Generator", icon: Sparkles },
  { href: "/replies", label: "Reply Drafter", icon: MessageCircleReply },
  { href: "/newsletter", label: "Newsletter Writer", icon: Mail },
];

export function SidebarNav() {
  const pathname = usePathname();
  return (
    <aside className="w-full md:w-72 border-r bg-card/50 p-4 md:h-screen md:sticky md:top-0">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-lg bg-primary text-primary-foreground grid place-items-center">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold">AutoPilot</p>
            <p className="text-xs text-muted-foreground">Marketing Dashboard</p>
          </div>
        </div>
        <ModeToggle />
      </div>

      <nav className="space-y-2">
        {links.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              href={item.href}
              key={item.href}
              className={cn(
                buttonVariants({ variant: active ? "default" : "ghost" }),
                "w-full justify-start gap-2",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
